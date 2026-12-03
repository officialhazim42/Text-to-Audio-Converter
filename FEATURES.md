# VoiceCraftX — Implemented Features Reference

**Architecture:** Pure Static HTML5 + CSS3 + Vanilla ES6+ JavaScript (No backend, no database, no login)

---

## 1. Text Editor & Document Library
- Live counters: Characters, Characters (no spaces), Words, Sentences, Paragraphs, Reading Time, Speaking Time.
- Undo / Redo (up to 60 snapshots), Find & Replace / Replace All (with Match Case), Select All, Paste, Copy, Clear (with confirmation).
- `.txt` file import & drag-and-drop (strict `.txt` + `text/plain` + 2 MB + NUL-byte validation).
- Cleanup tools: Extra Spaces, Empty Lines, Line Breaks, Clean Text, Smart Punctuation, Split Sentences, Paragraphs, Case Conversion.
- **Client-Side Writing Assistant & Speech Prep:** Prepare for Natural Speech (clean-text preview before applying), Insert Pause (`...`), Expand Abbreviations (`Dr.`, `Mr.`, `e.g.`, etc.), Preview Speech Chunks.
- **Document Library (`localStorage`):** New, Duplicate, Rename, Save (`Ctrl+S`), Delete, Search filter, Sort by Most Recent or Title.

## 2. Voice Library & Speech Playback
- Real browser/OS voice detection via `window.speechSynthesis` with async `voiceschanged` handling and Refresh Voices.
- Search, 18+ language filters, gender metadata filter, Favorites, Recently Used, Side-by-Side Voice Comparison, and Voice Preview.
- Long-text sentence chunking, Play, Pause, Resume, Stop, Replay, Speed (`0.5x–2.0x`), Pitch (`0.5–2.0`), Volume (`0%–100%`), and 8 built-in Speech Presets.
- **Reading Mode:** Clickable sentence/paragraph sections, live word highlight, Play/Pause/Stop controls, Font Size, Line Spacing, and Dark Reader theme.

## 3. Audio Export & IndexedDB Audio Library
- Honest client-side synthesis via `meSpeak` + Web Audio / `lamejs` / `MediaRecorder` for **WAV**, **MP3**, and **WebM** with **Preview Export Voice (meSpeak)**, progress bar, and cancel button.
- **Audio Library (IndexedDB):** Stores up to 15 recent exports locally with Play, Save/Download, Delete, and Clear All.

## 4. Batch Queue, Accessibility, PWA & Developer Widget
- **Batch Queue:** Add, Edit, Reorder (Up/Down), Remove, multi-`.txt` import, Play All, Stop, individual/sequential Export.
- **Accessibility Tools:** Global Text Size (`Default`, `Large`, `XL`), High Contrast Mode, Reduce Motion, Focus Mode, Keyboard Shortcuts (`Space`, `Esc`, `Ctrl+Enter`, `Ctrl+Shift+C`, `Ctrl+S`, `Ctrl+F`, `Ctrl+H`, `Ctrl+Shift+F`).
- **PWA & Developer Widget:** Installable manifest, versioned Service Worker (`sw.js`) with update notification, Social Share modal, and global About Developer floating widget & modal (`HAZIM BASHIR FAQEER · @officialhazim42`).
