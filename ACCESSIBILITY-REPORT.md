# VoiceCraftX — Universal Accessibility Report (WCAG 2.2 AA Target)

**Application:** VoiceCraftX (`https://voicecraftx.surge.sh/`)  
**Date:** 2026-12-03

---

## 1. Automated `axe-core` Audit & Fixes Applied

An automated `axe-core@4.10.2` scan (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) was run in headless Microsoft Edge across all 7 application routes (`home`, `text-to-speech`, `voice-library`, `batch-queue`, `features`, `help-center`, `troubleshooting-faq`), `pages/about.html`, Light theme, and the open Accessibility Center modal.

### Violations Found & Resolved
1. **Critical (`aria-allowed-attr`, `aria-required-children`) — Voice Library Tabs (`index.html`):**
   - **Cause:** `[data-voice-tab]` buttons inside `role="tablist"` had `aria-selected` without `role="tab"`.
   - **Fix:** Added `role="tab"` to all 3 Voice Library tab buttons and added `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard navigation to all `role="tablist"` groups in `script.js`.
2. **Serious (`color-contrast`) — Primary Buttons, Active Speed Chips & Light-Mode Accents (`style.css`):**
   - **Cause:** `#3b82f6` (dark mode `--accent`) and `#38bdf8` (cyan) with white or light backgrounds fell below `4.5:1`.
   - **Fix:** Updated `.btn-primary`, `.chip-btn.active`, and `.a11y-preset-btn.is-active` to `#1d4ed8` with `#ffffff` text (`6.70:1` contrast ratio), and added `#1d4ed8` light-theme overrides for `.cleanup-tool-accent` and `.a11y-section-title`.
3. **Serious (`target-size`) — Range Sliders (`style.css`):**
   - **Cause:** `.range-slider` had `6px` height, below WCAG 2.2 `2.5.8` `24×24px` target size.
   - **Fix:** Updated `.range-slider` to `height: 26px` with styled `::-webkit-slider-runnable-track` / `::-moz-range-track` and `20×20px` thumbs.

### Post-Fix Verification Result
- **`axe-core` Violations Across All Routes, `pages/about.html`, Dark & Light Themes, and Accessibility Center Modal:** **`0` violations** (`report: []`).
- **200% Browser Zoom Reflow (`640px` width, `deviceScaleFactor: 2`):** `scrollWidth === clientWidth` (`625px`), `0` horizontal overflow.

## 2. Screen Reader & Keyboard Enhancements
- Added `announceStatus()` using `#a11yLiveRegion` (`aria-live="polite"`) for voice loading, playback start/pause/resume/stop, export start/completion/failure, and batch queue reordering.
- Added `aria-valuetext` on `speedRange`, `pitchRange`, `volumeRange`, and `playerVolumeRange`.
- Implemented `trapModalFocus()` (`Tab`/`Shift+Tab`), `Escape` close, and trigger focus restoration across all modals.

## 3. Manual Verification Still Required
- Full assistive-technology walkthrough with NVDA (Windows), JAWS, or VoiceOver (macOS/iOS) to verify spoken announcements and reading flow in real screen readers.
