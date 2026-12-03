# VoiceCraftX — Accessibility Audit Report (WCAG 2.2 AA Target)

**Application:** VoiceCraftX (`https://voicecraftx.surge.sh/`)  
**Date:** 2026-12-03

---

## 1. Accessibility Improvements Implemented
- **Modal Focus Trapping & Restoration (`script.js`):** Added `trapModalFocus()` on `Tab` / `Shift+Tab` for `confirmModal`, `shareModal`, and `devProfileModal` so keyboard focus cannot escape behind open dialogs, alongside `Escape` closing and trigger focus restoration.
- **High-Contrast Mode Without Fixed-Position Breakage (`style.css`):** Replaced `filter: contrast(1.15)` on `html.a11y-high-contrast` (which broke `position: fixed` elements) with high-contrast CSS variable overrides for both dark and light themes.
- **Accessibility Toolbar (`index.html`, `script.js`):** Added `#a11yToggleBtn` popover supporting Text Size (`100%`, `112%`, `125%`), High Contrast Mode, and Reduced Motion (`prefers-reduced-motion` + manual toggle), persisted in `localStorage`.
- **Keyboard Shortcuts:** Preserved `Space` (scoped to converter/active playback), `Escape`, `Ctrl+Enter`, `Ctrl+S`, `Ctrl+F`, `Ctrl+H`, `Ctrl+Shift+F`, and `Ctrl+Shift+C` (with confirmation).

## 2. Automated Accessibility Checks (Headless Edge)
- `btnsWithoutLabel: 0` (every button has visible text or `aria-label`/`title`).
- `imgsWithoutAlt: 0` (every `<img>` has a descriptive `alt`).
- `h1Count: 1` across `index.html` and all 7 `pages/*.html` files.
- `modalsHaveAriaModal: true` (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`).
- `modalFocusOk: true` (focus moves to dialog close button on open).

## 3. Manual Verification Still Recommended
- Full screen-reader walkthrough with NVDA (Windows) and VoiceOver (macOS/iOS) across live speech announcements and Reading Mode.
- Color contrast spot-check with axe DevTools / Lighthouse in interactive Chrome DevTools.
