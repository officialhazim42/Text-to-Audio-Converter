<div align="center">
  <img src="assets/logo.png" alt="VoiceCraftX Logo" width="120" height="120" />

  <h1>VoiceCraftX</h1>
  <p><strong>Give Your Text a Voice.</strong></p>
  <p><em>Free Online Text-to-Speech Studio &amp; Client-Side Audio Workstation</em></p>

  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&amp;logo=html5&amp;logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&amp;logo=css3&amp;logoColor=white" alt="CSS3" />
    <img src="https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&amp;logo=javascript&amp;logoColor=111111" alt="Vanilla JavaScript" />
    <img src="https://img.shields.io/badge/Architecture-Static%20Website-0F172A?style=for-the-badge" alt="Static Website" />
    <img src="https://img.shields.io/badge/Design-Responsive-2563EB?style=for-the-badge" alt="Responsive Design" />
    <img src="https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge" alt="Open Source MIT License" />
  </p>
</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Live Demo & Hosting](#live-demo--hosting)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [Project Folder Structure](#project-folder-structure)
- [Installation & Local Setup](#installation--local-setup)
- [How It Works](#how-it-works)
- [Browser Compatibility & Limitations](#browser-compatibility--limitations)
- [SEO & Social Preview Configuration](#seo--social-preview-configuration)
- [Google Search Console Setup Guide](#google-search-console-setup-guide)
- [Deployment Instructions](#deployment-instructions)
- [Security & Privacy](#security--privacy)
- [Accessibility](#accessibility)
- [Performance Highlights](#performance-highlights)
- [FAQ](#faq)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)
- [About the Developer](#about-the-developer)
- [Contact & Official Links](#contact--official-links)
- [Acknowledgements](#acknowledgements)

---

## Project Overview

**VoiceCraftX** (`VOICECRAFTX`) is a free online text-to-speech studio built strictly with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. VoiceCraftX transforms written text into speech using available browser-based speech technologies (`window.speechSynthesis`), offering real-time voice discovery, speed/pitch/volume tuning, punctuation pauses, batch queueing, and client-side synthesized audio export via the **Web Audio API** and **MediaRecorder API**.

Because all speech playback, preferences, and local audio generation run directly inside the user's browser, there is **no backend server**, **no database**, **no login wall**, and **no mandatory build step**.

---

## Features

- **Real-Time Browser Speech Playback**: Uses `window.speechSynthesis` with Play, Pause, Resume, Stop, Skip Forward, Skip Backward, Loop, live elapsed/estimated timing, interactive progress scrubbing, and active word highlighting.
- **Voice Library & Filters**: Discovers all browser and OS-installed voices with filters for language/locale, inferred voice style, search query, Favorites, and Recently Used voices.
- **Speech Tuning & Presets**: Real-time sliders for Rate (`0.5x–2.0x`), Pitch (`0.5x–2.0x`), Volume (`0%–100%`), configurable punctuation pause durations, and built-in presets (*Standard Narration*, *Fast Podcast*, *Calm Storytelling*, *High Clarity*, *Accessibility Slow*).
- **Text Editor & Document Studio**:
  - Multi-document local workspace (`localStorage` key `voicecraft_documents_v1`): create, switch, rename, save, and delete scripts locally with live save-state indicator (`Saved locally` / `Unsaved changes`)
  - Dual-tier editing toolbar with Undo, Redo, Select All, Paste, Copy, Find & Replace (`Aa` match case, Prev/Next navigation, Replace, Replace All), `.txt` import & drag-and-drop (validated for `.txt` extension, `text/plain` MIME type, binary NUL-byte rejection, and 2 MB size limit), Sample Scripts, and Clear confirmation
  - Quick Cleanup strip: Remove Extra Spaces, Remove Empty Lines, Remove Line Breaks, Clean Formatting, Smart Punctuation, Split Sentences, Format Paragraphs, and Case Conversion (*Sentence*, *Title*, *UPPERCASE*, *lowercase*)
  - 7-metric live Statistics Dashboard (*Characters*, *No Spaces*, *Words*, *Sentences*, *Paragraphs*, *Reading Time*, *Speaking Time*), character limit bar, **Focus Mode** (`Ctrl/Cmd + Shift + F`), **Reading Mode**, and prominent **`CONVERT TO SPEECH`** CTA
- **Social Link Previews & Sharing Modal**:
  - Dedicated 1200×630 PNG social preview card (`assets/voicecraftx-social-preview.png`) referenced in static Open Graph (`og:*`) and Twitter/X (`twitter:*`) meta tags across `index.html` and `pages/*.html`
  - Built-in **Share Website** modal with live preview card, Copy Link button, native Web Share API button (`navigator.share` where supported), and quick-share links for WhatsApp, Telegram, Facebook, and X
- **Multi-Format Audio Export**: Synthesizes downloadable **WAV** (PCM), **MP3** (via client-side `lamejs`), and **WebM** (via `MediaRecorder` where supported) alongside an interactive **Web Audio API** waveform visualizer.
- **Batch Text-to-Speech Queue**: Queue multiple scripts from pasted lines or `.txt` files, assign per-entry voices, play sequentially, or export sequentially as separate audio files.
- **Dedicated Informational & Legal Pages**: Standalone static pages under `pages/` for About VoiceCraftX, Privacy Policy, Terms & Conditions, Disclaimer, Acceptable Use Policy, Accessibility Statement, and Contact, alongside in-app Keyboard Shortcuts and Troubleshooting FAQ views.
- **Installable Progressive Web App (PWA)**: Includes `manifest.webmanifest`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, maskable and standard PNG icons, and a versioned static-shell Service Worker (`sw.js`).
- **Light, Dark & System Themes**: Persistent theme preference with an instant pre-paint theme script to avoid flash of unstyled content.
- **Global About Developer System**: Consistent bottom-left floating developer widget and modal profile across `index.html` and all pages in `pages/`.

---

## Live Demo & Hosting

- **Target Production URL**: `https://voicecraftx.netlify.app/` *(live availability subject to Netlify site rename completion)*

VoiceCraftX is distributed as a static website package ready for immediate deployment on Netlify, GitHub Pages, Cloudflare Pages, Vercel, or any standard static web host. Canonical metadata, Open Graph social preview tags, `robots.txt`, and `sitemap.xml` are statically pre-configured in the initial HTML for `https://voicecraftx.netlify.app/`.

---

## Screenshots

A dedicated 1200×630 PNG social link preview image is included at [`assets/voicecraftx-social-preview.png`](assets/voicecraftx-social-preview.png) (also mirrored at [`assets/og-image.png`](assets/og-image.png)) alongside the standalone brand mark [`assets/logo.png`](assets/logo.png).

<p align="center">
  <img src="assets/voicecraftx-social-preview.png" alt="VoiceCraftX Social Preview Card" width="760" />
</p>

> Tip: Once live on your deployment domain, you can capture live desktop (`1280×800`) and mobile (`375×812`) screenshots of your running instance and add them here.

---

## Technology Stack

| Layer | Technology / API | Purpose |
| :--- | :--- | :--- |
| **Markup** | HTML5 | Semantic landmarks, ARIA accessibility, standalone pages, static Open Graph, Twitter Cards & JSON-LD metadata |
| **Styling** | CSS3 (Custom Properties, Grid, Flexbox) | Responsive 320px–desktop layout, Focus Mode, light/dark themes, reduced-motion support |
| **Logic** | Vanilla JavaScript (ES6+) | Multi-document workspace, Find & Replace, Hash SPA views, Share modal, shared UI/widget bindings via `localStorage` |
| **Playback** | Web Speech API (`window.speechSynthesis`) | Browser & OS voice discovery, utterance playback, boundary word tracking |
| **Audio Synthesis & Visualization** | Web Audio API & `MediaRecorder` API | Audio waveform canvas, WAV/PCM encoding, WebM recording |
| **Export Helpers (CDN with fallback)** | `meSpeak.js` (dynamic module), `lamejs` (UMD), `Lucide` (UMD) | Client-side synthesized audio export (with SpeechSynthesis playback fallback and clean icon/export messaging) |
| **PWA & Caching** | Web App Manifest + Service Worker (`sw.js`) | Static-shell installability and offline asset caching over HTTPS/localhost |

---

## Project Folder Structure

```text
VoiceCraftX/
├── index.html                   # Main VoiceCraftX TTS studio application & metadata
├── style.css                    # Complete design system, dark/light tokens & responsive rules
├── script.js                    # Application logic, shared page bindings, PWA & developer widget
├── sw.js                        # Versioned static-shell Service Worker
├── manifest.webmanifest         # PWA manifest (VoiceCraftX)
├── browserconfig.xml            # Microsoft tile icon configuration
├── favicon.svg                  # Vector favicon (VoiceCraftX X-waveform emblem)
├── favicon.ico                  # Multi-resolution ICO favicon (16px, 32px, 48px)
├── apple-touch-icon.png         # 180×180 iOS touch icon
├── robots.txt                   # Search engine crawl directives & sitemap reference
├── sitemap.xml                  # XML sitemap covering index.html & pages/*.html
├── _headers                     # Strict CSP & HTTP security/caching headers (Cloudflare Pages / Netlify)
├── _redirects                   # Clean route redirects (Cloudflare Pages / Netlify)
├── LICENSE                      # MIT License
├── README.md                    # Project & deployment documentation
├── assets/
│   ├── logo.png                      # VoiceCraftX primary brand emblem (512×512)
│   ├── logo-compact.svg              # VoiceCraftX compact navbar/footer vector emblem
│   ├── voicecraftx-social-preview.png# VoiceCraftX Open Graph & Twitter Card social preview (1200×630 PNG)
│   ├── og-image.png                  # Open Graph social preview mirror (1200×630 PNG)
│   ├── hazim-bashir-dev.png          # Official Developer logo used in global About Developer UI
│   └── icons/
│       ├── icon-192.png              # PWA icon (192×192)
│       ├── icon-512.png              # PWA icon (512×512)
│       └── icon-maskable-512.png     # PWA maskable icon (512×512 with safe zone)
└── pages/
    ├── about.html               # About VoiceCraftX
    ├── privacy-policy.html      # Privacy Policy
    ├── terms-of-service.html    # Terms & Conditions
    ├── disclaimer.html          # Disclaimer
    ├── acceptable-use.html      # Acceptable Use Policy
    ├── accessibility.html       # Accessibility Statement
    └── contact.html             # Contact & Security Disclosure Channels
```

---

## Installation & Local Setup

No `npm install`, transpiler, or environment variables are required to run **VoiceCraftX**.

1. **Download or clone** the project files into a local directory.
2. **Serve over HTTP on `localhost`** (recommended so Service Worker registration and dynamic ES module imports for audio export work reliably—browsers block `sw.js` and certain module loads on `file://` URLs):

   ```bash
   # Python 3 (built-in)
   python3 -m http.server 3000

   # Or Node.js static server
   npx serve . -l 3000

   # Or PHP built-in server
   php -S localhost:3000
   ```

3. Open `http://localhost:3000/` in a modern desktop or mobile browser.

---

## How It Works

1. **Voice Discovery**: On startup, `script.js` queries `window.speechSynthesis.getVoices()` (listening to `voiceschanged` for asynchronous browser hydration) and enriches voice entries with readable language names and UI filters.
2. **Live Playback**: Clicking **Play** segments long text cleanly, triggers `SpeechSynthesisUtterance` playback at your selected rate, pitch, volume, and punctuation pause timing, and updates progress + active word highlights via `onboundary` events.
3. **Offline Audio Export**: When exporting to **WAV**, **MP3**, or **WebM**, browser security policies prevent directly tapping `window.speechSynthesis` output into a `MediaStream`. VoiceCraftX instead initializes a client-side `meSpeak` speech synthesis path inside the browser, decodes/visualizes the resulting audio via the Web Audio API (`AudioContext`), and packages it locally into WAV (PCM), MP3 (`lamejs`), or WebM (`MediaRecorder`).

---

## Browser Compatibility & Limitations

- **Supported Browsers**: Chrome, Edge, Firefox, Safari, and modern Android/iOS browsers with `speechSynthesis` enabled.
- **OS Voice Availability**: Available languages and natural/neural voice quality depend on your operating system and browser (for example, Edge desktop offers natural online voices, whereas headless or minimal Linux installs may require `speech-dispatcher` / voice packs).
- **Honest Audio Export Limitations**:
  - Browsers intentionally prohibit capturing `window.speechSynthesis` system audio output directly into JavaScript `MediaStream` / file blobs.
  - Because of this platform restriction, downloadable **WAV**, **MP3**, and **WebM** exports are generated by the client-side `meSpeak` synthesizer rather than recording your OS's proprietary or neural browser voices verbatim.
  - Client-side export voice character and supported language packs (`en`, `fr`, `de`, `es`, `it`, `pt`, `pl`, `tr`, etc.) differ from live OS playback voices; if a browser/CDN dependency is offline, live playback via `window.speechSynthesis` remains available.
- **`file://` vs HTTP/HTTPS**: Opening `index.html` directly via `file://` limits Service Worker registration (`sw.js`) and dynamic ES module audio export (`meSpeak`). Always serve over `http://localhost` or `https://` in production.

---

## SEO & Social Preview Configuration

**VoiceCraftX** ships pre-configured with static crawler-ready metadata for `https://voicecraftx.netlify.app/`:

1. [`robots.txt`](robots.txt) points search crawlers to `Sitemap: https://voicecraftx.netlify.app/sitemap.xml`.
2. [`sitemap.xml`](sitemap.xml) lists `https://voicecraftx.netlify.app/` and all 7 static routes under `pages/*.html`.
3. [`index.html`](index.html) and [`pages/*.html`](pages/) include static `<title>`, `<meta name="description">`, `<link rel="canonical">`, full **Open Graph** metadata (`og:type`, `og:title`, `og:description`, `og:image`, `og:image:secure_url`, `og:image:width=1200`, `og:image:height=630`, `og:image:type=image/png`, `og:image:alt`, `og:url`, `og:site_name`, `og:locale`), **Twitter/X Card** metadata (`twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`), and JSON-LD `WebApplication` structured data pointing to `https://voicecraftx.netlify.app/assets/voicecraftx-social-preview.png`.
4. **Supported Website Sharing Channels**: The **Share Website** button (Hero, Converter Studio, and Footer across all pages) opens an interactive preview modal supporting one-click **Copy Link**, native device sharing via `navigator.share` (hidden automatically when unsupported), and direct share links for **WhatsApp**, **Telegram**, **Facebook**, and **X (Twitter)**.
5. If you deploy to a different custom domain, update `https://voicecraftx.netlify.app` across `robots.txt`, `sitemap.xml`, `index.html`, `pages/*.html`, and `getSharePayload()` in `script.js` so social crawlers resolve absolute HTTPS image URLs cleanly.

### Testing & Refreshing Social Media Link Previews

Because WhatsApp, Facebook, LinkedIn, Telegram, Discord, and X crawlers read static HTML without running client-side JavaScript and aggressively cache `og:image` thumbnails, verify and refresh previews after deploying:

1. **Facebook Sharing Debugger**: Open [developers.facebook.com/tools/debug/](https://developers.facebook.com/tools/debug/), paste `https://voicecraftx.netlify.app/`, click **Debug**, and click **Scrape Again** to refresh cached Open Graph tags and inspect the 1200×630 card.
2. **LinkedIn Post Inspector**: Open [linkedin.com/post-inspector/](https://www.linkedin.com/post-inspector/), enter `https://voicecraftx.netlify.app/`, and click **Inspect** to verify image dimensions, title, and description.
3. **X (Twitter) Card Testing**: Compose a draft post (or use open-graph inspection tools such as [opengraph.xyz](https://www.opengraph.xyz/)) to confirm `twitter:card` renders `summary_large_image` with `assets/voicecraftx-social-preview.png` returning HTTP `200 OK` and `Content-Type: image/png`.
4. **WhatsApp, Telegram & Discord Cache Refresh**: Telegram provides `@WebpageBot` to force re-scraping of updated Open Graph images; for WhatsApp or Discord caches, appending a harmless query parameter during testing (e.g., `?v=2`) forces a fresh preview fetch until standard cache TTL expires.

---

## Text Editor Workspace & Keyboard Shortcuts

The redesigned Text-to-Speech Editor stores multiple local scripts under `localStorage` (`voicecraft_documents_v1`) with automatic local draft persistence:

| Shortcut (Windows / Linux) | Shortcut (macOS) | Action |
| :--- | :--- | :--- |
| `Ctrl + Enter` | `Cmd + Enter` | Convert editor text to speech (`CONVERT TO SPEECH`) |
| `Ctrl + S` | `Cmd + S` | Save active document locally |
| `Ctrl + F` | `Cmd + F` | Open inline **Find** bar |
| `Ctrl + H` | `Cmd + H` | Open inline **Find & Replace** bar |
| `Ctrl + Shift + F` | `Cmd + Shift + F` | Toggle distraction-free **Focus Mode** |
| `Ctrl + Z` / `Ctrl + Y` | `Cmd + Z` / `Cmd + Y` | Undo / Redo text edits |
| `Ctrl + Backspace` | `Cmd + Backspace` | Clear editor (with confirmation modal) |
| `Space` *(outside inputs)* | `Space` *(outside inputs)* | Play / Pause active speech |
| `Escape` | `Escape` | Close open modals / Find bar, or stop active speech |

---

## Google Search Console Setup Guide

Follow these steps once your site is deployed to `https://voicecraftx.netlify.app/` or your custom HTTPS domain:

1. **Open Google Search Console**: Visit [https://search.google.com/search-console](https://search.google.com/search-console) and sign in with your Google account.
2. **Add Your Property**: Choose **URL prefix** (`https://voicecraftx.netlify.app/`) or **Domain** (for a custom root domain via DNS TXT verification).
3. **Verify Ownership**:
   - **HTML File or Meta Tag Method**: Upload Google's verification HTML file to the root directory or paste Google's `<meta name="google-site-verification" content="..." />` tag inside `index.html` `<head>` (do not leave placeholder tokens).
   - **DNS TXT Method (for custom domains)**: Add the verification TXT record to your DNS provider.
4. **Confirm Verification**: Click **Verify** inside Search Console after deployment or DNS propagation completes.
5. **Submit `sitemap.xml`**: Open **Indexing → Sitemaps**, enter `sitemap.xml`, and click **Submit**. Verify that Google reports a **Success** status and discovers `/` along with `pages/*.html`.
6. **Inspect Key URLs**: Use the **URL Inspection** bar to test `https://voicecraftx.netlify.app/` and `https://voicecraftx.netlify.app/pages/about.html` and click **Request Indexing** if needed.
7. **Monitor Coverage & Core Web Vitals**: Periodically review **Pages**, **Enhancements**, and **Experience** reports to catch crawl or mobile usability warnings.

---

## Deployment Instructions

### Netlify (Primary Target: `https://voicecraftx.netlify.app/`)
1. Connect your repository or drag-and-drop the project folder into Netlify.
2. Set **Build command** to empty and **Publish directory** to `.`.
3. Rename your Netlify site subdomain to `voicecraftx` under **Site configuration → General → Site details → Change site name** so it serves at `https://voicecraftx.netlify.app/`.
4. Netlify automatically honors [`_headers`](_headers) and [`_redirects`](_redirects).

### GitHub Pages
1. Push all root files, `assets/`, and `pages/` to a GitHub repository.
2. Go to **Settings → Pages**, select the branch (`main`) and folder (`/ (root)`), and save.
3. Update `robots.txt`, `sitemap.xml`, and canonical links to match your GitHub Pages URL (note: GitHub Pages ignores `_headers` and `_redirects`, while relative links and `#/` routes work automatically).

### Cloudflare Pages
1. Connect your repository in **Workers & Pages → Create → Pages**.
2. Leave **Build command** empty and set **Build output directory** to `/`.
3. Cloudflare Pages automatically applies [`_headers`](_headers) (CSP, security headers, cache rules) and [`_redirects`](_redirects) (clean routes like `/privacy` and `/about`).

### Vercel
1. Import the project in Vercel with **Framework Preset: Other** and empty build command / output directory `.`.
2. Optionally mirror headers from `_headers` in `vercel.json` if deploying with Vercel edge routing.

---

## Security & Privacy

- **100% Client-Side Processing**: Text entered in the editor or batch queue stays in memory and your own browser's `localStorage` unless you choose to open an external link or use a browser network voice provided by your OS/browser vendor.
- **Strict Content Security Policy & Headers**: Configured in [`_headers`](_headers) (`default-src 'self'`, strict `script-src` with hash verification for the early pre-paint inline script, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restrictive `Permissions-Policy`).
- **Hardened Local File Import**: Uploaded `.txt` files are validated strictly by `.txt` filename extension, `text/plain` MIME check, 2 MB ceiling, and binary NUL-byte rejection before entering the editor via safe DOM properties (`textContent` / `textarea.value`).
- **CSP-Clean Markup**: No inline event handler attributes (`onerror`, `onclick`) and external `target="_blank"` links enforce `rel="noopener noreferrer"`.
- **Vulnerability Disclosure**: Report potential security issues privately via email (`hazimbashir.dev@gmail.com`) or review [`pages/contact.html`](pages/contact.html).

---

## Accessibility

- Skip-to-content links (`Skip to Text to Speech converter` / `Skip to main content`) across `index.html` and all `pages/*.html`
- Semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), clean `<h1>`–`<h3>` heading hierarchy, and `aria-current="page"` navigation states
- Full keyboard navigation, escape-to-close drawers/modals, focus traps in dialogs, and visible focus rings (`:focus-visible`)
- High contrast light/dark palettes, reduced-motion media query support, and `40px+` mobile tap targets
- Dedicated [`pages/accessibility.html`](pages/accessibility.html) statement

---

## Performance Highlights

- Zero framework runtime or bundle overhead — pure HTML5, CSS3, and modular ES6+ vanilla JavaScript
- Preconnect hints for Google Fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`) and `defer` attribute on scripts
- Versioned static-shell Service Worker (`sw.js`) with clean cache invalidation and zero caching of dynamic user text or external third-party CDNs
- Explicit image `width`/`height` dimensions and `loading="lazy"` on non-critical modal graphics to eliminate layout shift (CLS)

---

## FAQ

**Is VoiceCraftX free to use?**
Yes. VoiceCraftX runs directly in your browser without accounts, subscriptions, or usage limits.

**Why do different browsers show different voices?**
Web Speech API voices are supplied by your browser vendor and operating system. Installing additional OS speech language packs immediately expands available voices upon refreshing.

**Does VoiceCraftX upload my scripts to a server?**
No. All text editing, saved drafts, and audio synthesis occur strictly on your device inside the browser.

---

## Troubleshooting

- **No voices appear**: Ensure your operating system has TTS voices installed, click **Refresh Voices**, or test in Chrome/Edge where system + browser voices are pre-configured.
- **Audio playback cuts off on long text**: Use **Split Sentences** or lower speed slightly; VoiceCraftX automatically chunks long passages cleanly for browser speech synthesis engines.
- **Offline export unavailable**: Ensure you are running over `http://localhost` or `https://` rather than `file://`, and allow CDN access for `meSpeak` / `lamejs` or select **WAV** export.
- **Install app button missing**: Progressive Web App installation requires `http://localhost` or `https://` in a Chromium-based browser or Safari's **Share → Add to Home Screen** on iOS.

---

## Contributing

Contributions, bug reports, accessibility improvements, and localization suggestions are welcome:

1. Fork or clone the project repository.
2. Make focused changes while preserving the strict **HTML5 + CSS3 + Vanilla JS static architecture** (no frameworks, databases, or required build tools).
3. Test `index.html` and all pages in `pages/*.html` across desktop (`1280px+`) and mobile (`320px+`) viewports.
4. Open a pull request or reach out via [`pages/contact.html`](pages/contact.html).

---

## License

Released under the **MIT License**. See [`LICENSE`](LICENSE) for full legal terms.

---

## About the Developer

**Hazim Bashir** (`@officialhazim42`) — *Android Developer & Software Creator*
Ganderbal, Jammu & Kashmir, India
*“Building Modern, High-Performance & Privacy-First Digital Experiences.”*

---

## Contact & Official Links

- **Official Email**: [hazimbashir.dev@gmail.com](mailto:hazimbashir.dev@gmail.com)
- **GitHub**: [https://github.com/officialhazim42](https://github.com/officialhazim42)
- **LinkedIn**: [https://www.linkedin.com/in/hazim-bashir-faqeer/](https://www.linkedin.com/in/hazim-bashir-faqeer/)
- **YouTube**: [https://www.youtube.com/@officialhazim42](https://www.youtube.com/@officialhazim42)
- **X (Twitter)**: [https://x.com/officialhazim42](https://x.com/officialhazim42)
- **Instagram**: [https://www.instagram.com/officialhazim42/](https://www.instagram.com/officialhazim42/)
- **Telegram**: [https://t.me/officialhazim42](https://t.me/officialhazim42)
- **Threads**: [https://www.threads.net/@officialhazim42](https://www.threads.net/@officialhazim42)
- **Snapchat**: [https://www.snapchat.com/add/officialhazim42](https://www.snapchat.com/add/officialhazim42)
- **Reddit**: [https://www.reddit.com/user/officialhazim42/](https://www.reddit.com/user/officialhazim42/)

---

## Acknowledgements

- Browser **Web Speech API**, **Web Audio API**, and **MediaRecorder API** specifications
- [Lucide Icons](https://lucide.dev/) for open-source vector UI iconography
- [lamejs](https://github.com/zhuker/lamejs) and [meSpeak.js](https://www.masswerk.at/mespeak/) for client-side offline audio synthesis and MP3 encoding
- Google Fonts (**Plus Jakarta Sans**, **DM Sans**, **JetBrains Mono**)
