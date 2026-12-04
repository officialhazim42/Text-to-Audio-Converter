# VoiceCraftX — Test Results

**Environment:** Windows 11, Node.js `v24.21.0`, Python `3.14.6`, Headless Microsoft Edge (CDP) against local static server  
**Date:** 2026-12-04

---

## 1. Automated Verification Summary

| Category | Test Case | Result | Evidence |
| :--- | :--- | :--- | :--- |
| **Syntax** | `node --check script.js` & `sw.js` | **PASS** | Exit code `0` |
| **DOM & Assets** | `audit_check.py` (IDs, local refs, canonicals, OG, PNG dimensions) | **PASS** | `0` missing IDs, `0` broken refs across `index.html` & 7 `pages/*.html` |
| **Desktop Nav** | `1024, 1280, 1440, 1920` px | **PASS** | `.main-nav` `flex`, `#mobileMenuBtn` `none`, `0` overflow |
| **Mobile Nav** | `320, 360, 375, 390, 414, 430, 480` px | **PASS** | `.main-nav` `none`, `#mobileMenuBtn` `inline-flex`, `0` overflow |
| **Theme Dropdown** | Open menu, select Light & Dark, persist `localStorage` | **PASS** | `themeDropdownOpen: true`, `lightSelected: true`, `darkSelected: true` |
| **Portfolio Link** | `https://haxim.vercel.app/` (`target="_blank"`, `noopener`) | **PASS** | `portfolioOk: true` |
| **Accessibility Center** | FAB sync, tooltip, 6 categories, fixed header + scrollable body | **PASS** | `fabVisible: true`, `a11yCategories: 6`, `a11yHeaderFixed: true`, `a11yBodyScrollable: true` |
| **Voice & Offline Packs** | Verified gender labels (no guessing) + IndexedDB offline pack cache | **PASS** | `hasUnknownOrVerifiedGender: true`, `offlinePackCached: "1 of 28 cached (112.3 KB)"` |
| **Audio Exports** | WAV (`RIFF`), MP3 (`lamejs`), WebM (`MediaRecorder`) | **PASS** | Valid non-empty `blob:` files & headers verified |
| **`axe-core` WCAG 2.2 AA** | All 7 routes, `pages/about.html`, Light/Dark themes, 200% zoom | **PASS** | `0` violations, `0` overflow at `640px` (`zoom200`) |
| **Playback State Machine** | `test_playback.mjs` (11 transitions via DOM `speechSynthesis` spy) | **PASS** | `0` console/page errors; verified `idle` (empty & valid text), `playing`, `paused`/`resumed`, `completed` (`Replay`), `stopped` (`Play Again`), mid-play clear -> `idle`, `error` |

## 2. Manual Testing Still Required
1. Interactive `window.speechSynthesis` playback and Voice A/B preview with real user clicks across Chrome, Edge, Firefox, and Safari.
2. Screen-reader walkthrough (NVDA / VoiceOver) and live post-deployment verification on `https://voicecraftx.surge.sh/`.
