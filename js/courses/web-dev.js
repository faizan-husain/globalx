window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["web-dev"] = {
  "id": "web-dev",
  "title": "Full-Stack Web Development",
  "icon": "fa-globe",
  "description": "Complete 36-module full-stack roadmap: HTTP, HTML5, CSS Grid, JS/TS, React, Next.js, Node APIs, and Deployment.",
  "modules": [
    {
      "id": "web-01",
      "unit": "Web & HTML5",
      "title": "Internet Architecture: DNS, TCP, TLS 1.3 & HTTP/3",
      "duration": "10 min",
      "intro": "Trace how browsers resolve domains, negotiate TLS, and stream HTTP responses.",
      "sections": [
        {
          "heading": "From URL Bar to First Byte (TTFB)",
          "body": "Typing a URL triggers DNS lookup -> TCP/QUIC handshake -> TLS 1.3 key exchange (1-RTT) -> HTTP request -> CDN/origin response. Minimizing round-trips and payload bytes directly cuts TTFB.",
          "points": [
            {
              "label": "DNS",
              "desc": "Maps hostnames to IPv4/IPv6 edge servers via hierarchical resolvers."
            },
            {
              "label": "TLS 1.3",
              "desc": "Encrypts traffic in transit and authenticates server identity in 1 round-trip."
            },
            {
              "label": "HTTP/2 & HTTP/3",
              "desc": "Multiplexes parallel asset streams cleanly without HTTP/1.1 connection limits."
            }
          ],
          "diagram": {
            "title": "First-Request Browser Connection Waterfall",
            "kind": "Network Flow",
            "type": "flow",
            "steps": [
              {
                "label": "DNS Lookup",
                "sub": "Resolve IP (cached/DoH)"
              },
              {
                "label": "TCP / QUIC",
                "sub": "1-RTT or 0-RTT HTTP/3"
              },
              {
                "label": "TLS 1.3 ALPN",
                "sub": "1-RTT encrypted keys",
                "highlight": true
              },
              {
                "label": "HTTP Request",
                "sub": "HTML stream arrives"
              }
            ]
          }
        },
        {
          "heading": "Critical Response Headers",
          "body": "Every production response carries Content-Type, Cache-Control, and security headers (Strict-Transport-Security, X-Content-Type-Options).",
          "note": "Enable preconnect hints (<link rel='preconnect'>) only for critical third-party font/API origins."
        }
      ],
      "quiz": {
        "question": "How does HTTP/2 improve over HTTP/1.1 when loading 30 CSS/JS assets?",
        "options": [
          "Disables encryption",
          "Multiplexes multiple concurrent streams over a single TCP connection",
          "Converts JS to HTML"
        ],
        "answer": 1,
        "explanation": "Multiplexing avoids opening 6+ separate TCP/TLS connections and head-of-line HTTP/1.1 stalls."
      }
    },
    {
      "id": "web-02",
      "unit": "Web & HTML5",
      "title": "Browser Rendering Pipeline & Critical Path",
      "duration": "11 min",
      "intro": "Understand DOM, CSSOM, Render Tree, Layout, Paint, and Composite layers.",
      "sections": [
        {
          "heading": "Preventing Render-Blocking Bottlenecks",
          "body": "External CSS blocks rendering until parsed; synchronous <script> tags block HTML parsing unless marked 'defer' or 'type=module'. Keep critical CSS lean and defer non-critical scripts.",
          "codeTitle": "script_loading.html",
          "codeLang": "html",
          "code": "<link rel=\"stylesheet\" href=\"css/style.css\">\n<script src=\"js/app.js\" defer></script>",
          "diagram": {
            "title": "Browser Critical Rendering Path (60/120 FPS Frame Pipeline)",
            "kind": "Render Flow",
            "type": "flow",
            "steps": [
              {
                "label": "HTML + CSS Bytes",
                "sub": "Parse DOM & CSSOM trees"
              },
              {
                "label": "Render Tree",
                "sub": "Computed styles + visibility"
              },
              {
                "label": "Layout / Reflow",
                "sub": "Geometry & box coordinates",
                "highlight": true
              },
              {
                "label": "Paint & GPU Composite",
                "sub": "Transform/opacity compositor"
              }
            ]
          }
        },
        {
          "heading": "Avoid Layout Thrashing",
          "body": "Interleaving DOM style writes followed immediately by reading offsetHeight forces synchronous layout recalculations ('forced reflow'). Batch reads together, then batch writes.",
          "note": "Animate transform and opacity—they execute directly on the GPU compositor without triggering Layout or Paint."
        }
      ],
      "quiz": {
        "question": "What does adding 'defer' to a <script> tag accomplish?",
        "options": [
          "Executes the script before HTML parsing starts",
          "Downloads in parallel without blocking HTML parsing and executes in document order right before DOMContentLoaded",
          "Disables strict mode"
        ],
        "answer": 1,
        "explanation": "defer avoids parser pauses while preserving script execution order."
      }
    },
    {
      "id": "web-03",
      "unit": "Web & HTML5",
      "title": "Semantic HTML5, Landmarks & Document Structure",
      "duration": "10 min",
      "intro": "Build clean, accessible outlines using header, nav, main, section, article, and footer.",
      "sections": [
        {
          "heading": "Semantics Give Accessibility & SEO Free",
          "body": "Screen readers provide shortcut menus over landmark tags (<main>, <nav>) and heading levels (h1..h6). Never skip heading levels for styling—use CSS classes for visual sizing.",
          "codeTitle": "landmarks.html",
          "codeLang": "html",
          "code": "<header><nav aria-label=\"Main\">...</nav></header>\n<main>\n  <article>\n    <h1>System Architecture</h1>\n    <section><h2>Overview</h2></section>\n  </article>\n</main>\n<footer>...</footer>"
        },
        {
          "heading": "Native Interactive Elements",
          "body": "Use <dialog> for modals, <details>/<summary> for native disclosures, and <button> for actions before reaching for JS libraries.",
          "note": "Include one clear <h1> per page describing the primary document subject."
        }
      ],
      "quiz": {
        "question": "Why keep heading levels sequential (h1 -> h2 -> h3) instead of jumping h1 -> h4 for smaller text?",
        "options": [
          "HTML fails to parse h4",
          "Screen reader users navigate document outlines by heading hierarchy",
          "CSS ignores h4"
        ],
        "answer": 1,
        "explanation": "Use semantic heading hierarchy for structure and CSS classes for font size."
      }
    },
    {
      "id": "web-04",
      "unit": "Web & HTML5",
      "title": "Forms, Native Validation & Autofill UX",
      "duration": "10 min",
      "intro": "Craft high-converting forms with labels, autocomplete tokens, inputmode, and accessible error states.",
      "sections": [
        {
          "heading": "Mobile Keyboards & Browser Autofill",
          "body": "Setting type='email', inputmode='numeric', and autocomplete='tel' triggers the right mobile keyboard and seamless password-manager autofill.",
          "codeTitle": "accessible_form.html",
          "codeLang": "html",
          "code": "<form novalidate>\n  <label for=\"phone\">Phone</label>\n  <input id=\"phone\" name=\"phone\" type=\"tel\" autocomplete=\"tel\" required aria-describedby=\"phone-err\">\n  <span id=\"phone-err\" role=\"alert\"></span>\n  <button type=\"submit\">Continue</button>\n</form>"
        },
        {
          "heading": "Never Disable Paste or Use Tiny Placeholders Instead of Labels",
          "body": "Placeholders disappear as soon as typing begins—always keep visible <label> elements.",
          "note": "Prevent double-submits cleanly by disabling the submit button while an async submission is pending."
        }
      ],
      "quiz": {
        "question": "Why should placeholders never replace <label> elements on form inputs?",
        "options": [
          "Placeholders cannot be styled",
          "Placeholders vanish once users type and are inconsistently exposed to assistive technologies",
          "Placeholders prevent autocomplete"
        ],
        "answer": 1,
        "explanation": "Persistent visible <label>s ensure clarity for all users before and during input."
      }
    },
    {
      "id": "web-05",
      "unit": "Web & HTML5",
      "title": "Accessibility (WCAG 2.2) & Technical SEO",
      "duration": "11 min",
      "intro": "Satisfy keyboard navigation, focus-visible rings, ARIA live regions, OpenGraph, and JSON-LD.",
      "sections": [
        {
          "heading": "First Rule of ARIA: Prefer Native HTML",
          "body": "Native <button> works with Enter, Space, Tab, and screen readers automatically. Add aria-expanded, aria-pressed, and aria-live='polite' only where dynamic widget state isn't conveyed natively.",
          "note": "Never set 'outline: none' globally—style ':focus-visible' with a high-contrast 2px ring so keyboard users know where focus sits without showing rings on mouse clicks."
        }
      ],
      "quiz": {
        "question": "Why prefer ':focus-visible' over ':focus' for custom keyboard focus outlines?",
        "options": [
          "It disables focus on inputs",
          "It shows clear focus indicators during keyboard Tab navigation while hiding distracting rings on mouse clicks",
          "It improves SEO"
        ],
        "answer": 1,
        "explanation": ":focus-visible applies browser heuristics to reveal focus rings specifically for keyboard/AT navigation."
      }
    },
    {
      "id": "web-06",
      "unit": "CSS & Design Systems",
      "title": "Box Model, Cascade, Specificity & Layers",
      "duration": "10 min",
      "intro": "Master box-sizing: border-box, specificity weights, and CSS @layer ordering.",
      "sections": [
        {
          "heading": "Taming Specificity With @layer",
          "body": "Wrapping resets, vendor libraries (like Bootstrap), and custom components inside explicit '@layer reset, vendor, components, utilities;' lets utilities override cleanly without '!important' wars.",
          "codeTitle": "cascade_layers.css",
          "codeLang": "css",
          "code": "@layer base, components, utilities;\n\n@layer base { *, *::before, *::after { box-sizing: border-box; } }\n@layer components { .card { padding: 24px; border-radius: 12px; } }",
          "diagram": {
            "title": "CSS Cascade Priority Hierarchy (Lowest to Highest)",
            "kind": "Cascade Stack",
            "type": "layers",
            "tiers": [
              {
                "name": "Origin & @layer",
                "items": [
                  "@layer reset",
                  "@layer base",
                  "@layer components"
                ]
              },
              {
                "name": "Specificity Tuple",
                "items": [
                  "(ID, Class/Attr/Pseudo, Element/Type)"
                ]
              },
              {
                "name": "Inline & !important",
                "items": [
                  "style=\"...\" Attribute",
                  "Author Overrides (Use Sparingly)"
                ],
                "highlight": true
              }
            ]
          }
        },
        {
          "heading": "Logical Properties for RTL/LTR",
          "body": "Use padding-inline, margin-block, and inset-inline-start so layouts adapt naturally across writing directions.",
          "note": "Always initialize 'box-sizing: border-box' globally so padding never bloats declared element widths."
        }
      ],
      "quiz": {
        "question": "What problem does CSS @layer solve in large multi-stylesheet apps?",
        "options": [
          "Compresses PNGs",
          "Provides explicit cascade precedence buckets so overrides don't depend on fragile selector weight or !important",
          "Replaces Flexbox"
        ],
        "answer": 1,
        "explanation": "Cascade layers let later layers win cleanly regardless of selector specificity inside earlier layers."
      }
    },
    {
      "id": "web-07",
      "unit": "CSS & Design Systems",
      "title": "Flexbox, CSS Grid & Container Queries",
      "duration": "12 min",
      "intro": "Combine 1D Flexbox, 2D Grid tracks, minmax(0, 1fr) overflow protection, and @container queries.",
      "sections": [
        {
          "heading": "Prevent Grid/Flex Child Blowout With minmax(0, 1fr)",
          "body": "By default, CSS Grid tracks have min-width: auto—so a long <pre> code block pushes a 1fr column wider than the viewport! Always declare 'minmax(0, 1fr)' and 'min-width: 0' on flex/grid children.",
          "codeTitle": "grid_safe.css",
          "codeLang": "css",
          "code": ".workspace {\n  display: grid;\n  grid-template-columns: 300px minmax(0, 1fr);\n  gap: 24px;\n}\n\n.card-wrap { container-type: inline-size; }\n@container (min-width: 480px) { .card { display: flex; gap: 16px; } }"
        },
        {
          "heading": "Component-Driven Responsiveness",
          "body": "Container queries (@container) let a card adapt to its parent sidebar or grid column width independently of the overall viewport.",
          "note": "Use 'overflow-x: clip' instead of 'overflow-x: hidden' on body/wrappers so 'position: sticky' sidebars keep working!"
        }
      ],
      "quiz": {
        "question": "Why use 'minmax(0, 1fr)' instead of plain '1fr' for a CSS Grid main column containing code blocks?",
        "options": [
          "Plain 1fr defaults min-size to auto, allowing wide <pre> blocks to blow out column width horizontally",
          "1fr is deprecated",
          "minmax(0, 1fr) enables vertical scrolling"
        ],
        "answer": 0,
        "explanation": "minmax(0, 1fr) lets the column shrink down to 0 and respect horizontal overflow inside children."
      }
    },
    {
      "id": "web-08",
      "unit": "CSS & Design Systems",
      "title": "Design Tokens, Dark/Light Themes & View Transitions",
      "duration": "11 min",
      "intro": "Build flicker-free multi-theme systems with CSS variables, color-scheme, and startViewTransition.",
      "sections": [
        {
          "heading": "Single-Pass GPU Theme Transitions",
          "body": "Suppress individual card CSS transitions momentarily while updating root theme tokens inside document.startViewTransition(), so the whole screen crossfades uniformly in ~180ms without lagging old card colors.",
          "note": "Respect '@media (prefers-reduced-motion: reduce)' by disabling animations for motion-sensitive users."
        }
      ],
      "quiz": {
        "question": "Why suppress per-card CSS transitions briefly during a document.startViewTransition() theme switch?",
        "options": [
          "To make cards invisible",
          "So the browser's new snapshot captures final theme colors immediately rather than mid-transition old colors",
          "To block localStorage"
        ],
        "answer": 1,
        "explanation": "View Transitions snapshot the new DOM immediately after the callback; running CSS transitions would freeze old colors in the snapshot."
      }
    },
    {
      "id": "web-09",
      "unit": "CSS & Design Systems",
      "title": "Modern UI Primitives: Dialog, Popover & Anchor",
      "duration": "11 min",
      "intro": "Use native top-layer <dialog>.showModal(), popover='auto', and CSS @starting-style transitions.",
      "sections": [
        {
          "heading": "Top-Layer Modals With Native <dialog>",
          "body": "Native <dialog>.showModal() sits in the browser Top Layer above every z-index, traps focus automatically, restores focus on close, and handles Escape natively!",
          "codeTitle": "native_modal.html",
          "codeLang": "html",
          "code": "<dialog id=\"confirmDlg\">\n  <h2>Delete Workspace?</h2>\n  <form method=\"dialog\">\n    <button value=\"cancel\">Cancel</button>\n    <button value=\"confirm\">Delete</button>\n  </form>\n</dialog>"
        },
        {
          "heading": "Animate Entry From display: none",
          "body": "CSS @starting-style lets dialogs and popovers fade/scale smoothly when opening from display: none.",
          "note": "Avoid z-index: 99999 wars—use native top-layer dialog and popover APIs."
        }
      ],
      "quiz": {
        "question": "Which native HTML method opens a <dialog> in the browser Top Layer with built-in backdrop, Escape close, and focus trapping?",
        "options": [
          "dialog.open = true",
          "dialog.showModal()",
          "dialog.show()"
        ],
        "answer": 1,
        "explanation": "showModal() activates modal top-layer semantics, ::backdrop, Escape handling, and focus management."
      }
    },
    {
      "id": "web-10",
      "unit": "JavaScript Core",
      "title": "Execution Context, Closures & Lexical Scope",
      "duration": "12 min",
      "intro": "Master hoisting, Temporal Dead Zone (let/const), lexical closures, and 'this' binding rules.",
      "sections": [
        {
          "heading": "Closures Capture Outer Variables by Reference",
          "body": "A closure bundles a function with its lexical environment—powering private state, memoization, and React hooks.",
          "codeTitle": "closure_counter.js",
          "codeLang": "javascript",
          "code": "function createRateLimiter(limit) {\n  let remaining = limit;\n  return function consume() {\n    if (remaining <= 0) return false;\n    remaining -= 1;\n    return true;\n  };\n}"
        },
        {
          "heading": "Arrow Functions vs Regular 'this'",
          "body": "Arrow functions have NO own 'this'—they inherit 'this' lexically from enclosing scope, avoiding broken 'this' inside callbacks.",
          "note": "Always default to 'const', use 'let' only when reassigning, and avoid 'var'."
        }
      ],
      "quiz": {
        "question": "How do arrow functions resolve the 'this' keyword?",
        "options": [
          "Bound dynamically by call site",
          "Lexically inherited from the enclosing scope where defined",
          "Always window"
        ],
        "answer": 1,
        "explanation": "Arrow functions close over the surrounding lexical 'this' rather than creating a dynamic binding."
      }
    },
    {
      "id": "web-11",
      "unit": "JavaScript Core",
      "title": "Prototypes, Classes & ES Modules",
      "duration": "11 min",
      "intro": "Understand prototype delegation chains, private #fields, and static ES module tree-shaking.",
      "sections": [
        {
          "heading": "Static ESM Enables Tree-Shaking",
          "body": "Unlike dynamic CommonJS require(), static ES import/export graphs let bundlers (Vite/Rollup/esbuild) eliminate dead exports cleanly at build time.",
          "note": "Use true private class fields (#balance) when encapsulating sensitive state in JS classes."
        }
      ],
      "quiz": {
        "question": "Why do modern bundlers tree-shake ES Modules (import/export) much more reliably than CommonJS (require)?",
        "options": [
          "ESM syntax is shorter",
          "ESM imports/exports are statically analyzable at parse time without executing code",
          "CommonJS cannot export functions"
        ],
        "answer": 1,
        "explanation": "Static module graphs let bundlers prove which exports are unused safely."
      }
    },
    {
      "id": "web-12",
      "unit": "JavaScript Core",
      "title": "DOM, Event Delegation & IntersectionObserver",
      "duration": "12 min",
      "intro": "Manipulate the DOM without XSS, delegate events cleanly, and trigger scroll logic via IntersectionObserver.",
      "sections": [
        {
          "heading": "Never Pass Untrusted HTML Into innerHTML",
          "body": "Assign user/API strings via textContent (or element.replaceChildren()) so strings never execute scripts. Use IntersectionObserver instead of heavy scroll listeners for lazy images and reveal animations.",
          "codeTitle": "observer.js",
          "codeLang": "javascript",
          "code": "const io = new IntersectionObserver((entries) => {\n  for (const entry of entries) {\n    if (entry.isIntersecting) {\n      entry.target.classList.add(\"visible\");\n      io.unobserve(entry.target);\n    }\n  }\n}, { threshold: 0.15 });"
        },
        {
          "heading": "Batch DOM Insertions With DocumentFragment",
          "body": "Build lists inside a DocumentFragment (or one container replaceChildren) before mounting to minimize layout recalculations.",
          "note": "Always pass passive: true on touch/scroll listeners if you never call preventDefault()."
        }
      ],
      "quiz": {
        "question": "Why prefer IntersectionObserver over a window 'scroll' event listener for lazy-loading elements?",
        "options": [
          "Scroll listeners don't work on mobile",
          "IntersectionObserver runs asynchronously off the hot scroll frame without forcing layout reads on every pixel scrolled",
          "IntersectionObserver replaces CSS"
        ],
        "answer": 1,
        "explanation": "Scroll listeners measuring getBoundingClientRect() on every frame cause scroll jank."
      }
    },
    {
      "id": "web-13",
      "unit": "JavaScript Core",
      "title": "Event Loop, Microtasks & Web Workers",
      "duration": "12 min",
      "intro": "Trace Call Stack, Microtask Queue, Macrotask Queue, requestAnimationFrame, and offloading CPU to Web Workers.",
      "sections": [
        {
          "heading": "Execution Priority Order",
          "body": "Synchronous Call Stack -> Drain ALL Microtasks (Promise.then, queueMicrotask) -> Animation frames & Render Paint -> Next Macrotask (setTimeout, I/O).",
          "note": "Move heavy JSON parsing, image processing, or crypto work off the main UI thread into a dedicated Web Worker so INP stays snappy!",
          "diagram": {
            "title": "JavaScript Event Loop, Microtasks & Render Frame Cycle",
            "kind": "Execution Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Macrotask",
                "sub": "Run synchronous script"
              },
              {
                "label": "Microtask Queue",
                "sub": "Drain ALL Promise.then",
                "highlight": true
              },
              {
                "label": "Render / Paint",
                "sub": "rAF + 60/120Hz frame"
              },
              {
                "label": "Next Macrotask",
                "sub": "Timers / UI events"
              }
            ],
            "loopBack": "Infinite microtasks starve UI rendering!"
          }
        }
      ],
      "quiz": {
        "question": "What happens to page responsiveness if you run a 500ms synchronous loop on the main JS thread?",
        "options": [
          "Only CSS slows down",
          "Clicks, typing, scrolling, and rendering freeze completely for 500ms",
          "Microtasks run in parallel"
        ],
        "answer": 1,
        "explanation": "Browser UI rendering and user input share the single main JS thread unless offloaded to Web Workers."
      }
    },
    {
      "id": "web-14",
      "unit": "JavaScript Core",
      "title": "Promises, Async/Await & Concurrency Patterns",
      "duration": "12 min",
      "intro": "Master Promise.all vs allSettled vs race, AbortSignal.timeout, and avoiding sequential waterfall awaits.",
      "sections": [
        {
          "heading": "Eliminate Sequential Async Waterfalls",
          "body": "Writing 'const a = await fetchA(); const b = await fetchB();' doubles total wait time when A and B are independent! Launch independent requests together with Promise.all or Promise.allSettled.",
          "codeTitle": "parallel_fetch.js",
          "codeLang": "javascript",
          "code": "async function loadDashboard(uid) {\n  const [userRes, statsRes] = await Promise.allSettled([\n    fetch(`/api/users/${uid}`, { signal: AbortSignal.timeout(4000) }),\n    fetch(`/api/stats/${uid}`, { signal: AbortSignal.timeout(4000) })\n  ]);\n  return { userRes, statsRes };\n}"
        },
        {
          "heading": "Promise.all vs Promise.allSettled",
          "body": "Promise.all rejects immediately if ANY promise fails; Promise.allSettled waits for all and reports individual fulfilled/rejected status.",
          "note": "Always attach timeouts via AbortSignal.timeout(ms) on external network fetches."
        }
      ],
      "quiz": {
        "question": "Which Promise combinator lets all concurrent requests finish and returns each outcome even if one rejects?",
        "options": [
          "Promise.all",
          "Promise.allSettled",
          "Promise.race"
        ],
        "answer": 1,
        "explanation": "Promise.allSettled never short-circuits; it reports {status: 'fulfilled'|'rejected'} per promise."
      }
    },
    {
      "id": "web-15",
      "unit": "JavaScript Core",
      "title": "Browser Storage, Cookies & State Sync",
      "duration": "11 min",
      "intro": "Choose between HttpOnly cookies, localStorage, sessionStorage, IndexedDB, and Cache API.",
      "sections": [
        {
          "heading": "Never Store Auth Secrets in localStorage",
          "body": "Any third-party analytics script or XSS bug can read localStorage directly. Keep auth session tokens in HttpOnly, Secure, SameSite=Lax cookies! Reserve localStorage for non-sensitive UI preferences like theme or sidebar state.",
          "note": "Listen to window 'storage' events to sync theme or logout state cleanly across open browser tabs."
        }
      ],
      "quiz": {
        "question": "Where should authentication session tokens be stored in web apps to resist XSS theft?",
        "options": [
          "localStorage",
          "HttpOnly + Secure + SameSite cookies",
          "URL query strings"
        ],
        "answer": 1,
        "explanation": "HttpOnly cookies cannot be read by JavaScript, shielding tokens from XSS exfiltration."
      }
    },
    {
      "id": "web-16",
      "unit": "TypeScript",
      "title": "TypeScript Strict Mode, Unions & Narrowing",
      "duration": "11 min",
      "intro": "Configure strict tsconfig settings and master typeof, in, instanceof, and discriminated unions.",
      "sections": [
        {
          "heading": "Exhaustive Never Checks",
          "body": "Adding a 'const _exhaustive: never = state;' guard inside the default switch branch catches unhandled union cases right at compile time.",
          "codeTitle": "exhaustive.ts",
          "codeLang": "typescript",
          "code": "type JobState =\n  | { kind: \"queued\" }\n  | { kind: \"done\"; url: string };\n\nfunction label(s: JobState): string {\n  switch (s.kind) {\n    case \"queued\": return \"Waiting...\";\n    case \"done\": return s.url;\n    default: {\n      const _check: never = s;\n      return _check;\n    }\n  }\n}"
        },
        {
          "heading": "Prefer unknown Over any",
          "body": "'unknown' accepts any value safely while forcing explicit narrowing before calling properties; 'any' disables type safety silently.",
          "note": "Enable 'strict: true' and 'noUncheckedIndexedAccess: true' on new TypeScript projects."
        }
      ],
      "quiz": {
        "question": "Why use 'unknown' instead of 'any' for unparsed JSON payloads?",
        "options": [
          "unknown runs faster at runtime",
          "unknown forces you to validate/narrow the shape before accessing properties, preserving type safety",
          "any cannot hold objects"
        ],
        "answer": 1,
        "explanation": "unknown is the type-safe top type; any turns off compiler checks completely."
      }
    },
    {
      "id": "web-17",
      "unit": "TypeScript",
      "title": "Generics, Utility Types & satisfies",
      "duration": "11 min",
      "intro": "Leverage Pick, Omit, Partial, Record, ReturnType, and the 'satisfies' operator.",
      "sections": [
        {
          "heading": "The 'satisfies' Operator",
          "body": "Annotating 'const routes: Record<string, string> = ...' widens away specific keys so autocomplete breaks. Using 'satisfies Record<string, string>' validates the contract while preserving literal key autocomplete!",
          "codeTitle": "satisfies_demo.ts",
          "codeLang": "typescript",
          "code": "const ROUTES = {\n  home: \"/\",\n  learn: \"/learn.html\"\n} as const satisfies Record<string, string>;\n// ROUTES.learn keeps exact literal type \"/learn.html\"!"
        },
        {
          "heading": "Utility Types Reduce Duplication",
          "body": "Derive CreateUserDto = Omit<User, 'id' | 'createdAt'> directly from the source interface instead of duplicating fields.",
          "note": "Use 'as const satisfies ...' for config dictionaries to get both validation and narrow literal inference."
        }
      ],
      "quiz": {
        "question": "What does TypeScript's 'satisfies' operator preserve compared to an explicit ': Type' annotation?",
        "options": [
          "Runtime JSON size",
          "Validates conformance to a type while keeping the narrower inferred literal types",
          "Allows invalid fields"
        ],
        "answer": 1,
        "explanation": "satisfies checks compatibility without widening away literal property names and values."
      }
    },
    {
      "id": "web-18",
      "unit": "TypeScript",
      "title": "Runtime Schema Validation (Zod) at Boundaries",
      "duration": "11 min",
      "intro": "Bridge compile-time types and untrusted runtime API/form payloads cleanly with Zod.",
      "sections": [
        {
          "heading": "Single Source of Truth Schemas",
          "body": "Define a Zod schema once, parse untrusted API JSON safely at runtime, and derive the static TypeScript type directly via z.infer<typeof Schema>.",
          "codeTitle": "zod_contract.ts",
          "codeLang": "typescript",
          "code": "import { z } from \"zod\";\n\nconst CourseSchema = z.object({\n  id: z.string().min(2),\n  modules: z.number().int().positive()\n});\ntype Course = z.infer<typeof CourseSchema>;"
        },
        {
          "heading": "Never Trust External Inputs",
          "body": "URL params, localStorage JSON, webhook bodies, and third-party APIs can change shape without notice—parse them at the boundary.",
          "note": "Use safeParse() when presenting friendly form errors instead of throwing."
        }
      ],
      "quiz": {
        "question": "How does z.infer<typeof Schema> prevent drift between runtime validation and static TypeScript types?",
        "options": [
          "It compiles TypeScript into Python",
          "It derives the TypeScript type directly from the runtime Zod schema definition",
          "It runs in CSS"
        ],
        "answer": 1,
        "explanation": "Deriving static types from one runtime schema ensures types and validation never diverge."
      }
    },
    {
      "id": "web-19",
      "unit": "React & Next.js",
      "title": "React Mental Model: Virtual DOM & Reconciliation",
      "duration": "12 min",
      "intro": "Understand declarative UI = f(state), fiber reconciliation, batching, and pure render functions.",
      "sections": [
        {
          "heading": "Pure Renders & Immutability",
          "body": "React detects state updates by shallow reference equality (Object.is). Always return new arrays/objects ([...items, next]) rather than mutating existing state in place, and keep render bodies pure with zero side effects.",
          "note": "Never invent unstable random keys (Math.random()) during render—that forces React to unmount and remount DOM nodes on every render!",
          "diagram": {
            "title": "React Unidirectional Data Flow & Commit Phase",
            "kind": "UI Architecture",
            "type": "flow",
            "steps": [
              {
                "label": "State / Props Change",
                "sub": "Triggered by event"
              },
              {
                "label": "Render Phase",
                "sub": "Pure virtual Fiber tree",
                "highlight": true
              },
              {
                "label": "Reconcile Diff",
                "sub": "Key-matched changes only"
              },
              {
                "label": "DOM Commit",
                "sub": "Minimal native mutations"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What happens if you pass key={Math.random()} to a list item inside a React component?",
        "options": [
          "Faster sorting",
          "React destroys and recreates the DOM node and loses child input/focus state on every render",
          "Compile error"
        ],
        "answer": 1,
        "explanation": "Changing keys signal React that a brand-new element replaced the old one."
      }
    },
    {
      "id": "web-20",
      "unit": "React & Next.js",
      "title": "Hooks Mastery: useState, useReducer & Refs",
      "duration": "12 min",
      "intro": "Use functional state updates, useReducer for coupled transitions, and useRef for mutable non-render handles.",
      "sections": [
        {
          "heading": "Functional Updaters Avoid Stale Closures",
          "body": "When updating state from prior state inside async callbacks or batched updates, write setCount(c => c + 1) instead of setCount(count + 1).",
          "codeTitle": "counter_hook.tsx",
          "codeLang": "tsx",
          "code": "function Stepper() {\n  const [step, setStep] = useState(0);\n  const incTwice = () => {\n    setStep((s) => s + 1);\n    setStep((s) => s + 1);\n  };\n  return <button onClick={incTwice}>Step {step}</button>;\n}"
        },
        {
          "heading": "When to Use useRef",
          "body": "Store DOM refs, timer IDs, or mutable flags that shouldn't trigger re-renders inside useRef—never read/write ref.current during rendering.",
          "note": "Promote complex multi-field state transitions into useReducer for clean, testable state machines."
        }
      ],
      "quiz": {
        "question": "Why does calling setCount(count + 1) twice in one click handler only increment by 1?",
        "options": [
          "React ignores the second call",
          "Both calls close over the same snapshot 'count' of that render; use functional updater c => c + 1 instead",
          "useState is immutable"
        ],
        "answer": 1,
        "explanation": "Functional updaters queue against the latest pending state rather than the stale render closure."
      }
    },
    {
      "id": "web-21",
      "unit": "React & Next.js",
      "title": "useEffect Discipline & Avoiding Stale Effects",
      "duration": "12 min",
      "intro": "Know when NOT to use useEffect, clean up subscriptions/AbortControllers, and sync external systems only.",
      "sections": [
        {
          "heading": "You Might Not Need an Effect",
          "body": "Effects are ONLY for synchronizing with external systems (timers, WebSockets, non-React DOM APIs, fetches). Never use useEffect just to compute derived state or respond to a button click—compute derived values during render and run click logic inside event handlers!",
          "codeTitle": "clean_effect.tsx",
          "codeLang": "tsx",
          "code": "useEffect(() => {\n  const ctrl = new AbortController();\n  fetch(`/api/course/${id}`, { signal: ctrl.signal })\n    .then(r => r.json())\n    .then(setData)\n    .catch(err => { if (err.name !== \"AbortError\") setError(err); });\n  return () => ctrl.abort(); // Prevents race conditions on fast navigation!\n}, [id]);"
        },
        {
          "heading": "Always Clean Up Effects",
          "body": "Returning a cleanup function removes timers/listeners and aborts stale requests before the next effect runs.",
          "note": "React StrictMode intentionally double-runs effects in dev to expose missing cleanup functions!"
        }
      ],
      "quiz": {
        "question": "If 'fullName' is always 'firstName + lastName', how should a React component compute it?",
        "options": [
          "Store fullName in extra useState + sync via useEffect",
          "Compute 'const fullName = `${firstName} ${lastName}`' directly during render",
          "Use localStorage"
        ],
        "answer": 1,
        "explanation": "Computing derived state inline during render eliminates redundant re-renders and synchronization bugs."
      }
    },
    {
      "id": "web-22",
      "unit": "React & Next.js",
      "title": "Data Fetching, TanStack Query & State Architecture",
      "duration": "12 min",
      "intro": "Separate server cache state (TanStack Query/SWR) from lightweight client UI state (Zustand/Context).",
      "sections": [
        {
          "heading": "Server State vs Client UI State",
          "body": "Treating fetched API data as manual Redux/Context boilerplate means reimplementing caching, deduplication, retries, stale-while-revalidate, and pagination poorly. Let dedicated query caches own server data while React state/Zustand handles UI toggles.",
          "note": "Split large React Contexts (e.g. AuthState vs UIActions) so updates don't re-render unrelated consumers."
        }
      ],
      "quiz": {
        "question": "Why use TanStack Query / SWR over raw useEffect + useState for server data?",
        "options": [
          "It writes SQL queries",
          "Provides automatic request deduplication, background revalidation, caching, and race-safe cancellation",
          "It replaces HTML"
        ],
        "answer": 1,
        "explanation": "Query libraries handle caching, retries, and stale-while-revalidate out of the box."
      }
    },
    {
      "id": "web-23",
      "unit": "React & Next.js",
      "title": "Next.js App Router, RSC & Streaming SSR",
      "duration": "13 min",
      "intro": "Combine React Server Components, Client boundaries, Suspense streaming, and dynamic/static caching.",
      "sections": [
        {
          "heading": "Server-First Rendering & Streaming",
          "body": "App Router components render on the server by default—zero client bundle cost for markdown renderers or DB queries. Wrap slower async subtrees in <Suspense fallback={...}> so the outer layout paints immediately while data streams in.",
          "codeTitle": "page.tsx",
          "codeLang": "tsx",
          "code": "import { Suspense } from \"react\";\n\nexport default function DashboardPage() {\n  return (\n    <main>\n      <h1>Workspace</h1>\n      <Suspense fallback={<p>Loading analytics...</p>}>\n        <AnalyticsPanel />\n      </Suspense>\n    </main>\n  );\n}",
          "table": {
            "headers": [
              "Rendering Mode",
              "Where JS Runs",
              "Client Bundle Impact",
              "Best Use Case"
            ],
            "rows": [
              [
                "SSG / Static",
                "Build time",
                "Minimal",
                "Docs, blogs, marketing landing pages"
              ],
              [
                "Server Components (RSC)",
                "Server only (zero browser JS)",
                "0 KB sent for component deps",
                "DB fetches, Markdown/syntax highlighters"
              ],
              [
                "SSR / Streaming",
                "Per request on Server/Edge",
                "Hydrates interactive islands",
                "Personalized dashboards, live commerce"
              ],
              [
                "CSR ('use client')",
                "Browser runtime",
                "Included in JS bundle",
                "Modals, rich editors, local stateful widgets"
              ]
            ]
          }
        },
        {
          "heading": "Push 'use client' to Leaf Nodes",
          "body": "Keep layouts/pages Server Components and mark only interactive controls ('use client') so JS payloads stay tiny.",
          "note": "Never import server-only DB credentials into 'use client' files—use the 'server-only' guard package."
        }
      ],
      "quiz": {
        "question": "What does wrapping an async Server Component in <Suspense> enable in Next.js?",
        "options": [
          "Client-side polling",
          "Progressive HTML streaming: static shell paints immediately while slow data streams in afterward",
          "Disables TypeScript"
        ],
        "answer": 1,
        "explanation": "Suspense lets the server flush fast shell HTML first and stream resolved fallback replacements seamlessly."
      }
    },
    {
      "id": "web-24",
      "unit": "React & Next.js",
      "title": "Routing, Mutations & Optimistic UI",
      "duration": "11 min",
      "intro": "Handle form mutations cleanly, validate server actions, and apply safe optimistic UI rollbacks.",
      "sections": [
        {
          "heading": "Server Validation Always Rules",
          "body": "Even with Next.js Server Actions or React 19 useOptimistic, always re-authenticate and re-validate every mutation on the server before writing to the database.",
          "note": "Show immediate pending state and roll back optimistic updates cleanly if the server rejects."
        }
      ],
      "quiz": {
        "question": "What must always happen when an optimistic UI mutation fails on the server?",
        "options": [
          "Keep fake optimistic state forever",
          "Roll back local UI state cleanly to match server truth and display a clear error",
          "Reload the OS"
        ],
        "answer": 1,
        "explanation": "Optimistic updates must revert gracefully on error so UI never lies about persisted state."
      }
    },
    {
      "id": "web-25",
      "unit": "Backend APIs & DBs",
      "title": "Node.js / Express / Fastify & Middleware",
      "duration": "12 min",
      "intro": "Build structured HTTP servers with middleware pipelines, graceful shutdown, and request validation.",
      "sections": [
        {
          "heading": "Clean Middleware & Error Boundary",
          "body": "Separate route parsing, auth guards, business services, and centralized error middleware so handlers stay crisp and testable.",
          "codeTitle": "server.ts",
          "codeLang": "typescript",
          "code": "app.get(\"/health\", (_req, res) => {\n  res.json({ status: \"ok\", uptime: process.uptime() });\n});\n\napp.use((err, _req, res, _next) => {\n  res.status(err.status || 500).json({ error: err.message || \"Internal error\" });\n});"
        },
        {
          "heading": "Graceful SIGTERM Handling",
          "body": "Listen for SIGTERM to close the HTTP server and drain DB pools cleanly during deploys.",
          "note": "Set strict body size limits (e.g. 100kb JSON) to stop payload memory DoS."
        }
      ],
      "quiz": {
        "question": "Why enforce a JSON body-size limit on Node/Express APIs?",
        "options": [
          "To block GET requests",
          "To prevent attackers from crashing server RAM with multi-hundred-MB payloads",
          "To speed up CSS"
        ],
        "answer": 1,
        "explanation": "Unbounded JSON parsing allows trivial memory-exhaustion DoS attacks."
      }
    },
    {
      "id": "web-26",
      "unit": "Backend APIs & DBs",
      "title": "REST Design, Pagination & Idempotency",
      "duration": "12 min",
      "intro": "Design clean resource URLs, cursor pagination, and idempotency keys for safe retries.",
      "sections": [
        {
          "heading": "Cursor Pagination Scales Forever",
          "body": "OFFSET 100000 scans and discards 100,000 rows on every page turn. Cursor pagination seeks indexed rows directly via WHERE created_at < $cursor LIMIT 25.",
          "note": "Require an Idempotency-Key header on payment/order creation endpoints so network retries never double-charge."
        }
      ],
      "quiz": {
        "question": "What does an Idempotency-Key header guarantee on a POST /payments endpoint?",
        "options": [
          "Faster TLS",
          "Retrying the same request with the same key executes the charge at most once and returns the stored response",
          "Bypasses authentication"
        ],
        "answer": 1,
        "explanation": "Idempotency keys make network retries safe for non-idempotent POST operations."
      }
    },
    {
      "id": "web-27",
      "unit": "Backend APIs & DBs",
      "title": "PostgreSQL Modeling, Joins & Indexes",
      "duration": "13 min",
      "intro": "Model normalized schemas, enforce foreign keys, and diagnose slow queries with EXPLAIN ANALYZE.",
      "sections": [
        {
          "heading": "Always Inspect EXPLAIN ANALYZE",
          "body": "Add B-Tree indexes on foreign keys and hot WHERE/ORDER BY columns, and verify with EXPLAIN ANALYZE that queries use Index Scans instead of full Seq Scans.",
          "codeTitle": "schema.sql",
          "codeLang": "sql",
          "code": "CREATE TABLE enrollments (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id UUID NOT NULL,\n  course_id TEXT NOT NULL,\n  UNIQUE (user_id, course_id)\n);\nCREATE INDEX idx_enroll_user ON enrollments (user_id);"
        },
        {
          "heading": "Constraints Belong in the DB Too",
          "body": "Enforce UNIQUE, NOT NULL, and CHECK constraints inside PostgreSQL—application checks alone suffer race conditions under concurrent requests.",
          "note": "Keep transactions short and never hold DB transactions open across external HTTP calls."
        }
      ],
      "quiz": {
        "question": "Why enforce UNIQUE constraints in PostgreSQL even if your backend code checks for duplicates first?",
        "options": [
          "PostgreSQL ignores app code",
          "Two concurrent requests can both pass the app SELECT check before either inserts—only a DB constraint prevents the race",
          "App code cannot query SQL"
        ],
        "answer": 1,
        "explanation": "Check-then-insert in app code has a TOCTOU race condition unless backed by a unique index."
      }
    },
    {
      "id": "web-28",
      "unit": "Backend APIs & DBs",
      "title": "Prisma / Drizzle ORM & Safe Migrations",
      "duration": "11 min",
      "intro": "Combine type-safe TypeScript queries with backward-compatible Expand-Contract schema migrations.",
      "sections": [
        {
          "heading": "Zero-Downtime Migrations",
          "body": "Never rename or drop a live column in one step during rolling deploys! Add new column (Expand) -> backfill & dual-write -> switch reads -> drop old column later (Contract).",
          "note": "Avoid N+1 queries in ORMs by inspecting generated SQL logs in dev."
        }
      ],
      "quiz": {
        "question": "Why does renaming a live database column directly break zero-downtime rolling deployments?",
        "options": [
          "SQL forbids renaming",
          "Old running app containers still query the old column name while new containers expect the new name",
          "Indexes disappear"
        ],
        "answer": 1,
        "explanation": "Expand-Contract keeps both old and new columns compatible while old and new app replicas coexist."
      }
    },
    {
      "id": "web-29",
      "unit": "Backend APIs & DBs",
      "title": "Sessions, OAuth2, JWT & RBAC",
      "duration": "12 min",
      "intro": "Implement secure password hashing, OAuth2 social login, short-lived JWTs, and tenant RBAC.",
      "sections": [
        {
          "heading": "Session Cookies vs Bearer JWTs",
          "body": "For browser web apps, HttpOnly + Secure + SameSite=Lax session cookies (or short-lived JWT + rotating refresh cookie) protect against XSS token theft cleanly.",
          "note": "Always derive current user and tenant identity from the verified session on the server—never trust userId sent in a request body!"
        }
      ],
      "quiz": {
        "question": "When checking permissions on DELETE /api/projects/:id, where must userId come from?",
        "options": [
          "req.body.userId",
          "The server-verified session/JWT claims",
          "A URL query parameter"
        ],
        "answer": 1,
        "explanation": "Trusting client-supplied userId enables trivial account takeover / BOLA."
      }
    },
    {
      "id": "web-30",
      "unit": "Backend APIs & DBs",
      "title": "WebSockets, SSE & Real-Time Apps",
      "duration": "12 min",
      "intro": "Choose Server-Sent Events (SSE) for AI/live streams vs bidirectional WebSockets for chat & collab.",
      "sections": [
        {
          "heading": "SSE for AI Streaming & Feeds",
          "body": "If data only streams server -> client (like LLM token streaming or live notifications), Server-Sent Events (EventSource / fetch stream) work over plain HTTP with auto-reconnect and zero WebSocket proxy complexity!",
          "codeTitle": "sse_route.ts",
          "codeLang": "typescript",
          "code": "res.setHeader(\"Content-Type\", \"text/event-stream\");\nres.setHeader(\"Cache-Control\", \"no-cache\");\nres.write(\"data: \" + JSON.stringify({ token: \"Hello\" }) + \"\\n\\n\");"
        },
        {
          "heading": "Scaling WebSockets Across Replicas",
          "body": "Multiple WebSocket server instances require a shared pub/sub backplane (Redis Pub/Sub) to broadcast rooms across nodes.",
          "note": "Always authenticate WebSocket upgrade handshakes and apply per-connection rate limits."
        }
      ],
      "quiz": {
        "question": "When is Server-Sent Events (SSE) simpler and cleaner than WebSockets?",
        "options": [
          "For multiplayer 60fps games",
          "For unidirectional server-to-client streams like LLM token responses or live notifications",
          "For binary UDP video"
        ],
        "answer": 1,
        "explanation": "SSE runs over standard HTTP/2, requires no custom upgrade protocol, and supports automatic reconnection."
      }
    },
    {
      "id": "web-31",
      "unit": "Performance & Deploy",
      "title": "Core Web Vitals: LCP, INP & CLS Optimization",
      "duration": "12 min",
      "intro": "Measure and optimize real-user loading (LCP), responsiveness (INP), and visual stability (CLS).",
      "sections": [
        {
          "heading": "Hitting All Three Google CWV Thresholds",
          "body": "LCP <= 2.5s (high-priority hero image fetchpriority='high', zero lazy-load on above-the-fold hero, fast CDN HTML); INP <= 200ms (yield long JS tasks, avoid heavy hydration); CLS <= 0.1 (explicit dimensions/aspect-ratio, font-display: swap).",
          "note": "NEVER put loading='lazy' on your hero LCP image—it delays discovery!",
          "table": {
            "headers": [
              "Core Web Vital",
              "What It Measures",
              "Good Threshold",
              "Primary Fix"
            ],
            "rows": [
              [
                "LCP",
                "Largest above-the-fold image/text paint",
                "<= 2.5 seconds",
                "Preload hero image, fetchpriority='high', fast TTFB"
              ],
              [
                "INP",
                "Worst interaction click-to-paint latency",
                "<= 200 ms",
                "Yield long JS tasks, shrink client bundle"
              ],
              [
                "CLS",
                "Unexpected visual layout shifts",
                "<= 0.10",
                "Explicit width/height aspect ratios, font-display"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "Which Core Web Vital measures responsiveness to user clicks, taps, and keystrokes?",
        "options": [
          "LCP",
          "INP (Interaction to Next Paint)",
          "CLS"
        ],
        "answer": 1,
        "explanation": "INP replaced FID and tracks the latency from user interaction until the next visual frame paints."
      }
    },
    {
      "id": "web-32",
      "unit": "Performance & Deploy",
      "title": "Image Optimization, Fonts & Asset Bundling",
      "duration": "11 min",
      "intro": "Serve AVIF/WebP responsive srcset images, subset fonts, and code-split routes.",
      "sections": [
        {
          "heading": "Modern Image Formats & Route Splitting",
          "body": "AVIF/WebP cut image payload by 40-70% over legacy JPEG/PNG. Combine dynamic import() for heavy charts/editors with <picture> or responsive srcset so mobile phones don't download 4K desktop banners.",
          "note": "Self-host or preconnect Google Fonts and always set width + height attributes on every <img>."
        }
      ],
      "quiz": {
        "question": "Why use dynamic import() for a heavy admin chart or rich-text editor?",
        "options": [
          "To disable caching",
          "To split its JS into an on-demand chunk so visitors on other pages don't download unused code",
          "To convert JS to CSS"
        ],
        "answer": 1,
        "explanation": "Route/feature code splitting shrinks initial JS bundle size and speeds up hydration."
      }
    },
    {
      "id": "web-33",
      "unit": "Performance & Deploy",
      "title": "Web Security Headers, CSP & CSRF Defense",
      "duration": "12 min",
      "intro": "Harden apps with Content-Security-Policy, HSTS, SameSite cookies, and input sanitization.",
      "sections": [
        {
          "heading": "Baseline Security Headers",
          "body": "Set Strict-Transport-Security, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, and a nonce/hash Content-Security-Policy blocking unauthorized inline scripts.",
          "note": "Always sanitize untrusted markdown/HTML with DOMPurify (or built-in Sanitizer) before rendering rich user content."
        }
      ],
      "quiz": {
        "question": "What does 'X-Content-Type-Options: nosniff' prevent?",
        "options": [
          "SQL injection",
          "Browsers MIME-sniffing uploaded text/images into executable scripts",
          "DNS timeouts"
        ],
        "answer": 1,
        "explanation": "nosniff forces browsers to obey the declared Content-Type header strictly."
      }
    },
    {
      "id": "web-34",
      "unit": "Performance & Deploy",
      "title": "Testing Stack: Vitest, Testing Library & Playwright",
      "duration": "12 min",
      "intro": "Balance fast unit tests, accessible React Testing Library checks, and real-browser Playwright E2E flows.",
      "sections": [
        {
          "heading": "Test User Behavior, Not Implementation Details",
          "body": "Query elements by accessible role/label (getByRole('button', { name: 'Submit' })) rather than fragile CSS class names—testing both functionality and accessibility together!",
          "note": "Use Playwright traces in CI to inspect exact DOM snapshots and network logs whenever an E2E test fails."
        }
      ],
      "quiz": {
        "question": "Why does Testing Library recommend getByRole / getByLabelText over test-id or CSS selectors?",
        "options": [
          "It runs without JS",
          "It verifies your UI is actually usable by screen readers and real users rather than coupled to CSS internals",
          "CSS selectors don't work in Chrome"
        ],
        "answer": 1,
        "explanation": "Role-based queries validate accessibility semantics alongside functional behavior."
      }
    },
    {
      "id": "web-35",
      "unit": "Performance & Deploy",
      "title": "HTTP Caching, CDNs, ETags & Edge Workers",
      "duration": "11 min",
      "intro": "Combine immutable hashed static assets with stale-while-revalidate HTML/API edge caching.",
      "sections": [
        {
          "heading": "Two-Tier Caching Strategy",
          "body": "Content-hashed JS/CSS bundles (app.8f2c.js) get 'Cache-Control: public, max-age=31536000, immutable'. HTML entrypoints get 'no-cache' (or short s-maxage with ETag) so deploys go live instantaneously without stale bundle mismatches.",
          "note": "Never set max-age=1 year on un-hashed 'index.html' or users will get stuck on old versions!"
        }
      ],
      "quiz": {
        "question": "Why should content-hashed bundles (main.9a4b.js) receive 'max-age=31536000, immutable' while index.html does not?",
        "options": [
          "Browsers cannot cache HTML",
          "Hashed filenames change whenever content changes; index.html keeps a fixed URL so browsers must revalidate it to discover new bundle hashes",
          "immutable breaks CSS"
        ],
        "answer": 1,
        "explanation": "Mutable entry URLs (index.html) must revalidate; immutable hashed URLs cache safely for a year."
      }
    },
    {
      "id": "web-36",
      "unit": "Performance & Deploy",
      "title": "CI/CD, Preview Deploys & Production Monitoring",
      "duration": "11 min",
      "intro": "Automate lint, typecheck, tests, preview URLs, error tracking (Sentry), and uptime alerts.",
      "sections": [
        {
          "heading": "Production Release Pipeline",
          "body": "PR opened -> lint + tsc + Vitest + Playwright -> ephemeral Preview URL -> merge to main -> immutable production build + source-map upload to error tracker + real-user RUM monitoring.",
          "note": "Congratulations—you've completed all 36 modules of Full-Stack Web Development!"
        }
      ],
      "quiz": {
        "question": "Why upload private JavaScript source maps to Sentry/error trackers instead of shipping readable production maps publicly?",
        "options": [
          "To make bundle downloads larger",
          "Error trackers de-minify stack traces privately into exact TypeScript lines without exposing internal source code publicly",
          "Browsers require source maps to run JS"
        ],
        "answer": 1,
        "explanation": "Private source maps give exact line/column debugging in error dashboards while keeping public bundles lean."
      }
    }
  ]
};
