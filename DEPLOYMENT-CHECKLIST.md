# VoiceCraftX — Surge.sh Deployment Checklist

**Target URL:** `https://voicecraftx.surge.sh/`  
**Publish Directory:** `./` (project root containing `index.html`)

---

## Pre-Deployment Verification

- [x] `index.html` is at the deployment root (`./index.html`).
- [x] All CSS, JS, icon, and image paths are relative and resolve without 404s.
- [x] All 7 public pages in `pages/` (`about.html`, `privacy-policy.html`, `terms-of-service.html`, `disclaimer.html`, `acceptable-use.html`, `accessibility.html`, `contact.html`) are present and linked.
- [x] No backend, database, or mandatory `npm` build step is required.
- [x] Netlify-specific files (`netlify.toml`, `_headers`, `_redirects`) and unused Vite/React template files removed.
- [x] `.surgeignore` excludes `.git`, `.gitignore`, `.surge`, `README.md`, `AUDIT-REPORT.md`, `BUG-FIX-REPORT.md`, `TEST-RESULTS.md`, `DEPLOYMENT-CHECKLIST.md`, `walkthrough.md`, and `LICENSE`.
- [x] No unnecessary `200.html` SPA fallback added (multipage static site).
- [x] `robots.txt`, `sitemap.xml`, `index.html`, `pages/*.html`, and `script.js` updated to `https://voicecraftx.surge.sh/`.
- [x] `surge` CLI (`v0.57.1`) authenticated (`hazimbashirfaqeer@gmail.com`).
- [x] `https://voicecraftx.surge.sh/` confirmed unclaimed (`404` before publish).
- [x] Local headless Edge browser smoke tests and WAV/MP3/WebM export tests passed (`0` console/network errors).

---

## Deployment Commands

```bash
# 1. Install Surge CLI globally (if not already installed)
npm install --global surge

# 2. Authenticate with Surge
surge login

# 3. Deploy the project root to voicecraftx.surge.sh
surge ./ voicecraftx.surge.sh
```

---

## Post-Deployment Verification (Run After Approval & Publish)

- [ ] Open `https://voicecraftx.surge.sh/` and confirm HTTPS loads cleanly.
- [ ] Verify browser console shows `0` errors and `0` failed network requests.
- [ ] Test live TTS playback, voice selection, speed/pitch/volume, and WAV/MP3/WebM export.
- [ ] Verify `https://voicecraftx.surge.sh/assets/voicecraftx-social-preview.png` returns HTTP `200`.
- [ ] Verify `https://voicecraftx.surge.sh/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, and `/pages/about.html` return HTTP `200`.
- [ ] Verify developer floating widget and About Developer modal on `index.html` and `pages/*.html`.
