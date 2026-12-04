# Changelog — VoiceCraftX

## [2.3.0] - 2026-12-04
### Changed
- **Dynamic State-Driven Speech Playback Controls:** Replaced always-visible/disabled Pause, Stop, and Replay controls with a centralized state machine in `setPlayerStatus(status, label)` (`idle`, `playing`, `paused`, `completed`, `stopped`, `error`).
- **Transport UI (`index.html` & `script.js`):** Added `#playerPlayBtn` (`#playerPlayLabel`) and `#playerEmptyHint` ("Enter some text to start playback."); `#pauseResumeBtn`, `#stopBtn`, and `#replayBtn` now appear only in relevant active/completed states.
- **Mid-Playback Editor & Shortcut Sync:** Clearing editor text during playback stops speech and resets to `idle`; `Space`, `Escape`, and Reading Mode controls use the `'playing'` state consistently.
- **Service Worker:** Bumped `CACHE_NAME` to `'voicecraftx-static-v13'` in `sw.js`.

## [2.2.0] - 2026-12-04
### Added
- **Developer Portfolio Integration:** Added **HAZIM BASHIR FAQEER · Developer Portfolio · Visit My Portfolio** (`https://haxim.vercel.app/`) inside the About Developer modal across `index.html` and all 7 `pages/*.html`.
- **Three-Option Theme Selector Dropdown:** Replaced single-click cycler with `Light`, `Dark`, and `System` dropdown menu (`role="menu"`, `menuitemradio`, keyboard navigation, `localStorage` persistence).
- **Offline TTS Voice Pack Manager (`meSpeak` · `GPL-3.0`):** Added IndexedDB caching (`voicecraftx_offline_models_db`), storage summary, `en/en-n` (English Northern), offline preview, export selection, and per-pack / clear-all deletion.
- **Voice A vs Voice B Comparison:** Added sequential A/B comparison with shared editable sample text.
- **Voice Source Filter:** Added `Offline / Local Voices` vs `Browser / Network Voices` filter alongside Presentation and Language filters.

### Fixed
- **Desktop Hamburger Menu Bug:** Fixed `.btn` specificity overriding `.mobile-menu-btn { display: none; }` on desktop (`>= 1024px`).
- **Voice Gender Guessing Removed:** Removed `FEMALE_NAME_HINTS` / `MALE_NAME_HINTS`; `detectVoiceGender()` now uses verified metadata only and displays `Unknown` when unverified.
- **Accessibility Center Layout & Floating Sync:** Added fixed `.a11y-modal-header` with independent `.a11y-modal-body` scrolling, organized into 6 categories, removed `"A11y"` text label from header button, and synced `#a11yFabBtn` visibility with `#devFloatingWidget`.
- **Mobile Nav Scroll Lock:** Added `modal-open` body lock and `Escape` close/focus restoration for `#mobileNavDrawer`.

## [2.1.0] - 2026-12-03
- Implemented Universal Accessibility (WCAG 2.2 AA `axe-core` 0 violations), Accessibility Center, and complete Surge.sh migration (`https://voicecraftx.surge.sh/`).
