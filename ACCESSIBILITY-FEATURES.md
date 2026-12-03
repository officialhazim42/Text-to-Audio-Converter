# VoiceCraftX — Accessibility Center Features & Reference

**Website:** https://voicecraftx.surge.sh/  
**Developer:** HAZIM BASHIR FAQEER (`@officialhazim42`)

---

## 1. Entry Points & Layout
- **Floating Accessibility Button (`#a11yFabBtn`):** Fixed at the bottom-right corner (`bottom: 82px` desktop, `bottom: 68px` mobile), positioned cleanly above Back to Top (`#backToTopBtn`) and opposite the bottom-left Developer Widget (`#devFloatingWidget`).
- **Header Trigger (`#a11yToggleBtn`):** Opens the exact same unified `#a11yCenterModal` dialog (no duplicated controls).
- **Cross-Page Availability:** Dynamically mounted by `script.js` on `index.html` and all 7 standalone pages in `pages/*.html`.

## 2. Implemented Tools & Lucide Icon Mapping

### Visual Accessibility
| Feature | Lucide Icon | Options / Behavior |
| :--- | :--- | :--- |
| Text Size | `type` | Decrease (`90%`), Default (`100%`), Increase (`112%`), Extra Large (`125%`) |
| Contrast Controls | `contrast` | Default, High Contrast, Dark Contrast, Light Contrast |
| Dyslexia-Friendly Reading | `book-open` | Readable sans-serif stack (`Verdana`/`Tahoma`/`DM Sans`) + wider word & paragraph spacing |
| Line Spacing | `align-justify` | Compact (`1.35`), Normal (`1.6`), Relaxed (`1.85`), Extra Relaxed (`2.1`) |
| Letter Spacing | `between-horizontal-start` | Default, Slightly Increased (`0.03em`), Increased (`0.065em`) |
| Focus Highlight | `focus` | High-visibility focus ring & halo on active control |
| Reading Ruler | `ruler` | Non-blocking (`pointer-events: none`) horizontal guide following pointer & focus |
| Hide Decorative Images | `image-off` | Hides decorative graphics while preserving essential icons & controls |
| Reduce Distractions | `eye-off` | Disables waveform & decorative animations |
| Reduced Motion | `accessibility` | Respects OS `prefers-reduced-motion` + manual override |

### Navigation & Reading Accessibility
| Feature | Lucide Icon | Options / Behavior |
| :--- | :--- | :--- |
| Keyboard Navigation | `keyboard` | Expandable shortcut & navigation reference panel |
| Highlight Links | `link` | Underlines & contrast-tints links |
| Highlight Buttons | `mouse-pointer-click` | Outlines interactive buttons |
| Focus Mode | `scan-eye` | Dims secondary chrome and syncs with converter Focus Mode |
| Skip to Main Content | `corner-down-right` | Moves focus directly to `#mainContent` |
| Text Alignment | `align-left` | Left Aligned or Justified |
| Reading Width | `maximize` | Standard Width or Narrow Reading Column (`860px`) |
| Link Descriptions | `info` | Displays accessible `title` descriptions inline |

## 3. One-Click Accessibility Presets
1. **Standard** (`rotate-ccw`)
2. **Low Vision** (`scan-eye`)
3. **Reading Friendly** (`book-open`)
4. **High Contrast** (`contrast`)
5. **Reduced Motion** (`accessibility`)
6. **Keyboard Navigation** (`keyboard`)

## 4. Persistence & Limitations
- Stored locally in `localStorage` (`voicecraft_a11y_v1`) with schema validation; theme (`voicecraft_theme_v1`) remains independent.
- **Limitation:** Dyslexia-Friendly Reading Mode uses local system fonts (`Verdana`, `Tahoma`, `DM Sans`) and spacing adjustments rather than bundling external font files, and does not claim to guarantee improved reading for every user.
