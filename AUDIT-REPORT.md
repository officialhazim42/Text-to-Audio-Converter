# VoiceCraftX — Complete Production Audit Report

**Project:** VoiceCraftX  
**Target Production URL:** `https://voicecraftx.surge.sh/`  
**Hosting Platform:** Surge.sh (Static Hosting)  
**Developer:** Hazim Bashir (`@officialhazim42` · `hazimbashir.dev@gmail.com`)  
**Audit Date:** 2026-12-03

---

## 1. Executive Summary

VoiceCraftX is a client-side HTML5, CSS3, and Vanilla ES6+ JavaScript Text-to-Speech studio using the Web Speech API (`window.speechSynthesis`), Web Audio API, `MediaRecorder` API, and client-side `meSpeak` + `lamejs` for downloadable WAV, MP3, and WebM audio files.

The complete project was audited across architecture, core TTS & text editor functionality, genuine audio export, batch queue, privacy & security, responsive design (`320px`–`1920px`), accessibility, SEO/social metadata, and Surge.sh deployment readiness.

---

## 2. Architecture & Asset Inventory

- **Core App:** `index.html`, `style.css`, `script.js`, `sw.js`, `manifest.webmanifest`, `browserconfig.xml`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`
- **Public Subpages (`pages/`):** `about.html`, `privacy-policy.html`, `terms-of-service.html`, `disclaimer.html`, `acceptable-use.html`, `accessibility.html`, `contact.html`
- **Assets (`assets/`):** `logo.png` (`512×512`), `logo-compact.svg`, `voicecraftx-social-preview.png` (`1200×630`), `hazim-bashir-dev.png` (`1254×1254`), `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`
- **SEO & Surge Config:** `robots.txt`, `sitemap.xml`, `.surgeignore`, `CNAME`

---

## 3. Issues Discovered (Classified by Severity)

### P0 – Critical
1. **Leftover Vite/React Scaffolding & Netlify Configs:** Unused `src/`, `public/`, `vite.config.ts`, `tsconfig.json`, `package.json`, `metadata.json`, `.env.example`, `netlify.toml`, `_headers`, `_redirects` were present in a pure static project targeting Surge.sh.

### P1 – High
1. **Web Speech API Utterance GC & Rapid-Restart Race (`script.js`):** `SpeechSynthesisUtterance` was not retained on `state.playback`, risking premature GC; synchronous `cancel()` → `speak()` on active/paused speech could drop or stall playback.
2. **Batch Queue Export Ignored Per-Item Voice & Lacked Concurrency Guard (`script.js`):** `exportSingleBatchItem()` ignored `item.voiceURI` and lacked `state.exportState.busy` protection.
3. **Missing Export Synthesizer Voice Preview (`index.html`, `script.js`):** Users could not preview the offline `meSpeak` export voice before generating a file.

### P2 – Medium
1. **Production URL References Pointed to Old Domain:** `index.html`, `pages/*.html`, `script.js`, `robots.txt`, `sitemap.xml`, and `README.md` referenced `voicecraftx.netlify.app` instead of `https://voicecraftx.surge.sh/`.
2. **Global `Space` Shortcut Hijacked Scrolling on Non-Converter Views (`script.js`):** Pressing `Space` on Home/Features/Help Center prevented scrolling.
3. **Batch Queue Missing Entry Edit Action (`index.html`, `script.js`):** Users could add/remove batch entries but not edit existing ones.
4. **Reading Mode Duplicate Sentence Highlight (`script.js`):** Substring matching highlighted duplicate short sentences simultaneously.
5. **Duplicate `assets/og-image.png` (`500,298` bytes):** Exact duplicate of `assets/voicecraftx-social-preview.png`.

### P3 – Low
1. **Service Worker Cache Version (`sw.js`):** Bumped to `voicecraftx-static-v6` after asset/script updates.

---

## 4. Privacy, Security & Surge.sh Limitations

- **Client-Side Privacy:** All text editing, `.txt` imports (strict `.txt` + `text/plain` + 2 MB + NUL-byte guard), and audio exports run locally in the browser; `localStorage` stores only user preferences/scripts/history.
- **Voice Distinction:** `pages/privacy-policy.html` clearly distinguishes offline OS voices, browser-vendor cloud/network voices, offline `meSpeak` audio exports, and static CDN libraries (`fonts.googleapis.com`, `cdn.jsdelivr.net`).
- **Surge.sh Hosting Limitation:** Surge.sh free tier does not support custom HTTP response headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`) or server-side `_redirects`. Client-side XSS hygiene (`textContent`/`.value`), safe URL handling, and `rel="noopener noreferrer"` remain enforced.
