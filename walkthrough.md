# Security Summary

This document summarizes the static security audit and hardening pass performed on **VoiceCraft Studio** (`index.html`, `pages/*.html`, `script.js`, `style.css`, `sw.js`, and `_headers`).

## Reviewed Files

- `/index.html` — Application shell, SEO/OG metadata, JSON-LD, early theme script, and developer modal
- `/pages/about.html`, `/pages/privacy-policy.html`, `/pages/terms-of-service.html`, `/pages/disclaimer.html`, `/pages/acceptable-use.html`, `/pages/accessibility.html`, `/pages/contact.html` — Standalone legal and informational pages
- `/script.js` — Client-side TTS engine, local `.txt` file import, batch queue, DOM rendering, PWA registration, and developer widget
- `/sw.js` — Static-shell Service Worker cache rules
- `/_headers` — Cloudflare Pages / Netlify HTTP security and Content-Security-Policy header configuration

## Issues Resolved

### 1. Strict `.txt` File Import Validation (`script.js`)

- **Finding**: `readPlainTextFile(file)` previously checked `if (!isTxtName && !isTxtMime)`, allowing a non-`.txt` file (such as `.html`, `.svg`, or `.js`) with an empty or unrecognized browser `file.type` to pass validation, and did not screen decoded content for binary NUL bytes.
- **Fix**: Tightened the condition in `/script.js` (lines 1775–1797) to `if (!isTxtName || !isTxtMime)` with `isTxtMime = !file.type || file.type.startsWith('text/plain')`, enforced a 2 MB ceiling (`MAX_TXT_FILE_BYTES`), and added explicit binary content rejection (`content.includes('\u0000')`).

### 2. Inline Event Handler Removal for Strict CSP (`index.html`, `pages/*.html`, `script.js`, `_headers`)

- **Finding**: Inline `onerror="this.hidden=true"` attributes on developer logo `<img>` elements conflict with a strict `Content-Security-Policy` without `'unsafe-inline'` for scripts/attributes.
- **Fix**: Removed inline `onerror` attributes across `index.html` and all 7 files under `/pages/*.html`, replacing them with clean JS `error` event listeners inside `initDeveloperWidget()` in `/script.js`, while pinning the single early pre-paint `<script>` in `/_headers` via its exact SHA-256 hash (`'sha256-0C2M9nfVPA2k8CWPE037vePAwMQsRI2veT8RDYqPN0A='`).

### 3. External Navigation Isolation (`index.html`, `pages/*.html`, `script.js`)

- **Check**: Audited all `target="_blank"` social/external links across `index.html`, all 7 standalone `/pages/*.html`, and dynamic external anchors in `script.js` to confirm `rel="noopener noreferrer"` is present on every external link.

## Safeguards Verified

| Surface | Safeguard Implemented | File / Location |
| :--- | :--- | :--- |
| **HTTP Security Headers & CSP** | Strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, restrictive `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN` | `/_headers` (lines 4–10) |
| **File Upload Boundary** | Mandatory `.txt` extension + `text/plain` MIME match + 2 MB size cap + NUL-byte rejection | `/script.js` (`readPlainTextFile`, lines 1775–1797) |
| **DOM Output Escaping** | Dynamic user text, batch titles, history entries, and error toasts written via `textContent` / `.value` rather than raw HTML interpolation | `/script.js` |
| **Service Worker Scope** | Caches static same-origin shell files only; excludes user data and cross-origin scripts | `/sw.js` |
| **External Link Hygiene** | All `target="_blank"` links enforce `rel="noopener noreferrer"` | `/index.html`, `/pages/*.html` |

---

## PoC Verification

### Verification: Rejected Malicious/Disguised Upload Payload in `readPlainTextFile`

1. **Test Vector A (Disguised HTML file with empty MIME type)**:
   - Input: `new File(['<script>alert(1)</script>'], 'payload.html', { type: '' })`
   - Evaluation: `isTxtName` evaluates to `false` because `.endsWith('.txt')` is `false`. Because the condition is `(!isTxtName || !isTxtMime)`, execution throws `Error('Invalid file "payload.html". Only .txt plain text files are supported.')` before `file.text()` reads any bytes or touches editor state.
2. **Test Vector B (Spoofed binary file renamed to `.txt`)**:
   - Input: `new File(['ELF\u0000binary'], 'fake.txt', { type: 'text/plain' })`
   - Evaluation: Passes extension/MIME/size checks, reads text via `file.text()`, immediately detects `\u0000`, and throws `Error('File "fake.txt" appears to contain binary data rather than plain text.')` before calling `setEditorText()`.
3. **Test Vector C (Valid plain text `.txt` containing literal `<script>` strings)**:
   - Input: `new File(['<b>Literal text</b>'], 'notes.txt', { type: 'text/plain' })`
   - Evaluation: Read as raw plain text and assigned to `el.ttsTextInput.value` and history/batch nodes via `textContent`, ensuring HTML markup is never parsed or executed as active DOM.
