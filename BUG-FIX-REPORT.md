# VoiceCraftX — Bug Fix Report

**Project:** VoiceCraftX  
**Target Domain:** `https://voicecraftx.surge.sh/`  
**Date:** 2026-12-03

---

## 1. P0 – Unused Scaffolding & Hosting Cleanup
- **Description:** Repository contained unused React/Vite template files (`src/`, `public/`, `vite.config.ts`, `tsconfig.json`, `package.json`, `metadata.json`, `.env.example`) and Netlify files (`netlify.toml`, `_headers`, `_redirects`).
- **Root Cause:** Leftover starter template and prior hosting configuration.
- **Fix Implemented:** Removed all unused React/Vite and Netlify files; added `.surgeignore` to exclude docs and `.git` from Surge.sh uploads.
- **Verification:** Confirmed `index.html` is at root, `0` broken local asset/page references, and `surge` CLI targets root `./`.

## 2. P1 – Web Speech API Utterance GC & Rapid-Restart Race
- **Description:** Long chunks could stop firing `onend`/`onboundary`, and restarting speech while speaking or paused could drop the new utterance.
- **Root Cause:** `utt` was only a local variable in `speakChunkAt()`, and `speechSynthesis.cancel()` was followed synchronously by `speak()` without resuming a paused engine or yielding.
- **Fix Implemented:** Stored `state.playback.currentUtterance = utt` (cleared on end/error/stop), called `speechSynthesis.resume()` if paused before `cancel()`, and added a `35ms` session-guarded delay when interrupting active/pending/paused speech (`script.js`).
- **Verification:** Verified `node --check script.js` passes and playback error/stop transitions run without uncaught exceptions in headless Edge.

## 3. P1 – Batch Queue Export Voice Mapping & Concurrency Guard
- **Description:** Exporting an individual batch item ignored its assigned voice and lacked a concurrent-export guard.
- **Root Cause:** `exportSingleBatchItem()` omitted `voiceId` mapping and `state.exportState.busy`.
- **Fix Implemented:** Extracted `getSuggestedExportVoice(bcp47Lang)`, mapped `item.voiceURI` to a matching `meSpeak` voice, guarded with `state.exportState.busy` + `finally` reset, and updated row status cells (`data-batch-status-id`) live (`script.js`).
- **Verification:** Verified in headless Edge with zero errors.

## 4. P1 – Offline Export Synthesizer Voice Preview
- **Description:** Users had no way to audition the offline `meSpeak` export voice separately from native `speechSynthesis` voices.
- **Root Cause:** No preview button existed in the Export Panel.
- **Fix Implemented:** Added `#previewExportVoiceBtn` (`Preview Export Voice (meSpeak)`) in `index.html` and `previewExportVoice()` in `script.js` with object URL cleanup on `ended` and `beforeunload`.
- **Verification:** Verified in headless Edge (`previewExportRan: true`, `0` console errors).

## 5. P2 – Production Domain Migration to `https://voicecraftx.surge.sh/`
- **Description:** Canonical, OG, Twitter, JSON-LD, `robots.txt`, `sitemap.xml`, `script.js`, and `README.md` referenced `voicecraftx.netlify.app`.
- **Root Cause:** Previous hosting target URL.
- **Fix Implemented:** Updated all references to `https://voicecraftx.surge.sh/`.
- **Verification:** `Select-String` confirmed `0` remaining `netlify` references in `index.html`, `pages/*.html`, `script.js`, `robots.txt`, `sitemap.xml`, and `README.md`.

## 6. P2 – Global `Space` Key Scroll Hijack
- **Description:** Pressing `Space` on `Home`, `Features`, or `Help Center` prevented scrolling.
- **Root Cause:** Global `keydown` listener handled `e.code === 'Space'` regardless of active route.
- **Fix Implemented:** Scoped `Space` play/pause to `inConverterView || state.playback.status === 'speaking' || state.playback.status === 'paused'` (`script.js`).
- **Verification:** Verified via code inspection and `node --check script.js`.

## 7. P2 – Batch Queue Entry Editing
- **Description:** Batch Queue supported Add and Remove but not Edit.
- **Root Cause:** No edit state or button existed in `renderBatchTable()`.
- **Fix Implemented:** Added `Edit` button per row, `startEditBatchItem()`, `cancelEditBatchItem()`, `#batchSubmitBtn`, and `#batchCancelEditBtn` (`index.html`, `script.js`).
- **Verification:** Verified in headless Edge (`batchEditedTitle: "Item One Edited"`).

## 8. P2 – Reading Mode Duplicate Highlight & Duplicate Asset
- **Description:** Identical short sentences in Reading Mode highlighted together; `assets/og-image.png` duplicated `assets/voicecraftx-social-preview.png`.
- **Root Cause:** Substring matching in `renderReadingMode()`; duplicate asset file.
- **Fix Implemented:** Matched sentence items by `idx === state.playback.currentIndex` (`script.js`), removed `assets/og-image.png`, and updated `sw.js` (`voicecraftx-static-v6`).
- **Verification:** Verified Reading Mode renders cleanly and `sw.js` passes `node --check sw.js`.
