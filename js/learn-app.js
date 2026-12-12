(function () {
  "use strict";

  const root = document.getElementById("lpAppRoot");
  const searchInput = document.getElementById("lpSearchInput");
  const drawerBtn = document.getElementById("lpDrawerBtn");
  const brandBtns = document.querySelectorAll("[data-go-catalog]");

  if (!root) return;

  const loadedScripts = {};
  const collapsedUnits = {}; // key: `${courseId}::${unitName}` -> boolean

  const state = {
    view: "catalog", // "catalog" | "course"
    courseId: null,
    moduleId: null,
    catalogQuery: "",
    moduleFilter: "",
    sidebarOpen: false,
  };

  const KEYWORDS = new Set([
    // Python / JS / TS / Java / C++ / Bash / Terraform / Dockerfile / Protobuf / Lua
    "async", "await", "def", "class", "return", "import", "from", "as", "with", "yield",
    "raise", "try", "except", "finally", "if", "elif", "else", "for", "while", "break",
    "continue", "pass", "in", "is", "not", "and", "or", "lambda", "global", "nonlocal",
    "assert", "del", "match", "case", "function", "const", "let", "var", "export",
    "default", "new", "throw", "catch", "switch", "typeof", "instanceof", "interface",
    "type", "enum", "implements", "extends", "public", "private", "protected", "static",
    "final", "abstract", "synchronized", "volatile", "super", "throws", "record", "sealed",
    "template", "typename", "namespace", "using", "struct", "virtual", "override", "consteval",
    "constexpr", "noexcept", "explicit", "auto", "inline", "sizeof", "co_await", "co_return",
    "resource", "variable", "locals", "terraform", "backend", "output", "module", "provider",
    "WORKDIR", "COPY", "RUN", "USER", "CMD", "FROM", "AS", "ENV", "EXPOSE", "ENTRYPOINT",
    "syntax", "service", "rpc", "returns", "message", "local", "then", "end", "do",
    // SQL (checked uppercased too)
    "SELECT", "FROM", "WHERE", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE",
    "CREATE", "ALTER", "DROP", "TABLE", "INDEX", "VIEW", "MATERIALIZED", "BEGIN", "COMMIT",
    "ROLLBACK", "JOIN", "LEFT", "RIGHT", "INNER", "ON", "GROUP", "ORDER", "BY", "HAVING",
    "LIMIT", "OFFSET", "AS", "AND", "OR", "NOT", "ENABLE", "ROW", "LEVEL", "SECURITY",
    "POLICY", "USING", "GRANT", "REVOKE", "TO", "ALL", "IN", "FOR", "SKIP", "LOCKED",
    "RETURNING", "PARTITIONED", "PRIMARY", "KEY", "DEFAULT", "ENGINE", "INTERVAL", "NOW",
  ]);

  const LITERALS = new Set([
    "True", "False", "None", "true", "false", "null", "undefined", "NaN", "Infinity",
    "self", "this", "cls", "nullptr",
  ]);

  const TYPES = new Set([
    "int", "float", "str", "bool", "list", "dict", "set", "tuple", "bytes", "object",
    "void", "double", "char", "long", "short", "uint8_t", "uint16_t", "uint32_t", "uint64_t",
    "int32_t", "int64_t", "size_t", "std", "string", "vector", "unique_ptr", "shared_ptr",
    "span", "optional", "Promise", "Record", "Array", "Map", "Set", "Error", "UUID", "BIGINT",
    "TIMESTAMP", "STRING", "BOOLEAN", "ROLE", "LOGIN", "PASSWORD",
  ]);

  function getCatalog() {
    return Array.isArray(window.GLOBALX_CATALOG) ? window.GLOBALX_CATALOG : [];
  }

  function findCatalogCourse(courseId) {
    return getCatalog().find((c) => c.id === courseId) || null;
  }

  function getLoadedCourse(courseId) {
    if (!window.GLOBALX_COURSE_DATA) return null;
    return window.GLOBALX_COURSE_DATA[courseId] || null;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function span(cls, raw) {
    return cls ? `<span class="${cls}">${escapeHtml(raw)}</span>` : escapeHtml(raw);
  }

  /**
   * Single-pass IDE syntax highlighter generating non-overlapping HTML token spans.
   */
  function highlightCode(code, lang) {
    const src = String(code == null ? "" : code);
    const l = String(lang || "").toLowerCase();
    const len = src.length;
    let i = 0;
    let out = "";

    const isSQL = l === "sql";
    const isHashComment =
      l === "python" || l === "bash" || l === "sh" || l === "yaml" ||
      l === "yml" || l === "dockerfile" || l === "hcl" || l === "tf" || l === "text";
    const isSlashComment =
      l === "javascript" || l === "js" || l === "typescript" || l === "ts" ||
      l === "java" || l === "cpp" || l === "c++" || l === "c" || l === "hcl" ||
      l === "protobuf" || l === "proto" || l === "json" || l === "css";
    const isDashComment = l === "sql" || l === "lua";
    const isHTML = l === "html" || l === "xml" || l === "svg";

    while (i < len) {
      const ch = src[i];

      // HTML / XML comments & tags
      if (isHTML && src.startsWith("<!--", i)) {
        const end = src.indexOf("-->", i + 4);
        const stop = end === -1 ? len : end + 3;
        out += span("tok-comment", src.slice(i, stop));
        i = stop;
        continue;
      }

      if (isHTML && ch === "<" && (/[A-Za-z!/]/.test(src[i + 1] || ""))) {
        const closeTag = src.indexOf(">", i + 1);
        if (closeTag !== -1) {
          let j = i + 1;
          out += span("tok-op", "<");
          if (src[j] === "/") {
            out += span("tok-op", "/");
            j++;
          }
          const nameStart = j;
          while (j < closeTag && /[A-Za-z0-9_:-]/.test(src[j])) j++;
          if (j > nameStart) out += span("tok-keyword", src.slice(nameStart, j));
          // Attributes inside tag
          while (j < closeTag) {
            const c = src[j];
            if (c === '"' || c === "'") {
              const q = c;
              let k = j + 1;
              while (k < closeTag && src[k] !== q) k++;
              if (k < closeTag) k++;
              out += span("tok-string", src.slice(j, k));
              j = k;
            } else if (/[A-Za-z_-]/.test(c)) {
              let k = j + 1;
              while (k < closeTag && /[A-Za-z0-9_:-]/.test(src[k])) k++;
              out += span("tok-key", src.slice(j, k));
              j = k;
            } else {
              out += escapeHtml(c);
              j++;
            }
          }
          out += span("tok-op", ">");
          i = closeTag + 1;
          continue;
        }
      }

      // Line comments: //, --, #
      if (
        (isSlashComment && ch === "/" && src[i + 1] === "/") ||
        (isDashComment && ch === "-" && src[i + 1] === "-") ||
        (isHashComment && ch === "#" && !(l === "cpp" && /^#\s*(include|define|ifdef|endif|pragma)/.test(src.slice(i))))
      ) {
        const nl = src.indexOf("\n", i);
        const stop = nl === -1 ? len : nl;
        out += span("tok-comment", src.slice(i, stop));
        i = stop;
        continue;
      }

      // C/C++ preprocessor directive or Markdown heading
      if ((l === "cpp" || l === "c") && ch === "#") {
        let j = i + 1;
        while (j < len && /[A-Za-z_]/.test(src[j])) j++;
        out += span("tok-decorator", src.slice(i, j));
        i = j;
        continue;
      }

      if (l === "markdown" && ch === "#") {
        const nl = src.indexOf("\n", i);
        const stop = nl === -1 ? len : nl;
        out += span("tok-keyword", src.slice(i, stop));
        i = stop;
        continue;
      }

      // Block comment /* ... */
      if (ch === "/" && src[i + 1] === "*") {
        const end = src.indexOf("*/", i + 2);
        const stop = end === -1 ? len : end + 2;
        out += span("tok-comment", src.slice(i, stop));
        i = stop;
        continue;
      }

      // Decorators / Annotations (@route, @Override)
      if (ch === "@" && /[A-Za-z_]/.test(src[i + 1] || "")) {
        let j = i + 1;
        while (j < len && /[A-Za-z0-9_.]/.test(src[j])) j++;
        out += span("tok-decorator", src.slice(i, j));
        i = j;
        continue;
      }

      // Python f/r/b string prefixes
      if (
        (l === "python" || l === "") &&
        (ch === "f" || ch === "r" || ch === "b" || ch === "u") &&
        (src[i + 1] === '"' || src[i + 1] === "'")
      ) {
        out += span("tok-keyword", ch);
        i++;
        continue;
      }

      // Triple-quoted strings in Python
      if (src.startsWith('"""', i) || src.startsWith("'''", i)) {
        const delim = src.slice(i, i + 3);
        const end = src.indexOf(delim, i + 3);
        const stop = end === -1 ? len : end + 3;
        out += span("tok-string", src.slice(i, stop));
        i = stop;
        continue;
      }

      // Quoted strings: "...", '...', `...`
      if (ch === '"' || ch === "'" || ch === "`") {
        const quote = ch;
        let j = i + 1;
        while (j < len) {
          if (src[j] === "\\") {
            j += 2;
            continue;
          }
          if (src[j] === quote) {
            j++;
            break;
          }
          if (src[j] === "\n" && quote !== "`") break;
          j++;
        }
        const rawStr = src.slice(i, j);
        // JSON/object property keys before colon
        let k = j;
        while (k < len && (src[k] === " " || src[k] === "\t")) k++;
        if ((l === "json" || l === "yaml" || l === "javascript" || l === "typescript") && src[k] === ":") {
          out += span("tok-key", rawStr);
        } else {
          out += span("tok-string", rawStr);
        }
        i = j;
        continue;
      }

      // Numbers (hex, binary, floats, underscore literals)
      if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(src[i - 1]))) {
        let j = i;
        if (src[j] === "0" && (src[j + 1] === "x" || src[j + 1] === "X" || src[j + 1] === "b")) {
          j += 2;
          while (j < len && /[0-9a-fA-F_]/.test(src[j])) j++;
        } else {
          while (j < len && /[0-9_]/.test(src[j])) j++;
          if (src[j] === "." && /[0-9]/.test(src[j + 1] || "")) {
            j++;
            while (j < len && /[0-9_]/.test(src[j])) j++;
          }
          if ((src[j] === "e" || src[j] === "E") && /[0-9+-]/.test(src[j + 1] || "")) {
            j++;
            if (src[j] === "+" || src[j] === "-") j++;
            while (j < len && /[0-9_]/.test(src[j])) j++;
          }
        }
        out += span("tok-number", src.slice(i, j));
        i = j;
        continue;
      }

      // Identifiers, keywords, functions, types, YAML/CSS keys
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < len && /[A-Za-z0-9_-]/.test(src[j]) && !(src[j] === "-" && !["yaml", "css", "dockerfile", "bash", "text"].includes(l))) {
          j++;
        }
        const word = src.slice(i, j);

        // Look ahead for '(' (function call) or ':' (YAML/CSS/dict key)
        let k = j;
        while (k < len && src[k] === " ") k++;
        const nextChar = src[k] || "";

        if (LITERALS.has(word)) {
          out += span("tok-number", word);
        } else if (KEYWORDS.has(word) || (isSQL && KEYWORDS.has(word.toUpperCase()))) {
          out += span("tok-keyword", word);
        } else if (nextChar === ":" && (src[k + 1] === " " || src[k + 1] === "\n" || l === "yaml" || l === "css" || l === "hcl")) {
          out += span("tok-key", word);
        } else if (nextChar === "(") {
          out += span("tok-func", word);
        } else if (TYPES.has(word) || (/^[A-Z][A-Za-z0-9_]*$/.test(word) && word.length > 1 && word !== word.toUpperCase())) {
          out += span("tok-type", word);
        } else if (/^[A-Z][A-Z0-9_]{2,}$/.test(word)) {
          out += span("tok-number", word);
        } else {
          out += escapeHtml(word);
        }
        i = j;
        continue;
      }

      // Operators & punctuation
      if ("=+-*/<>!&|^~?:{}[]().,;".includes(ch)) {
        out += span("tok-op", ch);
        i++;
        continue;
      }

      out += escapeHtml(ch);
      i++;
    }

    return out;
  }

  function syncHash() {
    if (state.view === "catalog") {
      if (window.location.hash) {
        try {
          history.replaceState(null, "", window.location.pathname + window.location.search);
        } catch (_) {
          window.location.hash = "";
        }
      }
      return;
    }
    const target = state.moduleId
      ? `#course=${encodeURIComponent(state.courseId)}&mod=${encodeURIComponent(state.moduleId)}`
      : `#course=${encodeURIComponent(state.courseId)}`;
    if (window.location.hash !== target) {
      try {
        history.replaceState(null, "", target);
      } catch (_) {
        window.location.hash = target;
      }
    }
  }

  function parseHash() {
    const h = (window.location.hash || "").replace(/^#/, "");
    if (!h) return null;
    const params = new URLSearchParams(h);
    const courseId = params.get("course");
    const moduleId = params.get("mod");
    if (!courseId || !findCatalogCourse(courseId)) return null;
    return { courseId, moduleId };
  }

  function loadCourseBundle(courseId) {
    const existing = getLoadedCourse(courseId);
    if (existing) return Promise.resolve(existing);

    if (loadedScripts[courseId]) return loadedScripts[courseId];

    loadedScripts[courseId] = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `js/courses/${encodeURIComponent(courseId)}.js?v=3.0`;
      script.async = true;
      script.onload = () => {
        const data = getLoadedCourse(courseId);
        if (data) {
          resolve(data);
        } else {
          delete loadedScripts[courseId];
          reject(new Error(`Course bundle "${courseId}" did not register.`));
        }
      };
      script.onerror = () => {
        delete loadedScripts[courseId];
        reject(new Error(`Failed to load js/courses/${courseId}.js`));
      };
      document.body.appendChild(script);
    });

    return loadedScripts[courseId];
  }

  function setDrawerVisible(visible) {
    if (!drawerBtn) return;
    drawerBtn.hidden = !visible;
    drawerBtn.setAttribute("aria-expanded", String(Boolean(state.sidebarOpen && visible)));
  }

  let lockedScrollY = 0;

  function setSidebarOpen(open, restoreScroll = true) {
    const next = Boolean(open);
    if (next && !state.sidebarOpen) {
      lockedScrollY = window.scrollY || window.pageYOffset || 0;
      state.sidebarOpen = true;
      document.documentElement.classList.add("lp-drawer-open");
      document.body.classList.add("lp-drawer-open");
      document.body.style.top = `${-lockedScrollY}px`;
    } else if (!next) {
      const wasLocked = document.body.classList.contains("lp-drawer-open");
      state.sidebarOpen = false;
      document.documentElement.classList.remove("lp-drawer-open");
      document.body.classList.remove("lp-drawer-open");
      document.body.style.top = "";
      if (wasLocked && restoreScroll) {
        window.scrollTo(0, lockedScrollY);
      }
    }

    const sidebar = document.getElementById("lpSidebar");
    const backdrop = document.getElementById("lpBackdrop");
    if (sidebar) sidebar.classList.toggle("open", state.sidebarOpen);
    if (backdrop) backdrop.classList.toggle("show", state.sidebarOpen);
    if (drawerBtn) drawerBtn.setAttribute("aria-expanded", String(state.sidebarOpen));
  }

  function groupModulesByUnit(modules, filterQuery) {
    const q = (filterQuery || "").trim().toLowerCase();
    const groups = [];
    const byName = {};

    modules.forEach((mod, idx) => {
      const matches =
        !q ||
        mod.title.toLowerCase().includes(q) ||
        mod.unit.toLowerCase().includes(q) ||
        mod.id.toLowerCase().includes(q);
      if (!matches) return;

      if (!byName[mod.unit]) {
        byName[mod.unit] = { unit: mod.unit, items: [] };
        groups.push(byName[mod.unit]);
      }
      byName[mod.unit].items.push({ mod, globalIndex: idx });
    });

    return groups;
  }

  function buildSidebarUnitsHtml(course, activeModId, filterQuery) {
    const groups = groupModulesByUnit(course.modules, filterQuery);
    if (!groups.length) {
      return `<div class="lp-empty" style="margin: 12px 6px; padding: 24px 12px;">
        <p style="font-size:0.84rem; margin-bottom:10px;">No modules match "${escapeHtml(filterQuery)}"</p>
        <button type="button" class="lp-btn-ghost" id="lpClearModFilter">Clear filter</button>
      </div>`;
    }

    const isFiltering = Boolean((filterQuery || "").trim());

    return groups
      .map((group, groupIndex) => {
        const unitKey = `${course.id}::${group.unit}`;
        // Open only the first chapter by default when entering a course; keep others collapsed until clicked
        const isCollapsed = isFiltering
          ? false
          : collapsedUnits[unitKey] === undefined
            ? groupIndex !== 0
            : Boolean(collapsedUnits[unitKey]);

        const itemsHtml = group.items
          .map(({ mod, globalIndex }) => {
            const num = String(globalIndex + 1).padStart(2, "0");
            const isActive = mod.id === activeModId;
            return `<button type="button" class="lp-mod-btn${isActive ? " active" : ""}" data-mod-id="${escapeHtml(mod.id)}">
              <span class="lp-mod-num">${num}</span>
              <span>${escapeHtml(mod.title)}</span>
            </button>`;
          })
          .join("");

        return `<div class="lp-unit-group${isCollapsed ? " collapsed" : ""}" data-unit="${escapeHtml(group.unit)}">
          <button type="button" class="lp-unit-toggle" data-toggle-unit="${escapeHtml(group.unit)}" aria-expanded="${!isCollapsed}">
            <span class="lp-unit-label">${escapeHtml(group.unit)}</span>
            <span class="lp-unit-meta">
              <span>${group.items.length}</span>
              <i class="fa fa-chevron-down lp-unit-chev" aria-hidden="true"></i>
            </span>
          </button>
          <div class="lp-unit-list">${itemsHtml}</div>
        </div>`;
      })
      .join("");
  }

  function renderCatalog() {
    state.view = "catalog";
    setSidebarOpen(false, false);
    setDrawerVisible(false);
    syncHash();
    document.title = "GlobalX Learn | Engineering Curriculum & Documentation";

    const catalog = getCatalog();
    const q = state.catalogQuery.trim().toLowerCase();

    const filtered = catalog
      .map((course) => {
        if (!q) return { course, matchedModules: [] };
        const courseHit =
          course.title.toLowerCase().includes(q) ||
          course.id.toLowerCase().includes(q);
        const modHits = course.modules.filter(
          (m) => m.title.toLowerCase().includes(q) || m.unit.toLowerCase().includes(q)
        );
        if (!courseHit && modHits.length === 0) return null;
        return { course, matchedModules: modHits };
      })
      .filter(Boolean);

    const cardsHtml = filtered.length
      ? `<div class="lp-courses-grid">
          ${filtered
        .map(({ course, matchedModules }) => {
          const targetMod =
            matchedModules.length === 1
              ? matchedModules[0].id
              : (course.modules[0] && course.modules[0].id) || "";

          const matchHint =
            q && matchedModules.length
              ? `<div style="font-size:12px; color:var(--text-secondary); margin-bottom:14px;">Matches: ${escapeHtml(
                matchedModules.slice(0, 2).map((m) => m.title).join(" · ")
              )}${matchedModules.length > 2 ? ` +${matchedModules.length - 2}` : ""}</div>`
              : "";

          return `<button type="button" class="lp-course-card" data-open-course="${escapeHtml(course.id)}" data-target-mod="${escapeHtml(targetMod)}">
                <div>
                  <div class="lp-course-top">
                    <span class="lp-course-icon"><i class="fa ${escapeHtml(course.icon)}" aria-hidden="true"></i></span>
                    <span class="lp-course-count">${course.moduleCount} Modules</span>
                  </div>
                  <h2 class="lp-course-title">${escapeHtml(course.title)}</h2>
                  ${matchHint}
                </div>
                <div class="lp-course-foot">
                  <span class="lp-course-cta">Open Track <i class="fa fa-arrow-right" aria-hidden="true"></i></span>
                </div>
              </button>`;
        })
        .join("")}
        </div>`
      : `<div class="lp-empty">
          <p>No tracks or modules matched "${escapeHtml(state.catalogQuery)}".</p>
          <button type="button" class="lp-btn-ghost" id="lpResetSearch">Reset Search</button>
        </div>`;

    root.innerHTML = `<main class="lp-catalog-container">
      <section class="lp-catalog-header">
        <h1>All Courses</h1>
        <p>Learn real engineering and industrial quick concept by GlobalX curriculum.</p>
      </section>
      ${cardsHtml}
    </main>`;
  }

  function renderLoadingCourse(catalogEntry) {
    state.view = "course";
    setDrawerVisible(false);
    root.innerHTML = `<main class="lp-catalog-container">
      <div class="lp-empty" style="max-width:480px; margin:48px auto;">
        <p style="margin-bottom:6px;">Loading <strong>${escapeHtml(catalogEntry.title)}</strong></p>
        <p style="font-size:0.85rem; margin-bottom:0; color:var(--text-secondary);">${catalogEntry.moduleCount} modules</p>
      </div>
    </main>`;
  }

  function renderLoadError(courseId, errMsg) {
    root.innerHTML = `<main class="lp-catalog-container">
      <div class="lp-empty" style="max-width:500px; margin:48px auto;">
        <p>${escapeHtml(errMsg)}</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="lp-btn-ghost" data-retry-course="${escapeHtml(courseId)}">Retry</button>
          <button type="button" class="lp-btn-ghost" data-go-catalog="true">All Courses</button>
        </div>
      </div>
    </main>`;
  }

  function wrapSvgText(text, maxChars) {
    const clean = String(text == null ? "" : text).trim();
    if (!clean) return [""];
    if (clean.length <= maxChars) return [clean];
    const words = clean.split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      if (!cur) {
        cur = w;
      } else if (cur.length + 1 + w.length <= maxChars) {
        cur += " " + w;
      } else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    if (lines.length <= 2) return lines;
    // Merge cleanly into 2 balanced lines if more than 2 wrapped chunks
    const mid = Math.ceil(clean.length / 2);
    let splitAt = clean.lastIndexOf(" ", mid);
    if (splitAt <= 0) splitAt = clean.indexOf(" ", mid);
    if (splitAt > 0) {
      return [clean.slice(0, splitAt).trim(), clean.slice(splitAt + 1).trim()];
    }
    return [lines[0], lines.slice(1).join(" ")];
  }

  function renderDiagramHtml(d) {
    if (!d || typeof d !== "object") return "";
    const uid = "dg" + Math.random().toString(36).slice(2, 8);
    let svgInner = "";
    let vb = "0 0 720 200";

    if (d.type === "flow" && Array.isArray(d.steps) && d.steps.length) {
      const steps = d.steps;
      const n = steps.length;
      const perRow = n <= 4 ? n : Math.ceil(n / 2);
      const rows = Math.ceil(n / perRow);

      let maxTitleLen = 12;
      let maxSubLen = 14;
      let needs2Lines = false;
      const wrapped = steps.map((st) => {
        const tLines = wrapSvgText(st.label, 19);
        const sLines = st.sub ? wrapSvgText(st.sub, 21) : [];
        if (tLines.length > 1 || sLines.length > 1) needs2Lines = true;
        tLines.forEach((ln) => { maxTitleLen = Math.max(maxTitleLen, ln.length); });
        sLines.forEach((ln) => { maxSubLen = Math.max(maxSubLen, ln.length); });
        return { ...st, tLines, sLines };
      });

      const boxW = Math.max(172, Math.min(248, Math.round(Math.max(maxTitleLen * 8.4, maxSubLen * 7.2) + 34)));
      const boxH = needs2Lines ? 78 : 64;
      const gapX = 34;
      const gapY = 38;
      const padX = 22;
      const padY = d.loopBack ? 60 : 22;
      const w = padX * 2 + perRow * boxW + (perRow - 1) * gapX;
      const h = padY + rows * boxH + (rows - 1) * gapY + 26;
      vb = `0 0 ${w} ${h}`;

      const defs = `<defs>
        <marker id="${uid}-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" class="vp-arrow"/></marker>
        <marker id="${uid}-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" class="vp-arrow-hi"/></marker>
      </defs>`;

      const parts = [defs];
      const centers = [];

      wrapped.forEach((st, idx) => {
        const r = Math.floor(idx / perRow);
        const c = idx % perRow;
        const x = padX + c * (boxW + gapX);
        const y = padY + r * (boxH + gapY);
        const cx = x + boxW / 2;
        centers.push({ x, y, cx, cy: y + boxH / 2 });

        const cls = st.highlight ? "vp-box-hi" : "vp-box";
        parts.push(`<rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="8" class="${cls}"/>`);

        // Vertical centering inside box for 1-2 title lines + 0-2 sub lines
        const totalLines = st.tLines.length + st.sLines.length;
        let curY = y + (boxH - (totalLines * 15 - 3)) / 2 + 11;
        st.tLines.forEach((ln) => {
          parts.push(`<text x="${cx}" y="${curY.toFixed(1)}" text-anchor="middle" class="vp-title">${escapeHtml(ln)}</text>`);
          curY += 15;
        });
        st.sLines.forEach((ln) => {
          parts.push(`<text x="${cx}" y="${(curY + 1).toFixed(1)}" text-anchor="middle" class="vp-sub">${escapeHtml(ln)}</text>`);
          curY += 14;
        });

        if (idx < n - 1) {
          const nextR = Math.floor((idx + 1) / perRow);
          if (nextR === r) {
            const x1 = x + boxW + 2;
            const x2 = x + boxW + gapX - 3;
            const cy = y + boxH / 2;
            const hi = st.highlight || steps[idx + 1].highlight;
            parts.push(
              `<line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" class="${hi ? "vp-edge-hi" : "vp-edge"}" marker-end="url(#${uid}-${hi ? "ah" : "a"})"/>`
            );
          } else {
            const x1 = cx;
            const y1 = y + boxH + 2;
            const x2 = padX + boxW / 2;
            const y2 = padY + nextR * (boxH + gapY) - 3;
            const midY = (y1 + y2) / 2;
            parts.push(
              `<path d="M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}" class="vp-edge" marker-end="url(#${uid}-a)"/>`
            );
          }
        }
      });

      if (d.loopBack && n >= 2 && rows === 1) {
        const last = centers[n - 1];
        const first = centers[0];
        parts.push(
          `<text x="${w / 2}" y="17" text-anchor="middle" class="vp-sub">${escapeHtml(d.loopBack)}</text>`
        );
        parts.push(
          `<path d="M ${last.cx} ${last.y - 2} Q ${w / 2} 22 ${first.cx} ${first.y - 3}" class="vp-edge-hi" stroke-dasharray="4 3" marker-end="url(#${uid}-ah)"/>`
        );
      }

      svgInner = parts.join("");
    } else if (d.type === "graph" && Array.isArray(d.nodes) && Array.isArray(d.edges)) {
      const baseW = d.width || 680;
      const baseH = d.height || 230;
      let maxNodeLen = 0;
      d.nodes.forEach((nd) => {
        maxNodeLen = Math.max(maxNodeLen, String(nd.label || nd.id).length);
      });
      const r = Math.max(d.nodeRadius || 25, Math.min(35, maxNodeLen >= 7 ? 33 : maxNodeLen >= 5 ? 29 : 25));

      // Compute safe bounding margins so circles and subtitles never get clipped
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      d.nodes.forEach((nd) => {
        const subHalf = nd.sub ? Math.max(r, Math.ceil(String(nd.sub).length * 3.6)) : r;
        minX = Math.min(minX, nd.x - subHalf - 16);
        maxX = Math.max(maxX, nd.x + subHalf + 16);
        minY = Math.min(minY, nd.y - r - 14);
        maxY = Math.max(maxY, nd.y + r + (nd.sub ? 26 : 14));
      });
      const vbX = Math.min(0, Math.floor(minX));
      const vbY = Math.min(0, Math.floor(minY));
      const vbW = Math.max(baseW, Math.ceil(maxX)) - vbX;
      const vbH = Math.max(baseH, Math.ceil(maxY)) - vbY;
      vb = `${vbX} ${vbY} ${vbW} ${vbH}`;

      const byId = {};
      d.nodes.forEach((nd) => {
        byId[nd.id] = nd;
      });

      const parts = [
        `<defs>
          <marker id="${uid}-ga" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" class="vp-arrow"/></marker>
          <marker id="${uid}-gah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" class="vp-arrow-hi"/></marker>
        </defs>`,
      ];

      const placedPills = [];

      d.edges.forEach((ed) => {
        const a = byId[ed.from];
        const b = byId[ed.to];
        if (!a || !b) return;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const x1 = a.x + ux * (r + 2);
        const y1 = a.y + uy * (r + 2);
        const x2 = b.x - ux * (r + (ed.directed ? 5 : 2));
        const y2 = b.y - uy * (r + (ed.directed ? 5 : 2));
        const cls = ed.highlight ? "vp-edge-hi" : "vp-edge";
        const mk = ed.directed ? ` marker-end="url(#${uid}-${ed.highlight ? "gah" : "ga"})"` : "";
        const dash = ed.dashed ? ` stroke-dasharray="4 3"` : "";
        parts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${cls}"${dash}${mk}/>`);

        if (ed.weight !== undefined && ed.weight !== null && String(ed.weight) !== "") {
          const wStr = String(ed.weight);
          const pillW = Math.max(24, Math.round(wStr.length * 7.2 + 12));
          let mx = (a.x + b.x) / 2;
          let my = (a.y + b.y) / 2;
          // Nudge pill orthogonally if another edge weight sits nearby
          for (const prev of placedPills) {
            if (Math.abs(mx - prev.x) < (pillW + prev.w) / 2 + 4 && Math.abs(my - prev.y) < 18) {
              mx += -uy * 16;
              my += ux * 16;
            }
          }
          placedPills.push({ x: mx, y: my, w: pillW });
          parts.push(`<rect x="${(mx - pillW / 2).toFixed(1)}" y="${(my - 9).toFixed(1)}" width="${pillW}" height="18" rx="4" class="vp-weight-bg"/>`);
          parts.push(`<text x="${mx.toFixed(1)}" y="${(my + 3.5).toFixed(1)}" text-anchor="middle" class="vp-weight-txt">${escapeHtml(wStr)}</text>`);
        }
      });

      d.nodes.forEach((nd) => {
        const cls = nd.highlight ? "vp-box-hi" : "vp-box";
        const lbl = String(nd.label || nd.id);
        const fontStyle = lbl.length >= 7 ? ' style="font-size:10.5px"' : lbl.length >= 5 ? ' style="font-size:11.5px"' : "";
        parts.push(`<circle cx="${nd.x}" cy="${nd.y}" r="${r}" class="${cls}"/>`);
        parts.push(`<text x="${nd.x}" y="${nd.y + 4}" text-anchor="middle" class="vp-title"${fontStyle}>${escapeHtml(lbl)}</text>`);
        if (nd.sub) {
          parts.push(`<text x="${nd.x}" y="${nd.y + r + 15}" text-anchor="middle" class="vp-sub">${escapeHtml(nd.sub)}</text>`);
        }
      });

      svgInner = parts.join("");
    } else if (d.type === "layers" && Array.isArray(d.tiers) && d.tiers.length) {
      const pad = 16;
      const gapY = 18;
      let maxNameLen = 14;
      let maxItemLen = 14;
      let maxCols = 1;
      let needsTall = false;

      const prepared = d.tiers.map((tier) => {
        const nameLines = wrapSvgText(tier.name, 24);
        if (nameLines.length > 1) needsTall = true;
        nameLines.forEach((ln) => { maxNameLen = Math.max(maxNameLen, ln.length); });
        const rawItems = Array.isArray(tier.items) ? tier.items : [];
        maxCols = Math.max(maxCols, rawItems.length);
        const itemsWrapped = rawItems.map((it) => {
          const lines = wrapSvgText(it, 24);
          if (lines.length > 1) needsTall = true;
          lines.forEach((ln) => { maxItemLen = Math.max(maxItemLen, ln.length); });
          return lines;
        });
        return { ...tier, nameLines, itemsWrapped };
      });

      const leftW = Math.max(195, Math.min(265, Math.round(maxNameLen * 8.4 + 32)));
      const minBoxW = Math.max(155, Math.round(maxItemLen * 7.2 + 28));
      const w = Math.max(740, pad * 2 + leftW + 16 + maxCols * minBoxW + (maxCols - 1) * 12 + 16);
      const tierH = needsTall ? 72 : 58;
      const h = pad * 2 + prepared.length * tierH + (prepared.length - 1) * gapY;
      vb = `0 0 ${w} ${h}`;

      const parts = [
        `<defs><marker id="${uid}-la" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" class="vp-arrow"/></marker></defs>`,
      ];

      prepared.forEach((tier, idx) => {
        const y = pad + idx * (tierH + gapY);
        const cls = tier.highlight ? "vp-tier-hi" : "vp-tier";
        parts.push(`<rect x="${pad}" y="${y}" width="${w - pad * 2}" height="${tierH}" rx="8" class="${cls}"/>`);

        let ty = y + (tierH - (tier.nameLines.length * 15 - 3)) / 2 + 11;
        tier.nameLines.forEach((ln) => {
          parts.push(`<text x="${pad + 14}" y="${ty.toFixed(1)}" class="vp-title">${escapeHtml(ln)}</text>`);
          ty += 15;
        });

        const items = tier.itemsWrapped;
        const rightStart = leftW + 14;
        const avail = w - pad * 2 - rightStart - 12;
        const itemW = items.length ? Math.floor((avail - (items.length - 1) * 10) / items.length) : 0;
        const innerBoxH = tierH - 18;

        items.forEach((lines, j) => {
          const ix = pad + rightStart + j * (itemW + 10);
          const iy = y + 9;
          parts.push(`<rect x="${ix}" y="${iy}" width="${itemW}" height="${innerBoxH}" rx="6" class="${tier.highlight ? "vp-box-hi" : "vp-box"}"/>`);
          let ly = iy + (innerBoxH - (lines.length * 13 - 2)) / 2 + 9;
          lines.forEach((ln) => {
            parts.push(`<text x="${ix + itemW / 2}" y="${ly.toFixed(1)}" text-anchor="middle" class="vp-sub">${escapeHtml(ln)}</text>`);
            ly += 13;
          });
        });

        if (idx < prepared.length - 1) {
          const cx = w / 2;
          parts.push(
            `<line x1="${cx}" y1="${y + tierH + 1}" x2="${cx}" y2="${y + tierH + gapY - 3}" class="vp-edge" marker-end="url(#${uid}-la)"/>`
          );
        }
      });

      svgInner = parts.join("");
    } else if (d.type === "curve" && Array.isArray(d.series) && d.series.length) {
      const w = 740;
      const left = 68;
      const right = 708;
      const pw = right - left;

      // Dynamic multi-row legend layout so labels never collide or overflow horizontally
      const legendItems = [];
      let lx = left + 4;
      let legendRows = 1;
      d.series.forEach((s) => {
        const lbl = String(s.label || "");
        const itemW = Math.round(lbl.length * 7.2 + 40);
        if (lx > left + 4 && lx + itemW > right) {
          lx = left + 4;
          legendRows++;
        }
        legendItems.push({ x: lx, row: legendRows - 1, color: s.color || "#34D399", label: lbl });
        lx += itemW;
      });

      const top = 16 + legendRows * 24 + 10;
      const ph = 176;
      const bottom = top + ph;
      const h = bottom + 44;
      vb = `0 0 ${w} ${h}`;

      const parts = [];
      for (let g = 0; g <= 4; g++) {
        const gy = top + (ph * g) / 4;
        parts.push(`<line x1="${left}" y1="${gy}" x2="${right}" y2="${gy}" class="vp-grid"/>`);
      }
      parts.push(`<line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}" class="vp-edge"/>`);
      parts.push(`<line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" class="vp-edge"/>`);
      if (d.xLabel) {
        parts.push(`<text x="${(left + right) / 2}" y="${bottom + 26}" text-anchor="middle" class="vp-sub">${escapeHtml(d.xLabel)}</text>`);
      }
      if (d.yLabel) {
        const yText = String(d.yLabel).length > 26 ? String(d.yLabel).slice(0, 24) + ".." : String(d.yLabel);
        parts.push(`<text x="22" y="${(top + bottom) / 2}" text-anchor="middle" transform="rotate(-90 22 ${(top + bottom) / 2})" class="vp-sub">${escapeHtml(yText)}</text>`);
      }

      d.series.forEach((s) => {
        const pts = (s.points || [])
          .map(([px, py]) => {
            const sx = left + (px / 100) * pw;
            const sy = bottom - (py / 100) * ph;
            return `${sx.toFixed(1)},${sy.toFixed(1)}`;
          })
          .join(" L ");
        if (pts) {
          parts.push(
            `<path d="M ${pts}" fill="none" stroke="${escapeHtml(s.color || "#34D399")}" stroke-width="2.4" stroke-linecap="round"/>`
          );
        }
      });

      legendItems.forEach((li) => {
        const ly = 16 + li.row * 22;
        parts.push(`<circle cx="${li.x}" cy="${ly}" r="4.5" fill="${escapeHtml(li.color)}"/>`);
        parts.push(`<text x="${li.x + 10}" y="${ly + 3.5}" class="vp-sub">${escapeHtml(li.label)}</text>`);
      });

      svgInner = parts.join("");
    }

    if (!svgInner) return "";
    return `<div class="lp-visual">
      <div class="lp-visual-head">
        <span>${escapeHtml(d.title || "Architecture Diagram")}</span>
        <span class="lp-visual-tag">${escapeHtml(d.kind || d.type)}</span>
      </div>
      <div class="lp-visual-body">
        <svg viewBox="${vb}" role="img" aria-label="${escapeHtml(d.title || "Technical diagram")}">${svgInner}</svg>
      </div>
    </div>`;
  }

  function renderTableHtml(tbl) {
    if (!tbl || !Array.isArray(tbl.headers) || !Array.isArray(tbl.rows)) return "";
    const ths = tbl.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
    const trs = tbl.rows
      .map(
        (row) =>
          `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`
      )
      .join("");
    return `<div class="lp-table-wrap">
      <table class="lp-table">
        <thead><tr>${ths}</tr></thead>
        <tbody>${trs}</tbody>
      </table>
    </div>`;
  }

  function renderSectionsHtml(sections) {
    return (sections || [])
      .map((sec, sIdx) => {
        const pointsHtml =
          Array.isArray(sec.points) && sec.points.length
            ? `<ul class="lp-points">
                ${sec.points
              .map(
                (pt) =>
                  `<li><strong>${escapeHtml(pt.label)}</strong>${escapeHtml(pt.desc)}</li>`
              )
              .join("")}
              </ul>`
            : "";

        const diagramHtml = sec.diagram ? renderDiagramHtml(sec.diagram) : "";
        const tableHtml = sec.table ? renderTableHtml(sec.table) : "";

        const codeHtml = sec.code
          ? `<div class="lp-code-block">
              <div class="lp-code-head">
                <span>${escapeHtml(sec.codeTitle || sec.codeLang || "example")}</span>
                <button type="button" class="lp-copy-btn" data-copy-idx="${sIdx}">
                  <i class="fa fa-copy" aria-hidden="true"></i>
                  <span>Copy</span>
                </button>
              </div>
              <pre class="lp-code-pre"><code id="lpCodeSrc-${sIdx}">${highlightCode(sec.code, sec.codeLang)}</code></pre>
            </div>`
          : "";

        const noteHtml = sec.note
          ? `<div class="lp-note"><strong>Engineering Note:</strong> ${escapeHtml(sec.note)}</div>`
          : "";

        return `<section class="lp-section">
          <h2>${escapeHtml(sec.heading)}</h2>
          <p>${escapeHtml(sec.body)}</p>
          ${diagramHtml}
          ${pointsHtml}
          ${tableHtml}
          ${codeHtml}
          ${noteHtml}
        </section>`;
      })
      .join("");
  }

  function renderCourseWorkspace(course) {
    state.view = "course";
    state.courseId = course.id;
    setDrawerVisible(true);

    let modIdx = course.modules.findIndex((m) => m.id === state.moduleId);
    if (modIdx < 0) modIdx = 0;
    const activeMod = course.modules[modIdx];
    state.moduleId = activeMod.id;
    syncHash();
    document.title = `${activeMod.title} — ${course.title} | GlobalX Learn`;

    const totalCount = course.modules.length;
    const prevMod = modIdx > 0 ? course.modules[modIdx - 1] : null;
    const nextMod = modIdx < totalCount - 1 ? course.modules[modIdx + 1] : null;

    const pagerHtml = `<nav class="lp-pager" aria-label="Module Navigation">
      ${prevMod
        ? `<button type="button" class="lp-pager-btn" data-mod-id="${escapeHtml(prevMod.id)}">
              <span class="lp-pager-lbl"><i class="fa fa-arrow-left" aria-hidden="true"></i> Previous</span>
              <span class="lp-pager-name">${escapeHtml(prevMod.title)}</span>
            </button>`
        : `<div></div>`
      }
      ${nextMod
        ? `<button type="button" class="lp-pager-btn next" data-mod-id="${escapeHtml(nextMod.id)}">
              <span class="lp-pager-lbl">Next <i class="fa fa-arrow-right" aria-hidden="true"></i></span>
              <span class="lp-pager-name">${escapeHtml(nextMod.title)}</span>
            </button>`
        : `<button type="button" class="lp-pager-btn next" data-go-catalog="true">
              <span class="lp-pager-lbl">End of Track <i class="fa fa-arrow-up-right-from-square" aria-hidden="true"></i></span>
              <span class="lp-pager-name">All Tracks</span>
            </button>`
      }
    </nav>`;

    root.innerHTML = `<div class="lp-backdrop${state.sidebarOpen ? " show" : ""}" id="lpBackdrop"></div>
    <div class="lp-workspace">
      <aside class="lp-sidebar${state.sidebarOpen ? " open" : ""}" id="lpSidebar" aria-label="Course Modules">
        <div class="lp-sidebar-top">
          <button type="button" class="lp-back-btn" data-go-catalog="true">
            <i class="fa fa-arrow-left" aria-hidden="true"></i>
            <span>All Courses</span>
          </button>
          <button type="button" class="lp-sidebar-close" id="lpSidebarClose" aria-label="Close sidebar">
            <i class="fa fa-times" aria-hidden="true"></i>
          </button>
        </div>

        <div class="lp-sidebar-course">
          <h2 class="lp-sidebar-course-title">${escapeHtml(course.title)}</h2>
          <div class="lp-sidebar-prog">
            <span>${totalCount} Modules</span>
          </div>
          <div class="lp-mod-filter-wrap" style="margin-top:10px; margin-bottom:0;">
            <i class="fa fa-filter" aria-hidden="true"></i>
            <input type="search" id="lpModFilterInput" class="lp-mod-filter-input"
              placeholder="Filter modules..." aria-label="Filter modules inside course"
              value="${escapeHtml(state.moduleFilter)}">
          </div>
        </div>

        <nav class="lp-sidebar-nav" id="lpSidebarNav">
          ${buildSidebarUnitsHtml(course, activeMod.id, state.moduleFilter)}
        </nav>
      </aside>

      <main class="lp-reader" id="lpReader">
        <article class="lp-reader-inner">
          <div class="lp-mod-meta-bar">
            <span class="lp-mod-step">Module ${modIdx + 1} of ${totalCount} · ${escapeHtml(activeMod.unit)} · ${escapeHtml(activeMod.duration)}</span>
          </div>

          <header class="lp-mod-header">
            <h1>${escapeHtml(activeMod.title)}</h1>
            <p>${escapeHtml(activeMod.intro)}</p>
          </header>

          ${renderSectionsHtml(activeMod.sections)}
          ${pagerHtml}
        </article>
      </main>
    </div>`;

    const activeBtn = root.querySelector(".lp-mod-btn.active");
    if (activeBtn && activeBtn.offsetParent !== null && typeof activeBtn.scrollIntoView === "function") {
      activeBtn.scrollIntoView({ block: "nearest" });
    }
  }

  async function openCourse(courseId, moduleId) {
    const catalogEntry = findCatalogCourse(courseId);
    if (!catalogEntry) {
      renderCatalog();
      return;
    }

    const targetModId =
      moduleId || (catalogEntry.modules[0] && catalogEntry.modules[0].id);

    state.courseId = courseId;
    state.moduleId = targetModId;
    state.moduleFilter = "";
    setSidebarOpen(false, false);

    const cached = getLoadedCourse(courseId);
    if (cached) {
      renderCourseWorkspace(cached);
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    renderLoadingCourse(catalogEntry);
    try {
      const bundle = await loadCourseBundle(courseId);
      if (state.view === "course" && state.courseId === courseId) {
        renderCourseWorkspace(bundle);
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    } catch (err) {
      if (state.view === "course" && state.courseId === courseId) {
        renderLoadError(courseId, err.message || "Unable to load track data.");
      }
    }
  }

  function updateSidebarFilterOnly(course) {
    const nav = document.getElementById("lpSidebarNav");
    if (!nav || !course) return;
    nav.innerHTML = buildSidebarUnitsHtml(course, state.moduleId, state.moduleFilter);
  }

  brandBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setSidebarOpen(false, false);
      state.catalogQuery = "";
      state.moduleFilter = "";
      if (searchInput) searchInput.value = "";
      renderCatalog();
      window.scrollTo({ top: 0, behavior: "auto" });
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      setSidebarOpen(false, false);
      state.catalogQuery = searchInput.value || "";
      renderCatalog();
    });
  }

  if (drawerBtn) {
    drawerBtn.addEventListener("click", () => {
      setSidebarOpen(!state.sidebarOpen, true);
    });
  }

  document.addEventListener(
    "touchmove",
    (e) => {
      if (state.sidebarOpen && (!e.target || !e.target.closest("#lpSidebarNav"))) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  window.addEventListener("resize", () => {
    if (state.sidebarOpen && window.innerWidth >= 992) {
      setSidebarOpen(false, true);
    }
  });

  root.addEventListener("click", (e) => {
    const goCatalogEl = e.target.closest("[data-go-catalog]");
    if (goCatalogEl) {
      setSidebarOpen(false, false);
      state.moduleFilter = "";
      renderCatalog();
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (e.target.closest("#lpResetSearch")) {
      state.catalogQuery = "";
      if (searchInput) searchInput.value = "";
      renderCatalog();
      return;
    }

    if (e.target.closest("#lpClearModFilter")) {
      state.moduleFilter = "";
      const mf = document.getElementById("lpModFilterInput");
      if (mf) {
        mf.value = "";
        mf.focus();
      }
      updateSidebarFilterOnly(getLoadedCourse(state.courseId));
      return;
    }

    const retryBtn = e.target.closest("[data-retry-course]");
    if (retryBtn) {
      openCourse(retryBtn.getAttribute("data-retry-course"), state.moduleId);
      return;
    }

    const courseCard = e.target.closest("[data-open-course]");
    if (courseCard) {
      openCourse(
        courseCard.getAttribute("data-open-course"),
        courseCard.getAttribute("data-target-mod") || null
      );
      return;
    }

    if (e.target.closest("#lpSidebarClose") || e.target.closest("#lpBackdrop")) {
      setSidebarOpen(false, true);
      return;
    }

    const unitToggle = e.target.closest("[data-toggle-unit]");
    if (unitToggle) {
      const unitName = unitToggle.getAttribute("data-toggle-unit");
      const key = `${state.courseId}::${unitName}`;
      const groupEl = unitToggle.closest(".lp-unit-group");
      const currentlyCollapsed = groupEl ? groupEl.classList.contains("collapsed") : false;
      const nextCollapsed = !currentlyCollapsed;
      collapsedUnits[key] = nextCollapsed;
      if (groupEl) groupEl.classList.toggle("collapsed", nextCollapsed);
      unitToggle.setAttribute("aria-expanded", String(!nextCollapsed));
      return;
    }

    const modBtn = e.target.closest("[data-mod-id]");
    if (modBtn) {
      const nextId = modBtn.getAttribute("data-mod-id");
      const course = getLoadedCourse(state.courseId);
      if (course && nextId) {
        state.moduleId = nextId;
        setSidebarOpen(false, false);
        const mod = course.modules.find((m) => m.id === nextId);
        if (mod) {
          collapsedUnits[`${course.id}::${mod.unit}`] = false;
        }
        renderCourseWorkspace(course);
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      return;
    }

    const copyBtn = e.target.closest("[data-copy-idx]");
    if (copyBtn) {
      const idx = copyBtn.getAttribute("data-copy-idx");
      const codeEl = document.getElementById(`lpCodeSrc-${idx}`);
      if (!codeEl) return;
      const text = codeEl.textContent || "";
      const finishCopy = () => {
        const spanEl = copyBtn.querySelector("span");
        if (spanEl) {
          spanEl.textContent = "Copied";
          setTimeout(() => {
            spanEl.textContent = "Copy";
          }, 1500);
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(finishCopy).catch(() => { });
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          finishCopy();
        } catch (_) { }
        document.body.removeChild(ta);
      }
    }
  });

  root.addEventListener("input", (e) => {
    if (e.target && e.target.id === "lpModFilterInput") {
      state.moduleFilter = e.target.value || "";
      updateSidebarFilterOnly(getLoadedCourse(state.courseId));
    }
  });

  window.addEventListener("hashchange", () => {
    const parsed = parseHash();
    if (!parsed) {
      renderCatalog();
    } else if (parsed.courseId !== state.courseId || parsed.moduleId !== state.moduleId) {
      openCourse(parsed.courseId, parsed.moduleId);
    }
  });

  const initial = parseHash();
  if (initial) {
    openCourse(initial.courseId, initial.moduleId);
  } else {
    renderCatalog();
  }
})();
