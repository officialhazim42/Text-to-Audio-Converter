# VoiceCraftX — Performance & Resource Management Report

**Application:** VoiceCraftX (`https://voicecraftx.surge.sh/`)  
**Date:** 2026-12-03

---

## 1. Architecture & Loading Characteristics
- **Zero Framework / Bundle Overhead:** Pure HTML5, CSS3, and Vanilla ES6+ JavaScript (`script.js` with `defer`).
- **Font Loading:** Google Fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`) use `preconnect` and `display=swap`.
- **Conditional Codec Loading:** `meSpeak` (`~esm` + JSON voice packs) is dynamically imported on demand only when the user previews or exports audio, avoiding upfront payload on initial page load.
- **Asset Optimization:** Removed the `500,298`-byte duplicate `assets/og-image.png` and optimized `assets/voicecraftx-social-preview.png` (`1200×630`, `489,722` bytes). `assets/hazim-bashir-dev.png` uses `loading="lazy"` inside the modal.

## 2. Memory & Storage Leak Fixes
- **IndexedDB Connection Cleanup (`script.js`):** Added `db.close()` after `loadAudioLibrary()`, `saveAudioToLibrary()`, `deleteAudioFromLibrary()`, and `clearAudioLibrary()` transactions complete, preventing lingering IDB connections.
- **Audio Library Storage Cap:** Capped stored IndexedDB exports at the 15 most recent items with manual delete and Clear All controls.
- **Object URL Revocation:** Revoked `blob:` URLs on new export, preview completion (`ended`), and `beforeunload`.
- **Service Worker (`sw.js`):** Bumped `CACHE_NAME` to `voicecraftx-static-v9` with network-first HTML navigation and stale-while-revalidate static assets, plus an update-available toast notification.

## 3. Manual Lighthouse Note
- Headless Edge CDP checks confirmed `0` JS exceptions and `0` failed network requests. Full Core Web Vitals (LCP, INP, CLS) should be measured in Chrome DevTools Lighthouse against the live HTTPS Surge.sh URL after deployment.
