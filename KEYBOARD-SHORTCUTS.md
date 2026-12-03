# VoiceCraftX — Keyboard Shortcuts & Navigation Guide

**Website:** https://voicecraftx.surge.sh/  
**In-App Reference:** `#/keyboard-shortcuts` and inside the **Accessibility Center** (`Keyboard Navigation` -> `View Keys`)

---

## 1. Global & Dialog Navigation
| Shortcut | Action | Notes |
| :--- | :--- | :--- |
| `Tab` / `Shift + Tab` | Move forward / backward between controls | Focus is trapped inside open modals (`Accessibility Center`, `Share`, `About Developer`, `Confirm`) |
| `Enter` / `Space` | Activate focused button or link | Standard native HTML activation |
| `Escape` | Close active dialog/bar, or stop speech | Restores focus to the button that opened the dialog |
| `ArrowLeft` / `ArrowRight` / `Home` / `End` | Switch tabs inside `role="tablist"` groups | Supported in Voice Library tabs and History/Configs/Audio Library tabs |

## 2. Text-to-Speech Studio & Editor
| Shortcut | Action | Notes |
| :--- | :--- | :--- |
| `Space` | Play / Pause speech | Active only when in the Converter view (or during active speech) and focus is outside text inputs/buttons |
| `Ctrl / Cmd + Enter` | Start speech playback | Plays editor text from the beginning |
| `Ctrl / Cmd + S` | Save active document | Saves to `localStorage` Document Library |
| `Ctrl / Cmd + F` | Open Find bar | Opens inline Find in script |
| `Ctrl / Cmd + H` | Open Find & Replace bar | Opens inline Find & Replace |
| `Ctrl / Cmd + Shift + F` | Toggle Focus Mode | Expands editor into distraction-free view |
| `Ctrl / Cmd + Shift + C` | Clear editor (with confirmation) | Prompts confirmation modal before clearing |
| `Ctrl / Cmd + Backspace` | Clear editor when textarea is focused | Prompts confirmation modal before clearing |
