# VoiceCraftX — Accessibility Center Features & Reference

**Website:** https://voicecraftx.surge.sh/  
**Developer:** HAZIM BASHIR FAQEER (`@officialhazim42` · [Portfolio](https://haxim.vercel.app/))

---

## 1. Floating Button & Redesigned Modal
- **Floating Accessibility Button (`#a11yFabBtn`):** Icon-only (`accessibility` Lucide icon, tooltip `"Accessibility Settings"`), positioned at bottom-right above `#backToTopBtn`, synced with `#devFloatingWidget` show/hide inactivity logic.
- **Header Trigger (`#a11yToggleBtn`):** Icon-only button opening the same `#a11yCenterModal` dialog.
- **Fixed Header + Independent Scrollable Body:** `.a11y-modal-header` (`Accessibility Center`, `Customize your browsing experience.`, `Reset All Settings`, `Close`) stays fixed while `.a11y-modal-body` scrolls independently.

## 2. Six Organized Categories
1. **Accessibility Presets (`sliders`):** `Standard`, `Low Vision`, `Reading Friendly`, `High Contrast`, `Reduced Motion`, `Keyboard Navigation`.
2. **Visual Accessibility (`eye`):** Text Size (`type`), Contrast Controls (`contrast`), Hide Decorative Images (`image-off`).
3. **Reading Assistance (`book-open`):** Dyslexia-Friendly Reading (`book-open`), Line Spacing (`align-justify`), Letter Spacing (`between-horizontal-start`), Reading Ruler (`ruler`), Text Alignment (`align-left`), Reading Width (`maximize`).
4. **Navigation Assistance (`compass`):** Highlight Links (`link`), Highlight Buttons (`mouse-pointer-click`), Link Descriptions (`info`), Skip to Main Content (`corner-down-right`), Keyboard Navigation (`keyboard`).
5. **Focus & Attention (`scan-eye`):** Focus Highlight (`focus`), Focus Mode (`scan-eye`).
6. **Motion & Animation (`activity`):** Reduce Distractions (`eye-off`), Reduced Motion (`accessibility`).

## 3. Persistence & Limitations
- Stored locally in `localStorage` (`voicecraft_a11y_v1`); theme preference (`voicecraft_theme_v1`) remains independent.
- Dyslexia-Friendly Reading uses local system fonts (`Verdana`, `Tahoma`, `DM Sans`) and spacing adjustments rather than external font downloads.
