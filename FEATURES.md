# VoiceCraftX — Implemented Features Reference

**Production URL:** `https://voicecraftx.surge.sh/`  
**Architecture:** Pure Static HTML5 + CSS3 + Vanilla ES6+ JavaScript (No backend, no database, no login)

---

## 1. Navigation, Theme Selector & Developer Portfolio
- **Desktop vs Mobile Navigation:** Horizontal navigation at `>= 1024px` (hamburger completely hidden); mobile drawer at `<= 1023px` with scroll lock, Escape to close, and link-click auto-close.
- **Three-Option Theme Selector:** Keyboard-accessible dropdown (`Light`, `Dark`, `System`) with Lucide icons, active check indicator, `localStorage` persistence, and OS `prefers-color-scheme` sync when `System` is selected.
- **Developer Portfolio Integration:** Official portfolio card (`https://haxim.vercel.app/`, **HAZIM BASHIR FAQEER · Developer Portfolio · Visit My Portfolio**) inside the About Developer modal across `index.html` and all `pages/*.html`.

## 2. Voice Library, A/B Comparison & Offline Voice Packs
- **Verified Presentation & Source Badges:** Displays `Male`, `Female`, `Neutral`, or `Unknown` from verified voice metadata only (never guessed from personal names), plus `Local / Offline` vs `Browser Voice` badges with Lucide icons.
- **Combined Filters:** Search, Language, Presentation (`All`, `Male`, `Female`, `Neutral`, `Unknown`), Source (`All`, `Offline / Local`, `Browser / Network`), Favorites, and Recently Used.
- **Voice A vs Voice B Comparison:** Shared editable sample text with sequential **Preview Voice A** and **Preview Voice B** buttons (preventing simultaneous playback).
- **Offline TTS Voice Packs (`meSpeak` · `GPL-3.0`):** 28 verified downloadable `meSpeak` voice packs (`~8 KB – 115 KB` each, including `en/en-us`, `en/en-rp`, `en/en`, `en/en-sc`, `en/en-n`, `fr`, `de`, `es`, `it`, `pt`, `zh`, `tr`, `pl`, `nl`, `sv`, etc.) cached in IndexedDB (`voicecraftx_offline_models_db`) for genuine offline synthesis, preview, export selection, and deletion. *(Note: `meSpeak@2.0.2` does not bundle Hindi `hi` or Russian `ru`, and Piper ONNX/WASM models are not bundled due to multi-megabyte size; browser-native `speechSynthesis` handles OS-installed Hindi/Indian English voices.)*

## 3. Accessibility Center
- **Floating Accessibility Button (`#a11yFabBtn`):** Icon-only bottom-right button (`"Accessibility Settings"` tooltip) synced with `#devFloatingWidget` visibility.
- **Fixed Header + Independent Scrollable Body:** Sticky/fixed header (`Accessibility Center`, `Customize your browsing experience.`, `Reset All Settings`, `Close`) with 6 organized categories: **Accessibility Presets**, **Visual Accessibility**, **Reading Assistance**, **Navigation Assistance**, **Focus & Attention**, and **Motion & Animation**.

## 4. Text Editor, Audio Export, Batch Queue & Libraries
- Live counters, Undo/Redo, Find & Replace, `.txt` import, Writing Assistant & Speech Prep, Document Library (`localStorage` + Search/Sort/Duplicate), Reading Mode, Audio Export (WAV, MP3, WebM + Preview Export Voice), IndexedDB Audio Library, and Batch Queue (Add, Edit, Reorder, Play All, Export).
