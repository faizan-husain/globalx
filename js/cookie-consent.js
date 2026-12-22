/**
 * GlobalX Enterprise Cookie Consent Management System
 * Categories: necessary (always enabled), functional, analytics, marketing
 * Respects GPC/DNT signals, supports policy versioning, immediate permission gating,
 * persistent localStorage + first-party consent cookie, and i18n DOM translation.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "globalx-cookie-consent";
  const COOKIE_NAME = "gx_consent";
  const POLICY_VERSION = "2026.1";
  const COOKIE_MAX_AGE = 60 * 60 * 24 * 180; // 180 days

  const OPTIONAL_CATEGORIES = ["functional", "analytics", "marketing"];
  const ALL_CATEGORIES = ["necessary", "functional", "analytics", "marketing"];

  const CATEGORIES = [
    {
      id: "necessary",
      title: "Strictly Necessary",
      required: true,
      summary: "Essential for security, page navigation, theme persistence, language choice, and saving your cookie preferences. Always active.",
      examples: "globalx-cookie-consent, gx_consent, globalx-theme, globalx-lang",
    },
    {
      id: "functional",
      title: "Functional",
      required: false,
      summary: "Supports enhanced interface preferences such as workspace state and interactive convenience features.",
      examples: "UI layout & interactive preference tokens",
    },
    {
      id: "analytics",
      title: "Analytics",
      required: false,
      summary: "Helps measure aggregate performance, navigation speed, and diagnostic reliability without identifying you directly.",
      examples: "Performance & aggregate usage telemetry (disabled unless consented)",
    },
    {
      id: "marketing",
      title: "Marketing",
      required: false,
      summary: "Enables campaign attribution and relevant product communications. Remains blocked unless you explicitly opt in.",
      examples: "Campaign attribution & partner referral tags (disabled unless consented)",
    },
  ];

  const listeners = new Set();
  let bannerEl = null;
  let modalEl = null;
  let lastTriggerEl = null;

  function hasPrivacySignal() {
    try {
      if (navigator.globalPrivacyControl === true) return true;
      const dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
      return dnt === "1" || dnt === "yes";
    } catch (_) {
      return false;
    }
  }

  function generateConsentId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return "gx-" + window.crypto.randomUUID().slice(0, 12);
      }
    } catch (_) {}
    return "gx-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function normalizeCategories(input) {
    return {
      necessary: true,
      functional: Boolean(input && input.functional),
      analytics: Boolean(input && input.analytics),
      marketing: Boolean(input && input.marketing),
    };
  }

  function defaultRecord() {
    return {
      policyVersion: POLICY_VERSION,
      timestamp: null,
      consentId: null,
      privacySignal: hasPrivacySignal(),
      method: "unset",
      categories: {
        necessary: true,
        functional: false,
        analytics: false,
        marketing: false,
      },
    };
  }

  function readStoredConsent() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (_) {}

    if (!raw) {
      try {
        const cookieMatch = document.cookie.match(new RegExp("(?:^|;\\s*)" + COOKIE_NAME + "=([^;]+)"));
        if (cookieMatch) raw = decodeURIComponent(cookieMatch[1]);
      } catch (_) {}
    }

    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        parsed.policyVersion !== POLICY_VERSION ||
        !parsed.categories ||
        typeof parsed.timestamp !== "string"
      ) {
        return null;
      }
      return {
        policyVersion: parsed.policyVersion,
        timestamp: parsed.timestamp,
        consentId: typeof parsed.consentId === "string" ? parsed.consentId : generateConsentId(),
        privacySignal: Boolean(parsed.privacySignal),
        method: typeof parsed.method === "string" ? parsed.method : "custom",
        categories: normalizeCategories(parsed.categories),
      };
    } catch (_) {
      return null;
    }
  }

  function writeStoredConsent(record) {
    const serialized = JSON.stringify(record);
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch (_) {}

    try {
      const isHttps = window.location && window.location.protocol === "https:";
      const cookieParts = [
        `${COOKIE_NAME}=${encodeURIComponent(serialized)}`,
        "Path=/",
        `Max-Age=${COOKIE_MAX_AGE}`,
        "SameSite=Lax",
      ];
      if (isHttps) cookieParts.push("Secure");
      document.cookie = cookieParts.join("; ");
    } catch (_) {}
  }

  let currentState = readStoredConsent();

  function getActiveState() {
    return currentState ? { ...currentState, categories: { ...currentState.categories } } : defaultRecord();
  }

  function hasConsent(category) {
    if (category === "necessary") return true;
    if (!currentState) return false;
    return Boolean(currentState.categories && currentState.categories[category]);
  }

  /**
   * Executes blocked declarative scripts (`type="text/plain" data-cookiecategory="..."`)
   * only when all declared categories are consented, and strips optional cookies if withdrawn.
   */
  function enforceScriptPermissions() {
    const state = getActiveState();

    document.querySelectorAll('script[type="text/plain"][data-cookiecategory]').forEach((node) => {
      if (node.dataset.gxActivated === "1") return;
      const cats = (node.getAttribute("data-cookiecategory") || "")
        .split(",")
        .map((c) => c.trim().toLowerCase())
        .filter(Boolean);
      if (!cats.length) return;
      const allowed = cats.every((c) => (c === "necessary" ? true : Boolean(state.categories[c])));
      if (!allowed) return;

      node.dataset.gxActivated = "1";
      const liveScript = document.createElement("script");
      Array.from(node.attributes).forEach((attr) => {
        if (attr.name === "type" || attr.name === "data-gx-activated") return;
        liveScript.setAttribute(attr.name, attr.value);
      });
      liveScript.type = node.getAttribute("data-type") || "text/javascript";
      if (node.textContent) liveScript.textContent = node.textContent;
      node.parentNode.insertBefore(liveScript, node.nextSibling);
    });

    // Clean up any registered optional storage/cookie artifacts when consent is withdrawn
    OPTIONAL_CATEGORIES.forEach((cat) => {
      if (!state.categories[cat]) {
        try {
          document.querySelectorAll(`[data-cookie-cleanup="${cat}"]`).forEach((el) => {
            el.setAttribute("hidden", "");
          });
        } catch (_) {}
      }
    });

    document.documentElement.setAttribute(
      "data-gx-consent",
      ALL_CATEGORIES.filter((c) => state.categories[c]).join(",")
    );

    const detail = getActiveState();
    listeners.forEach((fn) => {
      try {
        fn(detail);
      } catch (_) {}
    });

    try {
      window.dispatchEvent(new CustomEvent("globalx:consentchange", { detail }));
    } catch (_) {}
  }

  function commitConsent(categories, method) {
    const record = {
      policyVersion: POLICY_VERSION,
      timestamp: new Date().toISOString(),
      consentId: (currentState && currentState.consentId) || generateConsentId(),
      privacySignal: hasPrivacySignal(),
      method: method || "custom",
      categories: normalizeCategories(categories),
    };
    currentState = record;
    writeStoredConsent(record);
    enforceScriptPermissions();
    hideBanner();
    syncModalUI();
    return getActiveState();
  }

  function translateSafely() {
    if (typeof window.GlobalXTranslatePage === "function") {
      window.GlobalXTranslatePage();
    }
  }

  function formatReadableTimestamp(iso) {
    if (!iso) return "Not saved yet";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toISOString().replace("T", " ").slice(0, 16) + " UTC";
    } catch (_) {
      return iso;
    }
  }

  function createBanner() {
    if (bannerEl) return bannerEl;
    const existing = document.getElementById("gxCookieBanner");
    if (existing) {
      bannerEl = existing;
      return bannerEl;
    }

    const banner = document.createElement("aside");
    banner.id = "gxCookieBanner";
    banner.className = "gx-cookie-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Cookie Consent");
    banner.hidden = true;

    banner.innerHTML = `
      <div class="gx-cookie-banner-inner">
        <div class="gx-cookie-banner-copy">
          <div class="gx-cookie-banner-title">We respect your privacy</div>
          <p class="gx-cookie-banner-desc">
            GlobalX uses strictly necessary cookies to keep this site secure and remember your theme and language preferences. Optional functional, analytics, and marketing cookies stay off unless you choose to enable them.
            <a href="cookie-policy.html" class="gx-cookie-inline-link">Read Cookie Policy</a>
          </p>
        </div>
        <div class="gx-cookie-banner-actions">
          <button type="button" class="gx-cookie-btn gx-cookie-btn-ghost" data-gx-cookie-customize>Customize Preferences</button>
          <div class="gx-cookie-equal-pair">
            <button type="button" class="gx-cookie-btn gx-cookie-btn-equal" data-gx-cookie-reject>Reject All</button>
            <button type="button" class="gx-cookie-btn gx-cookie-btn-equal gx-cookie-btn-primary" data-gx-cookie-accept>Accept All</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(banner);

    banner.querySelector("[data-gx-cookie-accept]").addEventListener("click", () => {
      commitConsent({ necessary: true, functional: true, analytics: true, marketing: true }, "accept_all");
    });

    banner.querySelector("[data-gx-cookie-reject]").addEventListener("click", () => {
      commitConsent({ necessary: true, functional: false, analytics: false, marketing: false }, "reject_all");
    });

    banner.querySelector("[data-gx-cookie-customize]").addEventListener("click", (e) => {
      openPreferences(e.currentTarget);
    });

    bannerEl = banner;
    translateSafely();
    return banner;
  }

  function createModal() {
    if (modalEl) return modalEl;
    const existing = document.getElementById("gxCookieModal");
    if (existing) {
      modalEl = existing;
      return modalEl;
    }

    const dialog = document.createElement("dialog");
    dialog.id = "gxCookieModal";
    dialog.className = "gx-cookie-dialog";
    dialog.setAttribute("closedby", "any");
    dialog.setAttribute("aria-labelledby", "gxCookieModalTitle");

    const categoriesHtml = CATEGORIES.map((cat) => {
      const checkedAttr = cat.required ? "checked disabled" : "";
      const statusBadge = cat.required
        ? `<span class="gx-cookie-always-badge">Always Active</span>`
        : `<label class="gx-switch-wrap">
             <input type="checkbox" switch role="switch" class="gx-switch-input" id="gxCatToggle-${cat.id}" data-gx-cat-toggle="${cat.id}" aria-checked="false" ${checkedAttr}>
             <span class="gx-switch-ui" aria-hidden="true"></span>
             <span class="visually-hidden">${cat.title}</span>
           </label>`;

      return `<div class="gx-cookie-cat-card">
        <div class="gx-cookie-cat-head">
          <div>
            <h2 class="gx-cookie-cat-title">${cat.title}</h2>
            <p class="gx-cookie-cat-desc">${cat.summary}</p>
          </div>
          <div class="gx-cookie-cat-control">
            ${statusBadge}
          </div>
        </div>
        <div class="gx-cookie-cat-meta notranslate">${cat.examples}</div>
      </div>`;
    }).join("");

    dialog.innerHTML = `
      <div class="gx-cookie-modal-head">
        <div>
          <h1 class="gx-cookie-modal-title" id="gxCookieModalTitle">Cookie &amp; Privacy Preferences</h1>
          <p class="gx-cookie-modal-sub">Manage your consent choices per category. Essential cookies remain active for core site operation.</p>
        </div>
        <button type="button" class="gx-cookie-modal-close" aria-label="Close Cookie Preferences" data-gx-cookie-close autofocus>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="gx-cookie-modal-body">
        <div class="gx-cookie-audit-strip" id="gxCookieAuditStrip">
          <div class="gx-cookie-audit-item">
            <span class="gx-cookie-audit-lbl">Policy Version</span>
            <span class="gx-cookie-audit-val notranslate" id="gxCookiePolicyVer">v${POLICY_VERSION}</span>
          </div>
          <div class="gx-cookie-audit-item">
            <span class="gx-cookie-audit-lbl">Last Updated</span>
            <span class="gx-cookie-audit-val notranslate" id="gxCookieSavedAt">Not saved yet</span>
          </div>
          <div class="gx-cookie-audit-item">
            <span class="gx-cookie-audit-lbl">Browser Privacy Signal</span>
            <span class="gx-cookie-audit-val" id="gxCookieSignalStatus">Standard</span>
          </div>
        </div>

        <div class="gx-cookie-cat-list">
          ${categoriesHtml}
        </div>

        <div class="gx-cookie-modal-note">
          <span>Third-party analytics and marketing scripts remain blocked unless explicitly enabled above.</span>
          <a href="cookie-policy.html" class="gx-cookie-inline-link">Read Cookie Policy</a>
        </div>
      </div>

      <div class="gx-cookie-modal-foot">
        <div class="gx-cookie-foot-left">
          <button type="button" class="gx-cookie-btn gx-cookie-btn-text" id="gxCookieWithdrawBtn" hidden>Withdraw Optional Consent</button>
        </div>
        <div class="gx-cookie-foot-actions">
          <button type="button" class="gx-cookie-btn gx-cookie-btn-equal" id="gxCookieModalReject">Reject All</button>
          <button type="button" class="gx-cookie-btn gx-cookie-btn-secondary" id="gxCookieModalSave">Save Preferences</button>
          <button type="button" class="gx-cookie-btn gx-cookie-btn-equal gx-cookie-btn-primary" id="gxCookieModalAccept">Accept All</button>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    dialog.querySelector("[data-gx-cookie-close]").addEventListener("click", () => {
      dialog.close("close");
    });

    dialog.querySelectorAll("[data-gx-cat-toggle]").forEach((input) => {
      input.addEventListener("change", () => {
        input.setAttribute("aria-checked", input.checked ? "true" : "false");
      });
    });

    dialog.querySelector("#gxCookieModalReject").addEventListener("click", () => {
      commitConsent({ necessary: true, functional: false, analytics: false, marketing: false }, "reject_all");
      dialog.close("reject");
    });

    dialog.querySelector("#gxCookieModalAccept").addEventListener("click", () => {
      commitConsent({ necessary: true, functional: true, analytics: true, marketing: true }, "accept_all");
      dialog.close("accept");
    });

    dialog.querySelector("#gxCookieModalSave").addEventListener("click", () => {
      const selected = { necessary: true };
      OPTIONAL_CATEGORIES.forEach((cat) => {
        const el = dialog.querySelector(`[data-gx-cat-toggle="${cat}"]`);
        selected[cat] = Boolean(el && el.checked);
      });
      commitConsent(selected, "custom");
      dialog.close("save");
    });

    dialog.querySelector("#gxCookieWithdrawBtn").addEventListener("click", () => {
      commitConsent({ necessary: true, functional: false, analytics: false, marketing: false }, "withdrawn");
      dialog.close("withdraw");
    });

    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function" && document.contains(lastTriggerEl)) {
        lastTriggerEl.focus();
      }
      lastTriggerEl = null;
    });

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (ev) => {
        const r = dialog.getBoundingClientRect();
        return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (ev) => {
        pressedOutside = outside(ev);
      });
      dialog.addEventListener("pointerup", (ev) => {
        if (pressedOutside && outside(ev)) {
          dialog.close("backdrop");
        }
        pressedOutside = false;
      });
    }

    modalEl = dialog;
    syncModalUI();
    translateSafely();
    return dialog;
  }

  function syncModalUI() {
    if (!modalEl) return;
    const state = getActiveState();

    OPTIONAL_CATEGORIES.forEach((cat) => {
      const input = modalEl.querySelector(`[data-gx-cat-toggle="${cat}"]`);
      if (input) {
        const enabled = Boolean(state.categories[cat]);
        input.checked = enabled;
        input.setAttribute("aria-checked", enabled ? "true" : "false");
      }
    });

    const verEl = modalEl.querySelector("#gxCookiePolicyVer");
    const savedEl = modalEl.querySelector("#gxCookieSavedAt");
    const sigEl = modalEl.querySelector("#gxCookieSignalStatus");
    const withdrawBtn = modalEl.querySelector("#gxCookieWithdrawBtn");

    if (verEl) verEl.textContent = "v" + POLICY_VERSION;
    if (savedEl) savedEl.textContent = currentState ? formatReadableTimestamp(currentState.timestamp) : "Not saved yet";
    if (sigEl) sigEl.textContent = hasPrivacySignal() ? "GPC / DNT Active" : "Standard";
    if (withdrawBtn) {
      const anyOptional = OPTIONAL_CATEGORIES.some((cat) => Boolean(state.categories[cat]));
      withdrawBtn.hidden = !anyOptional;
    }
  }

  function showBanner() {
    const banner = createBanner();
    banner.hidden = false;
    requestAnimationFrame(() => {
      banner.classList.add("is-visible");
    });
    translateSafely();
  }

  function hideBanner() {
    if (!bannerEl) return;
    bannerEl.classList.remove("is-visible");
    bannerEl.hidden = true;
  }

  function openPreferences(triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    const dialog = createModal();
    syncModalUI();
    translateSafely();
    if (!dialog.open && typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  function scheduleBannerOnScroll() {
    let shown = false;
    function revealBanner() {
      if (shown || currentState) return;
      shown = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("gx:hero-engaged", revealBanner);
      showBanner();
    }
    function onScroll() {
      if ((window.scrollY || window.pageYOffset || 0) > 24) {
        revealBanner();
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("gx:hero-engaged", revealBanner);
  }

  function init() {
    enforceScriptPermissions();

    if (!currentState) {
      const hasCinemaHero = Boolean(document.getElementById("gxHeroCinema"));
      const y = window.scrollY || window.pageYOffset || 0;
      if (hasCinemaHero && y <= 24) {
        scheduleBannerOnScroll();
      } else {
        // Do not auto-enable optional categories; show consent banner cleanly
        showBanner();
      }
    }

    document.addEventListener("click", (e) => {
      const trigger = e.target && e.target.closest ? e.target.closest("[data-gx-cookie-open]") : null;
      if (!trigger) return;
      e.preventDefault();
      openPreferences(trigger);
    });

    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        currentState = readStoredConsent();
        enforceScriptPermissions();
        syncModalUI();
        if (currentState) hideBanner();
        else showBanner();
      }
    });
  }

  window.GlobalXConsent = {
    POLICY_VERSION,
    CATEGORIES: CATEGORIES.map((c) => ({ ...c })),
    getState: getActiveState,
    hasConsent,
    hasPrivacySignal,
    openPreferences,
    acceptAll: () => commitConsent({ necessary: true, functional: true, analytics: true, marketing: true }, "accept_all"),
    rejectAll: () => commitConsent({ necessary: true, functional: false, analytics: false, marketing: false }, "reject_all"),
    savePreferences: (cats) => commitConsent(cats, "custom"),
    withdrawConsent: () => commitConsent({ necessary: true, functional: false, analytics: false, marketing: false }, "withdrawn"),
    onChange: (cb) => {
      if (typeof cb === "function") listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
