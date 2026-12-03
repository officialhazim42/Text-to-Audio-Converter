# VoiceCraftX — Audit & Surge.sh Deployment Readiness Report

**Project:** VoiceCraftX  
**Target Production URL:** `https://voicecraftx.surge.sh/`  
**Hosting Target:** Surge.sh (Static Hosting)  
**Developer:** Hazim Bashir (`@officialhazim42` · `hazimbashir.dev@gmail.com`)  
**Audit Date:** 2026-12-03

---

## 1. Executive Summary

VoiceCraftX is a pure static HTML5, CSS3, and Vanilla ES6+ JavaScript Text-to-Speech studio using the Web Speech API (`window.speechSynthesis`), Web Audio API, `MediaRecorder` API, and client-side `meSpeak` + `lamejs` for WAV, MP3, and WebM export.

The project was audited end-to-end, cleaned of unused React/Vite/Netlify scaffolding, updated across all metadata/SEO/social URLs to `https://voicecraftx.surge.sh/`, and verified locally in headless Microsoft Edge.

---

## 2. Issues Discovered & Fixes Applied

### Unused Scaffolding & Hosting Cleanup
- **Removed unused React/Vite template files:** `src/`, `public/`, `vite.config.ts`, `tsconfig.json`, `package.json`, `metadata.json`, `.env.example`.
- **Removed Netlify-specific configuration:** `netlify.toml`, `_headers`, `_redirects`.
- **Removed duplicate asset:** `assets/og-image.png` (500,298-byte exact duplicate of `assets/voicecraftx-social-preview.png`) and removed its entry from `sw.js` (bumped `CACHE_NAME` to `voicecraftx-static-v6`).
- **Added `.surgeignore`:** Excludes `.git`, `.gitignore`, `README.md`, `AUDIT-REPORT.md`, `walkthrough.md`, and `LICENSE` from the Surge.sh publish bundle.
- **No `200.html` SPA fallback added:** VoiceCraftX is a multipage static site (`index.html` + `pages/*.html`), so `200.html` is unnecessary.

### Domain & Metadata Migration (`https://voicecraftx.surge.sh/`)
- Updated Canonical URLs, Open Graph (`og:url`, `og:image`, `og:image:secure_url`), Twitter/X (`twitter:image`), and share preview links across `index.html` and all 7 pages in `pages/*.html`.
- Updated JSON-LD `WebApplication` `url` and `image` in `index.html`.
- Updated `getCanonicalShareUrl()` fallback in `script.js`.
- Updated `robots.txt` and `sitemap.xml` to `https://voicecraftx.surge.sh/`.
- Updated `README.md` with Surge.sh installation, login, and deployment instructions.

### JavaScript & Functional Fixes (`script.js`)
1. **Web Speech API Utterance GC & Rapid-Restart Fix:** Retained `state.playback.currentUtterance`, resumed paused speech before `cancel()`, and added a `35ms` session-guarded yield when interrupting active/pending/paused speech.
2. **Batch Queue Export Voice Mapping & Guard:** Added `getSuggestedExportVoice()` to map each batch item's assigned voice language to a `meSpeak` export voice, added a `state.exportState.busy` concurrency guard, and updated the row status cell (`data-batch-status-id`) with live progress.
3. **Global `Space` Shortcut Scoping:** Restricted `Space` play/pause to `inConverterView` or active playback so `Space` scrolls normally on other pages.
4. **Reading Mode Active Highlight:** Matched sentence-level Reading Mode items by chunk index (`idx === state.playback.currentIndex`) when `state.playback.mode === 'editor'`.

---

## 3. Local Verification & Testing Performed

| Check / Test | Environment | Result | Notes |
| :--- | :--- | :--- | :--- |
| `node --check script.js` & `sw.js` | Local Node v24.21.0 | **PASS** | Exit code 0 |
| Python HTML/ID/Ref/PNG audit | Local workspace | **PASS** | 0 missing DOM IDs, 0 broken local refs, `voicecraftx-social-preview.png` (`1200×630`) & `hazim-bashir-dev.png` (`1254×1254`) verified |
| Responsive viewport overflow (`320px`–`1920px`) | Headless Edge (`127.0.0.1`) | **PASS** | `scrollWidth <= clientWidth` across `home`, `text-to-speech`, `voice-library`, `batch-queue` |
| Audio Export (WAV & MP3) | Headless Edge (`127.0.0.1`) | **PASS** | Generated `blob:` WAV (`86.2 KB`, `0:02`) and MP3 (`32.2 KB`, `0:02`) |
| Smoke Suite (Editor stats, Undo/Redo, Find & Replace, `.txt` drop, Settings, History, Theme, Dev modal, Share modal, `pages/about.html`, Assets) | Headless Edge (`127.0.0.1`) | **PASS** | 0 JS exceptions, 0 HTTP `>= 400` responses |
| Surge CLI & Domain Check | `surge v0.57.1` | **PASS** | Authenticated as `hazimbashirfaqeer@gmail.com` (Free); `https://voicecraftx.surge.sh/` currently returns `404` (unclaimed/not live) |

---

## 4. Surge.sh Limitations & Remaining Manual Steps

1. **Custom HTTP Headers Not Supported on Surge.sh Free Tier:** Surge.sh does not honor `_headers` or `_redirects`, and free Surge hosting does not allow custom `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, or `Permissions-Policy` response headers. Client-side XSS hygiene (`textContent` / `.value`), strict `.txt` upload validation, and `rel="noopener noreferrer"` remain active in markup and JavaScript.
2. **Browser-Native `SpeechSynthesis` Export Limitation:** Browsers do not expose raw audio from `window.speechSynthesis`. WAV/MP3/WebM downloads use client-side `meSpeak` + `lamejs` / `MediaRecorder`.
3. **Deployment Confirmation:** `surge ./ voicecraftx.surge.sh` is ready to run once you confirm publishing to `https://voicecraftx.surge.sh/`.
