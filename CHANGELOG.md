# Changelog — VoiceCraftX

## [2.0.0] - 2026-12-03
### Added
- **Client-Side Writing Assistant & Speech Prep:** Prepare for Natural Speech with clean-text preview, Insert Pause, Expand Abbreviations, and Preview Speech Chunks.
- **Audio Library (IndexedDB):** Persistent local storage for generated WAV, MP3, and WebM exports with Play, Download, Delete, and Clear All.
- **Offline Export Voice Preview:** Added `Preview Export Voice (meSpeak)` button to audition the offline synthesizer before exporting.
- **8 Built-in Speech Presets:** Natural Reading, Professional Narration, Educational Reading, Storytelling, Fast Reading, Slow Reading, Presentation, Accessibility Reading.
- **Document Library Search, Sort & Duplicate:** Filter scripts by text/title, sort by recent or A–Z, and duplicate active scripts.
- **Batch Queue Edit & Reorder:** Edit existing batch entries and move entries Up/Down.
- **Voice Library Comparison:** Side-by-side comparison of up to 2 voices with Local/Default badges.
- **Reading Mode & Accessibility Tools:** Reading Mode Play/Pause/Stop, Font Size, Line Spacing, Dark Reader toggle, plus global A11y menu (Font Size, High Contrast, Reduced Motion) and `Ctrl+Shift+C` shortcut.
- **Home Page Sections & SEO:** Updated Hero copy, added 5-step How It Works section, 12-question FAQ, `WebSite` & `FAQPage` JSON-LD, PWA update toast, and Surge.sh deployment & promotion docs (`PROMOTION-KIT.md`, `SEO-IMPLEMENTATION.md`, `FEATURES.md`, `CHANGELOG.md`).

### Fixed
- Retained `SpeechSynthesisUtterance` reference to prevent premature browser GC and added paused-resume + `35ms` yield for reliable restarts.
- Mapped per-item voice language in Batch Queue export and added `state.exportState.busy` guard.
- Scoped global `Space` shortcut to the converter view or active playback so page scrolling works normally elsewhere.
- Fixed Reading Mode duplicate sentence highlighting by matching chunk index.
- Migrated all production URLs to `https://voicecraftx.surge.sh/`, removed unused Vite/React/legacy hosting files and duplicate `og-image.png`, and added `.surgeignore`.
