(function () {
  "use strict";

  const STORAGE_KEY = "globalx-lang";
  const DEFAULT_LANG = "en";

  const LANGUAGES = [
    {
      code: "en",
      name: "English",
      search: "english en uk us",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="18" rx="2" fill="#012169"/><path d="M0 0L24 18M24 0L0 18" stroke="#FFF" stroke-width="3"/><path d="M0 0L24 18M24 0L0 18" stroke="#C8102E" stroke-width="1.5"/><path d="M12 0V18M0 9H24" stroke="#FFF" stroke-width="5"/><path d="M12 0V18M0 9H24" stroke="#C8102E" stroke-width="2.6"/></svg>',
    },
    {
      code: "hi",
      name: "हिन्दी",
      search: "hindi हिन्दी hi india भारत",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="6" fill="#FF9933"/><rect y="6" width="24" height="6" fill="#FFF"/><rect y="12" width="24" height="6" fill="#138808"/><circle cx="12" cy="9" r="2.1" fill="none" stroke="#000080" stroke-width="0.9"/></svg>',
    },
    {
      code: "ur",
      name: "اردو",
      search: "urdu ur اردو",
      rtl: true,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="18" fill="#01411C"/><rect width="6.5" height="18" fill="#FFF"/><circle cx="15.5" cy="9" r="4.2" fill="#FFF"/><circle cx="17" cy="8.2" r="3.5" fill="#01411C"/></svg>',
    },
    {
      code: "ar",
      name: "العربية",
      search: "arabic العربية ar",
      rtl: true,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="6" fill="#CE1126"/><rect y="6" width="24" height="6" fill="#FFF"/><rect y="12" width="24" height="6" fill="#000"/><circle cx="12" cy="9" r="1.4" fill="#C09300"/></svg>',
    },
    {
      code: "de",
      name: "Deutsch",
      search: "german deutsch de",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="6" fill="#000"/><rect y="6" width="24" height="6" fill="#DD0000"/><rect y="12" width="24" height="6" fill="#FFCE00"/></svg>',
    },
    {
      code: "es",
      name: "Español",
      search: "spanish espanol español es",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="18" fill="#AA151B"/><rect y="4.5" width="24" height="9" fill="#F1BF00"/></svg>',
    },
    {
      code: "fr",
      name: "Français",
      search: "french francais français fr",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="8" height="18" fill="#002395"/><rect x="8" width="8" height="18" fill="#FFF"/><rect x="16" width="8" height="18" fill="#ED2939"/></svg>',
    },
    {
      code: "it",
      name: "Italiano",
      search: "italian italiano it",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="8" height="18" fill="#009246"/><rect x="8" width="8" height="18" fill="#FFF"/><rect x="16" width="8" height="18" fill="#CE2B37"/></svg>',
    },
    {
      code: "nl",
      name: "Nederlands",
      search: "dutch nederlands nl netherlands",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="6" fill="#AE1C28"/><rect y="6" width="24" height="6" fill="#FFF"/><rect y="12" width="24" height="6" fill="#21468B"/></svg>',
    },
    {
      code: "pl",
      name: "Polski",
      search: "polish polski pl poland",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="9" fill="#FFF"/><rect y="9" width="24" height="9" fill="#DC143C"/></svg>',
    },
    {
      code: "pt",
      name: "Português",
      search: "portuguese portugues português pt brazil",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="18" fill="#009B3A"/><polygon points="12,2 22,9 12,16 2,9" fill="#FEDF00"/><circle cx="12" cy="9" r="3.4" fill="#002776"/></svg>',
    },
    {
      code: "ru",
      name: "Русский",
      search: "russian russkiy ru русский",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="6" fill="#FFF"/><rect y="6" width="24" height="6" fill="#0039A6"/><rect y="12" width="24" height="6" fill="#D52B1E"/></svg>',
    },
    {
      code: "sv",
      name: "Svenska",
      search: "swedish svenska sv sweden",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="18" fill="#006AA7"/><rect x="7" width="3.5" height="18" fill="#FECC00"/><rect y="7.2" width="24" height="3.6" fill="#FECC00"/></svg>',
    },
    {
      code: "uk",
      name: "Українська",
      search: "ukrainian ukrainian ukraine uk Українська",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="9" fill="#005BBB"/><rect y="9" width="24" height="9" fill="#FFD500"/></svg>',
    },
    {
      code: "vi",
      name: "Tiếng Việt",
      search: "vietnamese tieng viet vi Tiếng Việt",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="18" fill="#DA251D"/><polygon points="12,3.5 13.5,8 18,8 14.3,10.7 15.7,15 12,12.3 8.3,15 9.7,10.7 6,8 10.5,8" fill="#FFFF00"/></svg>',
    },
    {
      code: "zh",
      name: "简体中文",
      search: "chinese mandarin zh 简体中文 中文",
      rtl: false,
      flagSvg:
        '<svg viewBox="0 0 24 18" class="gx-lang-flag" aria-hidden="true"><rect width="24" height="18" fill="#DE2910"/><polygon points="5,2.5 5.8,5 8.4,5 6.3,6.5 7.1,9 5,7.4 2.9,9 3.7,6.5 1.6,5 4.2,5" fill="#FFDE00"/></svg>',
    },
  ];

  const BY_CODE = {};
  LANGUAGES.forEach((l) => {
    BY_CODE[l.code] = l;
  });

  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "TEXTAREA", "INPUT", "SELECT"]);
  const SKIP_SELECTORS =
    ".notranslate, .gx-lang-wrap, .xai-terminal-body, .xai-prompt-input, .stat-number";

  const textNodeCache = new WeakMap();
  const attrCache = new WeakMap();
  const bundlePromises = {};
  let originalDocTitle = document.title;
  let currentLang = DEFAULT_LANG;
  let applyingTranslation = false;
  let observerTimer = null;

  function getStoredLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved && BY_CODE[saved] ? saved : DEFAULT_LANG;
    } catch (_) {
      return DEFAULT_LANG;
    }
  }

  function saveLang(code) {
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch (_) {}
  }

  function loadLanguageBundle(code) {
    if (code === "en") return Promise.resolve({});
    if (window.GLOBALX_I18N && window.GLOBALX_I18N[code]) {
      return Promise.resolve(window.GLOBALX_I18N[code]);
    }
    if (bundlePromises[code]) return bundlePromises[code];

    bundlePromises[code] = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `js/i18n/${encodeURIComponent(code)}.js?v=1.0`;
      script.async = true;
      script.onload = () => {
        const dict = window.GLOBALX_I18N && window.GLOBALX_I18N[code];
        if (dict) resolve(dict);
        else {
          delete bundlePromises[code];
          reject(new Error(`Language dictionary "${code}" missing.`));
        }
      };
      script.onerror = () => {
        delete bundlePromises[code];
        reject(new Error(`Failed loading js/i18n/${code}.js`));
      };
      document.head.appendChild(script);
    });

    return bundlePromises[code];
  }

  function isSkippedNode(node) {
    let el = node.nodeType === 1 ? node : node.parentElement;
    while (el) {
      if (SKIP_TAGS.has(el.tagName)) return true;
      if (el.matches && el.matches(SKIP_SELECTORS)) return true;
      el = el.parentElement;
    }
    return false;
  }

  function normalizeText(str) {
    return str.replace(/\s+/g, " ").trim();
  }

  function translateText(dict, originalNorm) {
    if (!dict || !originalNorm) return originalNorm;
    if (Object.prototype.hasOwnProperty.call(dict, originalNorm)) {
      return dict[originalNorm];
    }
    return originalNorm;
  }

  function applyDomTranslation(code) {
    const dict = code === "en" ? null : window.GLOBALX_I18N && window.GLOBALX_I18N[code];
    const langMeta = BY_CODE[code] || BY_CODE[DEFAULT_LANG];

    applyingTranslation = true;
    try {
      document.documentElement.lang = code;
      document.documentElement.dir = langMeta.rtl ? "rtl" : "ltr";
      document.documentElement.classList.toggle("gx-rtl", Boolean(langMeta.rtl));

      // Translate document title
      if (!originalDocTitle) originalDocTitle = document.title;
      const titleKey = normalizeText(originalDocTitle);
      document.title = code === "en" ? originalDocTitle : translateText(dict, titleKey);

      // Translate visible text nodes in place without breaking element structure/listeners
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (isSkippedNode(node)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });

      const nodes = [];
      let n;
      while ((n = walker.nextNode())) nodes.push(n);

      for (const textNode of nodes) {
        let info = textNodeCache.get(textNode);
        if (!info) {
          const raw = textNode.nodeValue;
          const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
          const key = normalizeText(m ? m[2] : raw);
          if (!key) continue;
          info = {
            origRaw: raw,
            lead: m ? m[1] : "",
            key,
            trail: m ? m[3] : "",
          };
          textNodeCache.set(textNode, info);
        }

        if (code === "en") {
          if (textNode.nodeValue !== info.origRaw) {
            textNode.nodeValue = info.origRaw;
          }
        } else {
          const translated = translateText(dict, info.key);
          const nextVal = info.lead + translated + info.trail;
          if (textNode.nodeValue !== nextVal) {
            textNode.nodeValue = nextVal;
          }
        }
      }

      // Translate key attributes: placeholder, title, aria-label on visible controls
      const attrEls = document.querySelectorAll("[placeholder], [title], button[aria-label], a[aria-label]");
      for (const el of attrEls) {
        if (el.closest(".gx-lang-wrap") || el.closest(".xai-terminal-window")) {
          // Allow translating .gx-lang-search placeholder separately
          if (!el.classList.contains("gx-lang-search")) continue;
        }
        let savedAttrs = attrCache.get(el);
        if (!savedAttrs) {
          savedAttrs = {};
          ["placeholder", "title", "aria-label"].forEach((attr) => {
            if (el.hasAttribute(attr)) {
              savedAttrs[attr] = normalizeText(el.getAttribute(attr) || "");
            }
          });
          attrCache.set(el, savedAttrs);
        }

        Object.keys(savedAttrs).forEach((attr) => {
          const origKey = savedAttrs[attr];
          if (!origKey) return;
          const next = code === "en" ? origKey : translateText(dict, origKey);
          if (el.getAttribute(attr) !== next) {
            el.setAttribute(attr, next);
          }
        });
      }
    } finally {
      applyingTranslation = false;
    }
  }

  function renderDropdownList(listEl, query) {
    const q = (query || "").trim().toLowerCase();
    const matches = LANGUAGES.filter(
      (l) => !q || l.name.toLowerCase().includes(q) || l.search.toLowerCase().includes(q)
    );

    if (!matches.length) {
      listEl.innerHTML = '<div class="gx-lang-empty">No languages matched</div>';
      return;
    }

    listEl.innerHTML = matches
      .map((l) => {
        const isSelected = l.code === currentLang;
        return `<button type="button" class="gx-lang-option${isSelected ? " is-selected" : ""}" data-lang-pick="${l.code}" role="option" aria-selected="${isSelected}">
          <span class="gx-lang-opt-left">
            ${l.flagSvg}
            <span class="gx-lang-opt-name">${l.name}</span>
          </span>
          <span class="gx-lang-check" aria-hidden="true">${isSelected ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : ""}</span>
        </button>`;
      })
      .join("");
  }

  function syncAllWidgetsUI() {
    const meta = BY_CODE[currentLang] || BY_CODE[DEFAULT_LANG];
    document.querySelectorAll("[data-gx-lang-switcher]").forEach((mount) => {
      const btn = mount.querySelector(".gx-lang-trigger");
      const list = mount.querySelector(".gx-lang-list");
      const search = mount.querySelector(".gx-lang-search");
      if (btn) {
        const flagSlot = btn.querySelector(".gx-lang-trigger-flag");
        const labelSlot = btn.querySelector(".gx-lang-trigger-label");
        const codeSlot = btn.querySelector(".gx-lang-trigger-code");
        if (flagSlot) flagSlot.innerHTML = meta.flagSvg;
        if (labelSlot) labelSlot.textContent = meta.name;
        if (codeSlot) codeSlot.textContent = meta.code.toUpperCase();
      }
      if (list) {
        renderDropdownList(list, search ? search.value : "");
      }
    });
  }

  function closeAllMenus() {
    document.querySelectorAll(".gx-lang-wrap.open").forEach((wrap) => {
      wrap.classList.remove("open");
      const btn = wrap.querySelector(".gx-lang-trigger");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  async function selectLanguage(code) {
    if (!BY_CODE[code]) return;
    currentLang = code;
    saveLang(code);
    syncAllWidgetsUI();

    if (code === "en") {
      applyDomTranslation("en");
      closeAllMenus();
      return;
    }

    try {
      await loadLanguageBundle(code);
      if (currentLang === code) {
        applyDomTranslation(code);
      }
    } catch (err) {
      console.error(err);
    } finally {
      closeAllMenus();
    }
  }

  function mountWidget(mount) {
    if (mount.dataset.gxMounted === "1") return;
    mount.dataset.gxMounted = "1";
    mount.classList.add("gx-lang-wrap");
    const meta = BY_CODE[currentLang] || BY_CODE[DEFAULT_LANG];

    mount.innerHTML = `<button type="button" class="gx-lang-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Language" title="Language">
      <span class="gx-lang-trigger-flag">${meta.flagSvg}</span>
      <span class="gx-lang-trigger-label">${meta.name}</span>
      <span class="gx-lang-trigger-code">${meta.code.toUpperCase()}</span>
      <svg class="gx-lang-chev" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    <div class="gx-lang-menu" role="dialog" aria-label="Choose language">
      <div class="gx-lang-search-wrap">
        <input type="search" class="gx-lang-search" placeholder="Find a language..." autocomplete="off" spellcheck="false" aria-label="Find a language...">
      </div>
      <div class="gx-lang-list" role="listbox"></div>
    </div>`;

    const trigger = mount.querySelector(".gx-lang-trigger");
    const search = mount.querySelector(".gx-lang-search");
    const list = mount.querySelector(".gx-lang-list");

    renderDropdownList(list, "");

    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !mount.classList.contains("open");
      closeAllMenus();
      if (willOpen) {
        mount.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
        if (search) {
          search.value = "";
          renderDropdownList(list, "");
          setTimeout(() => search.focus(), 20);
        }
      }
    });

    if (search) {
      search.addEventListener("click", (e) => e.stopPropagation());
      search.addEventListener("input", () => {
        renderDropdownList(list, search.value);
      });
    }

    list.addEventListener("click", (e) => {
      e.stopPropagation();
      const opt = e.target.closest("[data-lang-pick]");
      if (opt) {
        selectLanguage(opt.getAttribute("data-lang-pick"));
      }
    });
  }

  function init() {
    currentLang = getStoredLang();
    document.querySelectorAll("[data-gx-lang-switcher]").forEach(mountWidget);

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".gx-lang-wrap")) closeAllMenus();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllMenus();
    });

    // Sync cross-tab language changes seamlessly
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        const next = getStoredLang();
        if (next !== currentLang) selectLanguage(next);
      }
    });

    // Observe dynamic route/card renders
    const mo = new MutationObserver(() => {
      if (applyingTranslation || currentLang === "en") return;
      clearTimeout(observerTimer);
      observerTimer = setTimeout(() => {
        if (currentLang !== "en") applyDomTranslation(currentLang);
      }, 45);
    });
    if (document.body) {
      mo.observe(document.body, { childList: true, subtree: true });
    }

    if (currentLang !== "en") {
      selectLanguage(currentLang);
    }
  }

  window.GlobalXTranslatePage = () => {
    if (currentLang !== "en") applyDomTranslation(currentLang);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
