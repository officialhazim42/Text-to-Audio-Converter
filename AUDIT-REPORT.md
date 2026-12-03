# VoiceCraftX — Production Audit, Debugging & Readiness Report

**Project:** VoiceCraftX (`https://voicecraftx.netlify.app/`)  
**Developer:** Hazim Bashir (`@officialhazim42` · `hazimbashir.dev@gmail.com`)  
**Audit Date:** 2026-12-03  
**Scope:** End-to-end static architecture, live Netlify deployment inspection, JavaScript/HTML/CSS audit, core TTS & audio export testing, social sharing, developer attribution widget, responsive viewports (`320px`–`1920px`), SEO, security headers, and PWA readiness.

---

## 1. Executive Summary & Project Health Overview

VoiceCraftX is a client-side HTML5, CSS3, and Vanilla ES6+ JavaScript Text-to-Speech studio using the Web Speech API (`window.speechSynthesis`), Web Audio API, `MediaRecorder` API, and client-side `meSpeak` + `lamejs` for WAV, MP3, and WebM export.

During the audit, **one P0 critical production deployment failure** was discovered on `https://voicecraftx.netlify.app/`:
- The repository contained leftover Vite/React template files (`package.json`, `vite.config.ts`, `tsconfig.json`, `src/`, `public/`) with no `netlify.toml`. Netlify auto-detected Vite, ran `vite build`, and published `dist/` instead of the root static site.
- Consequently, on the live production site, **`/script.js` returned HTTP 404**, rendering the entire application non-functional in production, alongside 404s for `/pages/*.html`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/favicon.svg`, `/sw.js`, `/assets/voicecraftx-social-preview.png`, and `/assets/hazim-bashir-dev.png`, and missing `_headers` / `_redirects`.

Locally, the static application had clean HTML/CSS/JS foundations with strong XSS hygiene (`textContent` / `.value` usage) and CSP hash alignment, alongside several **P1/P2 JavaScript & UX bugs** (Web Speech utterance GC/restart race, Batch Queue export ignoring per-item voice & missing concurrency guard, global `Space` key hijacking page scroll outside the converter view, and Reading Mode duplicate-sentence highlighting).

All P0, P1, and P2 issues have been fixed in the workspace and verified locally in headless Microsoft Edge.

---

## 2. Issues Discovered & Fixed (By Priority)

### P0 – Critical

1. **Netlify Vite Auto-Detection Broke Live Production Site**
   - **Evidence (Live):** `HEAD` and headless browser requests to `https://voicecraftx.netlify.app/` returned:
     - `404` on `/script.js`, `/sw.js`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/favicon.svg`, `/pages/about.html`, `/assets/voicecraftx-social-preview.png`, `/assets/hazim-bashir-dev.png`, and `/assets/assets/icons/icon-192.png`.
     - Missing `Content-Security-Policy` and security headers from `_headers`.
     - Live HTML served `<link rel="stylesheet" href="/assets/index-DpaVRrVX.css">` and `<meta name="msapplication-config" content="data:text/xml;base64,...">` from Vite's `dist/` output.
   - **Fix:**
     - Added [`netlify.toml`](netlify.toml) explicitly setting `publish = "."` and `command = "echo 'VoiceCraftX static site ready'"`.
     - Removed unused leftover React/Vite template files (`src/`, `public/`, `vite.config.ts`, `tsconfig.json`, `package.json`, `metadata.json`, `.env.example`).

### P1 – High

1. **Web Speech API Utterance GC & Rapid-Restart / Stuck-Paused Bug (`script.js`)**
   - **Cause:** `SpeechSynthesisUtterance` was held only as a local variable in `speakChunkAt()`, risking premature garbage collection in Chromium/Safari (causing `onend`/`onboundary` to stop firing). Additionally, calling `speechSynthesis.cancel()` followed synchronously by `speak()` while `speaking`/`pending`/`paused` could drop the new utterance or leave the engine paused.
   - **Fix:** Stored `state.playback.currentUtterance = utt` (cleared on `onend`/`onerror`/`stopSpeechPlayback`), called `speechSynthesis.resume()` if `paused` before `cancel()`, and added a `35ms` session-guarded yield when interrupting active/pending/paused speech.
2. **Batch Queue Export Ignored Per-Item Voice & Lacked Concurrency Guard (`script.js`)**
   - **Cause:** `exportSingleBatchItem()` ignored `item.voiceURI` and did not check `state.exportState.busy`.
   - **Fix:** Extracted `getSuggestedExportVoice(bcp47Lang)` to map each batch item's assigned voice language to a matching `meSpeak` export voice, added `state.exportState.busy` guard + `finally` cleanup, and updated the row's status cell (`data-batch-status-id`) with live synthesis progress.

### P2 – Medium

1. **Global `Space` Shortcut Hijacked Scrolling on Non-Converter Views (`script.js`)**
   - **Cause:** Pressing `Space` on `Home`, `Features`, `Help Center`, or `Voice Library` called `e.preventDefault()` and triggered `startSpeechPlayback()`.
   - **Fix:** Restricted `Space` play/pause handling to `inConverterView || state.playback.status === 'speaking' || state.playback.status === 'paused'`.
2. **Reading Mode Duplicate Sentence Highlight (`script.js`)**
   - **Cause:** `sectionText.includes(activeChunkText)` highlighted every identical short sentence in Reading Mode.
   - **Fix:** Matched sentence-level Reading Mode items by `idx === state.playback.currentIndex` when `state.playback.mode === 'editor'`.
3. **Service Worker Cache Version (`sw.js`)**
   - **Fix:** Bumped `CACHE_NAME` from `voicecraftx-static-v4` to `voicecraftx-static-v5` so returning PWA users receive the updated `script.js`.

---

## 3. Security, SEO, Social & Accessibility Findings

- **Security (`_headers`, `index.html`, `pages/*.html`, `script.js`):**
  - `_headers` defines `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN`, and `Strict-Transport-Security`.
  - Verified SHA-256 hash of the inline theme pre-paint `<script>` across `index.html` and all 7 `pages/*.html` files matches `'sha256-DhMBGwTDyQzSt899+kPSE0Jw2lPvUCsn7ly31jY4abA='` in `_headers`.
  - `.txt` file import validates `.txt` extension, `text/plain` MIME type, 2 MB size cap, and rejects NUL bytes (`\u0000`).
  - All `target="_blank"` external links include `rel="noopener noreferrer"`.
- **SEO & Social Sharing:**
  - `index.html` and all `pages/*.html` have unique `<title>`, `<meta name="description">`, single `<h1>`, `rel="canonical"` pointing to `https://voicecraftx.netlify.app/...`, Open Graph tags, Twitter/X card tags, and JSON-LD `WebApplication` schema.
  - `assets/voicecraftx-social-preview.png` verified at `1200×630` PNG (`500,298` bytes). (`assets/og-image.png` is an identical copy kept for `README.md` / `sw.js` compatibility.)
  - `robots.txt` allows `/` and references `https://voicecraftx.netlify.app/sitemap.xml`.
- **Developer Attribution System:**
  - `assets/hazim-bashir-dev.png` (`1254×1254` PNG) is preserved untouched. Floating widget, expandable attribution bar, `devProfileModal`, Escape key handling, Back to Top button, and all social/email links (`@officialhazim42`, `hazimbashir.dev@gmail.com`) are present across `index.html` and `pages/*.html`.

---

## 4. Testing Performed & Observed Results

| Check / Test | Environment | Result | Notes |
| :--- | :--- | :--- | :--- |
| `node --check script.js` & `sw.js` | Local Node v24.21.0 | **PASS** | Exit code 0 after final edits |
| Python HTML/ID/CSP/Ref/PNG audit | Local workspace | **PASS** | 0 missing DOM IDs, 0 broken local refs, CSP hash exact match |
| Responsive viewport overflow (`320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920` px) | Headless Edge (`http://127.0.0.1:4175`) | **PASS** | `scrollWidth <= clientWidth` across `home`, `text-to-speech`, `voice-library`, `batch-queue` |
| Audio Export (WAV & MP3 via `meSpeak` + `lamejs`) | Headless Edge (`http://127.0.0.1:4175`) | **PASS** | Generated `blob:` WAV (`86.2 KB`, `0:02`) and MP3 (`32.2 KB`, `0:02`) |
| Local Smoke Suite (Editor stats, Undo/Redo, Find & Replace, `.txt` drop import, Settings, History, Theme toggle, Dev modal, Share modal, `pages/about.html`, Asset 200s) | Headless Edge (`http://127.0.0.1:4175`) | **PASS** | 0 JS exceptions, 0 HTTP `>= 400` responses |
| Speech Playback (`playBtn` -> `stopBtn`) | Headless Edge (programmatic `.click()`) | **OBSERVED** | Headless Chromium blocks `speechSynthesis.speak` without real user gesture (`Error (not-allowed)`), handled cleanly without uncaught exceptions |
| Live Production Check (`https://voicecraftx.netlify.app/`) | Pre-deploy live URL | **FAIL (P0)** | Live site currently serves old Vite `dist/` build (`/script.js` 404) until updated repo is deployed |

---

## 5. Known Limitations & Remaining Manual Tasks

1. **Redeploy to Netlify (Required):** Commit and push the updated repository (including `netlify.toml` and removal of the leftover Vite/React files) to trigger a fresh Netlify deploy. Once deployed, verify `https://voicecraftx.netlify.app/script.js`, `/robots.txt`, `/sitemap.xml`, `/assets/voicecraftx-social-preview.png`, `/pages/about.html`, and `Content-Security-Policy` headers return HTTP `200`.
2. **Browser-Native `SpeechSynthesis` Audio Export Limitation:** Browser-native `window.speechSynthesis` does not expose raw PCM/audio streams to web pages. VoiceCraftX honestly uses client-side `meSpeak` + `lamejs` / `MediaRecorder` for downloadable WAV, MP3, and WebM files; languages not bundled in `meSpeak` are clearly noted in the UI.
3. **Interactive Manual Verification:** Test live `SpeechSynthesis` audio output with a real user click across Chrome, Edge, Firefox, and Safari, and verify social preview cards using Facebook Sharing Debugger / X Card Validator after redeploying to Netlify.
