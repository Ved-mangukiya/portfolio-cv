# Ved Mangukiya — Portfolio & Print CV

A mobile-first portfolio site and a one-click, two-page A4 print CV for **Ved Mangukiya** — e-commerce / back-office computer operator, programmatic video editor and social media designer based in Katargam, Surat.

Built with **Vite + Tailwind CSS 4**, **GSAP ScrollTrigger**, **Lenis**, **Lucide** icons and a small vanilla-JS render layer. No framework, no trackers, no backend.

---

## What's inside

- **Hero + profile card** — availability badge, verified metrics (7+ years on a PC, ~70 WPM, 95.31 PR, 6 featured edits).
- **Selected work** with two tabs:
  - **6 edited videos** — posters generated from the real source files, durations and fps verified with ffprobe. Drive players open *inside* the card (`/preview`), one active stream at a time, plus a cinema modal and a direct Drive link.
  - **6 brand posts / photos** — 2-column mobile, 3-column desktop grid with a swipeable, keyboard-accessible lightbox.
- **Skills, Docs Formify case study, 6 real UI screenshots** (inside the Web Projects section), landing-page/automation card.
- **Background** — BBA (SSASIT, GTU), HSC Commerce 95.31 PR, English-medium schooling, languages, working style.
- **Contact** — WhatsApp, phone, email copy, LinkedIn, GitHub, Instagram, X, live sites, full Drive folder.
- **Bilingual UI** — English default, natural spoken Surat Gujarati, persisted in `localStorage`. Gujarati typography is tuned so matras never clip.
- **Print CV** — dedicated hidden `#print-cv` markup populated from the same data source. Clicking **Save PDF** preloads/decodes every thumbnail, calls `window.print()`, and produces exactly **2 A4 pages**: the core resume, then 6 clickable video links + 6 captioned post thumbnails with Drive links.

---

## Project structure

```
.
├─ index.html                  # static shell: sections, dialogs, mobile bar, print mount
├─ src/
│  ├─ main.js                  # renderers, i18n engine, video manager, lightbox, motion, print
│  ├─ i18n.js                  # EN + Gujarati UI dictionary
│  ├─ config/portfolioData.js  # single source of truth for all content
│  └─ styles/main.css          # design tokens, layout, components, print stylesheet
├─ public/
│  ├─ favicon.svg
│  ├─ og.png                   # 1200×630 social preview
│  └─ portfolio/
│     ├─ videos/               # 7 posters + compressed Docs Formify demo MP4
│     ├─ posts/                # 12 WebP post images (1200 + 600)
│     └─ design/               # 12 WebP Docs Formify screenshots (1400 + 700)
├─ vite.config.js
└─ package.json
```

Everything in `public/portfolio/` is real work, converted from the original HEIC/JPEG/MP4 files. Google Drive is used only for full-resolution originals and playback.

---

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

> The package scripts call Vite through `node ./node_modules/vite/bin/vite.js` instead of the bare `vite` shim. This keeps `npm run dev` working even when the project path contains an `&` (as this one does on Windows).

### Production build

```bash
npm run build
npm run preview
```

The static output lands in `dist/`.

---

## Editing content

All copy, links and media paths live in **`src/config/portfolioData.js`**:

| Export        | What it controls                                              |
| ------------- | ------------------------------------------------------------- |
| `profile`     | name, age, location, email, phone, WhatsApp, availability     |
| `links`       | LinkedIn, GitHub, Instagram, X, live projects, Drive folder   |
| `videos`      | 6 edits: Drive id, title, client, category, summary, poster    |
| `posts`       | 6 posts/photos: Drive id, title, category, summary, image paths |
| `webScreens`  | 6 Docs Formify screenshots                                    |
| `skills`      | capability cards shown on the site and in the PDF             |
| `tools`       | tool chips                                                    |
| `education`   | BBA + HSC entries                                             |

Add a video or post to the array and it automatically appears on the site **and** in the print CV.

UI strings for both languages are in **`src/i18n.js`**. Elements on the page use `data-i18n="key"` (text) or `data-en` / `data-gu` (inline bilingual content).

### Replacing media

- Posters: 720 px wide WebP, 9:16, saved to `public/portfolio/videos/`.
- Post images: `*-600.webp` for grid/print, full `*.webp` for the lightbox.
- Screenshots: `*-700.webp` for the grid, `*-1400.webp` for the lightbox.
- Demo video: `public/portfolio/videos/docs-formify-demo.mp4` (H.264, muted autoplay not used; user-initiated with controls).

Drive IDs can be full share links — `extractDriveId()` normalises them.

---

## Deploy

### Vercel

1. Push the repo to GitHub.
2. Import it in Vercel.
3. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
4. Deploy. `vite.config.js` already uses `base: "./"`, so assets resolve on any host.

### GitHub Pages

```bash
npm run build
```

Publish the `dist/` folder (for example with `gh-pages`, or by pushing `dist` to a `gh-pages` branch). Because `base` is relative, it works from `https://<user>.github.io/<repo>/` without changes.

### Custom domain / absolute OG URLs

`og:image` is currently relative (`./og.png`). If you need rich previews on every platform, change it to the absolute deployed URL in `index.html`.

---

## Print CV notes

- Use **Chrome / Edge → Print → Save as PDF**.
- Paper: **A4**, margins **Default** (the print stylesheet sets an 11 mm page margin), **Background graphics ON**.
- The site UI is hidden in print; only `#print-cv` is rendered.
- Page 1 is the resume; page 2 is the portfolio proof sheet. Both pages contain live, clickable links.
- Thumbnails are preloaded and decoded before `window.print()` runs, so images don't drop out of the PDF.

---

## QA performed

Tested in headless Chrome against the production build at:

`320×568`, `360×780`, `360×800`, `375×667`, `384×832`, `390×844`, `393×852`, `393×873`, `412×915`, `430×932`, `440×956`, `768×1024`, `1024×768`, `1366×768`, `1440×900`, `1920×1080`.

Checks that passed:

- `document.scrollWidth === window.innerWidth` at every viewport — no horizontal overflow.
- No element extends past the viewport at 320 px, in English **or** Gujarati.
- All interactive targets are at least 44×44 px.
- One in-card video stream at a time; opening a second closes the first; cinema modal clears its iframe on close.
- Lightbox opens, navigates with arrows/swipe and closes with Escape.
- Language toggle switches copy, aria-labels, `<html lang>` and persists across reloads.
- Print output is exactly **2 A4 pages** with all thumbnails loaded and links clickable.

---

## Credits

Design and content: **Ved Mangukiya**. Fonts: Plus Jakarta Sans, Noto Sans Gujarati, JetBrains Mono (Google Fonts). Icons: Lucide. Motion: GSAP + ScrollTrigger. Smooth scroll: Lenis (desktop fine-pointer only).
