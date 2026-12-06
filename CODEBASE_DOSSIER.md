# VED MANGUKIYA PORTFOLIO — COMPLETE CODEBASE DOSSIER & REVIEW PACK

> Generated verbatim from disk on 2026-12-06T15:33:42.663Z from `D:\02_Academics & Career\CV`
> GitHub `main` HEAD at export: `c6e2697` (`https://github.com/Ved-mangukiya/portfolio-cv.git`)
> Purpose: Self-contained single-file engineering dossier ready to paste/upload into any frontier AI model to inspect for remaining edge-case bugs, mobile frame pacing, and next-level motion/polish ideas.

---

## 1. DESIGN INTENT, RECENT UPGRADES & REVIEW BRIEF

### Recent Completed Upgrades (Included Verbatim Below)
- **Visual QA & Alignment Fixes**: Fixed Hero mobile `Ved Mangukiya.` spacing & optical baseline (`inline-flex; column-gap: 0.24em; align-items: baseline`); eliminated stray vertical grid/column hairlines from `.bg-grid`; fixed `eyebrow__num` visibility (`amount: 0.05`) & removed duplicate section underline under `Selected Work`; anchored `HandDoodle` oval/wave via `.doodle-anchor` (`preserveAspectRatio="none"`); removed `Sparkles` everywhere in favor of practical craft icons (`ShieldCheck`, `SlidersHorizontal`, `CheckCheck`).
- **Mirrored-L (┘) AI Stack + Left-L (└) Background Interlock**: Aligned `01 · Think`, `02 · Build`, and `03 · Deliver` vertical arm flush at row top with uniform bordered `.ai-puck` tiles, solid `#fffdf8` cover bridging, crisp 18×18 SVG concave inner-elbow fillets, and a clean `4×2` horizontal wing below; mirrored the same Left-L (`└`) architecture on `04 / Background`.
- **Official Brand SVGs, Natural EN/GU Copy & 3-Year GitHub Log**: Replaced duplicate Copilot in `01 · Think` with DeepSeek (`deepseek.svg`), refreshed Flipkart (`flipkart.svg`), Amazon (`amazon.svg`), Veo 3 (`google-flow.webp` — official Google Flow icon), and dual Firebase + Vercel marks; rewrote EN/GU copy into grounded everyday speech without filler jargon; trimmed `githubRepos` to 4 flagship builds (`2×2`: `TheTradingFLoor`, `Apex-Tuition-ERP`, `ProjectUnifyX`, `dentaverse-web`); upgraded `GithubShowcase` to a combined 3-year (`2024–2026`, `651` contributions) heatmap with year filter selector.
- **Procedural Web Audio & Haptic Engine (`src/utils/feedbackEngine.js`)**: Zero-dependency Web Audio synthesizer (`playHover`, `playTap`, `playSwitch`, `playModalOpen`, `playModalClose`, `playSuccess`, `playSignature`, `playChapterTick`, `playCarouselSnap`) paired with safe `navigator.vibrate()` haptics and an animated top-header toggle.

### Non-Negotiable Content & UX Invariants
- **Excluded Items (DO NOT re-add)**: `BBA Exam Formatter`, `Double Entry Explorer`, `GTU Academic Dashboard`, `UnifyX-Bill-Maker`, `portfolio-cv` (in repos), `TallyPrime`, and `Sparkles`.
- **Preserve Core Portfolio Data**: 6 edited Google Drive videos, 6 brand posts (`1:1` square on desktop `3×2` + bounded spring Lightbox), Docs Formify showcase (+ 6 UI screens + local `.mp4` demo), `Business websites & sheet automation` + `Fast Delivery, Clean Output`, 3-year GitHub heatmap (`2024–2026`) + 4 flagship repos (`2×2`), 6 Core Skills, 6 AI Models + 6 Code Editors + 14 daily tools, Education (`BBA` + `95.31 PR` + English-medium), Languages, Work Style, Contact + live `VedSignature`, EN/GU toggle, and 2-page A4 `@media print` CV.
- **Visual Theme**: Warm archival vintage paper (`#f9f3e7` / `#faf4e8`), broadsheet serif (`Newsreader` + `Instrument Serif`) + `Plus Jakarta Sans` + `Noto Sans Gujarati` + `JetBrains Mono`, warm vellum Apple Liquid Glass panels, auto-sleeping 120fps `GlassCursor`.

---

## 2. STACK, FILE INVENTORY & BUILD METRICS

- **React / Build**: React `^19.3.1`, Vite `^8.4.1`, `@vitejs/plugin-react` `^6.3.1`, `@tailwindcss/vite` `^4.3.5`
- **Animation & Scroll**: `motion` `^15.0.1`, `lenis` `^1.3.30` (desktop pointer devices only)
- **Optical / Shaders / Icons**: `liquid-glass-web-react` `^0.1.1`, `@paper-design/shaders-react` `^0.0.84`, `lucide-react` `^1.88.0`
- **Latest Performance, Visual & Audio Upgrades (v5)**:
  - **Zero Scroll React Re-Renders**: Moved percentage counter to standalone DOM-ref `<ScrollRuler />`, moved mobile header hide/show to `#site-header` `classList.toggle`, cached `LiquidGlassSurface` `getBoundingClientRect()` on `pointerenter`, isolated mobile `ScrollStack` away from desktop `useScroll` hooks, and simplified `ScrollInkText` from 45 per-word scroll transforms to 1 GPU `motion.p` reveal.
  - **Close-Up Visual Fixes**: Unclamped `.ai-verified-oval` (`max-width: none !important`) with symmetrical `viewBox="0 0 200 60"` path; removed `y` motion from `.ai-stage--deliver-arm` / `.ai-stage--deliver-base`, set `overflow: visible` + `:not(.elbow-fillet)` on `.lg-surface--card`, and unified SVG concave fillet `sweep-flag` directions on both L-seams (`#ai` Mirrored-`┘` and `#background` Left-`└`); replaced Veo 3 mark with the official Google Flow app icon (`public/logos/google-flow.webp`).
  - **Studio Web Audio & Live Print CV**: Added shared `DynamicsCompressorNode`, pre-baked single noise buffer, pentatonic `playPuckHover`, `playHeatmapTone`, `playVideoStart`, auto-playing `VedSignature` ink scratch on `useInView`, and velocity-reactive scroll SFX (`initScrollSoundEngine`); converted `PrintCV.jsx` to 100% live data-driven output (`lang`, `portfolioData`, `i18n`, `githubRepos` `2×2`, live GitHub contribution stats); removed `findLastIndex` for ES2020 safety and pruned dead CSS rules/keyframes + redundant `Instrument Serif` Google Font link.
- **Latest Vite Build Output (`vite build` in `2.48s`)**: `dist/index.html` `2.64 kB`, `dist/assets/index-CkCYk17m.css` `89.96 kB` (`18.70 kB` gzip), `dist/assets/index-CPqRnATH.js` `174.43 kB` (`51.96 kB` gzip), `dist/assets/motion-vendor-Cv846P5C.js` `167.03 kB`, `dist/assets/react-vendor-CXORD9bK.js` `218.35 kB`, `dist/assets/GithubShowcase-ghsWH8n9.js` `9.13 kB`, `dist/assets/PrintCV-COKhQpxs.js` `9.09 kB`, `dist/assets/githubContribSnapshot-CPFKhTPi.js` `39.54 kB`, `dist/assets/HeroGlassCanvas-CxQaCQOL.js` `27.38 kB`, `dist/assets/rolldown-runtime-BLXQ4ufn.js` `0.77 kB`
- **GitHub Contributions Snapshot (`src/config/githubContribSnapshot.json`)**: `1096` daily entries across 3 years (`2024`: `5`, `2025`: `274`, `2026`: `372`, live refresh via `https://github-contributions-api.jogruber.de/v4/Ved-mangukiya`).

### Public Assets (`public/`)
```text
public/favicon.svg
public/logos/amazon.svg
public/logos/anthropic.svg
public/logos/antigravity.svg
public/logos/canva.svg
public/logos/claude.svg
public/logos/cursor.svg
public/logos/deepseek.svg
public/logos/elevenlabs.svg
public/logos/firebase.svg
public/logos/flipkart.svg
public/logos/githubcopilot.svg
public/logos/google-drive.svg
public/logos/google-flow.webp
public/logos/google-sheets.svg
public/logos/googlegemini.svg
public/logos/grok.svg
public/logos/html5.svg
public/logos/meesho.png
public/logos/ms-excel.svg
public/logos/ms-powerpoint.svg
public/logos/ms-word.svg
public/logos/openai.svg
public/logos/perplexity.svg
public/logos/react.svg
public/logos/vercel.svg
public/logos/vscode.svg
public/logos/windsurf.svg
public/og.png
public/portfolio/design/web-page-001-1400.webp
public/portfolio/design/web-page-001-700.webp
public/portfolio/design/web-page-002-1400.webp
public/portfolio/design/web-page-002-700.webp
public/portfolio/design/web-page-003-1400.webp
public/portfolio/design/web-page-003-700.webp
public/portfolio/design/web-page-004-1400.webp
public/portfolio/design/web-page-004-700.webp
public/portfolio/design/web-page-005-1400.webp
public/portfolio/design/web-page-005-700.webp
public/portfolio/design/web-page-006-1400.webp
public/portfolio/design/web-page-006-700.webp
public/portfolio/posts/certificate-design-600.webp
public/portfolio/posts/certificate-design.webp
public/portfolio/posts/marketing-poster-600.webp
public/portfolio/posts/marketing-poster.webp
public/portfolio/posts/nails-post-1-600.webp
public/portfolio/posts/nails-post-1.webp
public/portfolio/posts/nails-post-2-600.webp
public/portfolio/posts/nails-post-2.webp
public/portfolio/posts/nails-post-3-600.webp
public/portfolio/posts/nails-post-3.webp
public/portfolio/posts/nails-post-4-600.webp
public/portfolio/posts/nails-post-4.webp
public/portfolio/videos/cmat-reel-ai.webp
public/portfolio/videos/docs-formify-demo.mp4
public/portfolio/videos/docs-formify-video.webp
public/portfolio/videos/mk-advisor-peak-female-107s-60fps.webp
public/portfolio/videos/ssasit-cmat-2027-help-desk-master-vintage-60fps.webp
public/portfolio/videos/ssasit-cmat-reel-ai.webp
public/portfolio/videos/ssasit-mba-cinematic-fpv-3d.webp
public/portfolio/videos/ssasit-mba-fpv-3d-45s-final.webp
```

---

## 3. VERBATIM SOURCE CODE LISTINGS

### File: `package.json` (28 lines, 794 bytes)

````json
{
  "name": "ved-mangukiya-portfolio",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "description": "Mobile-first interactive portfolio, CV and print-ready A4 resume for Ved Mangukiya.",
  "scripts": {
    "dev": "node ./node_modules/vite/bin/vite.js dev",
    "build": "node ./node_modules/vite/bin/vite.js build",
    "preview": "node ./node_modules/vite/bin/vite.js preview"
  },
  "dependencies": {
    "@paper-design/shaders-react": "^0.0.84",
    "@vitejs/plugin-react": "^6.3.1",
    "lenis": "^1.3.30",
    "liquid-glass-web-react": "^0.1.1",
    "lucide-react": "^1.88.0",
    "motion": "^15.0.1",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "tailwindcss": "^4.3.5",
    "vite": "^8.4.1"
  }
}

````

### File: `vite.config.js` (24 lines, 720 bytes)

````javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base: './' keeps the build portable across Vercel (root) and GitHub Pages (sub-path).
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2020",
    cssMinify: "lightningcss",
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react-vendor", test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 20 },
            { name: "motion-vendor", test: /[\\/]node_modules[\\/](motion|framer-motion)[\\/]/, priority: 15 },
          ],
        },
      },
    },
  },
});

````

### File: `index.html` (49 lines, 2283 bytes)

````html
<!doctype html>
<html lang="en" data-lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>Ved Mangukiya — Computer Operator · Video &amp; Photo Editor, Surat</title>
    <meta
      name="description"
      content="Portfolio and CV of Ved Mangukiya — e-commerce and back-office computer operator, programmatic video editor and social media designer in Katargam, Surat. 7+ years on a PC, ~70 WPM, 95.31 PR."
    />
    <meta name="color-scheme" content="light" />
    <meta name="theme-color" content="#f9f3e7" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Ved Mangukiya — Computer Operator &amp; Programmatic Video Editor" />
    <meta
      property="og:description"
      content="E-commerce and office operations, 60fps programmatic edits, brand graphics and landing pages. Based in Katargam, Surat."
    />
    <meta property="og:image" content="./og.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="./favicon.svg" type="image/svg+xml" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="dns-prefetch" href="https://drive.google.com" />
    <link rel="dns-prefetch" href="https://lh3.googleusercontent.com" />
    <link
      href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Fraunces:ital,opsz,wght@0,9..144,500..700;1,9..144,500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400;1,6..72,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Gujarati:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
      rel="stylesheet"
    />

    <script>
      try {
        var saved = localStorage.getItem("vm-lang");
        if (saved === "gu") {
          document.documentElement.lang = "gu";
          document.documentElement.dataset.lang = "gu";
        }
      } catch (e) {}
      document.documentElement.classList.add("js");
    </script>
  </head>

  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

````

### File: `src/main.jsx` (17 lines, 421 bytes)

````jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/main.css";
import { PerformanceTierProvider } from "./hooks/usePerformanceTier";
import App from "./App";

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <PerformanceTierProvider>
        <App />
      </PerformanceTierProvider>
    </StrictMode>
  );
}

````

### File: `src/i18n.js` (231 lines, 17515 bytes)

````javascript
/** UI copy in direct everyday English and crisp spoken Surat Gujarati. */
export const ui = {
  "a11y.skip": { en: "Skip to main content", gu: "સીધા મેઇન સેક્શન પર જાઓ" },
  "nav.work": { en: "Work", gu: "કામ" },
  "nav.skills": { en: "Skills", gu: "સ્કિલ્સ" },
  "nav.projects": { en: "Projects", gu: "પ્રોજેક્ટ્સ" },
  "nav.background": { en: "Background", gu: "બેકગ્રાઉન્ડ" },
  "nav.contact": { en: "Contact", gu: "સંપર્ક" },
  "nav.cv": { en: "Download PDF", gu: "PDF ડાઉનલોડ" },
  "nav.videos": { en: "Videos", gu: "વિડિયો" },
  "nav.posts": { en: "Posts", gu: "પોસ્ટ્સ" },

  "hero.badge": {
    en: "Open to work · Surat, Gujarat",
    gu: "કામ માટે તૈયાર · સુરત, ગુજરાત",
  },
  "hero.role": {
    en: "Computer Operator · Data Entry · Video & Photo Editor · Social Media",
    gu: "કમ્પ્યુટર ઓપરેટર · ડેટા એન્ટ્રી · વિડિયો અને ફોટો એડિટર · સોશ્યલ મીડિયા",
  },
  "hero.lead": {
    en: "No prior office job yet — but 7+ years working daily on a computer, full English-medium schooling, and real client samples ready to inspect. I handle fast Excel & Google Sheets work, 60fps video edits, clean product graphics, and modern AI coding editors — reviewing every single file by hand before delivery.",
    gu: "ઓફિસ જોબનો ફોર્મલ અનુભવ હજી નથી — પણ 7+ વર્ષથી રોજ કમ્પ્યુટર પર કામ, પૂરું સ્કૂલિંગ ઇંગ્લિશ મીડિયમમાં, અને રિયલ ક્લાયન્ટ સેમ્પલ્સ તૈયાર છે. Excel, Google Sheets, 60fps વિડિયો એડિટ, પ્રોડક્ટ ફોટોઝ અને AI કોડિંગ ટૂલ્સથી ફાસ્ટ કામ કરીને દરેક ફાઇલ જાતે ચેક કરી આપું છું.",
  },
  "hero.whatsapp": { en: "Message on WhatsApp", gu: "WhatsApp કરો" },
  "hero.copyEmail": { en: "Copy email", gu: "ઈમેલ કોપી" },
  "hero.viewWork": { en: "View my work", gu: "કામ જુઓ" },

  "idcard.eyebrow": { en: "Profile / 2026", gu: "પ્રોફાઇલ / 2026" },
  "idcard.status": { en: "Open to work", gu: "કામ માટે તૈયાર" },
  "idcard.based": { en: "Location", gu: "જગ્યા" },
  "idcard.age": { en: "Age", gu: "ઉંમર" },
  "idcard.languages": { en: "Languages", gu: "ભાષા" },
  "idcard.availability": { en: "Availability", gu: "સમય" },
  "idcard.years": { en: "yrs", gu: "વર્ષ" },

  "metric.years": { en: "Years on a computer", gu: "કમ્પ્યુટર અનુભવ" },
  "metric.wpm": { en: "WPM typing speed", gu: "WPM ટાઇપિંગ સ્પીડ" },
  "metric.commerce": { en: "12th Commerce H.S.C.", gu: "12મું કોમર્સ H.S.C." },
  "metric.portfolio": { en: "Work samples", gu: "રિયલ સેમ્પલ્સ" },
  "metric.note": {
    en: "No prior office title — just practical skills built over 7 years with real client work you can check right below.",
    gu: "અગાઉ કોઈ ઓફિસ ટાઇટલ નથી — પણ 7 વર્ષમાં બનાવેલું રિયલ કામ અને ક્લાયન્ટ સેમ્પલ્સ નીચે જોઈ શકાય છે.",
  },

  "tools.label": { en: "Daily tools", gu: "રોજના ટૂલ્સ" },
  "ai.label": { en: "AI & software stack", gu: "AI અને સોફ્ટવેર સ્ટેક" },
  "ai.pitchTitle": {
    en: "Practical AI workflow · Built & tested by hand",
    gu: "પ્રૅક્ટિકલ AI વર્કફ્લો · ફાસ્ટ સ્પીડ, મેન્યુઅલ ચેકિંગ",
  },
  "ai.pitchBody": {
    en: "I work daily across ChatGPT, Gemini, Claude, Antigravity, Cursor, Excel, and Google Sheets. Using AI tools cuts turnaround time in half, and I check every sheet, layout, and edit manually so the final output is ready to use straight away.",
    gu: "હું રોજ ChatGPT, Gemini, Claude, Antigravity, Cursor, Excel અને Google Sheets પર કામ કરું છું. AI થી કામ ઝડપી થાય છે, અને દરેક શીટ, ડિઝાઇન કે વિડિયો જાતે ચેક કરીને સીધું વાપરી શકાય એવું આપું છું.",
  },

  "work.eyebrow": { en: "01 / My work", gu: "01 / મારું કામ" },
  "work.title": { en: "Selected Work", gu: "મારું એડિટેડ કામ" },
  "work.sub": {
    en: "Video edits and product graphics made for real clients. Tap any video card to play.",
    gu: "ક્લાયન્ટ્સ માટે બનાવેલા વિડિયો અને પોસ્ટર સેમ્પલ્સ. પ્લે કરવા કોઈ પણ વિડિયો પર ટેપ કરો.",
  },
  "work.swipe": { en: "Swipe to browse", gu: "વધુ જોવા સ્વાઇપ કરો" },
  "work.tabVideos": { en: "Video edits", gu: "વિડિયો એડિટ્સ" },
  "work.tabPosts": { en: "Posts & designs", gu: "પોસ્ટ્સ અને ડિઝાઇન" },
  "work.play": { en: "Play video", gu: "વિડિયો ચલાવો" },
  "work.watchLarger": { en: "Watch larger", gu: "મોટું જુઓ" },
  "work.openDrive": { en: "Open in Drive", gu: "Drive માં ખોલો" },
  "work.closePlayer": { en: "Close player", gu: "પ્લેયર બંધ કરો" },
  "work.tapPost": { en: "Open image", gu: "ફોટો ખોલો" },

  "skills.eyebrow": { en: "02 / Skills", gu: "02 / સ્કિલ્સ" },
  "skills.title": { en: "What I Can Do", gu: "મારી સ્કિલ્સ" },
  "skills.sub": {
    en: "Practical office, e-commerce, editing, and web skills built over 7 years. Explain your process once and I'll handle it.",
    gu: "7 વર્ષમાં શીખેલું ઓફિસ, ઈ-કોમર્સ, એડિટિંગ અને વેબ કામ. પ્રોસેસ એક વાર સમજાવો, પછી નિયમિત સંભાળી લઈશ.",
  },

  "projects.eyebrow": { en: "03 / Web & tools", gu: "03 / વેબ અને ટૂલ્સ" },
  "projects.title": { en: "Tools I Built", gu: "મેં બનાવેલા ટૂલ્સ" },
  "projects.sub": {
    en: "Functional browser tools, business landing pages, and small scripts built to solve real daily tasks cleanly.",
    gu: "રોજના કામ સરળ બનાવવા માટે બનાવેલા બ્રાઉઝર ટૂલ્સ, બિઝનેસ પેજ અને નાના ઓટોમેશન.",
  },
  "projects.docs.role": { en: "Creator · frontend build", gu: "ક્રિએટર · ફ્રન્ટએન્ડ" },
  "projects.docs.desc": {
    en: "A fast, browser-based document utility for students and cyber/office desks. Resizes photos and compresses PDFs locally.",
    gu: "સ્ટુડન્ટ્સ અને ઓફિસ માટે ફાસ્ટ બ્રાઉઝર ટૂલ. ફોટો-સિગ્નેચર સાઇઝ અને PDF કમ્પ્રેશન સીધું બ્રાઉઝરમાં થાય છે.",
  },
  "projects.docs.f1": {
    en: "2,000+ application forms and official portal links",
    gu: "2,000+ ફોર્મ ગાઇડ્સ અને ઓફિશિયલ લિંક્સ",
  },
  "projects.docs.f2": {
    en: "In-browser photo and signature resizing to exact KB limits",
    gu: "ચોક્કસ KB સાઇઝ મુજબ ફોટો/સહી રિસાઇઝ",
  },
  "projects.docs.f3": {
    en: "Fast PDF compression — runs straight in your browser",
    gu: "ઝડપી PDF કમ્પ્રેશન — સીધું બ્રાઉઝરમાં",
  },
  "projects.docs.visit": { en: "Visit live site", gu: "લાઇવ સાઇટ જુઓ" },
  "projects.docs.demo": { en: "Watch demo", gu: "ડેમો જુઓ" },
  "projects.docs.screens": { en: "Inside the app — six screens", gu: "એપના છ સ્ક્રીન્સ" },
  "projects.docs.swipe": { en: "Swipe to browse", gu: "સ્વાઇપ કરો" },
  "projects.land.title": {
    en: "Business websites & sheet automation",
    gu: "બિઝનેસ સાઇટ્સ અને શીટ ઓટોમેશન",
  },
  "projects.land.desc": {
    en: "Clean, fast-loading pages for local shops and services, plus Excel and PDF helper workflows that save daily manual time.",
    gu: "લોકલ બિઝનેસ માટે ફાસ્ટ વેબપેજ અને રોજિંદા Excel તથા PDF કામ માટે ઉપયોગી ઓટોમેશન.",
  },
  "projects.land.b1": {
    en: "Mobile-friendly pages built in HTML, CSS, JS, and React",
    gu: "HTML, CSS, JS અને React પર મોબાઇલ-ફ્રેન્ડ્લી પેજ",
  },
  "projects.land.b2": {
    en: "Batch PDF sorting, renaming, and compression helpers",
    gu: "ફાસ્ટ PDF સોર્ટિંગ, રિનેમિંગ અને કમ્પ્રેશન",
  },
  "projects.land.b3": {
    en: "Automated Excel / Google Sheets cleanup and reporting",
    gu: "Excel / Sheets રિપોર્ટિંગ અને ડેટા ક્લીનઅપ",
  },
  "projects.vibe.eyebrow": {
    en: "WORKFLOW · QUALITY CONTROL",
    gu: "કામની રીત · ક્વોલિટી",
  },
  "projects.vibe.title": {
    en: "Fast Delivery, Clean Output",
    gu: "ફાસ્ટ ડિલિવરી, ક્લીન ફાઇનલ કામ",
  },
  "projects.vibe.desc": {
    en: "I use modern AI coding editors and automation tools to move quickly on tight deadlines, then inspect every formula, layout, and video frame manually before sending.",
    gu: "ડેડલાઇન પર ઝડપી કામ માટે AI ટૂલ્સનો સારો ઉપયોગ કરું છું, અને મોકલતા પહેલા દરેક ફોર્મ્યુલા, ડિઝાઇન કે વિડિયો જાતે ચેક કરું છું.",
  },
  "projects.vibe.b1": {
    en: "Daily hands-on work with Cursor, Claude Code & Antigravity",
    gu: "Cursor, Claude Code અને Antigravity પર રોજ કામ",
  },
  "projects.vibe.b2": {
    en: "Clean, ready-to-use files — tested on both desktop and mobile",
    gu: "ડેસ્કટોપ અને મોબાઇલ બંને પર ટેસ્ટ કરેલી ફાઇલ્સ",
  },
  "projects.vibe.b3": {
    en: "Full ownership of formatting, naming, and on-time handoff",
    gu: "ફોર્મેટિંગ અને સમયસર કામ પૂરું કરવાની જવાબદારી",
  },
  "ai.stage1": { en: "01 · Think", gu: "01 · Think" },
  "ai.stage1Sub": { en: "AI Models", gu: "AI મોડલ્સ" },
  "ai.stage2": { en: "02 · Build", gu: "02 · Build" },
  "ai.stage2Sub": { en: "Code Editors", gu: "કોડ એડિટર્સ" },
  "ai.stage3": { en: "03 · Deliver", gu: "03 · Deliver" },
  "ai.stage3Sub": { en: "Office & Design", gu: "ઓફિસ અને ડિઝાઇન" },
  "ai.verified": { en: "Reviewed by Ved", gu: "Ved દ્વારા ચેક કરેલું" },
  "projects.gh.eyebrow": { en: "GitHub activity & code", gu: "GitHub એક્ટિવિટી અને કોડ" },
  "projects.gh.title": { en: "3-Year Contribution Log & Repos", gu: "3 વર્ષનો GitHub ગ્રાફ અને પ્રોજેક્ટ્સ" },
  "projects.gh.viewProfile": { en: "View GitHub", gu: "GitHub જુઓ" },
  "projects.gh.less": { en: "Less", gu: "ઓછું" },
  "projects.gh.more": { en: "More", gu: "વધુ" },
  "projects.gh.live": { en: "Live", gu: "લાઇવ" },
  "projects.gh.code": { en: "Repo", gu: "કોડ" },

  "background.eyebrow": { en: "04 / Background", gu: "04 / બેકગ્રાઉન્ડ" },
  "background.title": { en: "Education & Work Style", gu: "અભ્યાસ અને કામ કરવાની રીત" },
  "background.sub": {
    en: "Currently pursuing BBA after scoring 95.31 PR in 12th Commerce (English medium), paired with 7 years of daily PC work.",
    gu: "12th કોમર્સ (ઇંગ્લિશ મીડિયમ) માં 95.31 PR પછી અત્યારે BBA ચાલુ છે, અને 7 વર્ષનો કમ્પ્યુટર અનુભવ છે.",
  },
  "background.edu": { en: "Education", gu: "અભ્યાસ" },
  "background.lang": { en: "Languages", gu: "ભાષાઓ" },
  "background.style": { en: "How I work", gu: "કામ કરવાની રીત" },
  "background.langEn": { en: "English", gu: "English" },
  "background.langEnLevel": { en: "Fluent · English-medium school", gu: "ફ્લુએન્ટ · ઇંગ્લિશ મીડિયમ" },
  "background.langGu": { en: "Gujarati", gu: "ગુજરાતી" },
  "background.langGuLevel": { en: "Native · mother tongue", gu: "માતૃભાષા" },
  "background.langHi": { en: "Hindi", gu: "હિન્દી" },
  "background.langHiLevel": { en: "Fluent · daily spoken", gu: "ફ્લુએન્ટ · રોજિંદી વાતચીત" },
  "background.style1": {
    en: "Quick learner — explain a workflow once and I handle it smoothly from day two.",
    gu: "ઝડપથી સમજી જાઉં — પ્રોસેસ એક વાર બતાવો એટલે બીજા દિવસથી જાતે ચાલે.",
  },
  "background.style2": {
    en: "Organised folders, sheets, and clear file names so you never have to double-check.",
    gu: "ફોલ્ડર, Sheets અને ફાઇલના નામ વ્યવસ્થિત રાખું જેથી ફરી મહેનત ન પડે.",
  },
  "background.style3": {
    en: "Reliable turnaround — fast delivery with careful checking before closing any task.",
    gu: "સમયસર અને ચોક્કસ કામ — ફાઇલ મોકલતા પહેલા પૂરું ચેક.",
  },

  "contact.eyebrow": { en: "05 / Contact", gu: "05 / સંપર્ક" },
  "contact.title": { en: "Let's Work Together", gu: "કામ માટે સંપર્ક કરો" },
  "contact.lead": {
    en: "Looking for part-time or full-time work as a computer operator, data entry assistant, video/photo editor, or social media handler in Surat. Message anytime — I reply quickly.",
    gu: "સુરતમાં પાર્ટ-ટાઇમ અથવા ફુલ-ટાઇમ કમ્પ્યુટર ઓપરેટર, ડેટા એન્ટ્રી, વિડિયો/ફોટો એડિટર કે સોશ્યલ મીડિયા કામ માટે સંપર્ક કરી શકો છો. તરત જવાબ મળશે.",
  },
  "contact.whatsapp": { en: "Message on WhatsApp", gu: "WhatsApp મેસેજ કરો" },
  "contact.call": { en: "Call now", gu: "કૉલ કરો" },
  "contact.email": { en: "Email", gu: "ઈમેલ" },
  "contact.phone": { en: "Phone", gu: "ફોન" },
  "contact.location": { en: "Location", gu: "જગ્યા" },
  "contact.social": { en: "Links", gu: "લિંક્સ" },
  "contact.liveWork": { en: "Live projects", gu: "લાઇવ પ્રોજેક્ટ્સ" },
  "contact.drive": { en: "Edited work folder (Drive)", gu: "કામનું ફોલ્ડર (Drive)" },
  "contact.copy": { en: "Copy email", gu: "ઈમેલ કોપી" },

  "footer.rights": { en: "Ved Mangukiya · Katargam, Surat", gu: "Ved Mangukiya · કાતારગામ, સુરત" },

  "modal.nowPlaying": { en: "Now playing", gu: "ચાલુ છે" },
  "modal.close": { en: "Close", gu: "બંધ કરો" },
  "modal.openDrive": { en: "Open in Drive", gu: "Drive માં ખોલો" },
  "modal.prev": { en: "Previous", gu: "પાછળ" },
  "modal.next": { en: "Next", gu: "આગળ" },
  "modal.openOriginal": { en: "Open original in Drive", gu: "ઓરિજિનલ Drive માં જુઓ" },
  "modal.openLive": { en: "Open live site", gu: "લાઇવ સાઇટ ખોલો" },

  "load.video": { en: "Loading video…", gu: "વિડિયો લોડ થાય છે…" },
  "print.preparing": { en: "Preparing PDF…", gu: "PDF તૈયાર થાય છે…" },

  "toast.copied": { en: "Email copied!", gu: "ઈમેલ કોપી થઈ ગયો!" },
  "toast.copyFail": {
    en: "Copy failed — email: vedmangukiya05@gmail.com",
    gu: "કોપી ન થયું — vedmangukiya05@gmail.com",
  },
  "toast.print": { en: "Preparing print-ready PDF…", gu: "પ્રિન્ટ PDF તૈયાર થાય છે…" },
};

export const t = (key, lang = "en") => ui[key]?.[lang] ?? ui[key]?.en ?? key;

````

### File: `src/config/portfolioData.js` (552 lines, 27770 bytes)

````javascript
/**
 * Single source of truth for every portfolio item.
 * Add a new video/post here and it appears on the site + in the print PDF.
 *
 * Drive links use the file id only; embed/thumbnail URLs are derived below.
 */

const BASE = import.meta.env.BASE_URL;
export const asset = (path) => `${BASE}${path.replace(/^\/+/, "")}`;

export const profile = {
  name: "Ved Mangukiya",
  firstName: "Ved",
  age: 17,
  location: "Katargam, Surat, Gujarat",
  email: "vedmangukiya05@gmail.com",
  phoneDisplay: "+91 98258 81172",
  phoneHref: "tel:+919825881172",
  whatsapp: "https://wa.me/919825881172",
  headline: "E-Commerce & Office Computer Operator · Image & Video Editor",
  availability: {
    en: "Part-time schedule · full-time output · Surat (office)",
    gu: "પાર્ટ-ટાઇમ શેડ્યૂલ · ફુલ-ટાઇમ આઉટપુટ · સુરત (ઓફિસ)",
  },
  availabilityShort: {
    en: "Part-time · full-time output",
    gu: "પાર્ટ-ટાઇમ · ફુલ-ટાઇમ આઉટપુટ",
  },
  languages: { en: "English, Gujarati, Hindi", gu: "English, ગુજરાતી, હિન્દી" },
};

export const driveFolder =
  "https://drive.google.com/drive/folders/1-NCbzrq3O3Tr83QD4zCVHold37PSSY6F?usp=sharing";

export const links = {
  linkedin: "https://www.linkedin.com/in/ved-mangukiya/",
  github: "https://github.com/ved-mangukiya",
  instagram: "https://www.instagram.com/ved_mangukiya08",
  x: "https://x.com/Mangukiya_Ved01",
  docsFormify: "https://docs-formify.vercel.app",
  projectHub: "https://unifyxproject.netlify.app",
  drive: driveFolder,
};

export const driveView = (id) => `https://drive.google.com/file/d/${id}/view`;
export const driveEmbed = (id) => `https://drive.google.com/file/d/${id}/preview`;
export const driveThumb = (id, w = 1200) =>
  `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;

/** Parses a Drive file id from a share link, or returns the input if already an id. */
export function extractDriveId(input = "") {
  if (!input) return "";
  const byPath = input.match(/\/file\/d\/([^/?#]+)/);
  if (byPath) return byPath[1];
  const byQuery = input.match(/[?&]id=([^&]+)/);
  if (byQuery) return byQuery[1];
  return input;
}

/* ------------------------------------------------------------------ *
 * PART A — 6 edited videos (durations + fps verified from source files)
 * ------------------------------------------------------------------ */
export const videos = [
  {
    id: "ssasit-mba-3d",
    driveId: "1Ecy0Ug34NQXWu0fonvMHCZ3iGsAzzW3p",
    title: {
      en: "SSASIT MBA — 3D FPV Promo Reel",
      gu: "SSASIT MBA — 3D FPV પ્રોમો રીલ",
    },
    client: "SSASIT MBA Department, Surat",
    category: { en: "Programmatic 3D edit", gu: "પ્રોગ્રામેટિક 3D એડિટ" },
    summary: {
      en: "45-second 3D FPV admissions reel for 2027 — 4K smart labs, live market simulations and the executive boardroom, paced for Instagram.",
      gu: "2027 એડમિશન માટે 45 સેકન્ડની 3D FPV રીલ — 4K સ્માર્ટ લેબ, લાઇવ માર્કેટ સિમ્યુલેશન અને એક્ઝિક્યુટિવ બોર્ડરૂમ, Instagram માટે ફાસ્ટ પેસમાં.",
    },
    duration: "0:45",
    seconds: 45,
    fps: 60,
    poster: "portfolio/videos/ssasit-mba-fpv-3d-45s-final.webp",
  },
  {
    id: "mk-advisor",
    driveId: "1l_L4tgzS1tTlujZeYvHqFHnyRpQv_r4l",
    title: {
      en: "M & K Advisor — 60fps Commercial",
      gu: "M & K Advisor — 60fps કોમર્શિયલ",
    },
    client: "M & K Advisor",
    category: { en: "60fps commercial edit", gu: "60fps કોમર્શિયલ એડિટ" },
    summary: {
      en: "107-second 60fps advisory commercial built on clean programmatic motion, crisp typography and a structured script-to-screen pace.",
      gu: "M & K Advisor માટે 107 સેકન્ડનો 60fps કોમર્શિયલ — ક્લીન કોડ-બેઝ્ડ મોશન, ચોખ્ખી ટાઇપોગ્રાફી અને સ્ટ્રક્ચર્ડ પેસિંગ સાથે.",
    },
    duration: "1:48",
    seconds: 108,
    fps: 60,
    poster: "portfolio/videos/mk-advisor-peak-female-107s-60fps.webp",
  },
  {
    id: "ssasit-cinematic",
    driveId: "1ZE8R9MOt981dmt9bbj0cd8H_6wuxFR7_",
    title: {
      en: "SSASIT MBA — Cinematic FPV Campus",
      gu: "SSASIT MBA — સિનેમેટિક FPV કેમ્પસ",
    },
    client: "SSASIT MBA Department, Surat",
    category: { en: "3D motion & commercial", gu: "3D મોશન અને કોમર્શિયલ" },
    summary: {
      en: "Extended cinematic 3D FPV walkthrough of the NAAC A+ campus — boardroom pitches, startup debates and real business exposure.",
      gu: "NAAC A+ કેમ્પસનો લાંબો સિનેમેટિક 3D FPV વોકથ્રુ — બોર્ડરૂમ પિચ, સ્ટાર્ટઅપ ડિબેટ અને રિયલ બિઝનેસ એક્સપોઝર.",
    },
    duration: "0:46",
    seconds: 46,
    fps: 60,
    poster: "portfolio/videos/ssasit-mba-cinematic-fpv-3d.webp",
  },
  {
    id: "ssasit-helpdesk",
    driveId: "1G9ZC57ohEInLZ4Sa8BXIVOnjDt6EFnW1",
    title: {
      en: "CMAT Help Desk — Vintage 60fps",
      gu: "CMAT હેલ્પ ડેસ્ક — વિન્ટેજ 60fps",
    },
    client: "SSASIT MBA Department, Surat",
    category: { en: "60fps campaign reel", gu: "60fps કેમ્પેન રીલ" },
    summary: {
      en: "Vintage-styled 60fps info reel for the free CMAT 2027 help desk — error-free form filling, portal doubt-solving and 1-on-1 MBA counselling.",
      gu: "CMAT 2027 ફ્રી હેલ્પ ડેસ્ક માટે વિન્ટેજ સ્ટાઇલની 60fps ઇન્ફો રીલ — ફોર્મ ફિલિંગ, પોર્ટલ ડાઉટ અને 1-on-1 MBA કાઉન્સેલિંગ.",
    },
    duration: "1:04",
    seconds: 64,
    fps: 60,
    poster: "portfolio/videos/ssasit-cmat-2027-help-desk-master-vintage-60fps.webp",
  },
  {
    id: "ssasit-campus",
    driveId: "1uX24Dt7UTFeeBKxIu6uaGooo3DUWaHxC",
    title: {
      en: "SSASIT MBA — Campus & Career Promo",
      gu: "SSASIT MBA — કેમ્પસ અને કરિયર પ્રોમો",
    },
    client: "SSASIT MBA Department, Surat",
    category: { en: "Promotional reel", gu: "પ્રોમોશનલ રીલ" },
    summary: {
      en: "English-language campus reel: teamwork, faculty mentorship, live projects, cultural fests and job-ready placement support.",
      gu: "SSASIT MBA ની કેમ્પસ લાઇફ — ટીમવર્ક, ફેકલ્ટી મેન્ટરશિપ, લાઇવ પ્રોજેક્ટ, ફેસ્ટિવલ અને પ્લેસમેન્ટ સપોર્ટ બતાવતી ઇંગ્લિશ રીલ.",
    },
    duration: "1:09",
    seconds: 69,
    fps: 60,
    poster: "portfolio/videos/ssasit-cmat-reel-ai.webp",
  },
  {
    id: "cmat-explainer",
    driveId: "1WLPD_RCGcHdz-avepCQqRYoFle1F0wSy",
    title: {
      en: "CMAT 2027 — Exam Explainer",
      gu: "CMAT 2027 — એક્ઝામ એક્સપ્લેનર",
    },
    client: "SSASIT MBA Admissions",
    category: { en: "Explainer reel", gu: "એક્સપ્લેનર રીલ" },
    summary: {
      en: "Fast explainer on NTA's 180-minute CMAT 2027 — 100 MCQs across Quants, Logical Reasoning, Language, GK and Entrepreneurship.",
      gu: "NTA ની 180 મિનિટની CMAT 2027 — Quants, Logical Reasoning, Language, GK અને Entrepreneurship ના 100 MCQ સરળ રીતે સમજાવતી ફાસ્ટ રીલ.",
    },
    duration: "0:52",
    seconds: 52,
    fps: 30,
    poster: "portfolio/videos/cmat-reel-ai.webp",
  },
];

/* ------------------------------------------------------------------ *
 * PART B — 6 edited social posts, photos & brand graphics
 * ------------------------------------------------------------------ */
export const posts = [
  {
    id: "marketing-poster",
    driveId: "12Fu5BomHwlUIBd8pMmi7dAThBtK9_RhK",
    title: {
      en: "Course campaign — Vogue Luxury Nails",
      gu: "કોર્સ કેમ્પેન — Vogue Luxury Nails",
    },
    category: { en: "Instagram ad creative", gu: "Instagram એડ ક્રિએટિવ" },
    summary: {
      en: "“From Learner to Earner” promo with tiered course pricing, duration badges and a clear call-or-DM CTA.",
      gu: "“From Learner to Earner” પ્રોમો — કોર્સની પ્રાઇસ, ડ્યુરેશન અને સીધું કૉલ-અથવા-DM CTA.",
    },
    image: "portfolio/posts/marketing-poster.webp",
    thumb: "portfolio/posts/marketing-poster-600.webp",
    ratio: "square",
    fit: "contain",
  },
  {
    id: "certificate",
    driveId: "1i-zVdmj4tChGxf52TMfsRAmOLIYZfLKb",
    title: {
      en: "Certificate of completion",
      gu: "કોર્સ કમ્પ્લીશન સર્ટિફિકેટ",
    },
    category: { en: "Brand print design", gu: "બ્રાન્ડ પ્રિન્ટ ડિઝાઇન" },
    summary: {
      en: "Print-ready luxury certificate with gold-and-blush floral framing, refined type and dual signature blocks.",
      gu: "પ્રિન્ટ-રેડી લક્ઝરી સર્ટિફિકેટ — ગોલ્ડ-બ્લશ ફ્લોરલ ફ્રેમિંગ, પ્રીમિયમ ટાઇપોગ્રાફી અને બે સિગ્નેચર બ્લોક.",
    },
    image: "portfolio/posts/certificate-design.webp",
    thumb: "portfolio/posts/certificate-design-600.webp",
    ratio: "landscape",
    fit: "contain",
  },
  {
    id: "nails-1",
    driveId: "1leMjCfXSNN6H3wYnCBpxbrCIpxlmrKp4",
    title: { en: "Course comparison — Basic vs Full", gu: "કોર્સ સરખામણી — બેઝિક vs ફુલ" },
    category: { en: "Instagram post design", gu: "Instagram પોસ્ટ ડિઝાઇન" },
    summary: {
      en: "Side-by-side course comparison post with a hand-cut question mark, syllabus callouts and a swipe CTA.",
      gu: "બે કોર્સની સરખામણીની પોસ્ટ — કટ-આઉટ પ્રશ્નચિહ્ન, સિલેબસ પોઇન્ટ અને સ્વાઇપ CTA સાથે.",
    },
    image: "portfolio/posts/nails-post-1.webp",
    thumb: "portfolio/posts/nails-post-1-600.webp",
    ratio: "square",
  },
  {
    id: "nails-2",
    driveId: "12lRTl1SKuRHMBwpBuDy-iNXVYPZ4QsKI",
    title: { en: "Basic course — syllabus carousel #1", gu: "બેઝિક કોર્સ — સિલેબસ કેરોસેલ #1" },
    category: { en: "Carousel & print layout", gu: "કેરોસેલ અને પ્રિન્ટ લેઆઉટ" },
    summary: {
      en: "Open-book carousel page listing the full basic-course syllabus with pricing, duration and schedule blocks.",
      gu: "ઓપન-બુક સ્ટાઇલ કેરોસેલ પેજ — આખો બેઝિક કોર્સ સિલેબસ, ફી, ડ્યુરેશન અને શેડ્યૂલ સાથે.",
    },
    image: "portfolio/posts/nails-post-2.webp",
    thumb: "portfolio/posts/nails-post-2-600.webp",
    ratio: "square",
  },
  {
    id: "nails-3",
    driveId: "15g3DAcRgMvjxp2SvneLPxftJDb-nnORP",
    title: { en: "Full course — syllabus carousel #2", gu: "ફુલ કોર્સ — સિલેબસ કેરોસેલ #2" },
    category: { en: "Carousel & print layout", gu: "કેરોસેલ અને પ્રિન્ટ લેઆઉટ" },
    summary: {
      en: "Second carousel page covering the advanced course list, certificate details and contact block.",
      gu: "બીજું કેરોસેલ પેજ — એડવાન્સ કોર્સ લિસ્ટ, સર્ટિફિકેટ વિગતો અને કોન્ટેક્ટ બ્લોક સાથે.",
    },
    image: "portfolio/posts/nails-post-3.webp",
    thumb: "portfolio/posts/nails-post-3-600.webp",
    ratio: "square",
  },
  {
    id: "nails-4",
    driveId: "1Khcxza4IvkBXC2vXOHtSp7hdd3hbvlVK",
    title: { en: "Course announcement — single post", gu: "કોર્સ એનાઉન્સમેન્ટ — સિંગલ પોસ્ટ" },
    category: { en: "Instagram post design", gu: "Instagram પોસ્ટ ડિઝાઇન" },
    summary: {
      en: "Single-image announcement with a clean headline treatment, nail close-up and direct booking CTA.",
      gu: "સિંગલ-ઇમેજ એનાઉન્સમેન્ટ — ચોખ્ખું હેડલાઇન, નેઇલ ક્લોઝ-અપ અને સીધું બુકિંગ CTA.",
    },
    image: "portfolio/posts/nails-post-4.webp",
    thumb: "portfolio/posts/nails-post-4-600.webp",
    ratio: "square",
  },
];

/* ------------------------------------------------------------------ *
 * Docs Formify — real interface screens extracted from the source zip
 * ------------------------------------------------------------------ */
export const webScreens = [1, 2, 3, 4, 5, 6].map((n) => {
  const pad = String(n).padStart(3, "0");
  return {
    id: `web-${pad}`,
    image: `portfolio/design/web-page-${pad}-1400.webp`,
    thumb: `portfolio/design/web-page-${pad}-700.webp`,
    title: { en: `Interface screen ${pad}`, gu: `ઇન્ટરફેસ સ્ક્રીન ${pad}` },
    alt: { en: `Docs Formify interface, screen ${n}`, gu: `Docs Formify ઇન્ટરફેસ, સ્ક્રીન ${n}` },
  };
});

export const skills = [
  {
    id: "ops",
    icon: "clipboard-list",
    title: {
      en: "Computer Operator & Data Entry",
      gu: "કમ્પ્યુટર ઓપરેટર અને ડેટા એન્ટ્રી",
    },
    items: [
      {
        en: "Data entry at ~70 WPM — accurate, fast, no shortcuts that cause recheck work.",
        gu: "~70 WPM ડેટા એન્ટ્રી — ચોક્કસ, ઝડપ, recheck વગર.",
      },
      {
        en: "7+ years on a computer — Windows, file management, printing, scanning and daily office tasks.",
        gu: "7+ વર્ષ કમ્પ્યુટર — Windows, ફાઇલ, printing, scanning અને ઓફિસ કામ.",
      },
      {
        en: "MS Excel and Google Sheets — formulas, VLOOKUP, sorting, filtering and clean reports.",
        gu: "MS Excel / Google Sheets — VLOOKUP, sorting, filtering, reports.",
      },
      {
        en: "MS Word & PowerPoint — structured documents, letters, forms, pitch decks and invoice work.",
        gu: "MS Word અને PowerPoint — letters, forms, decks અને billing કામ.",
      },
      {
        en: "Quick learner — show me any new software or process once and I'll own it from day two.",
        gu: "ઝડપ-શીખ — નવું software એક વાર બતાવો, બીજા દિવસથી સ્વતંત્ર.",
      },
    ],
  },
  {
    id: "ecom",
    icon: "layers",
    title: {
      en: "E-Commerce & Social Media Management",
      gu: "E-Commerce અને સોશ્યલ મીડિયા",
    },
    items: [
      {
        en: "Product listing on Amazon, Flipkart and Meesho — titles, descriptions, pricing and images.",
        gu: "Amazon, Flipkart, Meesho — title, description, pricing, images.",
      },
      {
        en: "Order tracking, stock updates and godown dispatch sheets.",
        gu: "Order tracking, stock updates, dispatch sheets.",
      },
      {
        en: "Social media posting, caption writing and scheduling for Instagram and Facebook.",
        gu: "Instagram / Facebook — posting, captions, scheduling.",
      },
      {
        en: "Canva graphics for posts, stories, banners and promotions — fast turnaround.",
        gu: "Canva — posts, stories, banners, promotions — ઝડપી turnaround.",
      },
    ],
  },
  {
    id: "design",
    icon: "palette",
    title: {
      en: "Photo Editing & Brand Graphics",
      gu: "ફોટો એડિટિંગ અને બ્રાન્ડ ગ્રાફિક્સ",
    },
    items: [
      {
        en: "E-commerce product photo editing — background removal, colour correction and catalogue-ready images.",
        gu: "E-Commerce ફોટો — background removal, colour correction, catalogue images.",
      },
      {
        en: "Instagram posts, course posters, certificates and print-ready graphics in Canva.",
        gu: "Instagram posts, posters, certificates — Canva.",
      },
      {
        en: "Consistent brand visuals — same look across posts, banners and print.",
        gu: "Consistent brand look — posts, banners, print.",
      },
    ],
  },
  {
    id: "video",
    icon: "clapperboard",
    title: {
      en: "60fps Video, Motion & Voiceovers",
      gu: "60fps વિડિયો, મોશન અને વોઇસઓવર",
    },
    items: [
      {
        en: "60fps promotional reels, product teasers and social cuts tailored for Instagram Reels and Shorts.",
        gu: "Instagram Reels અને Shorts માટે 60fps પ્રમોશનલ રીલ્સ, પ્રોડક્ટ ટીઝર્સ અને સોશિયલ કટ્સ.",
      },
      {
        en: "AI-native media pipeline — combining Google Veo 3, Flow and ElevenLabs voiceovers with crisp kinetic typography.",
        gu: "Google Veo 3, Flow અને ElevenLabs વોઇસઓવર સાથે શાર્પ કાઇનેટિક ટાઇપોગ્રાફી અને પ્રોડક્શન.",
      },
      {
        en: "Frame-paced timing — beat-synced transitions, audio ducking and high-retention pacing exported cleanly in HD.",
        gu: "બીટ-સિંક્ડ ટ્રાન્ઝિશન, ક્લીન ઓડિયો મિક્સિંગ અને હાઇ-રિટેન્શન 60fps HD એક્સપોર્ટ.",
      },
    ],
  },
  {
    id: "web",
    icon: "code",
    title: {
      en: "Web Development & Interactive UI",
      gu: "વેબ ડેવલપમેન્ટ અને ઇન્ટરેક્ટિવ UI",
    },
    items: [
      {
        en: "Responsive HTML, CSS, JavaScript and React sites built with smooth motion, clean typography and fast load times.",
        gu: "HTML, CSS, JS અને React પર સ્મૂધ મોશન, ક્લીન ટાઇપોગ્રાફી અને ઝડપી લોડિંગવાળી રિસ્પોન્સિવ સાઇટ્સ.",
      },
      {
        en: "Client-side web utilities — PDF compression, image/signature resizing and offline-capable browser tools deployed on Vercel.",
        gu: "PDF કમ્પ્રેશન, ઇમેજ રિસાઇઝિંગ અને બ્રાઉઝર ટૂલ્સ — સીધા Vercel પર લાઇવ.",
      },
      {
        en: "Real-world shipping — from domain setup and bilingual EN/GU UIs to zero-lag mobile interaction.",
        gu: "ડોમેન સેટઅપ અને EN/GU બાયલિંગ્યુઅલ UI થી ઝીરો-લેગ મોબાઇલ એક્સપિરિયન્સ સુધી સંપૂર્ણ ડિલિવરી.",
      },
    ],
  },
  {
    id: "ai",
    icon: "sliders",
    title: {
      en: "AI Workflows & Sheet Automation",
      gu: "AI વર્કફ્લો અને શીટ ઓટોમેશન",
    },
    items: [
      {
        en: "Daily hands-on work with Cursor, Claude Code, Antigravity, ChatGPT and Gemini to build practical scripts and web tools.",
        gu: "Cursor, Claude Code, Antigravity, ChatGPT અને Gemini ની મદદથી ફાસ્ટ સ્ક્રિપ્ટ્સ અને વેબ ટૂલ્સ બિલ્ડ.",
      },
      {
        en: "Spreadsheet & document automation — Excel formulas, batch PDF renaming/stamping and automated reporting pipelines.",
        gu: "Excel ફોર્મ્યુલા, બેચ PDF રિનેમિંગ અને ઓટોમેટેડ રિપોર્ટિંગ કામ.",
      },
      {
        en: "Checked before handoff — every spreadsheet formula, layout, and edit is manually reviewed before delivery.",
        gu: "ફાઇનલ ચેક — મોકલતા પહેલા દરેક શીટ, ડિઝાઇન અને કોડ જાતે ટેસ્ટ કરેલો હોય છે.",
      },
    ],
  },
];

export const tools = [
  { name: "MS Excel", category: "Spreadsheets", slug: "ms-excel", file: "ms-excel.svg", brand: "#217346" },
  { name: "Google Sheets", category: "Cloud Sheets", slug: "google-sheets", file: "google-sheets.svg", brand: "#0f9d58" },
  { name: "MS Word", category: "Documents", slug: "ms-word", file: "ms-word.svg", brand: "#2b579a" },
  { name: "PowerPoint", category: "Decks", slug: "ms-powerpoint", file: "ms-powerpoint.svg", brand: "#d24726" },
  { name: "Google Drive", category: "Cloud Files", slug: "google-drive", file: "google-drive.svg", brand: "#1a73e8" },
  { name: "Canva", category: "Brand Design", slug: "canva", file: "canva.svg", brand: "#7d2ae7" },
  { name: "Amazon Seller", category: "Marketplace", slug: "amazon", file: "amazon.svg", brand: "#ff9900" },
  { name: "Flipkart", category: "Marketplace", slug: "flipkart", file: "flipkart.svg", brand: "#2874f0" },
  { name: "Meesho", category: "Marketplace", slug: "meesho", file: "meesho.png", brand: "#9f2089" },
  { name: "ElevenLabs", category: "AI Voice", slug: "elevenlabs", file: "elevenlabs.svg", brand: "#1c1917" },
  { name: "Veo 3", category: "Google Flow", slug: "google-flow", file: "google-flow.webp", brand: "#4285f4" },
  { name: "HTML / CSS / JS", category: "Frontend", slug: "html5", file: "html5.svg", brand: "#e34c26" },
  { name: "React", category: "UI Apps", slug: "react", file: "react.svg", brand: "#0ea5e9" },
  {
    name: "Firebase & Vercel",
    category: "Cloud Deploy",
    slug: "vercel",
    file: "vercel.svg",
    dual: ["firebase.svg", "vercel.svg"],
    brand: "#f59e0b",
  },
];

export const toolNames = tools.map((tool) => tool.name);

/** Real AI models & companies used daily — official SVG brand marks (6 unique items). */
export const aiTools = [
  { name: "ChatGPT", company: "OpenAI", slug: "openai", brand: "#10a37f" },
  { name: "Gemini", company: "Google", slug: "googlegemini", brand: "#4285f4" },
  { name: "Claude", company: "Anthropic", slug: "claude", brand: "#d97757" },
  { name: "Grok", company: "xAI", slug: "grok", brand: "#0f172a" },
  { name: "Perplexity", company: "Perplexity AI", slug: "perplexity", brand: "#1fb8cd" },
  { name: "DeepSeek", company: "DeepSeek AI", slug: "deepseek", brand: "#4d6bfe" },
];

/** AI IDEs & coding editors used daily for building and shipping. */
export const aiIdes = [
  { name: "Antigravity", company: "Google DeepMind", slug: "antigravity", brand: "#3186ff", fullColor: true },
  { name: "Claude Code", company: "Anthropic", slug: "claude", brand: "#d97757" },
  { name: "Cursor", company: "Anysphere", slug: "cursor", brand: "#0f172a" },
  { name: "Windsurf", company: "Codeium", slug: "windsurf", brand: "#09b6a2" },
  { name: "VS Code", company: "Microsoft", slug: "vscode", brand: "#007acc" },
  { name: "Copilot", company: "GitHub", slug: "githubcopilot", brand: "#6e40c9" },
];

export const education = [
  {
    id: "bba",
    degree: { en: "Bachelor of Business Administration (BBA)", gu: "બેચલર ઓફ બિઝનેસ એડમિનિસ્ટ્રેશન (BBA)" },
    detail: { en: "1st year · pursuing", gu: "પહેલું વર્ષ · ચાલુ" },
    school: {
      en: "Shree Swami Aatmanand Saraswati Institute of Technology (SSASIT), Surat · GTU",
      gu: "શ્રી સ્વામી આત્માનંદ સરસ્વતી ઇન્સ્ટિટ્યૂટ ઓફ ટેક્નોલોજી (SSASIT), સુરત · GTU",
    },
  },
  {
    id: "hsc",
    degree: { en: "12th Commerce (H.S.C.)", gu: "12મું કોમર્સ (H.S.C.)" },
    detail: { en: "GSEB · 95.31 Percentile Rank (PR)", gu: "GSEB · 95.31 પર્સેન્ટાઇલ રેન્ક (PR)" },
    school: {
      en: "Full schooling in English medium",
      gu: "આખું સ્કૂલિંગ ઇંગ્લિશ મીડિયમમાં",
    },
  },
];

/** Real public GitHub repositories for Ved-mangukiya (verified from GitHub API). */
export const githubUsername = "Ved-mangukiya";
export const githubRepoCount = 17;

export const githubRepos = [
  {
    name: "TheTradingFLoor",
    tag: { en: "WebSocket · LAN", gu: "WebSocket · LAN" },
    description: {
      en: "100% offline-first LAN stock market championship simulator with real-time WebSocket order matching and circuit breakers.",
      gu: "રિયલ-ટાઇમ WebSocket ઓર્ડર મેચિંગ અને સર્કિટ બ્રેકર્સ સાથે ઓફલાઇન સ્ટોક માર્કેટ સિમ્યુલેટર.",
    },
    language: "JavaScript",
    langColor: "#f1e05a",
    stars: 1,
    url: "https://github.com/Ved-mangukiya/TheTradingFLoor",
    live: "https://ved-mangukiya.github.io/TheTradingFLoor/",
  },
  {
    name: "Apex-Tuition-ERP",
    tag: { en: "Excel → PDF", gu: "Excel → PDF" },
    description: {
      en: "Free result card generator for Indian coaching classes — multi-board, Excel import, 6 templates & PDF export.",
      gu: "કોચિંગ ક્લાસીસ માટે Excel ઇમ્પોર્ટ અને PDF એક્સપોર્ટ સાથે રિઝલ્ટ કાર્ડ જનરેટર.",
    },
    language: "JavaScript",
    langColor: "#f1e05a",
    stars: 0,
    url: "https://github.com/Ved-mangukiya/Apex-Tuition-ERP",
    live: "",
  },
  {
    name: "ProjectUnifyX",
    tag: { en: "Web Utilities", gu: "વેબ યુટિલિટીઝ" },
    description: {
      en: "Centralized student & office workspace bringing useful browser utilities and project tools together under one clean portal.",
      gu: "એક જ પોર્ટલ પર રોજિંદા ઉપયોગી બ્રાઉઝર ટૂલ્સ અને વેબ પ્રોજેક્ટ્સનો સેટ.",
    },
    language: "HTML",
    langColor: "#e34c26",
    stars: 0,
    url: "https://github.com/Ved-mangukiya/ProjectUnifyX",
    live: "https://ved-mangukiya.github.io/ProjectUnifyX/",
  },
  {
    name: "dentaverse-web",
    tag: { en: "VR Health", gu: "VR હેલ્થ" },
    description: {
      en: "Dependency-free dental technology landing page featuring VR distraction therapy for patient care.",
      gu: "ડેન્ટલ ટેક્નોલોજી માટે ફાસ્ટ લેન્ડિંગ પેજ અને VR થેરાપી શોકેસ.",
    },
    language: "HTML",
    langColor: "#e34c26",
    stars: 0,
    url: "https://github.com/Ved-mangukiya/dentaverse-web",
    live: "https://ved-mangukiya.github.io/dentaverse-web/",
  },
];

````

### File: `src/hooks/usePerformanceTier.js` (84 lines, 2687 bytes)

````javascript
import { createContext, createElement, useContext, useEffect, useState } from "react";

const readCapabilities = () => {
  if (typeof window === "undefined") {
    return {
      tier: "balanced",
      isTouch: false,
      isMobile: false,
      reduceMotion: false,
      isChromiumDesktop: false,
      enableCursor: false,
      enableFullShaders: false,
    };
  }

  const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;
  const isTouch = !fineHover;
  const ua = navigator.userAgent || "";
  const isChromium = /Chrome|Chromium|Edg/i.test(ua) && !/OPR|SamsungBrowser/i.test(ua);

  return {
    tier: reduceMotion || isMobile ? "balanced" : "high",
    isTouch,
    isMobile,
    reduceMotion,
    isChromiumDesktop: isChromium && fineHover && !isMobile && !reduceMotion,
    enableCursor: fineHover && !isMobile && !reduceMotion,
    enableFullShaders: !reduceMotion && !isMobile && !isTouch,
  };
};

const TierContext = createContext(null);

/**
 * Single root-level capability provider.
 * Ignores mobile URL-bar height-only resizes so scrolling never triggers 45x re-renders.
 */
export function PerformanceTierProvider({ children }) {
  const [caps, setCaps] = useState(readCapabilities);

  useEffect(() => {
    const mqHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastWidth = window.innerWidth;

    const sync = () => {
      const next = readCapabilities();
      setCaps((prev) =>
        prev.isMobile === next.isMobile &&
        prev.isTouch === next.isTouch &&
        prev.reduceMotion === next.reduceMotion &&
        prev.isChromiumDesktop === next.isChromiumDesktop &&
        prev.enableCursor === next.enableCursor &&
        prev.enableFullShaders === next.enableFullShaders
          ? prev
          : next
      );
    };

    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      sync();
    };

    mqHover.addEventListener("change", sync);
    mqMotion.addEventListener("change", sync);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      mqHover.removeEventListener("change", sync);
      mqMotion.removeEventListener("change", sync);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return createElement(TierContext.Provider, { value: caps }, children);
}

export function usePerformanceTier() {
  return useContext(TierContext) || readCapabilities();
}

````

### File: `src/utils/feedbackEngine.js` (393 lines, 12571 bytes)

````javascript
/**
 * Studio-Grade Procedural Web Audio Synthesizer & Cross-Platform Haptic Engine.
 * - Master DynamicsCompressorNode limiter + high-clarity hardware gain staging (0.10 - 0.28).
 * - Pre-baked reusable 1.0s noise buffer (zero runtime GC allocation).
 * - Pure ref-based velocity-reactive scroll audio (low / mid / fast flick) + zero React state.
 */

const STORAGE_KEY = "vm-sfx";
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

let ctx = null;
let masterGain = null;
let compressor = null;
let noiseBuffer = null;
let lastHoverAt = 0;
let lastPuckAt = 0;
const listeners = new Set();
let enabled = readInitialEnabled();

function readInitialEnabled() {
  if (typeof window === "undefined") return true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "0") return false;
    if (saved === "1") return true;
  } catch {}
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getBus() {
  if (typeof window === "undefined" || !enabled) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(4, ctx.currentTime);
    compressor.attack.setValueAtTime(0.003, ctx.currentTime);
    compressor.release.setValueAtTime(0.16, ctx.currentTime);

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.85, ctx.currentTime);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    // Pre-bake 1.0s warm pink/white grain buffer once per session
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.86 * b0 + 0.14 * white;
      data[i] = b0 * 1.8;
    }
    noiseBuffer = buf;
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return { ctx, dest: masterGain };
}

export function primeAudioOnGesture() {
  if (typeof window === "undefined") return () => {};
  const wake = () => {
    if (enabled) getBus();
  };
  window.addEventListener("pointerdown", wake, { once: true, passive: true });
  window.addEventListener("keydown", wake, { once: true, passive: true });
  return () => {
    window.removeEventListener("pointerdown", wake);
    window.removeEventListener("keydown", wake);
  };
}

export function isSfxEnabled() {
  return enabled;
}

export function setSfxEnabled(next) {
  enabled = Boolean(next);
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {}
  if (enabled) {
    getBus();
    playSwitch();
  }
  listeners.forEach((cb) => cb(enabled));
}

export function subscribeSfx(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function haptic(pattern) {
  if (!enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    navigator.vibrate(pattern);
  } catch {}
}

function playTone({
  type = "sine",
  freqStart = 440,
  freqEnd = 440,
  duration = 0.06,
  gain = 0.14,
  delay = 0,
}) {
  const bus = getBus();
  if (!bus) return;
  const { ctx: c, dest } = bus;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.005, duration * 0.2));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(dest);
  osc.start(now);
  osc.stop(now + duration + 0.015);
}

function playNoiseBurst({
  freqStart = 1800,
  freqEnd = 1800,
  q = 2.5,
  duration = 0.06,
  gain = 0.12,
  delay = 0,
}) {
  const bus = getBus();
  if (!bus || !noiseBuffer) return;
  const { ctx: c, dest } = bus;
  const now = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    bp.frequency.exponentialRampToValueAtTime(Math.max(100, freqEnd), now + duration);
  }
  bp.Q.setValueAtTime(q, now);
  const amp = c.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.01, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(bp);
  bp.connect(amp);
  amp.connect(dest);
  const offset = Math.random() * Math.max(0.05, 0.9 - duration);
  src.start(now, offset, duration + 0.02);
}

export function playHover() {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastHoverAt < 45) return;
  lastHoverAt = now;
  const bus = getBus();
  if (!bus) return;
  const { ctx: c, dest } = bus;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const bp = c.createBiquadFilter();
  const amp = c.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(2400, t);
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2400, t);
  bp.Q.setValueAtTime(5.5, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(0.08, t + 0.002);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);
  osc.connect(bp);
  bp.connect(amp);
  amp.connect(dest);
  osc.start(t);
  osc.stop(t + 0.018);
}

export function playPuckHover(index = 0) {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastPuckAt < 35) return;
  lastPuckAt = now;
  const freq = PENTATONIC[Math.abs(index) % PENTATONIC.length];
  playTone({ type: "sine", freqStart: freq, freqEnd: freq * 1.004, duration: 0.05, gain: 0.1 });
  playTone({ type: "triangle", freqStart: freq * 2, freqEnd: freq * 2, duration: 0.028, gain: 0.035 });
}

export function playHeatmapTone(level = 0) {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastHoverAt < 38) return;
  lastHoverAt = now;
  if (level <= 0) {
    playTone({ type: "triangle", freqStart: 330, freqEnd: 290, duration: 0.024, gain: 0.07 });
    return;
  }
  if (level === 1) {
    playTone({ type: "sine", freqStart: 523.25, freqEnd: 523.25, duration: 0.045, gain: 0.1 });
  } else if (level === 2) {
    playTone({ type: "sine", freqStart: 659.25, freqEnd: 659.25, duration: 0.055, gain: 0.12 });
  } else if (level === 3) {
    playTone({ type: "sine", freqStart: 783.99, freqEnd: 783.99, duration: 0.065, gain: 0.14 });
  } else {
    playTone({ type: "sine", freqStart: 1046.5, freqEnd: 1046.5, duration: 0.09, gain: 0.15 });
    playTone({ type: "sine", freqStart: 1567.98, freqEnd: 1567.98, duration: 0.11, gain: 0.08, delay: 0.02 });
  }
}

export function playTap() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 210, freqEnd: 54, duration: 0.042, gain: 0.22 });
  playTone({ type: "triangle", freqStart: 3600, freqEnd: 1800, duration: 0.008, gain: 0.09 });
  haptic(12);
}

export function playSwitch() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 360, freqEnd: 640, duration: 0.065, gain: 0.18 });
  playTone({ type: "triangle", freqStart: 720, freqEnd: 960, duration: 0.04, gain: 0.07, delay: 0.015 });
  haptic(14);
}

export function playVideoStart() {
  if (!enabled) return;
  playNoiseBurst({ freqStart: 2200, freqEnd: 1100, q: 2, duration: 0.032, gain: 0.18 });
  playTone({ type: "sine", freqStart: 145, freqEnd: 72, duration: 0.08, gain: 0.22 });
  haptic([10, 22, 16]);
}

export function playModalOpen() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 261.63, freqEnd: 261.63, duration: 0.24, gain: 0.14 });
  playTone({ type: "triangle", freqStart: 392.0, freqEnd: 392.0, duration: 0.22, gain: 0.11, delay: 0.025 });
  playTone({ type: "sine", freqStart: 587.33, freqEnd: 587.33, duration: 0.24, gain: 0.09, delay: 0.05 });
  haptic([12, 28, 16]);
}

export function playModalClose() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 340, freqEnd: 110, duration: 0.15, gain: 0.14 });
  playNoiseBurst({ freqStart: 1600, freqEnd: 600, q: 1.8, duration: 0.08, gain: 0.07 });
  haptic(8);
}

export function playSuccess() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 1046.5, freqEnd: 1046.5, duration: 0.14, gain: 0.16 });
  playTone({ type: "sine", freqStart: 1318.51, freqEnd: 1318.51, duration: 0.15, gain: 0.16, delay: 0.055 });
  playTone({ type: "sine", freqStart: 1567.98, freqEnd: 1567.98, duration: 0.24, gain: 0.18, delay: 0.11 });
  haptic([12, 30, 18]);
}

export function playSignature() {
  if (!enabled) return;
  // 8 paper-grain pen bursts matching exact VedSignature stroke timestamps
  const strokes = [
    { delay: 0.05, dur: 0.28, freq: 1850 },
    { delay: 0.62, dur: 0.18, freq: 2100 },
    { delay: 0.94, dur: 0.22, freq: 1950 },
    { delay: 1.32, dur: 0.06, freq: 2400 },
    { delay: 1.44, dur: 0.24, freq: 2050 },
    { delay: 1.86, dur: 0.06, freq: 2400 },
    { delay: 1.96, dur: 0.06, freq: 2450 },
    { delay: 2.08, dur: 0.34, freq: 1750 },
  ];
  strokes.forEach((s) => {
    playNoiseBurst({
      freqStart: s.freq,
      freqEnd: s.freq * 1.18,
      q: 2.6,
      duration: s.dur,
      gain: 0.13,
      delay: s.delay,
    });
  });
  playTone({ type: "sine", freqStart: 1174.66, freqEnd: 1318.51, duration: 0.18, gain: 0.1, delay: 2.45 });
  haptic([8, 90, 10, 80, 8, 120, 14]);
}

export function playChapterTick() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 1480, freqEnd: 980, duration: 0.018, gain: 0.12 });
  playTone({ type: "sine", freqStart: 260, freqEnd: 140, duration: 0.025, gain: 0.12 });
  haptic(8);
}

export function playCarouselSnap() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 920, freqEnd: 480, duration: 0.026, gain: 0.15 });
  haptic(9);
}

/**
 * Pure ref-driven velocity-reactive scroll audio & haptic engine (zero React state).
 */
export function initScrollSoundEngine() {
  if (typeof window === "undefined") return () => {};

  let lastY = window.scrollY;
  let lastTs = performance.now();
  let accumDist = 0;
  let lastTickAt = 0;
  let lastHapticAt = 0;
  let hasScrolledOnce = false;

  const onScroll = () => {
    if (!enabled || document.hidden) return;
    const now = performance.now();
    const y = window.scrollY;
    const dt = now - lastTs;
    const dy = Math.abs(y - lastY);
    lastY = y;
    lastTs = now;

    // Ignore initial layout stabilization or idle resume jumps
    if (!hasScrolledOnce) {
      hasScrolledOnce = true;
      return;
    }
    if (dt <= 0 || dt > 120 || dy < 1) {
      accumDist = 0;
      return;
    }

    const vel = (dy / dt) * 1000; // px per second
    accumDist += dy;

    if (vel < 80) return;

    let stepPx = 115;
    let minGapMs = 95;
    let tier = "low";

    if (vel > 1400) {
      stepPx = 190;
      minGapMs = 42;
      tier = "high";
    } else if (vel >= 450) {
      stepPx = 150;
      minGapMs = 65;
      tier = "mid";
    }

    if (accumDist < stepPx || now - lastTickAt < minGapMs) return;
    accumDist = 0;
    lastTickAt = now;

    if (tier === "low") {
      const f = 420 + Math.min(120, ((vel - 80) / 370) * 120);
      playTone({ type: "triangle", freqStart: f, freqEnd: f * 0.85, duration: 0.016, gain: 0.11 });
      if (now - lastHapticAt >= 120) {
        lastHapticAt = now;
        haptic(5);
      }
    } else if (tier === "mid") {
      const f = 640 + Math.min(340, ((vel - 450) / 950) * 340);
      playTone({ type: "sine", freqStart: f, freqEnd: f * 0.92, duration: 0.018, gain: 0.14 });
      if (now - lastHapticAt >= 100) {
        lastHapticAt = now;
        haptic(6);
      }
    } else {
      const f = 1150 + Math.min(600, ((vel - 1400) / 1800) * 600);
      playTone({ type: "sine", freqStart: f, freqEnd: f * 0.88, duration: 0.02, gain: 0.15 });
      playNoiseBurst({ freqStart: 1200, freqEnd: 2600, q: 2.2, duration: 0.055, gain: 0.13 });
      if (now - lastHapticAt >= 90) {
        lastHapticAt = now;
        haptic(8);
      }
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}

````

### File: `src/components/icons/TechIcons.jsx` (145 lines, 4016 bytes)

````jsx
import {
  ArrowDown,
  ArrowUpRight,
  BarChart2,
  Briefcase,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  ClipboardList,
  Code2,
  Copy,
  Cpu,
  Download,
  Expand,
  ExternalLink,
  FileText,
  Film,
  FolderOpen,
  Gauge,
  GitBranch,
  Globe,
  GraduationCap,
  Images,
  Languages,
  Layers,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Palette,
  PenTool,
  Phone,
  Play,
  Printer,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Terminal,
  Timer,
  UserCheck,
  Volume2,
  VolumeX,
  Workflow,
  X,
} from "lucide-react";
import { asset } from "../../config/portfolioData";

function GithubGlyph({ size = 16, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49v-1.72c-2.78.62-3.37-1.37-3.37-1.37-.45-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.35 4.8-4.58 5.05.36.32.68.94.68 1.9v2.81c0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.25C22 6.58 17.52 2 12 2z"
      />
    </svg>
  );
}

function InstagramGlyph({ size = 16, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.96.24 2.42.4.61.24 1.04.52 1.5.98.46.46.74.89.98 1.5.16.46.35 1.25.4 2.42.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.24 1.96-.4 2.42-.24.61-.52 1.04-.98 1.5-.46.46-.89.74-1.5.98-.46.16-1.25.35-2.42.4-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.96-.24-2.42-.4a4.13 4.13 0 0 1-1.5-.98 4.13 4.13 0 0 1-.98-1.5c-.16-.46-.35-1.25-.4-2.42C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.24-1.96.4-2.42.24-.61.52-1.04.98-1.5.46-.46.89-.74 1.5-.98.46-.16 1.25-.35 2.42-.4C8.42 2.17 8.8 2.16 12 2.16zm0 5.68a4.16 4.16 0 1 0 0 8.32 4.16 4.16 0 0 0 0-8.32zm0 6.86a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4zm5.3-7.02a.97.97 0 1 1-1.94 0 .97.97 0 0 1 1.94 0z"
      />
    </svg>
  );
}

export function BrandLogo({ file, alt = "", size = 24, className = "ai-chip__logo" }) {
  return (
    <img
      src={asset(`logos/${file}`)}
      alt={alt}
      width={size}
      height={size}
      className={className}
      loading="eager"
      decoding="async"
    />
  );
}

const iconMap = {
  arrow: ArrowUpRight,
  arrowDown: ArrowDown,
  barChart: BarChart2,
  briefcase: Briefcase,
  check: Check,
  checkCheck: CheckCheck,
  checkCircle: CheckCircle2,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  clapperboard: Clapperboard,
  clipboardList: ClipboardList,
  "clipboard-list": ClipboardList,
  code: Code2,
  copy: Copy,
  cpu: Cpu,
  download: Download,
  expand: Maximize2,
  maximize: Expand,
  external: ExternalLink,
  fileText: FileText,
  film: Film,
  folderOpen: FolderOpen,
  gauge: Gauge,
  gitBranch: GitBranch,
  github: GithubGlyph,
  globe: Globe,
  graduationCap: GraduationCap,
  images: Images,
  instagram: InstagramGlyph,
  languages: Languages,
  layers: Layers,
  mail: Mail,
  mapPin: MapPin,
  messageCircle: MessageCircle,
  palette: Palette,
  penTool: PenTool,
  phone: Phone,
  play: Play,
  printer: Printer,
  share: Share2,
  shieldCheck: ShieldCheck,
  sliders: SlidersHorizontal,
  star: Star,
  terminal: Terminal,
  timer: Timer,
  userCheck: UserCheck,
  volumeOn: Volume2,
  volumeOff: VolumeX,
  workflow: Workflow,
  x: X,
};

export function ActionIcon({ name, size = 16, strokeWidth = 1.85, className = "" }) {
  const Icon = iconMap[name] || Layers;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}

````

### File: `src/components/glass/LiquidGlassSurface.jsx` (188 lines, 5575 bytes)

````jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { renderDisplacementMap } from "liquid-glass-web-react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

let opticalSeq = 0;
const dispCache = new Map();

function getQuantizedMap({ w, h, radius, depth, domeDepth, splay, glow, edgeHighlight, specularAngle }) {
  const qw = Math.max(88, Math.round(w / 24) * 24);
  const qh = Math.max(32, Math.round(h / 16) * 16);
  const qr = Math.min(Math.round(Math.min(qw, qh) / 2), Math.round(radius / 4) * 4);
  const key = `${qw}x${qh}-r${qr}-d${depth}`;
  if (dispCache.has(key)) return dispCache.get(key);

  const mapSize = Math.min(160, Math.max(72, Math.round(Math.max(qw, qh) * 0.5)));
  const scale = mapSize / Math.max(qw, qh);
  const url = renderDisplacementMap({
    size: mapSize,
    halfWidth: Math.max(10, (qw * scale) / 2),
    halfHeight: Math.max(8, (qh * scale) / 2),
    radius: Math.max(6, qr * scale),
    depth,
    domeDepth,
    splay,
    glow,
    glowSpread: 0.45,
    glowExponent: 2,
    edgeHighlight,
    edgeWidth: 0.22,
    edgeExponent: 2.2,
    specularAngle,
  });
  dispCache.set(key, url);
  return url;
}

/**
 * Adaptive Optical Apple Liquid Glass Surface:
 * - Cards/Panels run 120fps pure CSS warm vellum optical glass + multi-layer Fresnel bevels + pointer/scroll specular glare.
 * - True SVG `<feDisplacementMap>` edge bending is gated strictly to `isChromiumDesktop && refract`
 *   on small focal badges/pills so Safari/Firefox never lose blur and mobile stays 100% lag-free.
 */
export function LiquidGlassSurface({
  as: Component = "div",
  variant = "card",
  refract = false,
  iframeSafe = false,
  radius = 22,
  strength = 10,
  className = "",
  style,
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}) {
  const [filterId] = useState(() => `lg-opt-${++opticalSeq}`);
  const hostRef = useRef(null);
  const rectRef = useRef(null);
  const { isTouch, reduceMotion, isChromiumDesktop } = usePerformanceTier();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const canRefract = refract && !iframeSafe && isChromiumDesktop;

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !canRefract) return undefined;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width >= 36 && rect.height >= 24) {
        setBox((prev) =>
          Math.abs(prev.w - rect.width) > 20 || Math.abs(prev.h - rect.height) > 16
            ? { w: rect.width, h: rect.height }
            : prev
        );
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [canRefract]);

  const dispUrl = useMemo(() => {
    if (!canRefract || box.w < 36 || box.h < 24) return "";
    return getQuantizedMap({
      w: box.w,
      h: box.h,
      radius,
      depth: 0.36,
      domeDepth: 0.1,
      splay: 0.16,
      glow: 0.24,
      edgeHighlight: 0.78,
      specularAngle: -0.68,
    });
  }, [canRefract, box.w, box.h, radius]);

  const handleEnter = (e) => {
    const el = hostRef.current;
    if (el && !isTouch && !reduceMotion) {
      rectRef.current = el.getBoundingClientRect();
    }
    rest.onPointerEnter?.(e);
  };

  const handleMove = (e) => {
    const el = hostRef.current;
    if (el && !isTouch && !reduceMotion) {
      const rect = rectRef.current || el.getBoundingClientRect();
      rectRef.current = rect;
      if (rect.width > 0 && rect.height > 0) {
        const px = ((e.clientX - rect.left) / rect.width) * 100;
        const py = ((e.clientY - rect.top) / rect.height) * 100;
        el.style.setProperty("--lg-mx", `${px.toFixed(1)}%`);
        el.style.setProperty("--lg-my", `${py.toFixed(1)}%`);
      }
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e) => {
    rectRef.current = null;
    const el = hostRef.current;
    if (el) {
      el.style.setProperty("--lg-mx", "28%");
      el.style.setProperty("--lg-my", "14%");
    }
    onPointerLeave?.(e);
  };

  const mergedStyle = useMemo(() => {
    if (!dispUrl) return style;
    return {
      ...style,
      "--lg-backdrop-filter": `url(#${filterId}) blur(10px) saturate(165%) brightness(1.03)`,
    };
  }, [dispUrl, filterId, style]);

  return (
    <Component
      ref={hostRef}
      className={`lg-surface lg-surface--${variant} ${dispUrl ? "lg-surface--optical" : ""} ${className}`.trim()}
      style={mergedStyle}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {dispUrl ? (
        <svg className="lg-filter-host" aria-hidden="true" width="0" height="0">
          <defs>
            <filter
              id={filterId}
              colorInterpolationFilters="sRGB"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
            >
              <feImage
                href={dispUrl}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="dispMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={strength}
                xChannelSelector="R"
                yChannelSelector="G"
                result="bent"
              />
              <feColorMatrix in="bent" type="saturate" values="1.15" />
            </filter>
          </defs>
        </svg>
      ) : null}
      {children}
    </Component>
  );
}

````

### File: `src/components/glass/GlassCursor.jsx` (167 lines, 4942 bytes)

````jsx
import { useEffect, useRef, useState } from "react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Desktop-only buttery 120fps Apple Liquid Glass Cursor.
 * - Uses frame-rate-independent exponential damping (1 - Math.exp(-26 * dt)).
 * - Auto-sleeps the requestAnimationFrame loop when settled (< 0.1px) for zero idle CPU drain,
 *   waking instantaneously on pointermove/pointerdown/pointerup.
 * - Animates purely via transform3d & opacity (zero layout reflows).
 */
export function GlassCursor() {
  const { enableCursor } = usePerformanceTier();
  const cursorRef = useRef(null);
  const labelRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (!enableCursor) {
      root.classList.remove("has-glass-cursor");
      return undefined;
    }

    root.classList.add("has-glass-cursor");
    const node = cursorRef.current;
    const labelEl = labelRef.current;
    if (!node) return undefined;

    let targetX = -120;
    let targetY = -120;
    let currentX = -120;
    let currentY = -120;
    let lastTime = performance.now();
    let rafId = 0;
    let running = false;
    let hasMoved = false;
    let activeLabel = "";
    let isPressed = false;
    let hiddenForMedia = false;

    const syncLabel = (next) => {
      if (next === activeLabel) return;
      activeLabel = next;
      if (labelEl) labelEl.textContent = next;
      node.dataset.mode = next ? "pill" : "lens";
    };

    const wake = () => {
      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const factor = 1 - Math.exp(-26 * dt);
      currentX += dx * factor;
      currentY += dy * factor;

      const scale = isPressed ? 0.88 : 1;
      node.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(
        2
      )}px, 0) translate(-50%, -50%) scale(${scale})`;

      // Auto-sleep RAF cleanly when settled within 0.1px
      if (Math.abs(targetX - currentX) < 0.1 && Math.abs(targetY - currentY) < 0.1) {
        currentX = targetX;
        currentY = targetY;
        running = false;
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        hasMoved = true;
        currentX = targetX;
        currentY = targetY;
        setVisible(true);
      }

      const target = e.target;
      if (target instanceof Element) {
        const suppress = target.closest("input, textarea, select, iframe, video, .video-player-box");
        hiddenForMedia = Boolean(suppress);
        node.dataset.suppressed = hiddenForMedia ? "1" : "0";

        if (!hiddenForMedia) {
          const tagged = target.closest("[data-cursor]");
          const interactive = target.closest("a, button, [role='button']");
          if (tagged) {
            syncLabel(tagged.getAttribute("data-cursor") || "View");
          } else if (interactive) {
            syncLabel("Open");
          } else {
            syncLabel("");
          }
          node.dataset.interactive = tagged || interactive ? "1" : "0";
        }
      }

      wake();
    };

    const onDown = () => {
      isPressed = true;
      node.dataset.pressed = "1";
      wake();
    };
    const onUp = () => {
      isPressed = false;
      node.dataset.pressed = "0";
      wake();
    };
    const onLeave = () => {
      setVisible(false);
      hasMoved = false;
      running = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      root.classList.remove("has-glass-cursor");
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enableCursor]);

  if (!enableCursor) return null;

  return (
    <div
      ref={cursorRef}
      className={`glass-cursor ${visible ? "is-visible" : ""}`}
      aria-hidden="true"
      data-mode="lens"
      data-interactive="0"
      data-pressed="0"
      data-suppressed="0"
    >
      <span className="glass-cursor__ring" />
      <span className="glass-cursor__core" />
      <span ref={labelRef} className="glass-cursor__label" />
    </div>
  );
}

````

### File: `src/components/brand/LiquidChromeLogo.jsx` (17 lines, 490 bytes)

````jsx
/**
 * Lightweight zero-WebGL brushed Liquid Chrome monogram squircle badge.
 * Uses pure GPU conic-gradient rim speculars + CSS hover response (0 extra WebGL contexts).
 */
export function LiquidChromeLogo({ size = 34 }) {
  return (
    <span
      className="brand__chrome-css"
      style={{ width: `${size}px`, height: `${size}px` }}
      aria-hidden="true"
    >
      <span className="brand__chrome-shine" />
      <span className="brand__chrome-glyph">VM</span>
    </span>
  );
}

````

### File: `src/components/brand/VedSignature.jsx` (167 lines, 5066 bytes)

````jsx
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";
import { playHover, playSignature } from "../../utils/feedbackEngine";

const STROKES = [
  // 1. V + sweeping diagonal roof bar over "Ved"
  {
    d: "M 70 210 C 78 231, 88 252, 95 260 C 110 242, 125 192, 134 152 C 143 155, 155 151, 185 138 C 258 106, 336 76, 407 51",
    duration: 0.52,
    delay: 0.05,
    ease: [0.16, 1, 0.3, 1],
    width: 7.5,
  },
  // 2. "e" lowercase loop
  {
    d: "M 157 224 C 175 215, 192 197, 185 188 C 176 184, 159 201, 157 225 C 156 241, 174 244, 201 232",
    duration: 0.28,
    delay: 0.62,
    ease: [0.35, 0, 0.2, 1],
    width: 7.5,
  },
  // 3. "d" bowl + tall vertical stem
  {
    d: "M 235 201 C 243 191, 251 180, 256 177 C 244 191, 237 213, 244 218 C 254 221, 262 192, 264 152 L 263 120 C 266 148, 265 180, 267 197",
    duration: 0.34,
    delay: 0.94,
    ease: [0.35, 0, 0.2, 1],
    width: 7.5,
  },
  // 4. First dot "."
  {
    d: "M 303 192 L 306 190",
    duration: 0.08,
    delay: 1.32,
    ease: [0.22, 1, 0.36, 1],
    width: 9,
  },
  // 5. "M" sharp double-peak
  {
    d: "M 357 178 C 365 152, 375 123, 383 111 C 388 111, 391 144, 395 156 C 401 144, 408 118, 415 106 C 419 112, 417 141, 418 158",
    duration: 0.38,
    delay: 1.44,
    ease: [0.35, 0, 0.2, 1],
    width: 7.5,
  },
  // 6. Second dot "."
  {
    d: "M 455 163 L 459 160",
    duration: 0.07,
    delay: 1.86,
    ease: [0.22, 1, 0.36, 1],
    width: 9,
  },
  // 7. Third dot "."
  {
    d: "M 485 164 L 489 161",
    duration: 0.07,
    delay: 1.96,
    ease: [0.22, 1, 0.36, 1],
    width: 9,
  },
  // 8. Expressive curved bottom underline flourish
  {
    d: "M 295 243 C 271 247, 254 274, 260 286 C 271 298, 297 295, 326 270 C 368 234, 408 197, 452 190 C 473 187, 480 197, 471 210 C 461 222, 444 228, 427 229",
    duration: 0.48,
    delay: 2.08,
    ease: [0.16, 1, 0.3, 1],
    width: 7.5,
  },
];

/**
 * Live stroke-by-stroke fountain-pen signature faithfully traced from Ved's digital signature ("Ved. M..").
 * Auto-plays fountain-pen ink audio when scrolled into view + supports tap-to-replay.
 */
export function VedSignature({ compact = false, className = "", lang = "en" }) {
  const [replayCount, setReplayCount] = useState(0);
  const sigRef = useRef(null);
  const playedAutoRef = useRef(false);
  const inView = useInView(sigRef, { once: true, amount: 0.45 });
  const { reduceMotion } = usePerformanceTier();

  useEffect(() => {
    if (!compact && inView && !reduceMotion && !playedAutoRef.current) {
      playedAutoRef.current = true;
      playSignature();
    }
  }, [compact, inView, reduceMotion]);

  if (compact) {
    return (
      <svg
        viewBox="0 0 600 300"
        width="92"
        height="46"
        className={`ved-sig-compact ${className}`.trim()}
        fill="none"
        aria-label="Ved Mangukiya signature"
      >
        {STROKES.map((s, idx) => (
          <path
            key={idx}
            d={s.d}
            stroke="#1c1917"
            strokeWidth={s.width}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    );
  }

  return (
    <div ref={sigRef} className={`ved-signature ${className}`.trim()}>
      <button
        type="button"
        className="ved-signature__btn"
        data-cursor="Sign"
        aria-label={lang === "gu" ? "Ved ની સહી ફરી જુઓ" : "Replay Ved's handwritten signature"}
        onPointerEnter={playHover}
        onClick={() => {
          setReplayCount((c) => c + 1);
          playSignature();
        }}
      >
        <svg key={replayCount} viewBox="0 0 600 300" width="210" height="105" fill="none">
          {STROKES.map((s, idx) =>
            reduceMotion ? (
              <path
                key={idx}
                d={s.d}
                stroke="#1c1917"
                strokeWidth={s.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <motion.path
                key={idx}
                d={s.d}
                stroke="#1c1917"
                strokeWidth={s.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.25 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  pathLength: { duration: s.duration, delay: s.delay, ease: s.ease },
                  opacity: { duration: 0.08, delay: s.delay },
                }}
              />
            )
          )}
        </svg>
      </button>
      <span className="ved-signature__caption mono">
        {lang === "gu"
          ? "સહી: Ved · કાતારગામ, સુરત · ફરી જોવા ટેપ કરો"
          : "Signed by Ved · Katargam, Surat · tap to replay"}
      </span>
    </div>
  );
}

````

### File: `src/components/scene/HeroGlassCanvas.jsx` (69 lines, 2349 bytes)

````jsx
import { Component, useEffect, useRef, useState } from "react";
import { MeshGradient } from "@paper-design/shaders-react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

class WebGLBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {}
  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}

/**
 * Vintage archival paper + multi-ink atmospheric backdrop:
 * - Desktop: MeshGradient paused automatically on background tabs and when hero scrolls offscreen.
 * - Mobile / Touch / Reduced Motion: Lightweight 0%-WebGL pure CSS ambient wash fallback.
 */
export function ShaderBackdrop() {
  const { enableFullShaders, reduceMotion } = usePerformanceTier();
  const [paused, setPaused] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const hostRef = useRef(null);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!enableFullShaders || typeof IntersectionObserver === "undefined") return undefined;
    const heroEl = document.getElementById("top");
    if (!heroEl) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0.02 }
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, [enableFullShaders]);

  if (!enableFullShaders || reduceMotion) {
    return <div className="shader-backdrop shader-backdrop--css" aria-hidden="true" />;
  }

  return (
    <div ref={hostRef} className="shader-backdrop" aria-hidden="true">
      <WebGLBoundary fallback={<div className="shader-backdrop shader-backdrop--css" />}>
        <MeshGradient
          style={{ width: "100%", height: "100%", display: "block" }}
          colors={["#faf3e6", "#fde68a", "#fed7aa", "#bfdbfe", "#bbf7d0"]}
          distortion={0.4}
          swirl={0.26}
          grainMixer={0.18}
          grainOverlay={0.05}
          speed={!paused && heroVisible ? 0.24 : 0}
        />
      </WebGLBoundary>
    </div>
  );
}

````

### File: `src/components/motion/HandDoodle.jsx` (86 lines, 2403 bytes)

````jsx
import { motion } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Lightweight handwritten editorial doodles (`1.35px` fountain strokes + Caveat ink whisper).
 * Designed cleanly so sections feel breathable and handcrafted without visual clutter.
 */
export function HandDoodle({
  variant = "arrow",
  label = "",
  className = "",
  color = "var(--ink-coral)",
}) {
  const { reduceMotion } = usePerformanceTier();

  const drawProps = reduceMotion
    ? {}
    : {
        initial: { pathLength: 0, opacity: 0.2 },
        whileInView: { pathLength: 1, opacity: 1 },
        viewport: { once: true, amount: 0.35 },
        transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
      };

  if (variant === "oval") {
    return (
      <svg
        viewBox="0 0 200 60"
        preserveAspectRatio="none"
        className={`doodle-oval ${className}`.trim()}
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M 18 14 C 52 3, 152 3, 184 16 C 198 24, 196 42, 178 49 C 142 58, 56 58, 20 48 C 4 42, 3 22, 24 12"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          {...drawProps}
        />
      </svg>
    );
  }

  if (variant === "wave") {
    return (
      <svg
        viewBox="0 0 220 12"
        width="100%"
        height="11"
        preserveAspectRatio="none"
        className={`doodle-wave ${className}`.trim()}
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M2 7 C28 2, 54 11, 82 6 C110 1, 138 10, 168 5 C190 2, 206 7, 218 4"
          stroke={color}
          strokeWidth="1.75"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          {...drawProps}
        />
      </svg>
    );
  }

  return (
    <span className={`doodle-note ${className}`.trim()} style={{ color }} aria-hidden="true">
      <svg viewBox="0 0 36 22" width="30" height="18" fill="none">
        <motion.path
          d="M3 16 C11 5, 23 4, 31 13 M26 14 L32 14 L31 8"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
        />
      </svg>
      {label ? <span className="doodle-note__text">{label}</span> : null}
    </span>
  );
}

````

### File: `src/components/motion/ScrollRuler.jsx` (41 lines, 1330 bytes)

````jsx
import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useTransform } from "motion/react";

/**
 * Isolated editorial right-edge Scroll Ruler (`>= 1280px` desktop).
 * Updates DOM `textContent` directly via `useMotionValueEvent` — ZERO React state or re-renders on scroll.
 */
export function ScrollRuler({ scrollYProgress, reduceMotion }) {
  const pctRef = useRef(null);
  const lastPctRef = useRef(-1);
  const playheadY = useTransform(scrollYProgress, [0, 1], [0, 128]);

  useEffect(() => {
    if (pctRef.current) pctRef.current.textContent = "00%";
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const pct = Math.min(100, Math.max(0, Math.round(latest * 100)));
    if (pct === lastPctRef.current) return;
    lastPctRef.current = pct;
    if (pctRef.current) {
      pctRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
    }
  });

  return (
    <aside className="scroll-ruler" aria-hidden="true">
      <div className="scroll-ruler__track">
        <div className="scroll-ruler__ticks" />
        <motion.span
          className="scroll-ruler__playhead"
          style={reduceMotion ? undefined : { y: playheadY }}
        />
      </div>
      <span ref={pctRef} className="scroll-ruler__pct mono">
        00%
      </span>
    </aside>
  );
}

````

### File: `src/components/motion/ScrollStack.jsx` (408 lines, 13406 bytes)

````jsx
import { createContext, useContext, useId, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

const DeckContext = createContext(null);

export function ScrollStackDeck({ id, className = "", children }) {
  const deckRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ["start 85%", "end 70%"],
  });

  return (
    <DeckContext.Provider value={scrollYProgress}>
      <div ref={deckRef} id={id} className={`stack-deck ${className}`.trim()}>
        {children}
      </div>
    </DeckContext.Provider>
  );
}

export function ScrollStackItem({ index = 0, total = 6, className = "", children }) {
  const deckProgress = useContext(DeckContext);
  const fallback = useMotionValue(0);
  const progress = deckProgress || fallback;
  const { reduceMotion, isMobile } = usePerformanceTier();

  const start = Math.min(0.7, (index / Math.max(1, total)) * 0.78);
  const end = Math.min(0.95, start + 0.22);
  const targetScale = Math.max(0.9, 1 - (total - 1 - index) * 0.018);
  const targetDim = index < total - 1 ? Math.min(0.14, (total - 1 - index) * 0.035) : 0;

  const scale = useTransform(progress, [start, end, 1], [1, 1, targetScale]);
  const dimOpacity = useTransform(progress, [start, end, 1], [0, 0, targetDim]);
  const topOffset = 78 + index * 11;

  if (isMobile) {
    return (
      <motion.div
        className={`stack-slot stack-slot--mobile ${className}`.trim()}
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.42, delay: Math.min(index * 0.04, 0.16), ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={`stack-slot ${className}`.trim()}
      style={{ "--stack-top": `${topOffset}px`, "--stack-index": index }}
    >
      <motion.div
        className="stack-slot__motion"
        style={reduceMotion ? undefined : { scale }}
      >
        {children}
        {targetDim > 0 && !reduceMotion ? (
          <motion.span
            className="stack-slot__dim"
            style={{ opacity: dimOpacity }}
            aria-hidden="true"
          />
        ) : null}
      </motion.div>
    </div>
  );
}

export function ScrollInkRule({ className = "" }) {
  const ref = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 45%"],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0.16, 1]);

  return (
    <motion.div
      ref={ref}
      className={`scroll-ink-rule ${className}`.trim()}
      style={reduceMotion ? undefined : { scaleX }}
      aria-hidden="true"
    />
  );
}

function ChapterWatermarkScrubbed({ numPart }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const wmX = useTransform(scrollYProgress, [0, 1], [32, -32]);
  const wmScale = useTransform(scrollYProgress, [0, 1], [0.95, 1.04]);

  return (
    <span ref={ref} className="section__watermark-anchor" aria-hidden="true">
      <motion.span className="section__watermark" style={{ x: wmX, scale: wmScale }}>
        {numPart}
      </motion.span>
    </span>
  );
}

export function ScrollChapterHeader({ id, eyebrow, title, sub, titleExtra = null }) {
  const { reduceMotion, isMobile } = usePerformanceTier();
  const match = String(eyebrow || "").match(/^(\d+)\s*\/\s*(.*)$/);
  const numPart = match ? match[1] : null;
  const labelPart = match ? match[2] : eyebrow;

  return (
    <motion.header
      className="section__head"
      id={id}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
    >
      {numPart ? (
        reduceMotion || isMobile ? (
          <span className="section__watermark" aria-hidden="true">
            {numPart}
          </span>
        ) : (
          <ChapterWatermarkScrubbed numPart={numPart} />
        )
      ) : null}
      <p className="eyebrow">
          {numPart ? (
            <span className="eyebrow__slot">
              <motion.span
                className="eyebrow__num"
                initial={reduceMotion ? false : { y: 12, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                {numPart}
              </motion.span>
              <span className="eyebrow__sep">/</span>
              <span>{labelPart}</span>
            </span>
          ) : (
            <span>{eyebrow}</span>
          )}
      </p>
      <div className="section__headrow">
        <div className={`section__title-wrap ${titleExtra ? "section__title-wrap--anchored" : ""}`.trim()}>
          <motion.h2
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.46, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            {title}
          </motion.h2>
          {titleExtra ? (
            titleExtra
          ) : (
            <motion.span
              className="section__title-underline"
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.52, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            />
          )}
        </div>
        <motion.p
          className="section__sub"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.46, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {sub}
        </motion.p>
      </div>
    </motion.header>
  );
}

export function CinemaShutter({
  className = "",
  radius = 14,
  initialInset = "8%",
  initialOpacity = 0.45,
  viewportAmount = 0.15,
  children,
}) {
  const { reduceMotion } = usePerformanceTier();
  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={`cinema-shutter ${className}`.trim()}
      initial={{ clipPath: `inset(${initialInset} 0% ${initialInset} 0% round ${radius}px)`, opacity: initialOpacity }}
      whileInView={{ clipPath: `inset(0% 0% 0% 0% round ${radius}px)`, opacity: 1 }}
      viewport={{ once: true, amount: viewportAmount }}
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function TiltStageScrubbed({ className = "", children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 55%"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  return (
    <div ref={ref} style={{ perspective: 1100 }} className={className}>
      <motion.div style={{ rotateX, scale, y, transformOrigin: "center bottom" }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-Scrubbed 3D Product-Stage Tilt-Up on desktop; lightweight whileInView entrance on mobile.
 */
export function ScrollTiltStage({ className = "", children }) {
  const { reduceMotion, isMobile } = usePerformanceTier();
  if (reduceMotion) return <div className={className}>{children}</div>;
  if (isMobile) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0.55, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    );
  }
  return <TiltStageScrubbed className={className}>{children}</TiltStageScrubbed>;
}

/**
 * Single crisp GPU text reveal (replaces 45 per-word scroll transform subscriptions).
 */
export function ScrollInkText({ text, className = "" }) {
  const { reduceMotion } = usePerformanceTier();
  if (reduceMotion) return <p className={className}>{text}</p>;

  return (
    <motion.p
      className={className}
      initial={{ opacity: 0.35, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.p>
  );
}

/**
 * Scroll-Velocity Editorial Broadsheet Ticker (pauses off-screen via useInView + wrap(-50, 0, v) reverses cleanly).
 */
export function VelocityTicker({ items }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "120px" });
  const { reduceMotion } = usePerformanceTier();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVel = useSpring(velocity, { damping: 50, stiffness: 350 });
  const velFactor = useTransform(smoothVel, [-1500, 0, 1500], [-3.2, 0, 3.2]);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduceMotion || !inView) return;
    const moveBy = -0.0022 * delta * (1 + velFactor.get());
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div ref={ref} className="velocity-ticker" aria-hidden="true">
      <motion.div className="velocity-ticker__track" style={reduceMotion ? undefined : { x }}>
        {[...items, ...items].map((txt, i) => (
          <span key={i} className="velocity-ticker__item">
            {txt} <i className="ticker-diamond">◆</i>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Rotating Archival Wax/Ink Seal scrubbed & sprung across scroll progress.
 */
export function ScrollStamp({ label = "VERIFIED · SURAT · 2026", className = "" }) {
  const ref = useRef(null);
  const pathId = useId();
  const { reduceMotion } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rawRotate = useTransform(scrollYProgress, [0, 1], [-45, 135]);
  const rotate = useSpring(rawRotate, { stiffness: 120, damping: 20 });
  const ringCopy = `${label} · ${label} · `;

  return (
    <motion.div
      ref={ref}
      className={`scroll-stamp ${className}`.trim()}
      style={reduceMotion ? undefined : { rotate }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width="84" height="84">
        <defs>
          <path id={pathId} d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
        </defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.25" strokeDasharray="2 2.2" opacity="0.68" />
        <circle cx="50" cy="50" r="24" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.52" />
        <circle cx="50" cy="50" r="21" fill="none" stroke="currentColor" strokeWidth="0.65" opacity="0.36" />
        <text fontSize="6.7" fontWeight="700" letterSpacing="1.35" fill="currentColor">
          <textPath href={`#${pathId}`} startOffset="0%" textLength="220" lengthAdjust="spacing">
            {ringCopy}
          </textPath>
        </text>
        <text x="50" y="47.5" textAnchor="middle" fontSize="9.5" fontWeight="800" letterSpacing="0.8" fill="currentColor">
          VM
        </text>
        <text x="50" y="59" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="currentColor">
          ✓
        </text>
      </svg>
    </motion.div>
  );
}

/**
 * True-spring Magnetic CTA wrapper on desktop + haptic tap press on mobile.
 */
export function MagneticWrap({ className = "", strength = 5, children }) {
  const ref = useRef(null);
  const { isTouch, reduceMotion } = usePerformanceTier();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 280, damping: 18, mass: 0.4 });

  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={`magnetic-wrap ${className}`.trim()}
      style={isTouch ? undefined : { x, y }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={
        isTouch
          ? undefined
          : (e) => {
              const r = ref.current?.getBoundingClientRect();
              if (!r) return;
              const rx = ((e.clientX - r.left) / r.width - 0.5) * 2 * strength;
              const ry = ((e.clientY - r.top) / r.height - 0.5) * 2 * strength;
              rawX.set(rx);
              rawY.set(ry);
            }
      }
      onPointerLeave={
        isTouch
          ? undefined
          : () => {
              rawX.set(0);
              rawY.set(0);
            }
      }
    >
      {children}
    </motion.div>
  );
}

````

### File: `src/components/sections/WorkShowcase.jsx` (573 lines, 22035 bytes)

````jsx
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  asset,
  driveEmbed,
  driveThumb,
  driveView,
  links,
  posts,
  videos,
} from "../../config/portfolioData";
import { t } from "../../i18n";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";
import { ActionIcon } from "../icons/TechIcons";
import { LiquidGlassSurface } from "../glass/LiquidGlassSurface";
import { CinemaShutter, ScrollChapterHeader } from "../motion/ScrollStack";
import { HandDoodle } from "../motion/HandDoodle";
import { playCarouselSnap, playHover, playModalOpen, playSwitch, playVideoStart } from "../../utils/feedbackEngine";

function getVideoUrl(driveId) {
  const base = driveEmbed(driveId);
  return `${base}${base.includes("?") ? "&" : "?"}autoplay=1`;
}

/**
 * Kills the old 2.8s .js-fade delay and infinite shimmer loop by immediately tracking img decode/load.
 */
function SmartImage({
  src,
  srcSet,
  sizes,
  driveId,
  driveSize,
  width,
  height,
  alt,
  className = "",
  priority = false,
}) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [fallbackTried, setFallbackTried] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  const handleError = (e) => {
    if (!fallbackTried && driveId) {
      setFallbackTried(true);
      e.currentTarget.removeAttribute("srcset");
      e.currentTarget.src = driveThumb(driveId, driveSize);
      return;
    }
    setFailed(true);
    setLoaded(true);
  };

  if (failed) {
    return (
      <div className="media-fallback">
        <span>{alt}</span>
        {driveId ? (
          <a href={driveView(driveId)} target="_blank" rel="noopener">
            Open in Drive ↗
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`media-frame ${loaded ? "is-loaded" : "is-loading"}`}>
      <img
        ref={imgRef}
        src={src}
        srcSet={fallbackTried ? undefined : srcSet}
        sizes={fallbackTried ? undefined : sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={`${className} ${loaded ? "is-img-ready" : "is-img-loading"}`.trim()}
        onLoad={() => setLoaded(true)}
        onError={handleError}
      />
    </div>
  );
}

export function WorkShowcase({
  lang,
  activeTab,
  onTabChange,
  onOpenCinema,
  onOpenPost,
  activePlayingId,
  setActivePlayingId,
}) {
  const { isTouch, isMobile } = usePerformanceTier();
  const [activeVideoDot, setActiveVideoDot] = useState(0);
  const [activePostDot, setActivePostDot] = useState(0);
  const [loadedVideoId, setLoadedVideoId] = useState(null);
  const videoGridRef = useRef(null);
  const postGridRef = useRef(null);
  const sectionRef = useRef(null);
  const frameTimerRef = useRef(0);
  const scrollRafRef = useRef(0);

  useEffect(() => {
    return () => {
      window.clearTimeout(frameTimerRef.current);
      cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && activePlayingId) {
          window.clearTimeout(frameTimerRef.current);
          setActivePlayingId(null);
          setLoadedVideoId(null);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [activePlayingId, setActivePlayingId]);

  useEffect(() => {
    if (activeTab !== "videos" && activePlayingId) {
      window.clearTimeout(frameTimerRef.current);
      setActivePlayingId(null);
      setLoadedVideoId(null);
    }
  }, [activeTab, activePlayingId, setActivePlayingId]);

  const scrollRail = (ref, dir) => {
    const el = ref.current;
    if (!el) return;
    playCarouselSnap();
    const step = (el.firstElementChild?.offsetWidth || 280) + 16;
    el.scrollBy({ left: dir * step * (window.innerWidth >= 900 ? 2 : 1), behavior: "smooth" });
  };

  const handleRailScroll = (ref, count, setter) => {
    cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const step = (el.firstElementChild?.offsetWidth || 260) + 16;
      const idx = Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / step)));
      setter((prev) => {
        if (prev !== idx) playCarouselSnap();
        return idx;
      });
    });
  };

  const startVideo = (id) => {
    // On mobile/touch devices, open the sleek bounded Cinema Modal directly (1 tap, zero inline scroll trapping)
    if (isTouch || isMobile) {
      playModalOpen();
      onOpenCinema(id);
      return;
    }
    playVideoStart();
    window.clearTimeout(frameTimerRef.current);
    setActivePlayingId(id);
    setLoadedVideoId(null);
    frameTimerRef.current = window.setTimeout(() => {
      setLoadedVideoId((curr) => (curr === null ? id : curr));
    }, 1500);
  };

  const stopInlineVideo = () => {
    window.clearTimeout(frameTimerRef.current);
    setActivePlayingId(null);
    setLoadedVideoId(null);
  };

  return (
    <section className="section" id="work" ref={sectionRef}>
      <div className="container">
        <ScrollChapterHeader
          eyebrow={t("work.eyebrow", lang)}
          title={t("work.title", lang)}
          sub={t("work.sub", lang)}
          titleExtra={<HandDoodle variant="wave" color="var(--accent)" className="work-title-wave" />}
        />

        <div className="work-controls-row">
          <LiquidGlassSurface
            variant="pill"
            iframeSafe
            className="tabs glass-surface"
            role="tablist"
            aria-label="Portfolio sections"
            data-active={activeTab}
          >
            <button
              className={`tab ${activeTab === "videos" ? "is-active" : ""}`}
              id="tab-videos"
              type="button"
              role="tab"
              aria-selected={activeTab === "videos"}
              aria-controls="panel-videos"
              onClick={() => {
                if (activeTab !== "videos") {
                  playSwitch();
                  onTabChange("videos");
                }
              }}
            >
              {activeTab === "videos" ? (
                <motion.span
                  layoutId="work-tab-pill"
                  className="tabs__pill tabs__pill--motion"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  aria-hidden="true"
                />
              ) : null}
              <ActionIcon name="clapperboard" size={16} />
              <span>{t("work.tabVideos", lang)}</span>
              <span className="tab__count">{videos.length}</span>
            </button>
            <button
              className={`tab ${activeTab === "posts" ? "is-active" : ""}`}
              id="tab-posts"
              type="button"
              role="tab"
              aria-selected={activeTab === "posts"}
              aria-controls="panel-posts"
              tabIndex={activeTab === "posts" ? 0 : -1}
              onClick={() => {
                if (activeTab !== "posts") {
                  playSwitch();
                  onTabChange("posts");
                }
              }}
            >
              {activeTab === "posts" ? (
                <motion.span
                  layoutId="work-tab-pill"
                  className="tabs__pill tabs__pill--motion"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  aria-hidden="true"
                />
              ) : null}
              <ActionIcon name="images" size={16} />
              <span>{t("work.tabPosts", lang)}</span>
              <span className="tab__count">{posts.length}</span>
            </button>
          </LiquidGlassSurface>

          <div className={`rail-arrows ${activeTab === "posts" ? "rail-arrows--mobile-only" : ""}`} aria-label="Scroll items">
            <button
              type="button"
              className="icon-btn rail-arrow"
              aria-label={t("modal.prev", lang)}
              onClick={() => scrollRail(activeTab === "videos" ? videoGridRef : postGridRef, -1)}
            >
              <ActionIcon name="chevronLeft" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn rail-arrow"
              aria-label={t("modal.next", lang)}
              onClick={() => scrollRail(activeTab === "videos" ? videoGridRef : postGridRef, 1)}
            >
              <ActionIcon name="chevronRight" size={16} />
            </button>
            <a className="text-link rail-drive" href={links.drive} target="_blank" rel="noopener">
              <span>{t("work.openDrive", lang)}</span>
              <ActionIcon name="arrow" size={14} />
            </a>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "videos" ? (
            <motion.div
              key="panel-videos"
              className="tabpanel"
              id="panel-videos"
              role="tabpanel"
              aria-labelledby="tab-videos"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rail-filmhead">
                <div className="rail-sprockets" aria-hidden="true" />
                <div className="rail-filmhead__meta">
                  <span className="mono rail-reel-counter">
                    REEL 0{activeVideoDot + 1} / 0{videos.length} · 60FPS
                  </span>
                  <HandDoodle
                    variant="arrow"
                    label={
                      lang === "gu"
                        ? "રિયલ ક્લાયન્ટ એડિટ્સ — ચલાવવા ટેપ કરો"
                        : "real client cuts · 60fps"
                    }
                    className="rail-filmhead__doodle"
                  />
                </div>
              </div>

              <div
                className="video-grid video-grid--rail"
                id="video-grid"
                ref={videoGridRef}
                onScroll={() => handleRailScroll(videoGridRef, videos.length, setActiveVideoDot)}
              >
                {videos.map((video, index) => {
                  const title = video.title[lang] || video.title.en;
                  const isPlaying = activePlayingId === video.id;
                  const isLoaded = isPlaying && loadedVideoId === video.id;
                  const isActiveRail = index === activeVideoDot;

                  return (
                    <motion.article
                      key={video.id}
                      className={`video-card lg-surface lg-surface--card ${isActiveRail ? "is-focused" : ""}`}
                      data-id={video.id}
                      whileTap={{ scale: 0.985 }}
                    >
                      <CinemaShutter
                        className="video-media"
                        radius={14}
                        initialInset="4%"
                        initialOpacity={0.85}
                        viewportAmount={0.04}
                      >
                        <div
                          className={`video-player-box ${isLoaded ? "is-frame-ready" : ""}`}
                          data-player={video.id}
                          data-state={isPlaying ? "playing" : "poster"}
                          data-cursor={isPlaying ? "" : "Play"}
                          onClick={(e) => {
                            if (!isPlaying && !e.target.closest("a, button")) {
                              startVideo(video.id);
                            }
                          }}
                        >
                          <SmartImage
                            src={asset(video.poster)}
                            driveId={video.driveId}
                            driveSize={720}
                            width={720}
                            height={1280}
                            priority={index < 2}
                            alt={`Video poster — ${video.title.en}`}
                            className="poster"
                          />
                          <span className="scrim" aria-hidden="true" />

                          {isPlaying ? (
                            <iframe
                              className={`video-iframe ${isLoaded ? "is-loaded" : ""}`}
                              src={getVideoUrl(video.driveId)}
                              title={video.title.en}
                              allow="autoplay; fullscreen; encrypted-media"
                              allowFullScreen
                              referrerPolicy="strict-origin-when-cross-origin"
                              onLoad={() => setLoadedVideoId(video.id)}
                            />
                          ) : null}

                          {!isPlaying ? (
                            <button
                              type="button"
                              className="play-overlay"
                              aria-label={`${t("work.play", lang)} — ${title}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                startVideo(video.id);
                              }}
                            >
                              <span className="play-btn" aria-hidden="true">
                                <ActionIcon name="play" size={20} />
                              </span>
                              <span className="play-caption">
                                <strong>{t("work.play", lang)}</strong>
                                <span>
                                  {video.duration} · {video.fps}fps
                                </span>
                              </span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="player-close"
                              aria-label={t("work.closePlayer", lang)}
                              onClick={(e) => {
                                e.stopPropagation();
                                stopInlineVideo();
                              }}
                            >
                              <ActionIcon name="x" size={16} />
                            </button>
                          )}

                          {isPlaying && !isLoaded ? (
                            <div className="player-loading">{t("load.video", lang)}</div>
                          ) : null}
                        </div>
                      </CinemaShutter>

                      <div className="video-body">
                        <div className="video-meta-row">
                          <span className="video-cat">{video.category[lang] || video.category.en}</span>
                          <span className="video-duration-pill">
                            {video.duration} · {video.fps}fps
                          </span>
                        </div>
                        <h3 className="video-title">{title}</h3>
                        <p className="video-client">{video.client}</p>
                        <p className="video-summary">{video.summary[lang] || video.summary.en}</p>

                        <div className="video-actions">
                          <button
                            className="mini-btn"
                            type="button"
                            data-cursor="Watch"
                            aria-label={`${t("work.watchLarger", lang)} — ${title}`}
                            onClick={() => {
                              stopInlineVideo();
                              playModalOpen();
                              onOpenCinema(video.id);
                            }}
                            onPointerEnter={playHover}
                          >
                            <ActionIcon name="expand" size={14} />
                            <span>{t("work.watchLarger", lang)}</span>
                          </button>
                          <a
                            className="video-drive-link"
                            href={driveView(video.driveId)}
                            target="_blank"
                            rel="noopener"
                            aria-label={`${t("work.openDrive", lang)} — ${title}`}
                          >
                            <span>{t("work.openDrive", lang)}</span>
                            <ActionIcon name="arrow" size={13} />
                          </a>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              <div className="video-carousel-meta" id="video-carousel-meta">
                <div className="video-dots" aria-hidden="true">
                  {videos.map((v, i) => (
                    <span key={v.id} className={i === activeVideoDot ? "is-on" : ""} />
                  ))}
                </div>
                <button
                  type="button"
                  className="work-peek-link"
                  onClick={() => {
                    playSwitch();
                    onTabChange("posts");
                  }}
                >
                  <span>
                    {lang === "gu"
                      ? `બધા ${posts.length} પોસ્ટર અને ડિઝાઇન જુઓ`
                      : `Also see ${posts.length} Posts & Graphics`}
                  </span>
                  <ActionIcon name="arrow" size={13} />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="panel-posts"
              className="tabpanel"
              id="panel-posts"
              role="tabpanel"
              aria-labelledby="tab-posts"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className="post-grid post-grid--rail"
                id="post-grid"
                ref={postGridRef}
                onScroll={() => handleRailScroll(postGridRef, posts.length, setActivePostDot)}
              >
                {posts.map((post, index) => {
                  const title = post.title[lang] || post.title.en;
                  const isLandscape = post.ratio === "landscape";
                  return (
                    <motion.article
                      key={post.id}
                      className={`post-card lg-surface lg-surface--card ${index % 3 === 1 ? "post-card--center" : ""}`.trim()}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      whileTap={{ scale: 0.98 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{
                        duration: 0.38,
                        delay: (index % 3) * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <button
                        className={`post-card__media ${post.fit === "contain" ? "is-contain" : ""}`}
                        type="button"
                        data-cursor="Zoom"
                        aria-label={`${t("work.tapPost", lang)} — ${title}`}
                        onPointerEnter={playHover}
                        onClick={() => {
                          playModalOpen();
                          onOpenPost(index);
                        }}
                      >
                        <SmartImage
                          src={asset(post.thumb)}
                          srcSet={`${asset(post.thumb)} 600w, ${asset(post.image)} 1200w`}
                          sizes="(min-width: 900px) 30vw, 66vw"
                          driveId={post.driveId}
                          driveSize={600}
                          width={600}
                          height={isLandscape ? 424 : 600}
                          alt={post.title.en}
                        />
                        <span className="post-card__zoom" aria-hidden="true">
                          <ActionIcon name="expand" size={14} />
                        </span>
                      </button>
                      <div className="post-card__body">
                        <span className="post-card__cat">{post.category[lang] || post.category.en}</span>
                        <h3 className="post-card__title">{title}</h3>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              <div className="video-carousel-meta video-carousel-meta--mobile-only" aria-hidden="true">
                <div className="video-dots">
                  {posts.map((p, i) => (
                    <span key={p.id} className={i === activePostDot ? "is-on" : ""} />
                  ))}
                </div>
                <span className="video-swipe-hint">{t("work.swipe", lang)}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

````

### File: `src/components/sections/GithubShowcase.jsx` (429 lines, 16006 bytes)

````jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import githubContribSnapshot from "../../config/githubContribSnapshot.json";
import { githubRepoCount, githubRepos, githubUsername, links } from "../../config/portfolioData";
import { t } from "../../i18n";
import { ActionIcon } from "../icons/TechIcons";
import { LiquidGlassSurface } from "../glass/LiquidGlassSurface";
import { playHeatmapTone, playHover, playSwitch, playTap } from "../../utils/feedbackEngine";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const YEAR_FILTERS = [
  { id: "all", label: "All (3 Yrs)" },
  { id: "2026", label: "2026" },
  { id: "2025", label: "2025" },
  { id: "2024", label: "2024" },
];

function formatTip(count, dateStr) {
  if (!dateStr) return "";
  const dt = new Date(`${dateStr}T00:00:00Z`);
  const label = dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${count} contribution${count === 1 ? "" : "s"} on ${label}`;
}

export function GithubShowcase({ lang }) {
  const [contribData, setContribData] = useState(githubContribSnapshot);
  const [yearFilter, setYearFilter] = useState("all");
  const [animated, setAnimated] = useState(false);
  const [displayTotal, setDisplayTotal] = useState(0);
  const [tipText, setTipText] = useState("");
  const cardRef = useRef(null);
  const graphWrapRef = useRef(null);

  // Silent background refresh of full multi-year GitHub history (2024-2026)
  useEffect(() => {
    let active = true;
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubUsername}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (active && live?.contributions?.length) {
          setContribData(live);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const { weeks, months, yearMarks, total, peak } = useMemo(() => {
    const raw = contribData?.contributions || [];
    if (!raw.length) return { weeks: [], months: [], yearMarks: [], total: 0, peak: null };

    const sorted = [...raw].sort((a, b) => a.date.localeCompare(b.date));
    let filtered = sorted;

    if (yearFilter === "all") {
      // Combine 2024-2026 cleanly: start from first active month so no blank 2024 padding dominates, end at last real activity/today
      const firstCommitIdx = sorted.findIndex((d) => d.count > 0 && d.date >= "2024-01-01");
      let startDate = firstCommitIdx >= 0 ? sorted[firstCommitIdx].date.slice(0, 7) + "-01" : "2024-01-01";
      let lastCommitIdx = -1;
      for (let i = sorted.length - 1; i >= 0; i -= 1) {
        if (sorted[i].count > 0) {
          lastCommitIdx = i;
          break;
        }
      }
      const todayIso = new Date().toISOString().slice(0, 10);
      const endDate =
        lastCommitIdx >= 0 && sorted[lastCommitIdx].date > todayIso
          ? sorted[lastCommitIdx].date
          : todayIso;
      filtered = sorted.filter((d) => d.date >= startDate && d.date <= endDate);
    } else {
      filtered = sorted.filter((d) => d.date.startsWith(yearFilter));
    }

    if (!filtered.length) return { weeks: [], months: [], yearMarks: [], total: 0, peak: null };

    const totalCount =
      yearFilter === "all"
        ? (contribData?.total?.["2024"] || 0) +
          (contribData?.total?.["2025"] || 0) +
          (contribData?.total?.["2026"] || 0)
        : contribData?.total?.[yearFilter] ?? filtered.reduce((sum, day) => sum + (day.count || 0), 0);

    const firstDate = new Date(`${filtered[0].date}T00:00:00Z`);
    const leadPad = firstDate.getUTCDay();
    const padded = [...Array(leadPad).fill(null), ...filtered];
    const cols = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }

    let best = { count: -1, date: "" };
    let lastMonth = -1;
    let lastYear = "";
    const monthLabels = [];
    const yrMarks = [];

    cols.forEach((week, colIdx) => {
      const firstReal = week.find(Boolean);
      if (!firstReal) {
        monthLabels.push("");
        yrMarks.push("");
        return;
      }
      const yr = firstReal.date.slice(0, 4);
      const m = new Date(`${firstReal.date}T00:00:00Z`).getUTCMonth();
      if (yr !== lastYear) {
        lastYear = yr;
        yrMarks.push(yr);
      } else {
        yrMarks.push("");
      }
      if (m !== lastMonth) {
        lastMonth = m;
        monthLabels.push(MONTH_NAMES[m]);
      } else {
        monthLabels.push("");
      }
    });

    filtered.forEach((day) => {
      if (day.count > best.count) best = day;
    });

    return {
      weeks: cols,
      months: monthLabels,
      yearMarks: yrMarks,
      total: totalCount,
      peak: best.date ? best : null,
    };
  }, [contribData, yearFilter]);

  useEffect(() => {
    if (peak) {
      setTipText(`Tap or hover any day · Peak: ${formatTip(peak.count, peak.date)}`);
    }
  }, [peak, yearFilter]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setAnimated(true);
      setDisplayTotal(total);
      return undefined;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          setAnimated(true);
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [total]);

  useEffect(() => {
    if (!animated) return undefined;
    let frame = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayTotal(Math.round(eased * total));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animated, total]);

  useEffect(() => {
    const wrap = graphWrapRef.current;
    if (wrap && wrap.scrollWidth > wrap.clientWidth) {
      requestAnimationFrame(() => {
        wrap.scrollLeft = wrap.scrollWidth;
      });
    }
  }, [weeks.length, yearFilter]);

  return (
    <div className="gh-showcase" id="github-showcase">
      <div ref={cardRef}>
        <LiquidGlassSurface
          variant="card"
          radius={22}
          className={`gh-card glass-surface ${animated ? "is-animated" : ""}`}
        >
          <span className="card-reg-marks" aria-hidden="true" />
          <div className="gh-card__head">
            <div className="gh-card__titleblock">
              <div className="gh-card__eyebrow-row">
                <span className="mono gh-card__kicker">{t("projects.gh.eyebrow", lang)}</span>
                <span className="plate-tag mono">PLATE 03 · GIT LOG</span>
              </div>
              <h3>{t("projects.gh.title", lang)}</h3>
            </div>
            <div className="gh-card__stats">
              <div className="gh-stat">
                <strong id="gh-total-count">{animated ? displayTotal : total}</strong>
                <span>{yearFilter === "all" ? "contributions · 2024–2026" : `contributions · ${yearFilter}`}</span>
              </div>
              <div className="gh-stat">
                <strong id="gh-repo-count">{githubRepoCount}</strong>
                <span>public repos</span>
              </div>
              <a
                className="btn btn--ghost btn--sm"
                href={links.github}
                target="_blank"
                rel="noopener"
                data-cursor="GitHub"
                onClick={playTap}
                onPointerEnter={() => playHeatmapTone(3)}
              >
                <span>{t("projects.gh.viewProfile", lang)}</span>
                <ActionIcon name="arrow" size={14} />
              </a>
            </div>
          </div>

          {/* Multi-year segmented selector (All 3 Yrs | 2026 | 2025 | 2024) */}
          <div className="gh-years-bar">
            <div className="gh-year-pills" role="tablist" aria-label="Filter GitHub year">
              {YEAR_FILTERS.map((yf) => (
                <button
                  key={yf.id}
                  type="button"
                  role="tab"
                  aria-selected={yearFilter === yf.id}
                  className={`gh-year-pill mono ${yearFilter === yf.id ? "is-on" : ""}`}
                  onClick={() => {
                    if (yearFilter !== yf.id) {
                      playSwitch();
                      setYearFilter(yf.id);
                    }
                  }}
                >
                  {yf.label}
                </button>
              ))}
            </div>
            <span className="mono gh-year-breakdown">
              2024: {contribData?.total?.["2024"] ?? 5} · 2025: {contribData?.total?.["2025"] ?? 274} · 2026:{" "}
              {contribData?.total?.["2026"] ?? 372}
            </span>
          </div>

          <div className="gh-graph-wrap" ref={graphWrapRef}>
            {yearFilter === "all" ? (
              <div className="gh-years-row mono" aria-hidden="true">
                {yearMarks.map((yr, idx) => (
                  <span key={idx}>{yr}</span>
                ))}
              </div>
            ) : null}
            <div className="gh-months" id="gh-months" aria-hidden="true">
              {months.map((label, idx) => (
                <span key={idx}>{label}</span>
              ))}
            </div>
            <div className="gh-graph" id="gh-graph" role="grid" aria-label="GitHub contribution heatmap">
              {weeks.map((week, colIdx) => (
                <div key={colIdx} className="gh-col" style={{ "--col": Math.min(colIdx, 52) }}>
                  {week.map((day, rowIdx) =>
                    day ? (
                      <button
                        key={day.date}
                        type="button"
                        className="gh-day"
                        data-level={day.level}
                        data-date={day.date}
                        data-count={day.count}
                        aria-label={formatTip(day.count, day.date)}
                        onMouseEnter={() => {
                          playHeatmapTone(day.level);
                          setTipText(formatTip(day.count, day.date));
                        }}
                        onFocus={() => setTipText(formatTip(day.count, day.date))}
                        onClick={() => {
                          playTap();
                          setTipText(formatTip(day.count, day.date));
                        }}
                      />
                    ) : (
                      <span key={`pad-${colIdx}-${rowIdx}`} className="gh-day gh-day--pad" aria-hidden="true" />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="gh-card__foot">
            <span className="gh-tooltip mono" id="gh-tooltip" role="status" aria-live="polite">
              {tipText}
            </span>
            {peak ? (
              <span className="gh-peak-pill mono">
                PEAK {peak.count} · {peak.date}
              </span>
            ) : null}
            <div className="gh-legend" aria-hidden="true">
              <span>{t("projects.gh.less", lang)}</span>
              <i className="gh-day" data-level="0" />
              <i className="gh-day" data-level="1" />
              <i className="gh-day" data-level="2" />
              <i className="gh-day" data-level="3" />
              <i className="gh-day" data-level="4" />
              <span>{t("projects.gh.more", lang)}</span>
            </div>
          </div>

          {/* 3-segment Animated Language Breakdown Bar (JavaScript · HTML · CSS) */}
          <div className="gh-langbar" aria-label="Primary repository languages">
            <div className="gh-langbar__track">
              <motion.span
                className="gh-langbar__seg"
                style={{ width: "62%", background: "#f1e05a" }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.span
                className="gh-langbar__seg"
                style={{ width: "26%", background: "#e34c26" }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.span
                className="gh-langbar__seg"
                style={{ width: "12%", background: "#2563eb" }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="gh-langbar__legend mono">
              <span>
                <i style={{ background: "#f1e05a" }} />
                JavaScript 62%
              </span>
              <span>
                <i style={{ background: "#e34c26" }} />
                HTML 26%
              </span>
              <span>
                <i style={{ background: "#2563eb" }} />
                CSS 12%
              </span>
            </div>
          </div>
        </LiquidGlassSurface>
      </div>

      {/* Exact Symmetric 2x2 Flagship Repository Grid */}
      <div className="repo-grid" id="gh-repos">
        {githubRepos.map((repo, idx) => (
          <motion.div
            key={repo.name}
            initial={{ opacity: 0, x: idx % 2 === 0 ? -16 : 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ type: "spring", stiffness: 210, damping: 24, delay: (idx % 2) * 0.06 }}
          >
            <LiquidGlassSurface as="article" variant="card" radius={20} className="repo-card glass-surface">
              <div className="repo-card__top">
                <span className="repo-card__name">{repo.name}</span>
                <span className="repo-card__lang" style={{ "--lang": repo.langColor }}>
                  <i />
                  {repo.language}
                </span>
              </div>
              <p className="repo-card__desc">{repo.description[lang] || repo.description.en}</p>
              <div className="repo-card__foot">
                <div className="repo-card__links">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener"
                    data-cursor="Repo"
                    onClick={playTap}
                    onPointerEnter={() => playHeatmapTone(2)}
                  >
                    <span>{t("projects.gh.code", lang)}</span>
                    <ActionIcon name="arrow" size={13} />
                  </a>
                  {repo.live ? (
                    <a
                      href={repo.live}
                      target="_blank"
                      rel="noopener"
                      data-cursor="Live"
                      onClick={playTap}
                      onPointerEnter={playHover}
                    >
                      <span>{t("projects.gh.live", lang)}</span>
                      <ActionIcon name="external" size={13} />
                    </a>
                  ) : null}
                </div>
                {repo.tag ? (
                  <span className="repo-card__tag mono">{repo.tag[lang] || repo.tag.en}</span>
                ) : null}
              </div>
            </LiquidGlassSurface>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

````

### File: `src/components/sections/PrintCV.jsx` (361 lines, 12736 bytes)

````jsx
import { useEffect, useState } from "react";
import {
  aiIdes,
  aiTools,
  asset,
  driveFolder,
  driveView,
  education,
  githubRepoCount,
  githubRepos,
  githubUsername,
  links,
  posts,
  profile,
  skills,
  tools,
  videos,
} from "../../config/portfolioData";
import contribSnapshot from "../../config/githubContribSnapshot.json";
import { t } from "../../i18n";
import { VedSignature } from "../brand/VedSignature";

const cleanUrl = (url = "") => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

export function PrintCV({ lang = "en" }) {
  const [contribData, setContribData] = useState(contribSnapshot);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubUsername}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.total && Array.isArray(data?.contributions)) {
          setContribData(data);
        }
      })
      .catch(() => {
        // Fallback silently to bundled snapshot for offline print safety
      });
    return () => controller.abort();
  }, []);

  const totalCommits = Object.values(contribData?.total || {}).reduce(
    (sum, n) => sum + Number(n || 0),
    0
  );

  const mergedStack = [];
  const seen = new Set();
  for (const item of [...aiTools, ...aiIdes, ...tools]) {
    if (!item?.name || seen.has(item.name)) continue;
    seen.add(item.name);
    mergedStack.push(item);
  }

  const locationText =
    typeof profile.location === "string"
      ? profile.location
      : profile.location?.[lang] || profile.location?.en || "Surat, Gujarat";
  const availabilityText = profile.availability?.[lang] || profile.availability?.en || "";
  const languagesText = profile.languages?.[lang] || profile.languages?.en || "";
  const isGu = lang === "gu";

  const generatedLabel = new Date().toLocaleDateString(isGu ? "gu-IN" : "en-IN", {
    month: "short",
    year: "numeric",
  });

  const metricItems = [
    {
      value: "7+",
      label: t("metric.years", lang),
    },
    {
      value: "~70",
      label: t("metric.wpm", lang),
    },
    {
      value: "95.31",
      label: t("metric.commerce", lang),
    },
    {
      value: `${githubRepoCount} · ${totalCommits}+`,
      label: isGu ? "GitHub રિપો · કમિટ્સ" : "GitHub Repos · Commits",
    },
  ];

  return (
    <div id="print-cv" className="print-cv" aria-hidden="true">
      {/* ==================== PAGE 1 : A4 RÉSUMÉ ==================== */}
      <article className="p-page p-page--one">
        <header className="p-head">
          <div className="p-head__main">
            <h1>{profile.name}</h1>
            <p className="p-role">{t("hero.role", lang)}</p>
          </div>
          <div className="p-head__contact">
            <p>{locationText}</p>
            <p>
              <a href={`mailto:${profile.email}`}>{profile.email}</a> ·{" "}
              <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
            </p>
            <p>
              <a href={links.linkedin}>{cleanUrl(links.linkedin)}</a> ·{" "}
              <a href={links.github}>{cleanUrl(links.github)}</a>
            </p>
            <p>
              <a href={links.instagram}>{cleanUrl(links.instagram)}</a> ·{" "}
              <a href={links.x}>{cleanUrl(links.x)}</a>
            </p>
          </div>
        </header>

        <div className="p-grid">
          <div className="p-col--main">
            <section className="p-section">
              <h2>{isGu ? "પ્રોફાઇલ" : "Profile"}</h2>
              <p className="p-copy">{t("hero.lead", lang)}</p>
            </section>

            <section className="p-section">
              <h2>{isGu ? "મુખ્ય સ્કિલ્સ" : "Core Skills"}</h2>
              <div className="p-skills-grid">
                {skills.map((skill) => (
                  <div key={skill.id} className="p-skill">
                    <h3>{skill.title?.[lang] || skill.title?.en}</h3>
                    <ul>
                      {skill.items.slice(0, 3).map((item, idx) => (
                        <li key={idx}>{item?.[lang] || item?.en}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-section">
              <h2>{t("projects.eyebrow", lang)} — {t("projects.title", lang)}</h2>
              <div className="p-project">
                <strong>Docs Formify — {t("projects.docs.role", lang)}</strong>
                <span>
                  {t("projects.docs.desc", lang)}{" "}
                  <a href={links.docsFormify}>{cleanUrl(links.docsFormify)}</a>
                </span>
              </div>

              <div className="p-repogrid">
                {githubRepos.map((repo) => (
                  <div key={repo.name} className="p-repo">
                    <div className="p-repo__top">
                      <strong>{repo.name}</strong>
                      <span>{repo.tag?.[lang] || repo.tag?.en}</span>
                    </div>
                    <p>{repo.description?.[lang] || repo.description?.en}</p>
                    <a href={repo.live || repo.url}>{cleanUrl(repo.live || repo.url)}</a>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-section">
              <h2>{t("background.edu", lang)}</h2>
              {education.map((edu) => (
                <div key={edu.id} className="p-edu">
                  <strong>
                    {edu.degree?.[lang] || edu.degree?.en} ({edu.detail?.[lang] || edu.detail?.en})
                  </strong>
                  <span>{edu.school?.[lang] || edu.school?.en}</span>
                </div>
              ))}
            </section>
          </div>

          <aside className="p-col--side">
            <section className="p-section">
              <h2>{isGu ? "વ્યક્તિગત વિગતો" : "Personal Details"}</h2>
              <dl className="p-details">
                <div>
                  <dt>{t("idcard.based", lang)}</dt>
                  <dd>{locationText}</dd>
                </div>
                <div>
                  <dt>{t("idcard.age", lang)}</dt>
                  <dd>
                    {profile.age} {t("idcard.years", lang)}
                  </dd>
                </div>
                <div>
                  <dt>{t("idcard.languages", lang)}</dt>
                  <dd>{languagesText}</dd>
                </div>
                <div>
                  <dt>{t("idcard.availability", lang)}</dt>
                  <dd>{availabilityText}</dd>
                </div>
              </dl>
            </section>

            <section className="p-section">
              <h2>{isGu ? "મુખ્ય આંકડા" : "Key Numbers"}</h2>
              <div className="p-metrics">
                {metricItems.map((m) => (
                  <div key={m.label}>
                    <strong>{m.value}</strong>
                    <span>{m.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-section">
              <h2>{t("ai.label", lang)}</h2>
              <ul className="p-ailist">
                {mergedStack.map((item) => (
                  <li key={item.name}>
                    {item.logo ? <img src={asset(item.logo)} alt="" /> : null}
                    <span>{item.name}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="p-section">
              <h2>{t("background.style", lang)}</h2>
              <ul className="p-style">
                <li>{t("background.style1", lang)}</li>
                <li>{t("background.style2", lang)}</li>
                <li>{t("background.style3", lang)}</li>
              </ul>
            </section>

            <section className="p-section">
              <h2>{t("contact.social", lang)}</h2>
              <ul className="p-linklist">
                <li>
                  <a href={links.drive}>{t("contact.drive", lang)}</a>
                </li>
                <li>
                  <a href={links.docsFormify}>Docs Formify — {cleanUrl(links.docsFormify)}</a>
                </li>
                <li>
                  <a href={links.github}>GitHub — github.com/{githubUsername}</a>
                </li>
                <li>
                  <a href={links.projectHub}>Project Hub — {cleanUrl(links.projectHub)}</a>
                </li>
              </ul>
            </section>
          </aside>
        </div>

        <footer className="p-foot">
          <span className="p-foot__sig">
            <VedSignature compact />
            <span>
              {profile.name} · <a href={profile.phoneHref}>{profile.phoneDisplay}</a> ·{" "}
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </span>
          </span>
          <span>
            {locationText} · {generatedLabel}
          </span>
        </footer>
      </article>

      {/* ==================== PAGE 2 : CLIENT WORK SAMPLES ==================== */}
      <article className="p-page p-page--two">
        <header className="p-pagehead">
          <div>
            <p className="p-kicker">{t("work.eyebrow", lang)} — {profile.name}</p>
            <h2>
              {t("work.title", lang)} ({videos.length}{" "}
              {isGu ? "વિડિયો" : "Videos"} · {posts.length} {isGu ? "ડિઝાઇન્સ" : "Designs"})
            </h2>
          </div>
          <p>
            {profile.name} · <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
            <br />
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </header>

        <section className="p-sec">
          <h3 className="p-h3">
            {t("nav.videos", lang)} <span>{String(videos.length).padStart(2, "0")}</span>
          </h3>
          <ol className="p-videos">
            {videos.map((v, i) => {
              const title = v.title?.[lang] || v.title?.en;
              const category = v.category?.[lang] || v.category?.en;
              const summary = v.summary?.[lang] || v.summary?.en;
              return (
                <li key={v.id} className="p-video">
                  <span className="p-video__num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="p-video__body">
                    <strong>{title}</strong>
                    <span className="p-video__meta">
                      {v.client} · {category} · {v.duration} ({v.fps}fps) — {summary}
                    </span>
                    <a href={driveView(v.driveId)}>{driveView(v.driveId)}</a>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="p-folder">
            {t("contact.drive", lang)}:{" "}
            <a href={driveFolder}>{cleanUrl(driveFolder)}</a>
          </p>
        </section>

        <section className="p-sec">
          <h3 className="p-h3">
            {t("nav.posts", lang)} <span>{String(posts.length).padStart(2, "0")}</span>
          </h3>
          <div className="p-postgrid">
            {posts.map((p) => {
              const title = p.title?.[lang] || p.title?.en;
              const category = p.category?.[lang] || p.category?.en;
              return (
                <figure key={p.id} className="p-post">
                  <div className="p-post__frame">
                    <img
                      className="print-portfolio-img"
                      src={asset(p.thumb || p.image)}
                      alt={title}
                      loading="eager"
                    />
                  </div>
                  <figcaption>
                    <strong>{title}</strong>
                    <span>{category}</span>
                    <a href={driveView(p.driveId)}>
                      {isGu ? "Drive માં જુઓ" : "View in Drive"}
                    </a>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <footer className="p-foot">
          <span className="p-foot__sig">
            <VedSignature compact />
            <span>
              {t("contact.drive", lang)}:{" "}
              <a href={links.drive}>{cleanUrl(links.drive)}</a>
            </span>
          </span>
          <span>
            {profile.name} · {locationText}
          </span>
        </footer>
      </article>
    </div>
  );
}

````

### File: `src/App.jsx` (1943 lines, 78828 bytes)

````jsx
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  aiIdes,
  aiTools,
  asset,
  driveEmbed,
  driveView,
  education,
  links,
  posts,
  profile,
  skills,
  tools,
  videos,
  webScreens,
} from "./config/portfolioData";
import { t } from "./i18n";
import { usePerformanceTier } from "./hooks/usePerformanceTier";
import { ActionIcon, BrandLogo } from "./components/icons/TechIcons";
import { LiquidGlassSurface } from "./components/glass/LiquidGlassSurface";
import { GlassCursor } from "./components/glass/GlassCursor";
import { LiquidChromeLogo } from "./components/brand/LiquidChromeLogo";
import { VedSignature } from "./components/brand/VedSignature";
import { HandDoodle } from "./components/motion/HandDoodle";
import { ScrollRuler } from "./components/motion/ScrollRuler";
import {
  initScrollSoundEngine,
  isSfxEnabled,
  playChapterTick,
  playHover,
  playModalClose,
  playModalOpen,
  playPuckHover,
  playSuccess,
  playSwitch,
  playTap,
  primeAudioOnGesture,
  setSfxEnabled,
  subscribeSfx,
} from "./utils/feedbackEngine";
import {
  CinemaShutter,
  MagneticWrap,
  ScrollChapterHeader,
  ScrollInkRule,
  ScrollInkText,
  ScrollStackDeck,
  ScrollStackItem,
  ScrollStamp,
  ScrollTiltStage,
  VelocityTicker,
} from "./components/motion/ScrollStack";
import { WorkShowcase } from "./components/sections/WorkShowcase";

const GithubShowcase = lazy(() =>
  import("./components/sections/GithubShowcase").then((m) => ({ default: m.GithubShowcase }))
);
const loadPrintCV = () => import("./components/sections/PrintCV").then((m) => ({ default: m.PrintCV || m.default }));
const PrintCV = lazy(loadPrintCV);

function formatSuratClock() {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
      .format(new Date())
      .toUpperCase();
  } catch {
    return "SURAT IST";
  }
}

const ShaderBackdrop = lazy(() =>
  import("./components/scene/HeroGlassCanvas").then((m) => ({ default: m.ShaderBackdrop }))
);

function readInitialLang() {
  if (typeof document !== "undefined" && document.documentElement.dataset.lang === "gu") {
    return "gu";
  }
  return "en";
}

function CountUpMetric({ target, prefix = "", suffix = "" }) {
  const { reduceMotion } = usePerformanceTier();
  const [val, setVal] = useState(reduceMotion ? target : 0);
  const completedRef = useRef(reduceMotion);
  const elRef = useRef(null);

  useEffect(() => {
    if (reduceMotion || completedRef.current) {
      setVal(target);
      return undefined;
    }
    const el = elRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVal(target);
      completedRef.current = true;
      return undefined;
    }

    let rafId = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !completedRef.current) {
          completedRef.current = true;
          io.disconnect();
          const start = performance.now();
          const duration = 900;
          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(eased * target));
            if (p < 1) rafId = requestAnimationFrame(step);
          };
          rafId = requestAnimationFrame(step);
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [target, reduceMotion]);

  return (
    <span className="metric__num" ref={elRef}>
      {prefix}
      {val}
      {suffix ? <span className="metric__plus">{suffix}</span> : null}
    </span>
  );
}

const CHAPTERS = [
  { id: "top", tag: "00 · COVER" },
  { id: "work", tag: "01 · REELS" },
  { id: "skills", tag: "02 · CRAFT" },
  { id: "projects", tag: "03 · BUILDS" },
  { id: "background", tag: "04 · EDU" },
  { id: "contact", tag: "05 · CONTACT" },
];

export default function App() {
  const [lang, setLang] = useState(readInitialLang);
  const [workTab, setWorkTab] = useState("videos");
  const [activePlayingId, setActivePlayingId] = useState(null);
  const [cinemaState, setCinemaState] = useState(null);
  const [lightboxState, setLightboxState] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [printBusy, setPrintBusy] = useState(false);
  const [activeChapter, setActiveChapter] = useState("00 · COVER");
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [suratClock, setSuratClock] = useState(formatSuratClock);
  const [sfxOn, setSfxOn] = useState(isSfxEnabled);
  const hasInteractedScrollRef = useRef(false);

  const { reduceMotion, isTouch, isMobile } = usePerformanceTier();
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  // Scroll-scrubbed GPU compositor transforms (zero layout reads / reflows)
  const heroCopyY = useTransform(scrollY, [0, 520], [0, -32]);
  const heroCopyOpacity = useTransform(scrollY, [0, 520], [1, 0.85]);
  const idCardY = useTransform(scrollY, [0, 520], [0, 18]);
  const orbOneY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const orbTwoY = useTransform(scrollYProgress, [0, 1], [0, 120]);

  const siteRef = useRef(null);
  const headerElRef = useRef(null);
  const aiCmdRef = useRef(null);
  const timelineWrapRef = useRef(null);
  const lenisRef = useRef(null);
  const toastTimerRef = useRef(0);
  const copyTimerRef = useRef(0);
  const dragStartXRef = useRef(null);
  const lastScrollYRef = useRef(0);

  const { scrollYProgress: beamRaw } = useScroll({
    target: timelineWrapRef,
    offset: ["start 78%", "end 65%"],
  });
  const beamScaleY = useSpring(beamRaw, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const { scrollYProgress: aiSignalRaw } = useScroll({
    target: aiCmdRef,
    offset: ["start 88%", "end 45%"],
  });
  const aiSignalPath = useSpring(aiSignalRaw, { stiffness: 160, damping: 26, restDelta: 0.001 });
  const aiStage1Op = useTransform(aiSignalRaw, [0, 0.25], [0.7, 1]);
  const aiStage1Y = useTransform(aiSignalRaw, [0, 0.25], [10, 0]);
  const aiStage2Op = useTransform(aiSignalRaw, [0.22, 0.55], [0.7, 1]);
  const aiStage2Y = useTransform(aiSignalRaw, [0.22, 0.55], [12, 0]);
  const aiStage3Op = useTransform(aiSignalRaw, [0.5, 0.85], [0.7, 1]);
  const aiBadgeScale = useTransform(aiSignalRaw, [0.78, 0.92, 1], [1, 1.07, 1]);

  const year = new Date().getFullYear();

  const showToast = useCallback((message) => {
    setToastMsg(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(""), 2600);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setSuratClock(formatSuratClock()), 30000);
    const unsub = subscribeSfx(setSfxOn);
    const cleanupAudio = primeAudioOnGesture();
    const cleanupScrollSound = initScrollSoundEngine();
    return () => {
      window.clearInterval(id);
      window.clearTimeout(copyTimerRef.current);
      unsub();
      cleanupAudio();
      cleanupScrollSound();
    };
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    // Auto-hide header on mobile downward scroll (>100px) via DOM classList (zero React re-renders)
    const header = headerElRef.current || document.getElementById("site-header");
    if (header && headerElRef.current !== header) headerElRef.current = header;
    if (isMobile) {
      const goingDown = y > lastScrollYRef.current + 6;
      const goingUp = y < lastScrollYRef.current - 6;
      if (y > 100 && goingDown) {
        header?.classList.add("site-header--hidden");
      } else if (y < 60 || goingUp) {
        header?.classList.remove("site-header--hidden");
      }
    } else {
      header?.classList.remove("site-header--hidden");
    }
    lastScrollYRef.current = y;
  });

  // Update active timeline chapter indicator cleanly via IntersectionObserver (zero scroll reflows)
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const ch = CHAPTERS.find((c) => c.id === entry.target.id);
            if (ch) {
              setActiveChapter((prev) => {
                if (prev !== ch.tag) {
                  if (hasInteractedScrollRef.current && window.scrollY > 80) playChapterTick();
                  hasInteractedScrollRef.current = true;
                  return ch.tag;
                }
                return prev;
              });
            }
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    CHAPTERS.forEach((ch) => {
      const el = document.getElementById(ch.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    try {
      localStorage.setItem("vm-lang", lang);
    } catch {}
  }, [lang]);

  useEffect(() => {
    if (reduceMotion || isTouch) return undefined;
    const lenis = new Lenis({
      duration: 0.95,
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const loop = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduceMotion, isTouch]);

  // Lock body scroll properly on mobile & desktop (matching CSS html.modal-open rule)
  const isModalOpen = Boolean(cinemaState || lightboxState);
  useEffect(() => {
    const root = document.documentElement;
    if (isModalOpen) {
      root.classList.add("modal-open");
      lenisRef.current?.stop();
    } else {
      root.classList.remove("modal-open");
      lenisRef.current?.start();
    }
    return () => {
      root.classList.remove("modal-open");
    };
  }, [isModalOpen]);

  // Escape & arrow keyboard controls for bounded Lightbox & Cinema overlays
  useEffect(() => {
    if (!cinemaState && !lightboxState) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        playModalClose();
        setCinemaState(null);
        setLightboxState(null);
        return;
      }
      if (lightboxState) {
        if (e.key === "ArrowLeft") {
          playSwitch();
          setLightboxState((prev) =>
            prev ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length } : null
          );
        } else if (e.key === "ArrowRight") {
          playSwitch();
          setLightboxState((prev) =>
            prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
          );
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cinemaState, lightboxState]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      playSuccess();
      setCopyFeedback(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopyFeedback(false), 1800);
      showToast(t("toast.copied", lang));
    } catch {
      showToast(t("toast.copyFail", lang));
    }
  }, [lang, showToast]);

  const handlePrintPDF = useCallback(async () => {
    if (printBusy) return;
    playSuccess();
    setPrintBusy(true);
    showToast(t("toast.print", lang));
    setActivePlayingId(null);

    await loadPrintCV();
    await new Promise((resolve) => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)));

    const imgs = Array.from(document.querySelectorAll("#print-cv img[data-src]"));
    await Promise.all(
      imgs.map((img) => {
        img.loading = "eager";
        if (!img.getAttribute("src")) {
          img.setAttribute("src", img.getAttribute("data-src") || "");
        }
        if (img.complete && img.naturalWidth > 0) {
          return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
        }
        return new Promise((resolve) => {
          const done = () => resolve();
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        });
      })
    );

    const release = () => setPrintBusy(false);
    window.addEventListener("afterprint", release, { once: true });
    window.setTimeout(() => {
      window.print();
      window.setTimeout(release, 1800);
    }, 90);
  }, [lang, printBusy, showToast]);

  const scrollToSection = useCallback((selector, options = {}) => {
    if (options.workTab) setWorkTab(options.workTab);
    window.requestAnimationFrame(() => {
      const target = document.querySelector(selector);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -74 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  }, []);

  // Desktop keyboard shortcuts: [1-5] Sections, [G] Language toggle, [P] Print PDF
  useEffect(() => {
    const sectionMap = {
      1: "#work",
      2: "#skills",
      3: "#projects",
      4: "#background",
      5: "#contact",
    };
    const onGlobalKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) {
        return;
      }
      if (sectionMap[e.key]) {
        e.preventDefault();
        playTap();
        scrollToSection(sectionMap[e.key]);
      } else if (e.key === "g" || e.key === "G") {
        e.preventDefault();
        playSwitch();
        setLang((prev) => (prev === "en" ? "gu" : "en"));
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        handlePrintPDF();
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [handlePrintPDF, scrollToSection]);

  const currentCinemaVideo =
    cinemaState?.isDemo
      ? {
          id: "docs-formify-demo",
          title: {
            en: "Docs Formify — Live Walkthrough",
            gu: "Docs Formify — લાઇવ ડેમો",
          },
          isDemo: true,
        }
      : videos.find((v) => v.id === cinemaState?.id) || null;

  const currentLightboxItem = lightboxState ? lightboxState.items[lightboxState.index] : null;
  const inkAccents = ["cobalt", "coral", "emerald", "amber", "violet", "teal"];

  return (
    <MotionConfig reducedMotion="user">
      <GlassCursor />

      <div className="bg-stage" aria-hidden="true">
        <Suspense fallback={<div className="shader-backdrop shader-backdrop--css" />}>
          <ShaderBackdrop />
        </Suspense>
        <div className="bg-grid" />
        <div className="bg-noise" />
        <motion.div className="bg-orb bg-orb--one" style={reduceMotion || isMobile ? undefined : { y: orbOneY }} />
        <motion.div className="bg-orb bg-orb--two" style={reduceMotion || isMobile ? undefined : { y: orbTwoY }} />
      </div>

      {/* Premiere-style floating timeline chapter pill + hairline progress bar + desktop ruler rail */}
      <motion.div className="scroll-progress-bar" style={{ scaleX }} aria-hidden="true" />
      <ScrollRuler scrollYProgress={scrollYProgress} reduceMotion={reduceMotion} />
      <div className="chapter-pill" aria-hidden="true">
        <span className="chapter-pill__dot" />
        <AnimatePresence mode="wait">
          <motion.span
            key={activeChapter}
            className="chapter-pill__label"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {activeChapter}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="site" ref={siteRef}>
        <a className="skip-link" href="#main">
          {t("a11y.skip", lang)}
        </a>

        <LiquidGlassSurface
          as="header"
          id="site-header"
          variant="bar"
          iframeSafe
          className="site-header glass-surface glass-surface--bar"
        >
          <div className="container header__inner">
            <a
              className="brand"
              href="#top"
              aria-label="Ved Mangukiya — home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#top");
              }}
            >
              <LiquidChromeLogo size={34} />
              <span className="brand__text">
                <strong>Ved Mangukiya</strong>
                <span>Katargam, Surat</span>
              </span>
            </a>

            <nav className="nav" aria-label="Primary">
              <a
                href="#work"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#work");
                }}
              >
                {t("nav.work", lang)}
              </a>
              <a
                href="#skills"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#skills");
                }}
              >
                {t("nav.skills", lang)}
              </a>
              <a
                href="#projects"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#projects");
                }}
              >
                {t("nav.projects", lang)}
              </a>
              <a
                href="#background"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#background");
                }}
              >
                {t("nav.background", lang)}
              </a>
              <a
                href="#contact"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#contact");
                }}
              >
                {t("nav.contact", lang)}
              </a>
            </nav>

            <div className="header__actions">
              <button
                type="button"
                className={`sfx-toggle ${sfxOn ? "is-on" : ""}`}
                aria-pressed={sfxOn}
                aria-label={sfxOn ? "Mute sound & haptics" : "Enable sound & haptics"}
                title={sfxOn ? "Sound & haptics: ON" : "Sound & haptics: OFF"}
                onClick={() => setSfxEnabled(!sfxOn)}
              >
                {sfxOn ? (
                  <span className="sfx-wave" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  <ActionIcon name="volumeOff" size={14} />
                )}
              </button>
              <div className="lang" role="group" aria-label="Language">
                <button
                  className={`lang__btn ${lang === "en" ? "is-active" : ""}`}
                  type="button"
                  aria-pressed={lang === "en"}
                  onClick={() => {
                    if (lang !== "en") playSwitch();
                    setLang("en");
                  }}
                >
                  EN
                </button>
                <button
                  className={`lang__btn ${lang === "gu" ? "is-active" : ""}`}
                  type="button"
                  aria-pressed={lang === "gu"}
                  lang="gu"
                  onClick={() => {
                    if (lang !== "gu") playSwitch();
                    setLang("gu");
                  }}
                >
                  ગુજરાતી
                </button>
              </div>
              <MagneticWrap strength={4}>
                <button
                  className={`btn btn--primary btn--sm js-print ${printBusy ? "is-busy" : ""}`}
                  type="button"
                  disabled={printBusy}
                  aria-label="Download CV as PDF"
                  onMouseEnter={loadPrintCV}
                  onFocus={loadPrintCV}
                  onClick={handlePrintPDF}
                >
                  <ActionIcon name="download" size={15} />
                  <span className="btn__label">
                    {printBusy ? t("print.preparing", lang) : t("nav.cv", lang)}
                  </span>
                </button>
              </MagneticWrap>
            </div>
          </div>
        </LiquidGlassSurface>

        <main id="main">
          {/* ============================== HERO + 3-STAGE AI COMMAND PIPELINE ============================== */}
          <section className="hero" id="top">
            <div className="container">
              <motion.div
                className="masthead-bar"
                aria-label="Edition header"
                initial={reduceMotion ? false : { opacity: 0, scaleX: 0.85 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="masthead-bar__vol">VED MANGUKIYA · PORTFOLIO</span>
                <span className="masthead-bar__title">KATARGAM, SURAT · GUJARAT</span>
                <span className="masthead-bar__tags">
                  <span className="masthead-live" title="Surat IST local time">
                    <i className="masthead-live__dot" aria-hidden="true" />
                    <span>SURAT · {suratClock} IST · Available</span>
                  </span>
                </span>
              </motion.div>
            </div>

            <div className="container hero__grid">
              <motion.div
                className="hero__copy"
                style={reduceMotion ? undefined : { y: heroCopyY, opacity: heroCopyOpacity }}
              >
                <LiquidGlassSurface
                  as="p"
                  variant="pill"
                  refract
                  radius={999}
                  strength={7}
                  className="badge badge--optical"
                >
                  <span className="badge__dot" aria-hidden="true" />
                  <span>{t("hero.badge", lang)}</span>
                </LiquidGlassSurface>

                <h1 className="hero__name">
                  <span className="hero__name-mask">
                    <motion.span
                      className="hero__name-slide"
                      initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                    >
                      Ved
                    </motion.span>
                  </span>
                  <span className="hero__name-mask">
                    <motion.span
                      className="hero__name-slide"
                      initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.62, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <span className="hero__name-last">Mangukiya</span>
                      <span className="dot">.</span>
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className="hero__role"
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="hero__role-rule" aria-hidden="true" />
                  <span>{t("hero.role", lang)}</span>
                </motion.p>

                <motion.p
                  className="hero__lead"
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {t("hero.lead", lang)}
                </motion.p>

                <motion.div
                  className="hero__actions"
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <MagneticWrap strength={5}>
                    <a
                      className="btn btn--primary"
                      href={profile.whatsapp}
                      target="_blank"
                      rel="noopener"
                      data-cursor="Chat"
                    >
                      <ActionIcon name="messageCircle" size={16} />
                      <span>{t("hero.whatsapp", lang)}</span>
                    </a>
                  </MagneticWrap>
                  <MagneticWrap strength={4}>
                    <button
                      className={`btn btn--ghost js-copy-email ${copyFeedback ? "is-copied" : ""}`}
                      type="button"
                      data-cursor={copyFeedback ? "Copied!" : "Copy"}
                      onClick={handleCopyEmail}
                    >
                      <ActionIcon name={copyFeedback ? "check" : "copy"} size={15} />
                      <span>
                        {copyFeedback ? (lang === "gu" ? "કોપી!" : "Copied!") : t("hero.copyEmail", lang)}
                      </span>
                    </button>
                  </MagneticWrap>
                  <a
                    className="btn btn--text"
                    href="#work"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("#work");
                    }}
                  >
                    <span>{t("hero.viewWork", lang)}</span>
                    <ActionIcon name="arrowDown" size={15} />
                  </a>
                  <HandDoodle
                    variant="arrow"
                    label={lang === "gu" ? "એ જ દિવસે જવાબ" : "replies same day"}
                    className="hero__doodle"
                  />
                </motion.div>
              </motion.div>

              <motion.div
                className="hero__visual"
                style={reduceMotion ? undefined : { y: idCardY }}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.62, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              >
                <LiquidGlassSurface
                  as="aside"
                  variant="card"
                  radius={26}
                  className="idcard glass-surface idcard--glint"
                  aria-label="Profile summary"
                >
                  <span className="card-reg-marks" aria-hidden="true" />
                  <span className="idcard__glint" aria-hidden="true" />
                  <div className="idcard__top">
                    <span className="mono">{t("idcard.eyebrow", lang)} · PLATE 01</span>
                    <span className="status">
                      <span className="status__dot" aria-hidden="true" />
                      <span>{t("idcard.status", lang)}</span>
                    </span>
                  </div>

                  <div className="idcard__person">
                    <span className="idcard__monogram" aria-hidden="true">
                      VM
                    </span>
                    <div className="idcard__person-text">
                      <strong>Ved Mangukiya</strong>
                      <span>
                        {lang === "gu" ? "17 · BBA 1લું વર્ષ, SSASIT" : "17 · Pursuing BBA, SSASIT"}
                      </span>
                    </div>
                  </div>

                  <dl className="idcard__rows">
                    <div>
                      <dt>{t("idcard.based", lang)}</dt>
                      <dd>{profile.location}</dd>
                    </div>
                    <div>
                      <dt>{t("idcard.languages", lang)}</dt>
                      <dd>{profile.languages[lang]}</dd>
                    </div>
                    <div>
                      <dt>{t("idcard.availability", lang)}</dt>
                      <dd>{profile.availability[lang]}</dd>
                    </div>
                  </dl>

                  <div className="idcard__metrics">
                    <div className="metric">
                      <CountUpMetric target={7} suffix="+" />
                      <span className="metric__label">{t("metric.years", lang)}</span>
                    </div>
                    <div className="metric">
                      <CountUpMetric target={70} prefix="~" />
                      <span className="metric__label">{t("metric.wpm", lang)}</span>
                    </div>
                    <div className="metric">
                      <span className="metric__num metric__num--word">95.31</span>
                      <span className="metric__label">{t("metric.commerce", lang)}</span>
                    </div>
                    <div className="metric">
                      <CountUpMetric target={videos.length + posts.length} />
                      <span className="metric__label">{t("metric.portfolio", lang)}</span>
                    </div>
                  </div>

                  <p className="idcard__note">{t("metric.note", lang)}</p>
                </LiquidGlassSurface>
              </motion.div>
            </div>

            {/* 3-Stage Glanceable AI Command Pipeline (zero click-tax tabs, zero duplicate marquee!) */}
            <div className="container" ref={aiCmdRef}>
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <LiquidGlassSurface
                  variant="card"
                  radius={24}
                  className="ai-command glass-surface"
                >
                  <div className="ai-command__head">
                    <div>
                      <span className="ai-strip__label">{t("ai.label", lang)}</span>
                      <h2 className="ai-strip__heading">{t("ai.pitchTitle", lang)}</h2>
                    </div>
                    <div className="doodle-anchor ai-verified-wrap">
                      <HandDoodle variant="oval" color="var(--ink-emerald)" className="ai-verified-oval" />
                      <motion.span
                        className="ai-command__badge"
                        style={reduceMotion ? undefined : { scale: aiBadgeScale }}
                      >
                        <ActionIcon name="checkCheck" size={14} />
                        <span>{t("ai.verified", lang)}</span>
                      </motion.span>
                    </div>
                  </div>

                  <div className="ai-pipeline">
                    {/* Stage 01: AI Models (6 unique items: 2x3) */}
                    <motion.div
                      className="ai-stage ai-stage--cobalt ai-stage--think"
                      style={reduceMotion ? undefined : { opacity: aiStage1Op, y: aiStage1Y }}
                    >
                      <div className="ai-stage__head">
                        <span className="mono ai-stage__tag">{t("ai.stage1", lang)}</span>
                        <span className="ai-stage__sub">{t("ai.stage1Sub", lang)}</span>
                      </div>
                      <ul className="ai-puck-grid" id="ai-list">
                        {aiTools.map((tool, index) => (
                          <motion.li
                            key={tool.name}
                            className="ai-puck"
                            style={{ "--brand": tool.brand }}
                            whileTap={{ scale: 0.96 }}
                            onPointerEnter={() => playPuckHover(index)}
                          >
                            <span className="ai-puck__icon">
                              <BrandLogo file={`${tool.slug}.svg`} size={20} className="ai-chip__logo" />
                            </span>
                            <span className="ai-puck__meta">
                              <strong>{tool.name}</strong>
                              <span>{tool.company}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>

                    {/* Stage 02: Code Editors (6 items: 2x3) */}
                    <motion.div
                      className="ai-stage ai-stage--coral ai-stage--build"
                      style={reduceMotion ? undefined : { opacity: aiStage2Op, y: aiStage2Y }}
                    >
                      <div className="ai-stage__head">
                        <span className="mono ai-stage__tag">{t("ai.stage2", lang)}</span>
                        <span className="ai-stage__sub">{t("ai.stage2Sub", lang)}</span>
                      </div>
                      <ul className="ai-puck-grid" id="ide-list">
                        {aiIdes.map((ide, index) => (
                          <motion.li
                            key={ide.name}
                            className="ai-puck"
                            style={{ "--brand": ide.brand }}
                            whileTap={{ scale: 0.96 }}
                            onPointerEnter={() => playPuckHover(index)}
                          >
                            <span className="ai-puck__icon">
                              <BrandLogo file={`${ide.slug}.svg`} size={20} className="ai-chip__logo" />
                            </span>
                            <span className="ai-puck__meta">
                              <strong>{ide.name}</strong>
                              <span>{ide.company}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>

                    {/* Stage 03 Upper Vertical Wing: 6 Office & Design tools (zero independent Y so L-seam never cracks) */}
                    <motion.div
                      className="ai-stage ai-stage--emerald ai-stage--deliver-arm"
                      style={reduceMotion ? undefined : { opacity: aiStage3Op }}
                    >
                      <div className="ai-stage__head">
                        <span className="mono ai-stage__tag">{t("ai.stage3", lang)}</span>
                        <span className="ai-stage__sub">{t("ai.stage3Sub", lang)}</span>
                      </div>
                      <ul className="ai-puck-grid" id="tool-list">
                        {tools.slice(0, 6).map((tool, index) => (
                          <motion.li
                            key={tool.name}
                            className="ai-puck"
                            style={{ "--brand": tool.brand }}
                            whileTap={{ scale: 0.96 }}
                            onPointerEnter={() => playPuckHover(index)}
                          >
                            <span className="ai-puck__icon">
                              <BrandLogo file={tool.file || `${tool.slug}.svg`} size={20} className="ai-chip__logo" />
                            </span>
                            <span className="ai-puck__meta">
                              <strong>{tool.name}</strong>
                              <span>{tool.category}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                      <svg
                        className="elbow-fillet elbow-fillet--right"
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path d="M 18 0 A 18 18 0 0 1 0 18 L 18 18 Z" fill="#fffdf8" />
                        <path d="M 17.5 0 A 17.5 17.5 0 0 1 0 17.5" stroke="rgba(52, 41, 28, 0.13)" strokeWidth="1" />
                      </svg>
                    </motion.div>

                    {/* Stage 03 Lower Horizontal Wing (Mirrored-L Base): 8 tools in 4x2 grid */}
                    <motion.div
                      className="ai-stage ai-stage--emerald ai-stage--deliver-base"
                      initial={reduceMotion ? false : { opacity: 0.7 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="ai-stage__head ai-stage__head--base">
                        <span className="mono ai-stage__sub-kicker">
                          {lang === "gu" ? "ઈ-કોમર્સ, AI મીડિયા અને વેબ" : "E-Commerce, AI Media & Web"}
                        </span>
                        <span className="margin-callout margin-callout--inline">
                          {lang === "gu" ? "દરેક ફાઇલ જાતે ચેક કરેલી ✓" : "every file checked by hand ✓"}
                        </span>
                      </div>
                      <ul className="ai-puck-grid ai-puck-grid--base" id="tool-list-ext">
                        {tools.slice(6).map((tool, index) => (
                          <motion.li
                            key={tool.name}
                            className="ai-puck"
                            style={{ "--brand": tool.brand }}
                            whileTap={{ scale: 0.96 }}
                            onPointerEnter={() => playPuckHover(index)}
                          >
                            <span className={`ai-puck__icon ${tool.dual ? "ai-puck__icon--dual" : ""}`}>
                              {tool.dual ? (
                                <>
                                  <BrandLogo file={tool.dual[0]} size={15} className="ai-chip__logo" />
                                  <BrandLogo file={tool.dual[1]} size={14} className="ai-chip__logo" />
                                </>
                              ) : (
                                <BrandLogo file={tool.file || `${tool.slug}.svg`} size={20} className="ai-chip__logo" />
                              )}
                            </span>
                            <span className="ai-puck__meta">
                              <strong>{tool.name}</strong>
                              <span>{tool.category}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  </div>

                  {/* Animated Signal Flow Line (scrubbed to viewport scroll progress) */}
                  <div className="ai-signal-bar">
                    <svg className="ai-signal-svg" viewBox="0 0 800 18" preserveAspectRatio="none" aria-hidden="true">
                      <line x1="0" y1="9" x2="800" y2="9" className="ai-signal-track" />
                      <motion.line
                        x1="0"
                        y1="9"
                        x2="800"
                        y2="9"
                        className="ai-signal-pulse"
                        style={reduceMotion ? undefined : { pathLength: aiSignalPath }}
                      />
                    </svg>
                    <ScrollInkText text={t("ai.pitchBody", lang)} className="ai-signal-note" />
                  </div>
                </LiquidGlassSurface>
              </motion.div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== 01 / WORK ============================== */}
          <WorkShowcase
            lang={lang}
            activeTab={workTab}
            onTabChange={setWorkTab}
            activePlayingId={activePlayingId}
            setActivePlayingId={setActivePlayingId}
            onOpenCinema={(id) => {
              setActivePlayingId(null);
              setCinemaState({ id, isDemo: false });
            }}
            onOpenPost={(index) =>
              setLightboxState({ items: posts, index, type: "posts" })
            }
          />

          <VelocityTicker
            items={[
              "60FPS VIDEO EDITS",
              "7+ YEARS ON PC",
              "~70 WPM TYPING",
              "95.31 PR COMMERCE",
              "EXCEL & E-COMMERCE",
              "KATARGAM, SURAT",
            ]}
          />

          {/* ============== 02 / CORE SKILLS (STICKY STACK ON PC, SLIDE CARDS ON MOBILE) ============== */}
          <section className="section section--alt" id="skills">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("skills.eyebrow", lang)}
                title={t("skills.title", lang)}
                sub={t("skills.sub", lang)}
              />

              <ScrollStackDeck id="skills-grid">
                {skills.map((skill, index) => (
                  <ScrollStackItem key={skill.id} index={index} total={skills.length}>
                    <LiquidGlassSurface
                      as="article"
                      variant="card"
                      radius={22}
                      className={`skill-card glass-surface ink-card--${inkAccents[index % inkAccents.length]}`}
                    >
                      <div className="skill-card__head">
                        <div className="skill-card__icon">
                          <ActionIcon name={skill.icon} size={20} />
                        </div>
                        <div>
                          <span className="skill-card__index">
                            0{index + 1} / 0{skills.length}
                          </span>
                          <h3>{skill.title[lang]}</h3>
                        </div>
                      </div>
                      <ul className="skill-list">
                        {skill.items.map((item) => (
                          <li key={item.en}>{item[lang]}</li>
                        ))}
                      </ul>
                    </LiquidGlassSurface>
                  </ScrollStackItem>
                ))}
              </ScrollStackDeck>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== 03 / PROJECTS & GITHUB ============================== */}
          <section className="section" id="projects">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("projects.eyebrow", lang)}
                title={t("projects.title", lang)}
                sub={t("projects.sub", lang)}
              />

              <LiquidGlassSurface
                as="article"
                variant="card"
                radius={24}
                className="docs-card glass-surface"
              >
                <span className="card-reg-marks" aria-hidden="true" />
                <div className="docs-card__copy">
                  <div className="docs-card__kicker">
                    <span className="chip chip--live">
                      <span className="chip__dot" />
                      Live
                    </span>
                    <span className="mono">{t("projects.docs.role", lang)}</span>
                    <span className="plate-tag mono">PLATE 02 · CLIENT ENGINE</span>
                  </div>
                  <h3 className="docs-card__title">Docs Formify</h3>
                  <p className="docs-card__desc">{t("projects.docs.desc", lang)}</p>
                  <ul className="feature-list">
                    <li>
                      <ActionIcon name="check" size={16} />
                      <span>{t("projects.docs.f1", lang)}</span>
                    </li>
                    <li>
                      <ActionIcon name="check" size={16} />
                      <span>{t("projects.docs.f2", lang)}</span>
                    </li>
                    <li>
                      <ActionIcon name="check" size={16} />
                      <span>{t("projects.docs.f3", lang)}</span>
                    </li>
                  </ul>
                  <div className="docs-card__actions">
                    <MagneticWrap strength={4}>
                      <a
                        className="btn btn--primary"
                        href={links.docsFormify}
                        target="_blank"
                        rel="noopener"
                        data-cursor="Visit"
                      >
                        <span>{t("projects.docs.visit", lang)}</span>
                        <ActionIcon name="arrow" size={15} />
                      </a>
                    </MagneticWrap>
                    <MagneticWrap strength={4}>
                      <button
                        className="btn btn--ghost"
                        type="button"
                        id="docs-demo-btn"
                        data-cursor="Play"
                        onPointerEnter={playHover}
                        onClick={() => {
                          setActivePlayingId(null);
                          playModalOpen();
                          setCinemaState({ id: "docs-formify-demo", isDemo: true });
                        }}
                      >
                        <ActionIcon name="play" size={15} />
                        <span>{t("projects.docs.demo", lang)}</span>
                      </button>
                    </MagneticWrap>
                  </div>
                  <HandDoodle
                    variant="arrow"
                    color="var(--ink-emerald)"
                    label={lang === "gu" ? "100% બ્રાઉઝરમાં ↗" : "100% browser-side ↗"}
                    className="docs-doodle"
                  />
                </div>

                <ScrollTiltStage>
                  <CinemaShutter radius={14}>
                    <figure className="browser">
                      <div className="browser__bar" aria-hidden="true">
                        <span className="browser__dots">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="browser__url">docs-formify.vercel.app</span>
                      </div>
                      <img
                        src={asset("portfolio/design/web-page-001-1400.webp")}
                        width="800"
                        height="523"
                        alt="Docs Formify homepage with the built-in-browser document tool hero"
                        loading="lazy"
                        decoding="async"
                      />
                    </figure>
                  </CinemaShutter>
                </ScrollTiltStage>
              </LiquidGlassSurface>

              <div className="screens-block">
                <div className="screens-block__head">
                  <h3>{t("projects.docs.screens", lang)}</h3>
                  <span className="mono muted screens-block__hint">
                    {t("projects.docs.swipe", lang)}
                  </span>
                </div>
                <div className="screens screens--rail" id="screens-grid">
                  {webScreens.map((screen, index) => (
                    <motion.figure
                      className={`screen ${index % 3 === 1 ? "screen--center" : ""}`}
                      key={screen.image}
                      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      whileTap={{ scale: 0.98 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{ duration: 0.4, delay: (index % 3) * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <button
                        className="screen__btn"
                        type="button"
                        data-cursor="Zoom"
                        aria-label={screen.alt[lang]}
                        onClick={() =>
                          setLightboxState({ items: webScreens, index, type: "screens" })
                        }
                      >
                        <img
                          className="is-img-ready"
                          src={asset(screen.thumb)}
                          srcSet={`${asset(screen.thumb)} 700w, ${asset(screen.image)} 1400w`}
                          sizes="(min-width: 900px) 31vw, 78vw"
                          width="700"
                          height="458"
                          alt={screen.alt[lang]}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    </motion.figure>
                  ))}
                </div>
              </div>

              <div className="projects-bento">
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                >
                  <LiquidGlassSurface
                    as="article"
                    variant="card"
                    radius={22}
                    className="project-card glass-surface project-card--cobalt"
                  >
                    <div className="project-card__icon">
                      <ActionIcon name="workflow" size={20} />
                    </div>
                    <div className="project-card__body">
                      <h3>{t("projects.land.title", lang)}</h3>
                      <p>{t("projects.land.desc", lang)}</p>
                      <ul className="project-card__list">
                        <li>
                          <ActionIcon name="check" size={15} />
                          <span>{t("projects.land.b1", lang)}</span>
                        </li>
                        <li>
                          <ActionIcon name="check" size={15} />
                          <span>{t("projects.land.b2", lang)}</span>
                        </li>
                        <li>
                          <ActionIcon name="check" size={15} />
                          <span>{t("projects.land.b3", lang)}</span>
                        </li>
                      </ul>
                    </div>
                  </LiquidGlassSurface>
                </motion.div>

                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={{ duration: 0.44, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <LiquidGlassSurface
                    as="article"
                    variant="card"
                    radius={22}
                    className="project-card glass-surface project-card--coral"
                  >
                    <div className="project-card__icon project-card__icon--coral">
                      <ActionIcon name="shieldCheck" size={20} />
                    </div>
                    <div className="project-card__body">
                      <span className="mono project-card__kicker">{t("projects.vibe.eyebrow", lang)}</span>
                      <h3>{t("projects.vibe.title", lang)}</h3>
                      <p>{t("projects.vibe.desc", lang)}</p>
                      <ul className="project-card__list">
                        <li>
                          <ActionIcon name="check" size={15} />
                          <span>{t("projects.vibe.b1", lang)}</span>
                        </li>
                        <li>
                          <ActionIcon name="check" size={15} />
                          <span>{t("projects.vibe.b2", lang)}</span>
                        </li>
                        <li>
                          <ActionIcon name="check" size={15} />
                          <span>{t("projects.vibe.b3", lang)}</span>
                        </li>
                      </ul>
                    </div>
                  </LiquidGlassSurface>
                </motion.div>
              </div>

              <Suspense fallback={<div className="gh-loading mono">Loading GitHub telemetry…</div>}>
                <GithubShowcase lang={lang} />
              </Suspense>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============== 04 / EDUCATION & WORK STYLE (ALWAYS VISIBLE TO RECRUITERS) ============== */}
          <section className="section section--alt" id="background">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("background.eyebrow", lang)}
                title={t("background.title", lang)}
                sub={t("background.sub", lang)}
              />

              <div className="background-grid background-grid--L">
                <LiquidGlassSurface
                  variant="card"
                  radius={22}
                  className="panel glass-surface ink-card--amber panel--stamped bg-edu-arm"
                >
                  <ScrollStamp label="SSASIT · BBA · 2026" className="panel__stamp" />
                  <h3 className="panel__title">
                    <ActionIcon name="graduationCap" size={18} />
                    <span>{t("background.edu", lang)}</span>
                  </h3>
                  <div className="timeline-wrap" ref={timelineWrapRef}>
                    <motion.span
                      className="timeline__beam"
                      id="timeline-beam"
                      style={reduceMotion ? undefined : { scaleY: beamScaleY }}
                      aria-hidden="true"
                    />
                    <ol className="timeline" id="education-list">
                      {education.map((item, idx) => (
                        <motion.li
                          key={item.id}
                          initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.25 }}
                          transition={{ duration: 0.38, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <h4>{item.degree[lang]}</h4>
                          <span className="detail">{item.detail[lang]}</span>
                          <p className="school">{item.school[lang]}</p>
                        </motion.li>
                      ))}
                    </ol>
                  </div>
                  <svg
                    className="elbow-fillet elbow-fillet--left"
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M 0 0 A 18 18 0 0 0 18 18 L 0 18 Z" fill="#fffdf8" />
                    <path d="M 0.5 0 A 17.5 17.5 0 0 0 18 17.5" stroke="rgba(52, 41, 28, 0.13)" strokeWidth="1" />
                  </svg>
                </LiquidGlassSurface>

                <LiquidGlassSurface variant="card" radius={22} className="panel glass-surface ink-card--cobalt bg-lang-box">
                  <h3 className="panel__title">
                    <ActionIcon name="languages" size={18} />
                    <span>{t("background.lang", lang)}</span>
                  </h3>
                  <ul className="lang-list">
                    <li>
                      <div>
                        <strong>{t("background.langEn", lang)}</strong>
                        <span>{t("background.langEnLevel", lang)}</span>
                      </div>
                      <span className="lang-tag">C1</span>
                    </li>
                    <li>
                      <div>
                        <strong>{t("background.langGu", lang)}</strong>
                        <span>{t("background.langGuLevel", lang)}</span>
                      </div>
                      <span className="lang-tag">N</span>
                    </li>
                    <li>
                      <div>
                        <strong>{t("background.langHi", lang)}</strong>
                        <span>{t("background.langHiLevel", lang)}</span>
                      </div>
                      <span className="lang-tag">C1</span>
                    </li>
                  </ul>
                </LiquidGlassSurface>

                <LiquidGlassSurface variant="card" radius={22} className="panel glass-surface ink-card--emerald bg-style-base">
                  <h3 className="panel__title">
                    <ActionIcon name="timer" size={18} />
                    <span>{t("background.style", lang)}</span>
                  </h3>
                  <ul className="style-list style-list--row">
                    <li>{t("background.style1", lang)}</li>
                    <li>{t("background.style2", lang)}</li>
                    <li>{t("background.style3", lang)}</li>
                  </ul>
                </LiquidGlassSurface>
              </div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== 05 / CONTACT ============================== */}
          <section className="section contact" id="contact">
            <div className="container">
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <LiquidGlassSurface
                  variant="card"
                  radius={26}
                  className="contact__card glass-surface"
                >
                  <ScrollStamp label="OPEN TO WORK · SURAT" className="contact__stamp" />
                  <p className="eyebrow">
                    <span>{t("contact.eyebrow", lang)}</span>
                  </p>
                  <h2 className="contact__title">{t("contact.title", lang)}</h2>
                  <p className="contact__lead">{t("contact.lead", lang)}</p>

                  <div className="contact__actions">
                    <MagneticWrap strength={5}>
                      <a
                        className="btn btn--primary"
                        href={profile.whatsapp}
                        target="_blank"
                        rel="noopener"
                        data-cursor="Chat"
                      >
                        <ActionIcon name="messageCircle" size={16} />
                        <span>{t("contact.whatsapp", lang)}</span>
                      </a>
                    </MagneticWrap>
                    <MagneticWrap strength={4}>
                      <a className="btn btn--ghost" href={profile.phoneHref} data-cursor="Call">
                        <ActionIcon name="phone" size={15} />
                        <span>{t("contact.call", lang)}</span>
                      </a>
                    </MagneticWrap>
                    <MagneticWrap strength={4}>
                      <button
                        className={`btn btn--ghost js-copy-email ${copyFeedback ? "is-copied" : ""}`}
                        type="button"
                        data-cursor={copyFeedback ? "Copied!" : "Copy"}
                        onClick={handleCopyEmail}
                      >
                        <ActionIcon name={copyFeedback ? "check" : "copy"} size={15} />
                        <span>
                          {copyFeedback ? (lang === "gu" ? "કોપી!" : "Copied!") : t("contact.copy", lang)}
                        </span>
                      </button>
                    </MagneticWrap>
                  </div>

                  <div className="contact__details">
                    <div>
                      <span>{t("contact.email", lang)}</span>
                      <a href={`mailto:${profile.email}`}>{profile.email}</a>
                    </div>
                    <div>
                      <span>{t("contact.phone", lang)}</span>
                      <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
                    </div>
                    <div>
                      <span>{t("contact.location", lang)}</span>
                      <p>{profile.location}</p>
                    </div>
                  </div>

                  <div className="contact__sig-row">
                    <VedSignature lang={lang} />
                  </div>

                  <div className="contact__links">
                    <div>
                      <h3>{t("contact.social", lang)}</h3>
                      <div className="socials">
                        <a
                          className="social"
                          href={links.linkedin}
                          target="_blank"
                          rel="noopener"
                          aria-label="LinkedIn"
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              fill="currentColor"
                              d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05a3.75 3.75 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.32 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.1 20.45H3.53V9H7.1v11.45z"
                            />
                          </svg>
                          <span>LinkedIn</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                        <a
                          className="social"
                          href={links.github}
                          target="_blank"
                          rel="noopener"
                          aria-label="GitHub"
                        >
                          <ActionIcon name="github" size={16} />
                          <span>GitHub</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                        <a
                          className="social"
                          href={links.instagram}
                          target="_blank"
                          rel="noopener"
                          aria-label="Instagram"
                        >
                          <ActionIcon name="instagram" size={16} />
                          <span>Instagram</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                        <a
                          className="social"
                          href={links.x}
                          target="_blank"
                          rel="noopener"
                          aria-label="X (Twitter)"
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              fill="currentColor"
                              d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.2-6.82-5.96 6.82H1.7l7.73-8.84L1.27 2.25h6.82l4.71 6.23 5.44-6.23zm-1.16 17.52h1.83L7.01 4.13H5.05l12.03 15.64z"
                            />
                          </svg>
                          <span>X</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                      </div>
                    </div>

                    <div>
                      <h3>{t("contact.liveWork", lang)}</h3>
                      <div className="link-list">
                        <a href={links.docsFormify} target="_blank" rel="noopener">
                          <ActionIcon name="globe" size={15} />
                          <span>Docs Formify</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                        <a href={links.projectHub} target="_blank" rel="noopener">
                          <ActionIcon name="layers" size={15} />
                          <span>ProjectUnifyX</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                        <a href={links.drive} target="_blank" rel="noopener">
                          <ActionIcon name="folderOpen" size={15} />
                          <span>{t("contact.drive", lang)}</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                      </div>
                    </div>
                  </div>
                </LiquidGlassSurface>
              </motion.div>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="container footer__inner">
            <span>
              © {year} <span>{t("footer.rights", lang)}</span>
            </span>
            <div className="footer__shortcuts mono" aria-label="Keyboard shortcuts">
              <span>[1–5] Jump Sections</span>
              <span>·</span>
              <button
                type="button"
                className="footer__keybtn"
                onClick={() => setLang((prev) => (prev === "en" ? "gu" : "en"))}
              >
                [G] EN/ગુજરાતી
              </button>
              <span>·</span>
              <button type="button" className="footer__keybtn" onClick={handlePrintPDF}>
                [P] Print PDF
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile quick actions */}
      <LiquidGlassSurface
        as="nav"
        variant="bar"
        iframeSafe
        className="mobile-bar glass-surface glass-surface--bar"
        aria-label="Quick actions"
      >
        <a href={profile.whatsapp} target="_blank" rel="noopener">
          <ActionIcon name="messageCircle" size={17} />
          <span>WhatsApp</span>
        </a>
        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("#work", { workTab: "videos" });
          }}
        >
          <ActionIcon name="clapperboard" size={17} />
          <span>{t("nav.videos", lang)}</span>
        </a>
        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("#work", { workTab: "posts" });
          }}
        >
          <ActionIcon name="images" size={17} />
          <span>{t("nav.posts", lang)}</span>
        </a>
        <button
          className={`js-print ${printBusy ? "is-busy" : ""}`}
          type="button"
          disabled={printBusy}
          onMouseEnter={loadPrintCV}
          onFocus={loadPrintCV}
          onClick={handlePrintPDF}
        >
          <ActionIcon name="download" size={17} />
          <span>{printBusy ? t("print.preparing", lang) : t("nav.cv", lang)}</span>
        </button>
      </LiquidGlassSurface>

      {/* ============================== CINEMA MODAL ============================== */}
      <AnimatePresence>
        {cinemaState ? (
          <motion.div
            key="cinema-overlay"
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cinema-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                playModalClose();
                setCinemaState(null);
              }
            }}
          >
            <motion.div
              className="modal__panel"
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
            >
              <div className="modal__bar">
                <span className="mono">{t("modal.nowPlaying", lang)}</span>
                <button
                  className="modal-close-pill"
                  type="button"
                  data-cursor="Close"
                  aria-label={t("modal.close", lang)}
                  onClick={() => {
                    playModalClose();
                    setCinemaState(null);
                  }}
                >
                  <span>{t("modal.close", lang)}</span>
                  <ActionIcon name="x" size={16} />
                </button>
              </div>
              <div className="cinema__player" id="cinema-player">
                {currentCinemaVideo?.isDemo ? (
                  <video
                    src={asset("portfolio/videos/docs-formify-demo.mp4")}
                    poster={asset("portfolio/videos/docs-formify-video.webp")}
                    controls
                    playsInline
                    preload="metadata"
                    style={{ width: "100%", height: "100%", objectFit: "contain", background: "#000", display: "block" }}
                  />
                ) : currentCinemaVideo ? (
                  <iframe
                    src={driveEmbed(currentCinemaVideo.driveId)}
                    title={currentCinemaVideo.title[lang]}
                    allow="autoplay; fullscreen; encrypted-media"
                    allowFullScreen
                  />
                ) : null}
              </div>
              <div className="cinema__meta">
                <h3 id="cinema-title">{currentCinemaVideo ? currentCinemaVideo.title[lang] : "Video"}</h3>
                <a
                  className="btn btn--ghost btn--sm"
                  id="cinema-link"
                  href={
                    currentCinemaVideo?.isDemo
                      ? links.docsFormify
                      : currentCinemaVideo
                      ? driveView(currentCinemaVideo.driveId)
                      : "#"
                  }
                  target="_blank"
                  rel="noopener"
                >
                  <span>
                    {currentCinemaVideo?.isDemo ? t("modal.openLive", lang) : t("modal.openDrive", lang)}
                  </span>
                  <ActionIcon name="arrow" size={14} />
                </a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ============================== LIGHTBOX (BOUNDED EXPANDING SHOWCASE BOX) ============================== */}
      <AnimatePresence>
        {lightboxState ? (
          <motion.div
            key="lightbox-overlay"
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                playModalClose();
                setLightboxState(null);
              }
            }}
          >
            <motion.div
              className="lightbox__panel lightbox__panel--card"
              initial={{ opacity: 0, scale: 0.84, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 14 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
            >
              <div className="lightbox__bar">
                <span className="mono lightbox__counter" id="lightbox-counter">
                  {`${lightboxState.index + 1} / ${lightboxState.items.length}`}
                </span>
                <button
                  className="modal-close-pill"
                  type="button"
                  data-cursor="Close"
                  aria-label={t("modal.close", lang)}
                  onClick={() => {
                    playModalClose();
                    setLightboxState(null);
                  }}
                >
                  <span>{t("modal.close", lang)}</span>
                  <ActionIcon name="x" size={16} />
                </button>
              </div>
              <div
                className="lightbox__stage"
                id="lightbox-stage"
                onPointerDown={(e) => {
                  dragStartXRef.current = e.clientX;
                }}
                onPointerUp={(e) => {
                  if (dragStartXRef.current === null || !lightboxState) return;
                  const diff = e.clientX - dragStartXRef.current;
                  dragStartXRef.current = null;
                  if (Math.abs(diff) > 42) {
                    setLightboxState((prev) =>
                      prev
                        ? {
                            ...prev,
                            index:
                              diff < 0
                                ? (prev.index + 1) % prev.items.length
                                : (prev.index - 1 + prev.items.length) % prev.items.length,
                          }
                        : null
                    );
                  }
                }}
              >
                <button
                  className="lightbox__nav lightbox__nav--prev"
                  type="button"
                  data-cursor="Prev"
                  aria-label={t("modal.prev", lang)}
                  onClick={() => {
                    playSwitch();
                    setLightboxState((prev) =>
                      prev
                        ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }
                        : null
                    );
                  }}
                >
                  <ActionIcon name="chevronLeft" size={20} />
                </button>
                {currentLightboxItem ? (
                  <motion.img
                    key={currentLightboxItem.image}
                    id="lightbox-img"
                    src={asset(currentLightboxItem.image)}
                    alt={`${currentLightboxItem.title[lang]} — Ved Mangukiya`}
                    width="1200"
                    height="1200"
                    decoding="async"
                    initial={{ opacity: 0.4, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.22 }}
                  />
                ) : null}
                <button
                  className="lightbox__nav lightbox__nav--next"
                  type="button"
                  data-cursor="Next"
                  aria-label={t("modal.next", lang)}
                  onClick={() => {
                    playSwitch();
                    setLightboxState((prev) =>
                      prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
                    );
                  }}
                >
                  <ActionIcon name="chevronRight" size={20} />
                </button>
              </div>
              <div className="lightbox__meta">
                <div>
                  <p className="kicker" id="lightbox-cat">
                    {lightboxState?.type === "posts"
                      ? currentLightboxItem?.category[lang]
                      : "Docs Formify"}
                  </p>
                  <h3 id="lightbox-title">{currentLightboxItem?.title[lang] || ""}</h3>
                  <p className="lightbox__desc" id="lightbox-desc">
                    {lightboxState?.type === "posts"
                      ? currentLightboxItem?.summary[lang]
                      : t("projects.docs.desc", lang)}
                  </p>
                </div>
                <a
                  className="btn btn--primary btn--sm"
                  id="lightbox-link"
                  href={
                    lightboxState?.type === "posts" && currentLightboxItem
                      ? driveView(currentLightboxItem.driveId)
                      : links.docsFormify
                  }
                  target="_blank"
                  rel="noopener"
                >
                  <span id="lightbox-link-label">
                    {lightboxState?.type === "posts"
                      ? t("modal.openOriginal", lang)
                      : t("modal.openLive", lang)}
                  </span>
                  <ActionIcon name="arrow" size={14} />
                </a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={`toast ${toastMsg ? "is-visible" : ""}`} id="toast" role="status" aria-live="polite">
        {toastMsg}
      </div>

      <Suspense fallback={null}>
        <PrintCV lang={lang} />
      </Suspense>
    </MotionConfig>
  );
}

````

### File: `src/styles/main.css` (5943 lines, 120914 bytes)

````css
/* ============================================================
   TOKENS
   ============================================================ */
:root {
  color-scheme: light;
  --bg: #f9f3e7;
  --bg-deep: #f2ead9;
  --surface: #fffdf8;
  --surface-2: #faf4e8;
  --surface-3: #efe6d3;
  --line: rgba(52, 41, 28, 0.13);
  --line-strong: rgba(52, 41, 28, 0.24);
  --text: #1c1917;
  --text-soft: #44403c;
  --muted: #675e54;
  --accent: #1d4ed8;
  --accent-hover: #1e40af;
  --accent-2: #b45309;
  --ink-coral: #c2410c;
  --ink-emerald: #15803d;
  --ink-amber: #b45309;
  --ink-violet: #7c3aed;
  --ink-teal: #0f766e;
  --accent-glow: rgba(29, 78, 216, 0.18);
  --ok: #059669;
  --warn: #d97706;
  --font-sans: "Plus Jakarta Sans", "Noto Sans Gujarati", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-editorial: "Newsreader", "Instrument Serif", "Noto Sans Gujarati", Georgia, serif;
  --font-display: "Fraunces", "Newsreader", "Noto Sans Gujarati", Georgia, serif;
  --font-hand: "Caveat", cursive;
  --font-mono: "JetBrains Mono", "Noto Sans Gujarati", ui-monospace, "SFMono-Regular", Consolas, monospace;
  --maxw: 1140px;
  --gutter: clamp(18px, 4.5vw, 32px);
  --header-h: 68px;
  --radius: 18px;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --on-accent: #ffffff;
  --skeleton-a: #f1f5f9;
  --skeleton-b: #f8fafc;
  --spotlight: rgba(37, 99, 235, 0.07);
  --card-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 10px 28px -16px rgba(15, 23, 42, 0.09);
  --card-shadow-hover: 0 4px 10px rgba(15, 23, 42, 0.05), 0 20px 44px -18px rgba(37, 99, 235, 0.14);
}

/* ============================================================
   BASE
   ============================================================ */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  scroll-padding-top: calc(var(--header-h) + 16px);
  -webkit-text-size-adjust: 100%;
  overflow-x: clip;
}

html:not(.lenis) {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-height: 100dvh;
  overflow-x: clip;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 16px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* ============================================================
   INTERACTIVE TEXTURED BACKGROUND (GPU-composited, zero-lag)
   ============================================================ */
.bg-stage {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background:
    radial-gradient(64% 52% at 12% 10%, rgba(251, 191, 36, 0.22), transparent 68%),
    radial-gradient(56% 52% at 88% 16%, rgba(251, 146, 60, 0.18), transparent 68%),
    radial-gradient(60% 50% at 72% 84%, rgba(29, 78, 216, 0.11), transparent 68%),
    radial-gradient(ellipse at center, transparent 58%, rgba(168, 139, 98, 0.2) 100%),
    linear-gradient(180deg, #f8f2e6 0%, #fffdf8 52%, #f4ebd8 100%);
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(52, 41, 28, 0.085) 0.85px, transparent 0.85px);
  background-size: 20px 20px;
  background-position: 0 0;
}

.bg-noise {
  position: absolute;
  inset: 0;
  opacity: 0.036;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-repeat: repeat;
}

.bg-orb {
  position: absolute;
  border-radius: 50%;
  will-change: transform;
  pointer-events: none;
}

.bg-orb--one {
  top: -140px;
  right: -120px;
  width: clamp(340px, 52vw, 700px);
  height: clamp(340px, 52vw, 700px);
  background: radial-gradient(circle at center, rgba(37, 99, 235, 0.09) 0%, rgba(59, 130, 246, 0.03) 45%, transparent 72%);
}

.bg-orb--two {
  bottom: -160px;
  left: -140px;
  width: clamp(300px, 46vw, 620px);
  height: clamp(300px, 46vw, 620px);
  background: radial-gradient(circle at center, rgba(79, 70, 229, 0.075) 0%, rgba(14, 165, 233, 0.025) 45%, transparent 72%);
}

img,
svg {
  max-width: 100%;
}

img {
  height: auto;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font: inherit;
  color: inherit;
  cursor: pointer;
}

::selection {
  background: rgba(37, 99, 235, 0.16);
  color: #0f172a;
}

:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 4px;
  border-radius: 6px;
}

h1,
h2,
h3,
h4,
p,
ul,
ol,
dl,
dd,
figure {
  margin: 0;
  padding: 0;
}

ul,
ol {
  list-style: none;
}

h1,
h2,
h3,
h4 {
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.15;
  text-wrap: balance;
}

/* Lenis lives only on fine pointers */
html.lenis,
html.lenis body {
  height: auto;
}
.lenis.lenis-smooth {
  scroll-behavior: auto !important;
}
.lenis.lenis-smooth [data-lenis-prevent] {
  overscroll-behavior: contain;
}
.lenis.lenis-stopped {
  overflow: hidden;
}
html.modal-open,
html.modal-open body {
  overflow: hidden;
}
.lenis.lenis-scrolling iframe {
  pointer-events: none;
}

/* ============================================================
   LAYOUT PRIMITIVES
   ============================================================ */
.container {
  width: 100%;
  max-width: var(--maxw);
  margin-inline: auto;
  padding-inline: var(--gutter);
}

.section {
  position: relative;
  padding-block: clamp(56px, 8vw, 100px);
}

.section--alt {
  background: linear-gradient(180deg, rgba(248, 250, 252, 0.72) 0%, rgba(255, 255, 255, 0.45) 100%);
  border-block: 1px solid var(--line);
}

.mono {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 500;
}

.muted {
  color: var(--muted);
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent);
  font-weight: 500;
}

.eyebrow::before {
  content: "";
  width: 22px;
  height: 1.5px;
  flex: none;
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  transform-origin: left center;
  transition: transform 0.6s var(--ease);
}

.section__head {
  margin-bottom: clamp(24px, 4vw, 38px);
}

.section__headrow {
  display: grid;
  gap: 12px;
  margin-top: 14px;
}

.section__headrow h2 {
  font-size: clamp(1.75rem, 3.8vw, 2.65rem);
  line-height: 1.06;
  letter-spacing: -0.03em;
  position: relative;
  display: inline-block;
}

.section__sub {
  color: var(--muted);
  font-size: 14.5px;
  line-height: 1.7;
  max-width: 48ch;
}

@media (min-width: 900px) {
  .section__headrow {
    grid-template-columns: minmax(0, 1fr) minmax(280px, 380px);
    align-items: end;
    gap: 40px;
  }
  .section__sub {
    justify-self: end;
  }
}

/* ============================================================
   BUTTONS / CHIPS
   ============================================================ */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 50px;
  padding: 0 24px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.15;
  text-align: center;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 0.2s var(--ease),
    background-color 0.2s var(--ease),
    border-color 0.2s var(--ease),
    color 0.2s var(--ease),
    box-shadow 0.2s var(--ease);
}

.btn svg,
.btn i {
  width: 18px;
  height: 18px;
  flex: none;
}

.btn--primary {
  background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
  color: var(--on-accent);
  box-shadow: 0 8px 22px -10px rgba(37, 99, 235, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.24);
}

@media (hover: hover) {
  .btn--primary:hover {
    background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%);
    transform: translateY(-2px);
    box-shadow: 0 14px 28px -10px rgba(37, 99, 235, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.28);
  }
}

.btn--ghost {
  border-color: var(--line-strong);
  background: #ffffff;
  color: var(--text);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.btn--text {
  padding-inline: 6px;
  min-height: 44px;
  background: none;
  color: var(--text);
  text-decoration: underline;
  text-decoration-color: rgba(15, 23, 42, 0.25);
  text-underline-offset: 5px;
  text-decoration-thickness: 1.5px;
}

.btn--sm {
  min-height: 44px;
  padding-inline: 16px;
  font-size: 13px;
}

.btn--block {
  width: 100%;
}

@media (hover: hover) {
  .btn--ghost:hover {
    border-color: rgba(37, 99, 235, 0.35);
    background: var(--surface-2);
    transform: translateY(-1px);
    box-shadow: 0 6px 16px -8px rgba(15, 23, 42, 0.14);
  }
  .btn--text:hover {
    color: var(--accent);
    text-decoration-color: var(--accent);
  }
}

.btn:active {
  transform: translateY(0) scale(0.98);
}

.icon-btn {
  display: inline-grid;
  place-items: center;
  width: 48px;
  height: 48px;
  min-width: 48px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--text);
  -webkit-tap-highlight-color: transparent;
  transition: 
    background-color 0.2s var(--ease), 
    border-color 0.2s var(--ease),
    transform 0.2s var(--ease);
}
.icon-btn svg,
.icon-btn i {
  width: 20px;
  height: 20px;
}
.icon-btn:active {
  transform: scale(0.95);
}
@media (hover: hover) {
  .icon-btn:hover {
    background: var(--surface-2);
    border-color: var(--line-strong);
    transform: scale(1.05);
  }
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-soft);
  white-space: nowrap;
}

.chip--live {
  border-color: rgba(5, 150, 105, 0.25);
  background: #ecfdf5;
  color: #047857;
}

.chip__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ok);
  box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.14);
}

.skip-link {
  position: fixed;
  top: 10px;
  left: 10px;
  z-index: 200;
  padding: 10px 16px;
  border-radius: 8px;
  background: var(--text);
  color: var(--bg);
  font-weight: 700;
  transform: translateY(-160%);
  transition: transform 0.18s var(--ease);
}
.skip-link:focus {
  transform: translateY(0);
}

/* ============================================================
   HEADER & OPTICAL LIQUID GLASS
   ============================================================ */
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  padding-top: env(safe-area-inset-top);
  border-bottom: 1px solid rgba(52, 41, 28, 0.11);
  box-shadow:
    inset 0 -1px 0 rgba(255, 253, 248, 0.9),
    0 8px 28px -20px rgba(28, 25, 23, 0.14);
  transition: transform 0.28s var(--ease);
}

.site-header--hidden {
  transform: translateY(-108%);
}

.header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: var(--header-h);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  min-width: 44px;
  flex: none;
}

.brand__mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid rgba(37, 99, 235, 0.25);
  border-radius: 11px;
  background: linear-gradient(155deg, rgba(37, 99, 235, 0.09), rgba(79, 70, 229, 0.06));
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 2px 8px -4px rgba(37, 99, 235, 0.22);
}

.brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}
.brand__text strong {
  font-size: 14px;
  letter-spacing: -0.01em;
}
.brand__text span {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}

.nav {
  display: none;
  align-items: center;
  gap: 26px;
}
.nav a {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding-inline: 3px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  transition: color 0.18s var(--ease);
}
.nav a::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 10px;
  width: 0;
  height: 1px;
  background: var(--accent);
  transition: width 0.2s var(--ease);
}
.nav a:hover,
.nav a.is-active {
  color: var(--text);
}
.nav a.is-active::after,
.nav a:hover::after {
  width: 100%;
}

.header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.lang {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface-3);
}

.lang__btn {
  min-height: 44px;
  min-width: 44px;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1;
  transition: background-color 0.18s var(--ease), color 0.18s var(--ease);
}
.lang__btn[lang="gu"] {
  font-size: 12px;
}
.lang__btn.is-active {
  background: var(--text);
  color: var(--bg);
}

@media (max-width: 359px) {
  .brand__text {
    display: none;
  }
}
@media (max-width: 640px) {
  .js-print .btn__label {
    display: none;
  }
  .js-print.btn {
    width: 44px;
    padding: 0;
    min-height: 44px;
  }
  .header__actions .js-print {
    border-radius: 999px;
  }
}
@media (min-width: 960px) {
  .nav {
    display: flex;
  }
}

/* ============================================================
   HERO
   ============================================================ */
/* Animated gradient shimmer on the hero name */
@keyframes shimmer {
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
}

/* Typewriter cursor blink */
@keyframes blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0; }
}

/* Line draw — for the role rule */
@keyframes drawLine {
  from { width: 0; opacity: 0; }
  to   { opacity: 1; }
}

/* Fade-up used by JS-less fallback */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
.hero {
  position: relative;
  padding-block: clamp(26px, 5vw, 60px) clamp(30px, 5vw, 54px);
}

.hero__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(30px, 5vw, 54px);
  align-items: center;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  width: fit-content;
  max-width: 100%;
  padding: 7px 14px;
  border: 1px solid rgba(5, 150, 105, 0.22);
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  box-shadow: 0 2px 10px -4px rgba(5, 150, 105, 0.16);
}

.badge__dot {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--ok);
  box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.15), 0 0 12px rgba(16, 185, 129, 0.4);
  animation: badgePulse 2.4s ease-in-out infinite;
}

@keyframes badgePulse {
  0%, 100% { 
    opacity: 1; 
    transform: scale(1);
  }
  50% { 
    opacity: 0.6;
    transform: scale(1.2);
  }
}

.hero__name {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 0.24em;
  row-gap: 0.02em;
  margin-top: 20px;
  padding-bottom: 0.1em;
  margin-bottom: -0.1em;
  font-size: clamp(2.65rem, 8.2vw, 5.2rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.045em;
  color: var(--text);
  /* Warm archival ink shimmer sweep on load */
  background: linear-gradient(
    105deg,
    #1c1917 18%,
    #1d4ed8 42%,
    #c2410c 58%,
    #1c1917 82%
  );
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shimmer 3.5s linear 0.4s 1 forwards;
}
.hero__name-last {
  font-size: 1.03em;
  line-height: inherit;
  -webkit-text-fill-color: inherit;
}
.hero__name .dot {
  -webkit-text-fill-color: var(--accent);
}

.hero__role {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 20px;
  max-width: 54ch;
  font-size: clamp(13px, 1.7vw, 15px);
  font-weight: 600;
  line-height: 1.5;
  color: var(--text-soft);
}

.hero__role-rule {
  width: 22px;
  height: 2px;
  flex: none;
  margin-top: 9px;
  background: var(--accent);
  animation: drawLine 0.6s var(--ease) 0.8s both;
}

/* Typewriter cursor after the role line */
.hero__role::after {
  content: "";
  display: inline-block;
  width: 2px;
  height: 1em;
  background: var(--accent);
  margin-left: 4px;
  vertical-align: middle;
  border-radius: 1px;
  animation: blink 1.1s step-end 1.2s 4;
  opacity: 0;
}

.hero__lead {
  margin-top: 16px;
  max-width: 56ch;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.75;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 24px;
}

@media (max-width: 479px) {
  .hero__actions {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 10px;
  }
  .hero__actions .btn--primary {
    grid-column: 1 / -1;
    width: 100%;
  }
  .hero__actions .btn--ghost {
    width: 100%;
  }
}

/* ID card */
.idcard {
  position: relative;
  overflow: hidden;
  padding: clamp(18px, 3vw, 24px);
  border: 1px solid var(--line);
  border-radius: 22px;
  background: #ffffff;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 24px 56px -28px rgba(15, 23, 42, 0.14);
  transition: border-color 0.35s var(--ease), box-shadow 0.35s var(--ease), transform 0.35s var(--ease);
}

.idcard:hover {
  border-color: rgba(37, 99, 235, 0.24);
  box-shadow:
    0 4px 12px rgba(15, 23, 42, 0.05),
    0 32px 64px -26px rgba(37, 99, 235, 0.16);
}

.idcard::before {
  content: "";
  position: absolute;
  top: -40%;
  right: -30%;
  width: 70%;
  height: 90%;
  pointer-events: none;
  background: radial-gradient(closest-side, rgba(37, 99, 235, 0.06), transparent);
}

.idcard::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  pointer-events: none;
  background: linear-gradient(90deg, transparent 5%, #2563eb 35%, #4f46e5 65%, transparent 95%);
}

.idcard__top {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: var(--muted);
  font-size: 10px;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 10px;
  border: 1px solid rgba(5, 150, 105, 0.22);
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}

.status__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ok);
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
  animation: pulse 2.4s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { 
    opacity: 1; 
    transform: scale(1);
  }
  50% { 
    opacity: 0.6; 
    transform: scale(1.15);
  }
}

.idcard__person {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding-bottom: 15px;
  border-bottom: 1px dashed var(--line);
}

.idcard__monogram {
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  flex: none;
  border: 1px solid rgba(37, 99, 235, 0.22);
  border-radius: 14px;
  background: linear-gradient(155deg, rgba(37, 99, 235, 0.09), rgba(79, 70, 229, 0.06));
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 4px 12px -6px rgba(37, 99, 235, 0.25);
}

.idcard__person-text {
  display: flex;
  flex-direction: column;
  line-height: 1.35;
  min-width: 0;
}
.idcard__person-text strong {
  font-size: 15px;
}
.idcard__person-text span {
  font-size: 11.5px;
  color: var(--muted);
}

.idcard__rows {
  display: grid;
  gap: 9px;
  margin-top: 14px;
}

.idcard__rows > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
}

.idcard__rows dt {
  color: var(--muted);
  flex: none;
}

.idcard__rows dd {
  text-align: right;
  font-weight: 600;
  color: var(--text-soft);
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.idcard__metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  margin-top: 16px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--line);
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 13px 11px;
  background: #f8fafc;
}

.metric__num {
  display: flex;
  align-items: flex-end;
  min-height: 28px;
  font-family: var(--font-mono);
  font-size: clamp(20px, 4vw, 25px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: var(--text);
}

.metric__num--word {
  font-size: clamp(20px, 3.6vw, 22px);
  font-weight: 700;
  letter-spacing: 0.06em;
}

.metric__plus {
  color: var(--accent);
}

.metric__label {
  font-size: 9.5px;
  line-height: 1.35;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
}

.idcard__note {
  position: relative;
  margin-top: 12px;
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--muted);
}

.ai-strip__label {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent);
  font-weight: 600;
}

@media (min-width: 980px) {
  .hero__grid {
    grid-template-columns: 1.06fr 0.94fr;
  }
}

/* ============================================================
   TABS
   ============================================================ */
.tabs {
  position: relative;
  display: flex;
  gap: 5px;
  width: 100%;
  margin-bottom: 24px;
  padding: 5px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface-3);
}

.tabs__pill {
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 0;
  z-index: 0;
  width: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
  box-shadow: 0 6px 16px -6px rgba(37, 99, 235, 0.45);
  opacity: 0;
  will-change: transform;
}
.tabs.is-pill-ready .tabs__pill {
  opacity: 1;
  transition:
    transform 0.35s var(--ease),
    width 0.35s var(--ease);
}

.tab {
  position: relative;
  z-index: 1;
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.2;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 0.2s var(--ease),
    color 0.2s var(--ease),
    transform 0.18s var(--ease);
}

.tab i,
.tab svg {
  display: none;
  width: 17px;
  height: 17px;
}

.tab__count {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  transition: all 0.2s var(--ease);
}

.tab.is-active {
  background: transparent;
  color: var(--on-accent);
}

.tab.is-active .tab__count {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.tab:active {
  transform: scale(0.96);
}

@media (hover: hover) {
  .tab:not(.is-active):hover {
    color: var(--text);
  }
}

@media (min-width: 560px) {
  .tab i,
  .tab svg {
    display: inline-block;
  }
}

@media (min-width: 640px) {
  .tabs {
    width: auto;
    display: inline-flex;
  }
  .tab {
    flex: none;
    padding-inline: 18px;
    font-size: 12.5px;
  }
}

/* ============================================================
   VIDEO CARDS
   ============================================================ */
.video-grid {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min(74vw, 258px);
  gap: 14px;
  overflow-x: auto;
  padding: 4px var(--gutter) 14px;
  margin-inline: calc(var(--gutter) * -1);
  scroll-padding-inline: var(--gutter);
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
}
.video-grid::-webkit-scrollbar {
  display: none;
}

.video-card {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: #ffffff;
  box-shadow: var(--card-shadow);
  scroll-snap-align: start;
  transition: border-color 0.25s var(--ease), box-shadow 0.25s var(--ease), transform 0.25s var(--ease);
  -webkit-tap-highlight-color: transparent;
}

.video-media {
  width: 100%;
  min-width: 0;
  flex: none;
}

.video-player-box {
  position: relative;
  width: 100%;
  aspect-ratio: 9 / 16;
  overflow: hidden;
  border-radius: 14px;
  background: #0f172a;
}

.video-player-box img.poster {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  transition: transform 0.45s var(--ease), opacity 0.3s ease;
}

.video-player-box .scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.14) 0%, transparent 32%, transparent 70%, rgba(15, 23, 42, 0.38) 100%);
  pointer-events: none;
}

.video-player-box iframe {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  min-width: 0;
  min-height: 0;
  border: 0;
  display: block;
  background: #000;
  opacity: 0;
  transition: opacity 0.32s var(--ease);
}

.video-player-box.is-frame-ready iframe {
  opacity: 1;
}

.video-player-box.is-frame-ready img.poster,
.video-player-box.is-frame-ready .scrim {
  opacity: 0;
  pointer-events: none;
}

.video-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  padding: 2px 4px 4px;
}

.video-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.video-cat {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent);
  font-weight: 600;
  line-height: 1.4;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.video-duration-pill {
  flex: none;
  padding: 2px 7px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--text-soft);
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.video-title {
  margin-top: 6px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.32;
  letter-spacing: -0.015em;
  color: var(--text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.video-client {
  margin-top: 3px;
  font-size: 11px;
  color: var(--muted);
  line-height: 1.4;
}

.video-summary {
  margin-top: 8px;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.video-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
}

.mini-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--text-soft);
  font-size: 11.5px;
  font-weight: 600;
  transition: background-color 0.18s var(--ease), border-color 0.18s var(--ease), color 0.18s var(--ease), transform 0.18s var(--ease);
}
.mini-btn i,
.mini-btn svg {
  width: 15px;
  height: 15px;
  flex: none;
}
.mini-btn span {
  display: inline;
}
@media (hover: hover) {
  .mini-btn:hover {
    border-color: rgba(37, 99, 235, 0.35);
    background: #eff6ff;
    color: var(--accent);
  }
}

.video-drive-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 44px;
  padding-inline: 4px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
}
.video-drive-link i,
.video-drive-link svg {
  width: 14px;
  height: 14px;
  flex: none;
}
@media (hover: hover) {
  .video-drive-link:hover {
    color: var(--accent-hover);
  }
}

/* Playing state at card level */
.video-card.is-active {
  border-color: rgba(37, 99, 235, 0.45);
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12), var(--card-shadow-hover);
}

/* Mobile carousel dots + hint */
.video-carousel-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 6px;
}
.video-dots {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.video-dots span {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--line-strong);
  transition: width 0.25s var(--ease), background-color 0.25s var(--ease);
}
.video-dots span.is-on {
  width: 20px;
  background: var(--accent);
}
.video-swipe-hint {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

@media (min-width: 640px) {
  .video-grid {
    grid-auto-flow: row;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-columns: auto;
    gap: 18px;
    overflow: visible;
    padding: 0;
    margin-inline: 0;
  }
  .video-card {
    padding: 11px;
  }
  .video-body {
    padding: 4px 5px 4px;
  }
  .video-carousel-meta {
    display: none;
  }
}

@media (min-width: 1024px) {
  .video-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
  }
  .video-card {
    padding: 12px;
  }
  .video-body {
    padding: 4px 6px 4px;
  }
  .video-title {
    font-size: 15.5px;
  }
}

@media (hover: hover) {
  .video-card:hover {
    border-color: rgba(37, 99, 235, 0.28);
    box-shadow: var(--card-shadow-hover);
    transform: translateY(-3px);
  }
  .video-card:hover .poster,
  .video-card:hover .video-player-box img.poster {
    transform: scale(1.025);
  }
}

@media (prefers-reduced-motion: reduce) {
  .video-player-box img.poster {
    transition: none !important;
  }
}

/* ============================================================
   MEDIA LOADING (React SmartImage — zero 2.8s delay, zero infinite loops)
   ============================================================ */
.media-frame {
  position: relative;
  width: 100%;
  height: 100%;
}

.media-frame.is-loading {
  background: linear-gradient(100deg, var(--surface-3) 18%, var(--surface) 38%, var(--surface-3) 58%);
  background-size: 220% 100%;
  animation: media-shimmer 1.25s linear infinite;
}

.media-frame.is-loaded {
  animation: none;
  background: transparent;
}

@keyframes media-shimmer {
  from {
    background-position: 120% 0;
  }
  to {
    background-position: -120% 0;
  }
}

.is-img-loading {
  opacity: 0;
}

.is-img-ready {
  opacity: 1;
  transition: opacity 0.28s var(--ease);
}

.video-player-box.is-failed::after,
.post-card__media.is-failed::after,
.screen__btn.is-failed::after {
  content: attr(data-fallback-label);
  position: absolute;
  inset: 0;
  z-index: 3;
  display: grid;
  place-items: center;
  padding: 14px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 11.5px;
  line-height: 1.4;
  text-align: center;
}

/* ============================================================
   POSTS
   ============================================================ */
.post-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.post-card {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #ffffff;
  box-shadow: var(--card-shadow);
  transition: border-color 0.25s var(--ease), box-shadow 0.25s var(--ease), transform 0.25s var(--ease);
  -webkit-tap-highlight-color: transparent;
  cursor: pointer;
}

.post-card:active {
  transform: scale(0.97);
}

.post-card__media {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  padding: 0;
  border: 0;
  overflow: hidden;
  background: var(--surface-3);
}

.post-card__media img {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.45s var(--ease);
}

.post-card__media.is-contain {
  background: #f8fafc;
}
.post-card__media.is-contain img {
  object-fit: contain;
  padding: 6px;
}
.post-card__media:active img {
  transform: scale(0.99);
}

.post-card__zoom {
  position: absolute;
  right: 10px;
  bottom: 10px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(6px);
  color: var(--text);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
  opacity: 0;
  transition: all 0.2s var(--ease);
}
.post-card__zoom svg {
  width: 16px;
  height: 16px;
}

.post-card__body {
  padding: 9px 10px 11px;
}

.post-card__cat {
  font-family: var(--font-mono);
  font-size: 8px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--accent);
  line-height: 1.4;
}

.post-card__title {
  margin-top: 3px;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.005em;
  color: var(--text-soft);
}

@media (hover: hover) {
  .post-card:hover .post-card__media img {
    transform: scale(1.05);
  }
  .post-card:hover .post-card__zoom {
    opacity: 1;
    transform: scale(1.08);
  }
  .post-card:hover {
    border-color: rgba(37, 99, 235, 0.28);
    box-shadow: var(--card-shadow-hover);
    transform: translateY(-2px);
  }
}

@media (hover: none) {
  .post-card__zoom {
    opacity: 0.9;
  }
}

@media (min-width: 480px) {
  .post-card__title {
    font-size: 13.5px;
  }
  .post-card__cat {
    font-size: 8.5px;
  }
}

@media (min-width: 640px) {
  .post-grid {
    gap: 16px;
  }
  .post-card__body {
    padding: 11px 13px 13px;
  }
}

@media (min-width: 900px) {
  .post-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
  }
  .post-card__title {
    font-size: 14.5px;
  }
}

/* ============================================================
   SKILLS
   ============================================================ */
.skills-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

.skill-card {
  position: relative;
  overflow: hidden;
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: #ffffff;
  box-shadow: var(--card-shadow);
  transform-style: preserve-3d;
  transition: border-color 0.25s var(--ease), box-shadow 0.25s var(--ease), transform 0.25s var(--ease);
}

.skill-card:hover {
  border-color: rgba(37, 99, 235, 0.28);
  box-shadow: var(--card-shadow-hover);
  transform: translateY(-3px);
}

.skill-card__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(37, 99, 235, 0.08);
  border: 1px solid rgba(37, 99, 235, 0.16);
  color: var(--accent);
  margin-bottom: 14px;
  transition: transform 0.3s var(--ease-bounce), background 0.3s var(--ease);
}
.skill-card__icon svg,
.skill-card__icon i {
  width: 20px;
  height: 20px;
}
.skill-card:hover .skill-card__icon {
  transform: scale(1.12) rotate(-5deg);
  background: rgba(37, 99, 235, 0.14);
}

.skill-card h3 {
  font-size: 16px;
  line-height: 1.35;
  padding-right: 36px;
}

.skill-card__index {
  position: absolute;
  top: 20px;
  right: 20px;
  font-family: var(--font-mono);
  font-size: 10px;
  color: #94a3b8;
}

.skill-list {
  display: grid;
  gap: 9px;
  margin-top: 14px;
}

.skill-list li {
  position: relative;
  padding-left: 15px;
  font-size: 12.8px;
  line-height: 1.6;
  color: var(--text-soft);
}

.skill-list li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.62em;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.8;
}

@media (min-width: 720px) {
  .skills-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }
  .skill-card {
    padding: 22px;
  }
  .skill-card h3 {
    font-size: 17px;
  }
  .skill-list li {
    font-size: 13.3px;
  }
}

/* ============================================================
   PROJECTS
   ============================================================ */
.docs-card {
  display: grid;
  gap: 24px;
  padding: clamp(18px, 3vw, 28px);
  border: 1px solid var(--line);
  border-radius: 22px;
  background:
    radial-gradient(90% 120% at 100% 0%, rgba(37, 99, 235, 0.05), transparent 58%),
    #ffffff;
  box-shadow: var(--card-shadow);
  transition: border-color 0.25s var(--ease), box-shadow 0.25s var(--ease);
}

.docs-card__kicker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  color: var(--muted);
  font-size: 9.5px;
}

.docs-card__title {
  font-size: clamp(1.65rem, 3vw, 2.15rem);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.05;
}

.docs-card__desc {
  margin-top: 10px;
  max-width: 52ch;
  font-size: 14px;
  line-height: 1.7;
  color: var(--muted);
}

.feature-list {
  display: grid;
  gap: 8px;
  margin-top: 16px;
}

.feature-list li {
  display: grid;
  grid-template-columns: 17px 1fr;
  gap: 9px;
  align-items: start;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-soft);
}
.feature-list svg {
  width: 15px;
  height: 15px;
  margin-top: 3px;
  color: var(--accent);
}

.docs-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

@media (max-width: 479px) {
  .docs-card__actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .docs-card__actions .btn {
    padding-inline: 12px;
    font-size: 13.5px;
  }
}

.browser {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-3);
  box-shadow: 0 20px 50px -28px rgba(15, 23, 42, 0.18);
}

.browser__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 34px;
  padding: 0 11px;
  border-bottom: 1px solid var(--line);
  background: #f8fafc;
}

.browser__dots {
  display: flex;
  gap: 5px;
  flex: none;
}
.browser__dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #cbd5e1;
}

.browser__url {
  flex: 1;
  max-width: 240px;
  margin-inline: auto;
  padding: 2px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #ffffff;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 8.5px;
  letter-spacing: 0.02em;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.browser img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 800 / 523;
  object-fit: cover;
  object-position: top center;
}

@media (min-width: 900px) {
  .docs-card {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
    gap: 34px;
    align-items: center;
  }
}

.screens-block {
  margin-top: clamp(24px, 3.5vw, 34px);
}

.screens-block__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.screens-block__head h3 {
  font-size: 14.5px;
  font-weight: 700;
}
.screens-block__hint {
  font-size: 9px;
  color: var(--muted);
  white-space: nowrap;
}

.screens {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 80%;
  gap: 12px;
  overflow-x: auto;
  margin-inline: calc(var(--gutter) * -1);
  padding: 2px var(--gutter) 8px;
  scroll-padding-inline: var(--gutter);
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
}
.screens::-webkit-scrollbar {
  display: none;
}

.screen {
  scroll-snap-align: start;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-3);
  box-shadow: var(--card-shadow);
  transition: border-color 0.25s var(--ease), transform 0.25s var(--ease), box-shadow 0.25s var(--ease);
}

.screen__btn {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
}

.screen img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10.5;
  object-fit: cover;
  object-position: top center;
  transition: opacity 0.25s var(--ease);
}

@media (hover: hover) {
  .screen:hover img {
    opacity: 0.9;
  }
}

@media (min-width: 900px) {
  .screens {
    grid-auto-flow: row;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-auto-columns: auto;
    gap: 16px;
    overflow: visible;
    margin-inline: 0;
    padding: 0;
  }
  .screens-block__hint {
    display: none;
  }
}

.project-card {
  position: relative;
  overflow: hidden;
  display: grid;
  gap: 14px;
  margin-top: 18px;
  padding: clamp(18px, 2.6vw, 24px);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: #ffffff;
  box-shadow: var(--card-shadow);
  transition: border-color 0.25s var(--ease), box-shadow 0.25s var(--ease);
}

.project-card__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid rgba(79, 70, 229, 0.22);
  border-radius: 12px;
  background: rgba(79, 70, 229, 0.07);
  color: var(--accent-2);
}
.project-card__icon svg {
  width: 20px;
  height: 20px;
}

.project-card__body h3 {
  font-size: 17px;
  line-height: 1.3;
}
.project-card__body p {
  margin-top: 6px;
  max-width: 62ch;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--muted);
}

.project-card__list {
  display: grid;
  gap: 7px;
  margin-top: 12px;
}

.project-card__list li {
  display: grid;
  grid-template-columns: 17px 1fr;
  gap: 8px;
  font-size: 12.8px;
  line-height: 1.6;
  color: var(--text-soft);
}
.project-card__list svg {
  width: 14px;
  height: 14px;
  margin-top: 4px;
  color: var(--accent-2);
}

@media (min-width: 760px) {
  .project-card {
    grid-template-columns: 42px 1fr;
    gap: 20px;
    align-items: start;
  }
}

/* ============================================================
   BACKGROUND
   ============================================================ */
.background-grid {
  display: grid;
  gap: 16px;
}

.panel {
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: #ffffff;
  box-shadow: var(--card-shadow);
}

.panel__title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.panel__title svg {
  width: 16px;
  height: 16px;
  color: var(--accent);
}

.timeline-wrap {
  position: relative;
}

.timeline__beam {
  position: absolute;
  left: -0.5px;
  top: 6px;
  bottom: 10px;
  width: 2px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--accent), var(--accent-2), var(--ok));
  transform-origin: top center;
  transform: scaleY(0);
  z-index: 1;
  pointer-events: none;
}

.timeline {
  display: grid;
}

.timeline li {
  position: relative;
  padding: 0 0 20px 20px;
  border-left: 1px solid var(--line);
}
.timeline li:last-child {
  padding-bottom: 0;
  border-left-color: transparent;
}
.timeline li::before {
  content: "";
  position: absolute;
  left: -4.5px;
  top: 5px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1px solid var(--bg);
  background: var(--accent);
}

.timeline h4 {
  font-size: 14px;
  line-height: 1.4;
  letter-spacing: -0.01em;
}
.timeline .detail {
  display: inline-block;
  margin-top: 3px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--accent);
}
.timeline .school {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.55;
  color: var(--muted);
}

.background-side {
  display: grid;
  gap: 16px;
}

.lang-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 11px 0;
  border-bottom: 1px dashed var(--line);
}
.lang-list li:first-child {
  padding-top: 0;
}
.lang-list li:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}
.lang-list strong {
  display: block;
  font-size: 13px;
  font-weight: 600;
}
.lang-list span:not(.lang-tag) {
  display: block;
  font-size: 11px;
  color: var(--muted);
}

.lang-tag {
  flex: none;
  padding: 2px 7px;
  border: 1px solid var(--line);
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--muted);
}

.style-list li {
  position: relative;
  padding: 9px 0 9px 18px;
  font-size: 12.8px;
  line-height: 1.6;
  color: var(--text-soft);
  border-bottom: 1px dashed var(--line);
}
.style-list li:first-child {
  padding-top: 0;
}
.style-list li:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}
.style-list li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.95em;
  width: 8px;
  height: 1px;
  background: var(--accent);
}

@media (min-width: 900px) {
  .background-grid {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: 20px;
    align-items: start;
  }
  .panel {
    padding: 22px;
  }
}

/* ============================================================
   CONTACT
   ============================================================ */
.contact {
  padding-block: clamp(56px, 8vw, 100px);
}

.contact__card {
  position: relative;
  overflow: hidden;
  padding: clamp(22px, 4vw, 44px);
  border: 1px solid var(--line);
  border-radius: 24px;
  background:
    radial-gradient(110% 110% at 88% -10%, rgba(37, 99, 235, 0.055), transparent 55%),
    radial-gradient(80% 100% at 0% 100%, rgba(79, 70, 229, 0.04), transparent 55%),
    #ffffff;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 24px 60px -30px rgba(15, 23, 42, 0.14);
}

.contact__title {
  margin-top: 14px;
  max-width: 22ch;
  font-size: clamp(1.85rem, 4.4vw, 3rem);
  line-height: 1.04;
  letter-spacing: -0.035em;
}

.contact__lead {
  margin-top: 14px;
  max-width: 58ch;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--muted);
}

.contact__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}

@media (max-width: 479px) {
  .contact__actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .contact__actions .btn--primary {
    grid-column: 1 / -1;
    width: 100%;
  }
  .contact__actions .btn--ghost {
    width: 100%;
    padding-inline: 12px;
    font-size: 13px;
  }
}

.contact__details {
  display: grid;
  gap: 16px;
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.contact__details span {
  display: block;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}
.contact__details a,
.contact__details p {
  display: flex;
  align-items: center;
  margin-top: 4px;
  min-height: 44px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  overflow-wrap: anywhere;
  line-height: 1.5;
}
.contact__details a:hover {
  color: var(--accent);
}

.contact__links {
  display: grid;
  gap: 24px;
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}
.contact__links h3 {
  margin-bottom: 12px;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}

.socials {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.social {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #ffffff;
  color: var(--text-soft);
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  transition: border-color 0.18s var(--ease), background-color 0.18s var(--ease), color 0.18s var(--ease), transform 0.18s var(--ease);
}
.social > svg {
  width: 15px;
  height: 15px;
  color: var(--muted);
  flex: none;
}
.social > i,
.social > svg:last-child {
  width: 12px;
  height: 12px;
  color: var(--muted);
  opacity: 0.55;
}
@media (hover: hover) {
  .social:hover {
    border-color: rgba(37, 99, 235, 0.32);
    background: var(--surface-2);
    color: var(--text);
    transform: translateY(-1px);
  }
}

.link-list {
  display: grid;
  gap: 8px;
}

.link-list a {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: #ffffff;
  color: var(--text-soft);
  font-size: 12.5px;
  font-weight: 500;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  transition: border-color 0.18s var(--ease), background-color 0.18s var(--ease), color 0.18s var(--ease), transform 0.18s var(--ease);
}
.link-list a > svg {
  width: 15px;
  height: 15px;
  flex: none;
  color: var(--muted);
}
.link-list a > svg:last-child {
  width: 13px;
  height: 13px;
  margin-left: auto;
  opacity: 0.5;
}
@media (hover: hover) {
  .link-list a:hover {
    border-color: rgba(37, 99, 235, 0.32);
    background: var(--surface-2);
    color: var(--text);
    transform: translateY(-1px);
  }
}

@media (min-width: 720px) {
  .contact__details {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }
}
@media (min-width: 760px) {
  .contact__links {
    grid-template-columns: 1.15fr 0.85fr;
    gap: 32px;
  }
}

/* ============================================================
   FOOTER + MOBILE BAR
   ============================================================ */
.site-footer {
  border-top: 1px solid var(--line);
  padding-block: 22px;
  font-size: 11.5px;
  color: var(--muted);
}

.footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 18px;
}

.mobile-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 45;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
  border-top: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 0.95),
    0 -8px 26px -12px rgba(15, 23, 42, 0.12);
}

.mobile-bar a,
.mobile-bar button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 50px;
  padding: 5px 4px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--muted);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.2;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.18s var(--ease), color 0.18s var(--ease), transform 0.18s var(--ease);
}
.mobile-bar svg {
  width: 20px;
  height: 20px;
}
.mobile-bar a:first-child {
  color: #059669;
}
.mobile-bar a:active,
.mobile-bar button:active {
  background: var(--surface-3);
  color: var(--text);
  transform: scale(0.94);
}

@media (max-width: 767px) {
  .site-footer {
    padding-bottom: calc(80px + env(safe-area-inset-bottom));
  }
}

@media (min-width: 768px) {
  .mobile-bar {
    display: none;
  }
}

/* ============================================================
   MODALS
   ============================================================ */
.modal__panel {
  display: flex;
  flex-direction: column;
  width: min(94vw, 460px);
  height: min(90dvh, 820px);
  overflow: hidden;
  border: 1px solid var(--line-strong);
  border-radius: 16px;
  background: #070b12;
  box-shadow: 0 40px 90px -30px rgba(0, 0, 0, 0.9);
}

.modal__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  height: 48px;
  flex: none;
  padding: 0 4px 0 16px;
  border-bottom: 1px solid var(--line);
  background: #0a111f;
  color: var(--muted);
  font-size: 9px;
}

.cinema__player {
  position: relative;
  flex: 1;
  min-height: 0;
  background: #000;
}
.cinema__player iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.cinema__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex: none;
  padding: 12px 16px calc(14px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--line);
  background: #0a111f;
}
.cinema__meta h3 {
  font-size: 13.5px;
  line-height: 1.35;
  -webkit-line-clamp: 2;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.cinema__meta .btn {
  flex: none;
}

.lightbox__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  flex: none;
  color: var(--muted);
  padding-inline: 2px;
}

.lightbox__stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
}

.lightbox__stage img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
  user-select: none;
  -webkit-user-drag: none;
}

.lightbox__nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: rgba(9, 13, 22, 0.88);
  color: var(--text);
  z-index: 3;
}
.lightbox__nav svg {
  width: 20px;
  height: 20px;
}
.lightbox__nav--prev {
  left: 4px;
}
.lightbox__nav--next {
  right: 4px;
}
@media (hover: hover) {
  .lightbox__nav:hover {
    background: var(--surface-2);
    border-color: rgba(56, 189, 248, 0.4);
  }
}

.lightbox__meta {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: none;
  max-height: 34dvh;
  overflow-y: auto;
  padding: 12px 4px 2px;
}
.lightbox__meta .kicker {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #60a5fa;
}
.lightbox__meta h3 {
  margin-top: 4px;
  font-size: 17px;
  line-height: 1.3;
  color: #f8fafc;
}
.lightbox__desc {
  margin-top: 5px;
  max-width: 62ch;
  font-size: 12.5px;
  line-height: 1.6;
  color: #94a3b8;
}
.lightbox__meta .btn {
  align-self: flex-start;
}

@media (min-width: 720px) {
  .lightbox__meta {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    padding-inline: 8px;
  }
  .lightbox__meta .btn {
    flex: none;
  }
}

/* ============================================================
   TOAST
   ============================================================ */
.toast {
  position: fixed;
  left: 50%;
  bottom: calc(78px + env(safe-area-inset-bottom));
  z-index: 90;
  max-width: min(90vw, 420px);
  padding: 10px 16px;
  border-radius: 999px;
  background: var(--text);
  color: var(--bg);
  font-size: 12.5px;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.4);
  opacity: 0;
  transform: translate(-50%, 12px);
  pointer-events: none;
  transition: opacity 0.2s var(--ease), transform 0.2s var(--ease);
}
.toast.is-visible {
  opacity: 1;
  transform: translate(-50%, 0);
}
@media (min-width: 768px) {
  .toast {
    bottom: 26px;
  }
}

/* ============================================================
   GUJARATI TYPOGRAPHY
   ============================================================ */
html[data-lang="gu"] body {
  font-family: var(--font-sans);
}

html[data-lang="gu"] p,
html[data-lang="gu"] li,
html[data-lang="gu"] dd,
html[data-lang="gu"] .section__sub,
html[data-lang="gu"] .hero__lead,
html[data-lang="gu"] .video-summary,
html[data-lang="gu"] .skill-list li,
html[data-lang="gu"] .timeline .school,
html[data-lang="gu"] .lightbox__desc,
html[data-lang="gu"] .contact__lead {
  line-height: 1.68;
}

html[data-lang="gu"] h1,
html[data-lang="gu"] h2,
html[data-lang="gu"] h3,
html[data-lang="gu"] h4 {
  line-height: 1.4;
  letter-spacing: 0;
  text-wrap: pretty;
}

html[data-lang="gu"] .hero__name {
  line-height: 1.14;
  padding-bottom: 0.12em;
  margin-bottom: -0.12em;
  letter-spacing: -0.03em;
}

html[data-lang="gu"] .eyebrow {
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: none;
}

html[data-lang="gu"] .mono,
html[data-lang="gu"] .video-cat,
html[data-lang="gu"] .post-card__cat {
  font-family: var(--font-sans);
  letter-spacing: 0.01em;
  text-transform: none;
}

/* ============================================================
   UTILITIES
   ============================================================ */
[hidden] {
  display: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .gh-day {
    opacity: 1 !important;
    transform: none !important;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}

/* Screen readers */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* ============================================================
   TACTILE PRESS & LAYER STACK
   ============================================================ */
.skill-card > .skill-card__icon,
.skill-card > h3,
.skill-card > .skill-list,
.video-card > .video-media,
.video-card > .video-body,
.project-card > * {
  position: relative;
  z-index: 1;
}

.tab:active,
.icon-btn:active,
.social:active,
.link-list a:active,
.mini-btn:active,
.video-drive-link:active {
  transform: scale(0.98);
}

@media (hover: hover) {
  .docs-card:hover,
  .project-card:hover {
    border-color: rgba(37, 99, 235, 0.28);
    box-shadow: var(--card-shadow-hover);
  }
}

/* ============================================================
   GITHUB CONTRIBUTION GRAPH + REPOSITORIES
   ============================================================ */
.gh-showcase {
  margin-top: clamp(22px, 3.5vw, 32px);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.gh-showcase > * {
  min-width: 0;
  width: 100%;
}

.gh-card {
  position: relative;
  overflow: hidden;
  padding: clamp(16px, 2.8vw, 24px);
  border: 1px solid var(--line);
  border-radius: 20px;
}

.gh-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px 20px;
  margin-bottom: 16px;
}

.gh-card__kicker {
  display: block;
  color: var(--accent);
  font-weight: 600;
}

.gh-card__titleblock h3 {
  margin-top: 5px;
  font-size: clamp(1.1rem, 2.2vw, 1.35rem);
  line-height: 1.25;
}

.gh-card__stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
}

.gh-stat {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 6px 11px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.72);
}
.gh-stat strong {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}
.gh-stat span {
  font-size: 11px;
  color: var(--muted);
}

.gh-graph-wrap {
  overflow-x: auto;
  padding-block: 4px 6px;
  scrollbar-width: thin;
  -webkit-overflow-scrolling: touch;
}

.gh-years-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  margin-bottom: 10px;
}

.gh-year-pills {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 5px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface-2);
}

.gh-year-pill {
  padding: 4px 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--text-soft);
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.18s var(--ease), color 0.18s var(--ease);
}

.gh-year-pill.is-on {
  background: var(--text);
  color: #fffdf8;
}

.gh-year-breakdown {
  font-size: 10px;
  color: var(--muted);
}

.gh-years-row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 11px;
  gap: 3px;
  width: max-content;
  min-width: 100%;
  margin-bottom: 2px;
  font-size: 9px;
  font-weight: 700;
  color: var(--accent);
}

.gh-months {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 11px;
  gap: 3px;
  width: max-content;
  min-width: 100%;
  margin-bottom: 5px;
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--muted);
}

.gh-graph {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 11px;
  gap: 3px;
  width: max-content;
  min-width: 100%;
}

.gh-col {
  display: grid;
  grid-template-rows: repeat(7, 11px);
  gap: 3px;
  opacity: 0;
  transform: translateY(6px);
}

.gh-card.is-animated .gh-col {
  animation: ghColRise 0.38s var(--ease) calc(var(--col, 0) * 11ms) forwards;
}

@keyframes ghColRise {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.gh-day {
  width: 100%;
  height: 11px;
  padding: 0;
  border: 1px solid rgba(52, 41, 28, 0.08);
  border-radius: 3px;
  background: #f4ecdc;
  transition: transform 0.16s var(--ease-bounce), border-color 0.16s ease;
}

.gh-day[data-level="1"] { background: #bfdbfe; border-color: rgba(37, 99, 235, 0.16); }
.gh-day[data-level="2"] { background: #60a5fa; border-color: rgba(37, 99, 235, 0.25); }
.gh-day[data-level="3"] { background: #2563eb; border-color: rgba(29, 78, 216, 0.35); }
.gh-day[data-level="4"] { background: #1e40af; border-color: rgba(30, 64, 175, 0.45); box-shadow: 0 0 8px rgba(37, 99, 235, 0.28); }

.gh-day:hover,
.gh-day:focus-visible {
  transform: scale(1.32);
  z-index: 2;
  border-color: var(--text);
  outline: none;
}

.gh-card__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed var(--line);
}

.gh-tooltip {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-soft);
}

.gh-legend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--muted);
}
.gh-legend i {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  background: #f1f5f9;
}
.gh-legend i[data-level="1"] { background: #bfdbfe; }
.gh-legend i[data-level="2"] { background: #60a5fa; }
.gh-legend i[data-level="3"] { background: #2563eb; }
.gh-legend i[data-level="4"] { background: #1e40af; }

/* Exact symmetric 2x2 Flagship Repositories Grid (>= 640px) */
.repo-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 640px) {
  .repo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}

.repo-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 16px;
  transition: border-color 0.22s var(--ease), transform 0.22s var(--ease), box-shadow 0.22s var(--ease);
}

@media (hover: hover) {
  .repo-card:hover {
    border-color: rgba(37, 99, 235, 0.3);
    transform: translateY(-2px);
    box-shadow: var(--card-shadow-hover);
  }
}

.repo-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.repo-card__name {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.repo-card__lang {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--muted);
  flex: none;
}

.repo-card__lang i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--lang, #f1e05a);
}

.repo-card__desc {
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.repo-card__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 10px;
  margin-top: auto;
  padding-top: 6px;
}

.repo-card__links {
  display: flex;
  align-items: center;
  gap: 12px;
}

.repo-card__tag {
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--text-soft);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.repo-card__links a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--accent);
}
.repo-card__links a svg {
  width: 13px;
  height: 13px;
}

/* Optical Liquid Glass Surfaces */
.lg-filter-host {
  position: fixed;
  width: 0;
  height: 0;
  pointer-events: none;
  opacity: 0;
  overflow: hidden;
}

.glass-surface,
.lg-surface {
  --lg-mx: 28%;
  --lg-my: 14%;
  position: relative;
  background: linear-gradient(
    155deg,
    rgba(255, 253, 248, 0.88) 0%,
    rgba(255, 250, 240, 0.78) 55%,
    rgba(246, 239, 224, 0.86) 100%
  );
  border-color: rgba(255, 253, 248, 0.96);
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 0.96),
    inset 0 -1.5px 2px rgba(180, 83, 9, 0.08),
    inset 1.5px 0 1px rgba(255, 253, 248, 0.88),
    inset -1.5px 0 2px rgba(29, 78, 216, 0.06),
    0 1px 2px rgba(28, 25, 23, 0.05),
    0 18px 42px -22px rgba(28, 25, 23, 0.16);
}

/* Specular pointer-reactive Fresnel rim highlight */
.lg-surface--card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(
    420px circle at var(--lg-mx) var(--lg-my),
    rgba(255, 255, 255, 0.54),
    rgba(253, 230, 138, 0.16) 38%,
    transparent 66%
  );
  opacity: 0.78;
  z-index: 1;
}

.lg-surface--card > *:not(.lg-filter-host):not(.scroll-stamp):not(.idcard__glint):not(.card-reg-marks):not(.doodle-note):not(.elbow-fillet) {
  position: relative;
  z-index: 2;
}

.glass-surface--bar,
.lg-surface--bar {
  background: rgba(250, 244, 232, 0.92);
  -webkit-backdrop-filter: blur(14px) saturate(165%);
  backdrop-filter: blur(14px) saturate(165%);
}

@supports (backdrop-filter: url("#lg-x")) {
  @media (hover: hover) and (min-width: 900px) {
    .lg-surface--optical {
      background: linear-gradient(
        155deg,
        rgba(255, 252, 245, 0.78) 0%,
        rgba(255, 250, 240, 0.65) 55%,
        rgba(248, 241, 226, 0.75) 100%
      );
      transform-style: flat;
      -webkit-backdrop-filter: var(--lg-backdrop-filter);
      backdrop-filter: var(--lg-backdrop-filter);
    }
  }
}

.shader-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  opacity: 0.42;
  pointer-events: none;
}

.shader-backdrop--css {
  opacity: 0.9;
  background:
    radial-gradient(58% 48% at 18% 14%, rgba(253, 230, 138, 0.42), transparent 70%),
    radial-gradient(54% 48% at 84% 20%, rgba(254, 215, 170, 0.38), transparent 70%),
    radial-gradient(62% 52% at 62% 84%, rgba(191, 219, 254, 0.28), transparent 72%);
}

.shader-backdrop::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.48) 0%,
    rgba(255, 255, 255, 0.68) 55%,
    rgba(255, 255, 255, 0.88) 100%
  );
}

/* Top scroll progress indicator */
.scroll-progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2.5px;
  z-index: 85;
  transform-origin: 0% 50%;
  background: linear-gradient(90deg, var(--accent), #60a5fa, var(--accent-2));
  pointer-events: none;
}

/* Editorial visual wrapper */
.hero__visual {
  position: relative;
  width: 100%;
  min-width: 0;
}

/* Editorial Broadsheet Masthead Ribbon & Newspaper Typography */
.masthead-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 18px;
  margin-bottom: clamp(18px, 2.8vw, 28px);
  padding: 9px 2px 10px;
  border-top: 2px solid var(--text);
  border-bottom: 1px solid var(--line-strong);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--text-soft);
}

.masthead-bar__title {
  font-family: var(--font-editorial);
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text);
}

.masthead-bar__tags {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ink-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  display: inline-block;
}
.ink-dot--cobalt { background: var(--accent); }
.ink-dot--coral { background: var(--ink-coral); }
.ink-dot--emerald { background: var(--ink-emerald); }
.ink-dot--amber { background: var(--ink-amber); }

.section__head h2,
.contact__title,
.docs-card__title {
  font-family: var(--font-editorial);
  font-weight: 600;
  letter-spacing: -0.02em;
}

html:not([data-lang="gu"]) .hero__name-last {
  font-family: var(--font-editorial);
  font-style: italic;
  font-weight: 600;
  padding-right: 0.05em;
}

/* Section editorial top-rule & broadsheet hairline borders */
.section__head {
  padding-top: 14px;
  border-top: 2px solid rgba(52, 41, 28, 0.16);
}

#work .eyebrow span {
  color: var(--accent);
}
#skills .eyebrow span {
  color: var(--ink-coral);
}
#projects .eyebrow span {
  color: var(--ink-emerald);
}
#background .eyebrow span {
  color: var(--ink-amber);
}
#contact .eyebrow span {
  color: var(--accent-2);
}

/* Only opt static footer contact section into content-visibility so Lenis & useScroll stay synced */
#contact {
  content-visibility: auto;
  contain-intrinsic-size: auto 680px;
}

/* CSS-only brushed Liquid Chrome squircle badge (zero extra WebGL context) */
.brand__chrome-css {
  position: relative;
  display: inline-grid;
  place-items: center;
  border-radius: 10px;
  overflow: hidden;
  background: conic-gradient(from 40deg, #e2e8f0, #f8fafc, #93c5fd, #fef3c7, #cbd5e1, #e2e8f0);
  padding: 1.5px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    0 6px 16px -8px rgba(29, 78, 216, 0.36);
  flex-shrink: 0;
  transition: transform 0.25s var(--ease);
}

.brand:hover .brand__chrome-css {
  transform: rotate(-4deg) scale(1.06);
}

.brand__chrome-shine {
  position: absolute;
  inset: -40%;
  background: linear-gradient(120deg, transparent 35%, rgba(255, 255, 255, 0.85) 50%, transparent 65%);
  animation: chromeSweep 5.5s ease-in-out infinite;
  pointer-events: none;
}

@keyframes chromeSweep {
  0%, 60% { transform: translateX(-80%); }
  85%, 100% { transform: translateX(80%); }
}

.brand__chrome-glyph {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  border-radius: 8.5px;
  background: linear-gradient(155deg, #fffdf8 0%, #ede6d6 100%);
  color: var(--text);
  font-family: var(--font-editorial);
  font-weight: 700;
  font-size: 13.5px;
  letter-spacing: -0.02em;
}

/* Masked Broadsheet Hero Opening + One-Shot Specular Glint */
.hero__name-mask {
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;
  padding-bottom: 0.14em;
  margin-bottom: -0.14em;
}

.hero__name-slide {
  display: inline-block;
}

.badge--optical {
  width: fit-content;
}

.idcard--glint {
  position: relative;
  overflow: hidden;
}

.idcard__glint {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: linear-gradient(112deg, transparent 35%, rgba(255, 255, 255, 0.58) 50%, transparent 65%);
  transform: translateX(-120%);
  animation: idcardGlintOnce 1.25s var(--ease) 0.45s 1 forwards;
}

@keyframes idcardGlintOnce {
  to {
    transform: translateX(140%);
  }
}

/* Section Slot-Machine Numerals & Scroll Ink Underlines */
.eyebrow__slot {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  overflow: hidden;
}

.eyebrow__num {
  display: inline-block;
}

.section__title-wrap {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 100%;
}

.section__title-underline {
  display: block;
  width: 68px;
  height: 2.5px;
  margin-top: 7px;
  border-radius: 999px;
  transform-origin: left center;
  background: linear-gradient(90deg, var(--accent), var(--ink-coral));
}

/* Premiere-Style Floating Chapter Indicator Pill */
.chapter-pill {
  position: fixed;
  top: 76px;
  right: max(16px, env(safe-area-inset-right));
  z-index: 44;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: rgba(250, 244, 232, 0.88);
  -webkit-backdrop-filter: blur(10px) saturate(160%);
  backdrop-filter: blur(10px) saturate(160%);
  box-shadow: 0 6px 18px -8px rgba(28, 25, 23, 0.18);
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--text);
  pointer-events: none;
}

@media (max-width: 1120px) {
  .chapter-pill {
    display: none;
  }
}

.chapter-pill__dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--ink-coral);
}

/* Sticky Stack Dimming Veil */
.stack-slot__dim {
  position: absolute;
  inset: 0;
  z-index: 5;
  border-radius: inherit;
  background: rgba(28, 25, 23, 0.85);
  pointer-events: none;
}

/* ============================================================
   3-STAGE AI COMMAND PIPELINE (01 THINK -> 02 BUILD -> 03 DELIVER)
   ============================================================ */
.ai-command {
  margin-top: 16px;
  padding: clamp(16px, 2.8vw, 24px);
  border: 1px solid var(--line);
  border-radius: 22px;
  display: grid;
  gap: 16px;
}

.ai-command__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px 16px;
}

.ai-command__badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border: 1px solid rgba(21, 128, 61, 0.25);
  border-radius: 999px;
  background: rgba(240, 253, 244, 0.88);
  color: var(--ink-emerald);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 700;
}

.ai-pipeline {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}

.ai-stage {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #fffdf8;
}

.ai-stage--cobalt { border-top: 2.5px solid var(--accent); }
.ai-stage--coral { border-top: 2.5px solid var(--ink-coral); }
.ai-stage--emerald { border-top: 2.5px solid var(--ink-emerald); }

.ai-stage__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.ai-stage__tag {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text);
  white-space: nowrap;
}

.ai-stage__sub {
  font-size: 11px;
  color: var(--muted);
  white-space: nowrap;
}

.ai-stage__sub-kicker {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-emerald);
}

.ai-stage__head--base {
  flex-wrap: wrap;
}

.elbow-fillet {
  display: none;
}

.ai-puck-grid--base {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

@media (min-width: 640px) {
  .ai-puck-grid--base {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }
}

/* Mirrored-L (┘) Desktop Bento Architecture (>= 960px):
   Exact flush top parity across 01 | 02 | 03 Arm, crisp SVG concave elbow & 4x2 horizontal base */
@media (min-width: 960px) {
  .ai-pipeline {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: 14px;
    row-gap: 0;
    align-items: stretch;
  }

  .ai-stage--think,
  .ai-stage--build {
    margin-top: 0;
    margin-bottom: 14px;
  }

  .ai-stage--deliver-arm {
    grid-column: 3;
    grid-row: 1;
    margin-top: 0;
    margin-bottom: 0;
    overflow: visible;
    background: #fffdf8;
    border-bottom: 0;
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    padding-bottom: 20px;
    position: relative;
    z-index: 2;
  }

  /* Solid cover patch erasing horizontal top border cleanly under Col 3 arm */
  .ai-stage--deliver-arm::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -2px;
    height: 4px;
    background: #fffdf8;
    pointer-events: none;
    z-index: 3;
  }

  .elbow-fillet--right {
    display: block;
    position: absolute;
    left: -18px;
    bottom: 0;
    pointer-events: none;
    z-index: 4;
  }

  .ai-stage--deliver-base {
    grid-column: 1 / -1;
    grid-row: 2;
    background: #fffdf8;
    border-top: 1px solid var(--line);
    border-top-right-radius: 0;
    margin-top: -1px;
    position: relative;
    z-index: 1;
  }
}

.ai-puck__icon--dual {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding-inline: 2px;
}

.ai-puck-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.ai-puck {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  padding: 6px 8px;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--brand, #1d4ed8) 16%, var(--line));
  background: #ffffff;
  transition: transform 0.2s var(--ease), border-color 0.2s var(--ease), box-shadow 0.2s var(--ease);
}

@media (hover: hover) {
  .ai-puck:hover {
    transform: translateY(-2px);
    border-color: color-mix(in srgb, var(--brand, #1d4ed8) 45%, var(--line));
    box-shadow: 0 8px 18px -10px color-mix(in srgb, var(--brand, #1d4ed8) 38%, transparent);
  }
}

.ai-puck__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--brand, #1d4ed8) 28%, transparent);
  background: linear-gradient(145deg, #fffdf8, color-mix(in srgb, var(--brand, #1d4ed8) 7%, #fffdf8));
}

.ai-puck__icon img {
  border-radius: 5px;
  object-fit: contain;
}

.ai-puck__meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.15;
}

.ai-puck__meta strong {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ai-puck__meta span {
  margin-top: 2px;
  font-size: 9px;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ai-signal-bar {
  display: grid;
  gap: 8px;
  padding-top: 4px;
}

.ai-signal-svg {
  width: 100%;
  height: 12px;
  display: block;
}

.ai-signal-track {
  stroke: rgba(52, 41, 28, 0.14);
  stroke-width: 1.5;
  stroke-dasharray: 4 6;
}

.ai-signal-pulse {
  stroke: var(--accent);
  stroke-width: 2;
  stroke-linecap: round;
}

.ai-signal-note {
  font-size: 12px;
  line-height: 1.6;
  color: var(--muted);
  max-width: 78ch;
}

/* Warm archival paper surface texture on LiquidGlass cards */
.lg-surface--card {
  border-top: 2px solid rgba(29, 78, 216, 0.22);
  background-image:
    radial-gradient(rgba(52, 41, 28, 0.05) 0.75px, transparent 0.75px),
    linear-gradient(
      155deg,
      rgba(255, 253, 248, 0.9) 0%,
      rgba(255, 250, 240, 0.78) 55%,
      rgba(246, 239, 224, 0.86) 100%
    );
  background-size: 14px 14px, 100% 100%;
}

/* Modular Grid Math — zero orphans across all breakpoints */
.skills-grid {
  align-items: stretch;
}
.skills-grid > * {
  display: flex;
  min-width: 0;
}
.skills-grid .skill-card {
  width: 100%;
}

.projects-bento {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin-top: clamp(22px, 3.2vw, 30px);
}

@media (min-width: 760px) {
  .projects-bento {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
    align-items: stretch;
  }
}

.projects-bento .project-card {
  height: 100%;
  margin-top: 0;
}

.project-card--cobalt {
  border-top-color: rgba(37, 99, 235, 0.45);
}
.project-card--coral {
  border-top-color: rgba(234, 88, 12, 0.48);
}
.project-card__icon--coral {
  background: #fff7ed;
  border-color: rgba(234, 88, 12, 0.22);
  color: var(--ink-coral);
}
.project-card__kicker {
  display: block;
  margin-bottom: 4px;
  font-size: 9.5px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-coral);
  font-weight: 700;
}

/* Architectural Left-L (└) Interlocking Grid for #background (mirrors Hero Right-L) */
.background-grid--L {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}

.bg-edu-arm,
.bg-lang-box,
.bg-style-base {
  background: #fffdf8;
}

.style-list--row {
  display: grid;
  gap: 10px 18px;
}

@media (min-width: 900px) {
  .background-grid--L {
    grid-template-columns: 1.05fr 0.95fr;
    column-gap: 16px;
    row-gap: 0;
    align-items: stretch;
  }

  .bg-edu-arm {
    grid-column: 1;
    grid-row: 1;
    overflow: visible !important;
    border-bottom: 0 !important;
    border-bottom-left-radius: 0 !important;
    border-bottom-right-radius: 0 !important;
    padding-bottom: 24px;
    position: relative;
    z-index: 2;
  }

  .bg-edu-arm::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -2px;
    height: 4px;
    background: #fffdf8;
    pointer-events: none;
    z-index: 3;
  }

  .elbow-fillet--left {
    display: block;
    position: absolute;
    right: -18px;
    bottom: 0;
    pointer-events: none;
    z-index: 4;
  }

  .bg-lang-box {
    grid-column: 2;
    grid-row: 1;
    margin-bottom: 16px;
  }

  .bg-style-base {
    grid-column: 1 / -1;
    grid-row: 2;
    border-top-left-radius: 0 !important;
    margin-top: -1px;
    position: relative;
    z-index: 1;
  }

  .style-list--row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* 3-item Contact details: 2 side-by-side (Email + Phone) + Location full width on mobile; 3-col hairline strip on desktop */
@media (max-width: 639px) {
  .contact__details {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .contact__details > div:last-child {
    grid-column: 1 / -1;
    padding-top: 12px;
    border-top: 1px dashed var(--line);
  }
}

@media (min-width: 640px) {
  .contact__details {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0;
  }
  .contact__details > div {
    padding-inline: 18px;
    border-left: 1px solid var(--line);
  }
  .contact__details > div:first-child {
    padding-left: 0;
    border-left: 0;
  }
}

/* Hide native OS pointer cleanly while custom GlassCursor is active on desktop */
html.has-glass-cursor,
html.has-glass-cursor body,
html.has-glass-cursor a,
html.has-glass-cursor button,
html.has-glass-cursor [role="button"],
html.has-glass-cursor label,
html.has-glass-cursor [data-cursor] {
  cursor: none !important;
}

html.has-glass-cursor input,
html.has-glass-cursor textarea,
html.has-glass-cursor select {
  cursor: text !important;
}

html.has-glass-cursor iframe,
html.has-glass-cursor video,
html.has-glass-cursor .video-player-box,
html.has-glass-cursor .video-player-box * {
  cursor: auto !important;
}

/* Desktop-only silky 120fps Apple Liquid Glass cursor (transform + opacity only, zero layout reflow) */
.glass-cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 120;
  width: 96px;
  height: 96px;
  display: grid;
  place-items: center;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.16s var(--ease);
  will-change: transform;
}

.glass-cursor__ring {
  grid-area: 1 / 1;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.58), rgba(219, 234, 254, 0.24));
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.96),
    inset 0 -1px 2px rgba(29, 78, 216, 0.18),
    0 8px 20px -10px rgba(28, 25, 23, 0.28);
  -webkit-backdrop-filter: blur(8px) saturate(175%) brightness(1.04);
  backdrop-filter: blur(8px) saturate(175%) brightness(1.04);
  transition: transform 0.2s var(--ease), opacity 0.16s var(--ease);
}

.glass-cursor__core {
  grid-area: 1 / 1;
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: var(--accent);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.8);
  transition: transform 0.16s var(--ease), opacity 0.14s var(--ease);
}

.glass-cursor.is-visible {
  opacity: 1;
}

.glass-cursor[data-suppressed="1"] {
  opacity: 0 !important;
}

.glass-cursor[data-mode="pill"] .glass-cursor__ring {
  opacity: 0;
  transform: scale(1.25);
}

.glass-cursor[data-mode="pill"] .glass-cursor__core {
  opacity: 0;
  transform: scale(0.4);
}

.glass-cursor__label {
  grid-area: 1 / 1;
  padding: 5px 13px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.95);
  background: radial-gradient(circle at 30% 25%, rgba(255, 253, 248, 0.94), rgba(219, 234, 254, 0.72));
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.98),
    0 10px 24px -8px rgba(28, 25, 23, 0.3);
  -webkit-backdrop-filter: blur(10px) saturate(180%);
  backdrop-filter: blur(10px) saturate(180%);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #1c1917;
  white-space: nowrap;
  opacity: 0;
  transform: scale(0.84);
  transition: opacity 0.16s var(--ease), transform 0.2s var(--ease);
}

.glass-cursor[data-mode="pill"] .glass-cursor__label {
  opacity: 1;
  transform: scale(1);
}

/* Framer Motion tab pill */
.tabs__pill--motion {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 1;
  z-index: -1;
}

.tabpanel[hidden] {
  display: none !important;
}

/* Mobile touch-target & zero-overflow safety */
html,
body {
  overflow-x: clip;
}

@media (max-width: 767px) {
  .lang__btn,
  .mini-btn,
  .icon-btn,
  .mobile-bar a,
  .mobile-bar button,
  .btn {
    min-height: 44px;
  }
}

/* Inline 1-click Google Drive player overlays & containment */
.video-player-box {
  isolation: isolate;
  contain: layout paint;
  transform: translateZ(0);
}

.video-player-box .play-overlay {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 100%;
  padding: 16px;
  border: 0;
  background: radial-gradient(circle at center, rgba(15, 23, 42, 0.14) 0%, rgba(15, 23, 42, 0.44) 100%);
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.25s var(--ease);
}

.video-player-box .play-btn {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  color: #0f172a;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 1),
    0 12px 28px rgba(15, 23, 42, 0.34);
  transition: transform 0.22s var(--ease), background-color 0.22s var(--ease);
}

@media (hover: hover) {
  .video-player-box .play-overlay:hover .play-btn {
    transform: scale(1.08);
    background: #ffffff;
    color: var(--accent);
  }
}

.video-player-box .play-caption {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-shadow: 0 2px 8px rgba(15, 23, 42, 0.55);
}

.video-player-box .play-caption strong {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.video-player-box .play-caption span {
  font-family: var(--font-mono);
  font-size: 10px;
  opacity: 0.9;
}

.video-player-box .player-close {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 15;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  min-width: 38px;
  min-height: 38px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.32);
  background: rgba(15, 23, 42, 0.84);
  color: #ffffff;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.35);
  cursor: pointer;
}

.video-player-box .player-loading {
  position: absolute;
  left: 50%;
  bottom: 14px;
  z-index: 6;
  transform: translateX(-50%);
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.84);
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 10.5px;
  white-space: nowrap;
  pointer-events: none;
}

/* Mobile & narrow GitHub grid overflow prevention */
.gh-showcase,
.gh-card,
.repo-card {
  min-width: 0;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.repo-grid > * {
  min-width: 0;
  width: 100%;
}

.repo-card__desc {
  overflow-wrap: anywhere;
  word-break: break-word;
}

@media (max-width: 639px) {
  .gh-card__head {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .gh-card__stats {
    width: 100%;
    justify-content: flex-start;
    gap: 10px 14px;
  }
}

/* ============================================================
   VINTAGE ARCHIVAL THEME, CATEGORY TABS, RAILS & SCROLL-STACKING
   ============================================================ */
.site {
  position: relative;
  z-index: 2;
}

/* Compact vertical rhythm so site feels punchy while preserving 100% of data */
.section {
  padding-block: clamp(36px, 5vw, 60px);
}

.hero {
  padding-block: clamp(22px, 3vw, 38px) clamp(28px, 4vw, 48px);
}

.section--alt {
  background: linear-gradient(180deg, rgba(244, 236, 220, 0.56) 0%, rgba(255, 253, 248, 0.42) 100%);
  border-block: 1px solid rgba(52, 41, 28, 0.12);
}

/* Scroll-drawn horizontal ink divider between chapters */
.scroll-ink-rule {
  height: 2px;
  width: min(var(--maxw), calc(100% - var(--gutter) * 2));
  margin-inline: auto;
  transform-origin: center center;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(194, 65, 12, 0.55) 22%,
    rgba(29, 78, 216, 0.65) 50%,
    rgba(180, 83, 9, 0.55) 78%,
    transparent 100%
  );
  opacity: 0.72;
}

.ai-strip__heading {
  margin-top: 2px;
  font-family: var(--font-editorial);
  font-size: clamp(1.15rem, 2.2vw, 1.45rem);
  font-weight: 600;
  color: var(--text);
  line-height: 1.25;
}

/* Vintage color-accent top trims on cards */
.ink-card--cobalt { border-top: 3px solid var(--accent) !important; }
.ink-card--coral { border-top: 3px solid var(--ink-coral) !important; }
.ink-card--emerald { border-top: 3px solid var(--ink-emerald) !important; }
.ink-card--amber { border-top: 3px solid var(--ink-amber) !important; }
.ink-card--violet { border-top: 3px solid var(--ink-violet) !important; }
.ink-card--teal { border-top: 3px solid var(--ink-teal) !important; }

/* Sticky Scroll-Stacking Deck (02 / Craft & Dossiers — mobile & desktop safe) */
.section,
.section > .container {
  overflow-x: clip;
  overflow-y: visible;
}

.stack-deck {
  position: relative;
  display: grid;
  gap: 20px;
  padding-bottom: 42px;
}

.stack-slot {
  position: sticky;
  top: var(--stack-top, 82px);
  z-index: calc(10 + var(--stack-index, 0));
}

.stack-slot__motion {
  transform-origin: top center;
}

@media (max-width: 767px) {
  .stack-deck {
    gap: 16px;
    padding-bottom: 32px;
  }
  .stack-slot {
    position: static;
  }
  .stack-deck .skill-card {
    padding: 18px;
  }
}

.stack-deck .skill-card {
  width: 100%;
  box-shadow:
    0 2px 6px rgba(28, 25, 23, 0.06),
    0 -4px 14px rgba(28, 25, 23, 0.04),
    0 18px 40px -20px rgba(28, 25, 23, 0.22);
}

.skill-card__head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 12px;
}

.skill-card__head .skill-card__index {
  position: static;
  display: block;
  margin-bottom: 2px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--ink-amber);
  font-weight: 700;
}

.skill-card__head h3 {
  margin: 0;
  font-family: var(--font-editorial);
  font-size: clamp(1.15rem, 2vw, 1.35rem);
}

/* Compact 1-row Horizontal Filmstrips for Desktop & Mobile (cuts height cleanly) */
.work-controls-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.work-controls-row .tabs {
  margin-bottom: 0;
  width: 100%;
}

@media (min-width: 640px) {
  .work-controls-row .tabs {
    flex: 0 0 auto;
    width: fit-content;
    max-width: none;
  }
  .work-controls-row .tab {
    flex: 0 0 auto;
    padding: 0 18px;
    white-space: nowrap;
  }
}

.rail-arrows {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.rail-drive {
  margin-left: 6px;
}

.video-grid--rail {
  display: grid !important;
  grid-auto-flow: column !important;
  grid-template-columns: none !important;
  grid-auto-columns: min(76vw, 272px) !important;
  gap: 14px !important;
  overflow-x: auto !important;
  padding: 4px 2px 14px !important;
  margin-inline: 0 !important;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
}

.post-grid--rail {
  display: grid !important;
  grid-auto-flow: column !important;
  grid-template-columns: none !important;
  grid-auto-columns: min(72vw, 270px) !important;
  gap: 14px !important;
  overflow-x: auto !important;
  padding: 4px 2px 14px !important;
  margin-inline: 0 !important;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
}

.screens--rail {
  display: grid !important;
  grid-auto-flow: column !important;
  grid-template-columns: none !important;
  grid-auto-columns: min(78vw, 310px) !important;
  gap: 14px !important;
  overflow-x: auto !important;
  padding: 4px 2px 12px !important;
  margin-inline: 0 !important;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
}

.screens-block__ctrls {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* Compact mobile video rail cards (3:4 preview; full 9:16 opens cleanly in Cinema modal) */
@media (max-width: 759px) {
  .video-grid--rail {
    grid-auto-columns: min(68vw, 236px) !important;
  }
  .video-grid--rail .video-player-box {
    aspect-ratio: 3 / 4;
  }
  .video-grid--rail .video-card:not(.is-focused) {
    transform: scale(0.93);
    opacity: 0.78;
  }
}

.video-grid--rail .video-card {
  transition: transform 0.25s var(--ease), opacity 0.25s var(--ease);
}

@media (min-width: 760px) {
  .video-grid--rail {
    grid-auto-columns: calc((100% - 28px) / 3) !important;
  }

  /* On PC desktop: clean 3x2 grid for edited posts & Docs Formify screens (NO horizontal scrolling!) */
  .post-grid--rail,
  .screens--rail {
    grid-auto-flow: row !important;
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    grid-auto-columns: auto !important;
    gap: 16px !important;
    overflow: visible !important;
    padding: 4px 0 0 !important;
  }

  /* Preserve 1:1 square Instagram composition cleanly on desktop (no top/bottom crop!) */
  .post-grid--rail .post-card__media {
    aspect-ratio: 1 / 1;
  }

  .post-card--center,
  .screen--center {
    transform: translateY(-10px);
  }

  .rail-arrows--mobile-only .rail-arrow,
  .video-carousel-meta--mobile-only,
  .screens-block__ctrls {
    display: none !important;
  }

  .video-carousel-meta {
    display: flex;
  }
}

.work-peek-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(255, 253, 248, 0.86);
  color: var(--accent);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.video-grid--rail .video-card,
.post-grid--rail .post-card,
.screens--rail .screen {
  scroll-snap-align: start;
}

/* Bounded Lightbox & Cinema Overlay below GlassCursor (z-index: 110 < 120) */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 110;
  display: grid;
  place-items: center;
  padding: clamp(14px, 3vw, 28px);
  background: rgba(28, 25, 23, 0.54);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.modal-overlay .modal__panel {
  width: min(92vw, 460px);
  height: min(86dvh, 780px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #f8fafc;
  box-shadow: 0 32px 80px -24px rgba(0, 0, 0, 0.72);
}

.modal-overlay .modal__bar {
  color: #cbd5e1;
  border-bottom-color: rgba(148, 163, 184, 0.22);
}

.modal-overlay .cinema__meta {
  border-top-color: rgba(148, 163, 184, 0.22);
  color: #f8fafc;
}

.modal-overlay .modal__panel .btn--ghost {
  color: #f8fafc;
  border-color: rgba(148, 163, 184, 0.34);
  background: rgba(255, 255, 255, 0.08);
}

.modal-overlay .modal__panel .btn--ghost:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.48);
}

/* Scroll-Velocity Editorial Broadsheet Ticker & Archival Ink Stamp */
.velocity-ticker {
  position: relative;
  overflow: hidden;
  margin-block: 6px;
  padding-block: 11px;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line-strong);
  background: linear-gradient(90deg, rgba(250, 244, 232, 0.92), rgba(255, 253, 248, 0.96), rgba(250, 244, 232, 0.92));
}

.velocity-ticker__track {
  display: flex;
  align-items: center;
  width: max-content;
  will-change: transform;
}

.velocity-ticker__item {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding-right: 16px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text);
  white-space: nowrap;
}

.ticker-diamond {
  font-style: normal;
  font-size: 9px;
  color: var(--accent);
}

.panel--stamped {
  position: relative;
  overflow: hidden;
}

.scroll-stamp {
  position: absolute;
  pointer-events: none;
  color: rgba(194, 65, 12, 0.56);
  opacity: 0.55;
  will-change: transform;
  z-index: 3;
}

.panel__stamp {
  top: 14px;
  right: 16px;
}

.contact__stamp {
  top: 14px;
  right: 16px;
  color: rgba(29, 78, 216, 0.52);
}

@media (max-width: 639px) {
  .scroll-stamp svg {
    width: 62px;
    height: 62px;
  }
  .panel__stamp,
  .contact__stamp {
    top: 10px;
    right: 12px;
  }
}

@media (max-width: 479px) {
  .scroll-stamp {
    opacity: 0.28;
  }
}

.modal-overlay .lightbox__panel--card {
  display: flex;
  flex-direction: column;
  width: min(92vw, 760px);
  max-height: min(86dvh, 720px);
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  border-radius: 24px;
  background: #fffdf8;
  color: var(--text);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    0 32px 84px -24px rgba(28, 25, 23, 0.5);
}

.lightbox__panel--card .lightbox__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  height: auto;
  border-bottom: 1px solid var(--line);
  background: #faf4e8;
}

.lightbox__counter {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-soft);
}

.modal-close-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 14px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: #ffffff;
  color: var(--text);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s var(--ease), transform 0.16s var(--ease);
}

.modal-overlay .modal__panel .modal-close-pill {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.28);
  color: #ffffff;
}

@media (hover: hover) {
  .modal-close-pill:hover {
    background: var(--text);
    color: #fffdf8;
    border-color: var(--text);
  }
  .modal-overlay .modal__panel .modal-close-pill:hover {
    background: #ffffff;
    color: #0f172a;
  }
}

.lightbox__panel--card .lightbox__stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 220px;
  max-height: 52dvh;
  padding: 16px 56px;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at center, #ffffff 0%, #f4ecdc 100%);
  overflow: hidden;
}

.lightbox__panel--card .lightbox__stage img {
  max-width: 100%;
  max-height: calc(52dvh - 32px);
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 12px;
  box-shadow: 0 14px 34px -14px rgba(28, 25, 23, 0.28);
}

.lightbox__panel--card .lightbox__nav {
  background: rgba(255, 253, 248, 0.94);
  color: var(--text);
  border-color: var(--line-strong);
  box-shadow: 0 6px 18px -6px rgba(28, 25, 23, 0.22);
}

.lightbox__panel--card .lightbox__nav--prev {
  left: 12px;
}

.lightbox__panel--card .lightbox__nav--next {
  right: 12px;
}

.lightbox__panel--card .lightbox__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 18px;
  padding: 14px 18px 18px;
  border-top: 1px solid var(--line);
  background: #fffdf8;
}

.lightbox__panel--card .lightbox__meta h3 {
  font-family: var(--font-editorial);
  font-size: 18px;
  color: var(--text);
  margin: 2px 0 4px;
}

.lightbox__panel--card .lightbox__desc {
  font-size: 12.5px;
  color: var(--muted);
  max-width: 52ch;
}

@media (max-width: 639px) {
  .lightbox__panel--card .lightbox__stage {
    padding: 12px 14px;
    max-height: 46dvh;
  }
  .lightbox__panel--card .lightbox__stage img {
    max-height: calc(46dvh - 24px);
  }
}

/* Video-like architectural micro-details: corner tick badge */
.gh-card::before {
  content: "+";
  position: absolute;
  top: 8px;
  right: 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: rgba(37, 99, 235, 0.35);
  pointer-events: none;
}

/* ============================================================
   PART 2-5 MICRO-DETAILS, EDITORIAL TYPOGRAPHY & GPU ANIMATIONS
   ============================================================ */
/* Live IST Clock Pill in Masthead */
.masthead-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: 4px;
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid rgba(5, 150, 105, 0.26);
  background: rgba(5, 150, 105, 0.08);
  color: #065f46;
  font-size: 9.5px;
  letter-spacing: 0.08em;
}

.masthead-live__dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
}

/* Archival Crop Registration Marks & Press-Plate Captions */
.card-reg-marks {
  position: absolute;
  inset: 7px;
  pointer-events: none;
  z-index: 2;
  background:
    linear-gradient(to right, rgba(52, 41, 28, 0.24) 8px, transparent 8px) 0 0 / 100% 1px no-repeat,
    linear-gradient(to bottom, rgba(52, 41, 28, 0.24) 8px, transparent 8px) 0 0 / 1px 100% no-repeat,
    linear-gradient(to left, rgba(52, 41, 28, 0.24) 8px, transparent 8px) 100% 0 / 100% 1px no-repeat,
    linear-gradient(to bottom, rgba(52, 41, 28, 0.24) 8px, transparent 8px) 100% 0 / 1px 100% no-repeat,
    linear-gradient(to right, rgba(52, 41, 28, 0.24) 8px, transparent 8px) 0 100% / 100% 1px no-repeat,
    linear-gradient(to top, rgba(52, 41, 28, 0.24) 8px, transparent 8px) 0 100% / 1px 100% no-repeat,
    linear-gradient(to left, rgba(52, 41, 28, 0.24) 8px, transparent 8px) 100% 100% / 100% 1px no-repeat,
    linear-gradient(to top, rgba(52, 41, 28, 0.24) 8px, transparent 8px) 100% 100% / 1px 100% no-repeat;
}

.plate-tag {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 4px;
  border: 1px dashed rgba(52, 41, 28, 0.22);
  background: rgba(250, 244, 232, 0.78);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--text-soft);
}

.gh-card__eyebrow-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

/* Giant Fraunces Parallax Watermark Numeral behind Chapter Headers */
.section__head {
  position: relative;
}

.section__watermark {
  position: absolute;
  top: -12px;
  right: 0;
  font-family: var(--font-display);
  font-size: clamp(4.5rem, 13vw, 9.5rem);
  font-weight: 700;
  line-height: 0.85;
  letter-spacing: -0.05em;
  color: var(--text);
  opacity: 0.065;
  pointer-events: none;
  user-select: none;
  will-change: transform;
}

/* Caveat Hand-Inked Margin Notes */
.margin-callout {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-hand);
  font-size: 16.5px;
  font-weight: 600;
  line-height: 1.1;
  color: var(--ink-coral);
  transform: rotate(-1.5deg);
}

html[data-lang="gu"] .margin-callout {
  font-family: var(--font-sans);
  font-size: 11.5px;
  transform: none;
}

.margin-callout--inline {
  margin-left: auto;
  font-size: 15px;
  color: var(--ink-emerald);
}

/* Cinema Filmstrip Sprocket Header on Video Rail */
.rail-filmhead {
  display: grid;
  gap: 6px;
  margin-bottom: 10px;
}

.rail-sprockets {
  height: 10px;
  border-radius: 4px;
  border: 1px solid rgba(52, 41, 28, 0.14);
  background:
    repeating-linear-gradient(
      90deg,
      rgba(28, 25, 23, 0.09) 0 10px,
      transparent 10px 20px
    ),
    linear-gradient(180deg, rgba(250, 244, 232, 0.9), rgba(242, 234, 217, 0.72));
}

.rail-filmhead__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
}

.rail-reel-counter {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--text-soft);
}

/* GitHub Language Bar + Peak Pill */
.gh-loading {
  padding: 28px;
  text-align: center;
  border-radius: 22px;
  border: 1px dashed var(--line-strong);
  background: var(--surface-2);
  font-size: 12px;
  color: var(--muted);
}

.gh-peak-pill {
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid rgba(29, 78, 216, 0.25);
  background: rgba(29, 78, 216, 0.08);
  color: var(--accent);
  font-size: 9.5px;
  font-weight: 700;
}

.gh-langbar {
  display: grid;
  gap: 6px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed var(--line);
}

.gh-langbar__track {
  display: flex;
  height: 7px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(52, 41, 28, 0.08);
  gap: 2px;
}

.gh-langbar__seg {
  display: block;
  height: 100%;
  transform-origin: left center;
  border-radius: 999px;
}

.gh-langbar__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  font-size: 10px;
  color: var(--text-soft);
}

.gh-langbar__legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.gh-langbar__legend i {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  display: inline-block;
}

/* Morphing Copy-Email Feedback */
.js-copy-email.is-copied {
  border-color: rgba(5, 150, 105, 0.48);
  background: rgba(5, 150, 105, 0.1);
  color: #065f46;
}

/* Desktop Right-Edge Calibrated Scroll Ruler (>= 1280px) */
.scroll-ruler {
  display: none;
}

@media (min-width: 1280px) {
  .scroll-ruler {
    position: fixed;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 44;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    pointer-events: none;
  }

  .scroll-ruler__track {
    position: relative;
    width: 18px;
    height: 136px;
    border-radius: 999px;
    border: 1px solid rgba(52, 41, 28, 0.14);
    background: rgba(255, 253, 248, 0.72);
    overflow: hidden;
  }

  .scroll-ruler__ticks {
    position: absolute;
    inset: 6px 4px;
    background-image: repeating-linear-gradient(
      to bottom,
      rgba(52, 41, 28, 0.25) 0 1px,
      transparent 1px 8px
    );
  }

  .scroll-ruler__playhead {
    position: absolute;
    left: 2px;
    right: 2px;
    top: 2px;
    height: 4px;
    border-radius: 999px;
    background: var(--ink-coral);
    box-shadow: 0 0 8px rgba(194, 65, 12, 0.45);
    will-change: transform;
  }

  .scroll-ruler__pct {
    font-size: 9px;
    font-weight: 700;
    color: var(--text-soft);
    background: rgba(255, 253, 248, 0.85);
    padding: 2px 5px;
    border-radius: 4px;
    border: 1px solid var(--line);
  }
}

/* Real Human-Drawn Fountain Signature & Whisper-Light Hand Doodles */
.contact__sig-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-block: 14px 10px;
}

.ved-signature {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}

.ved-signature__btn {
  padding: 2px 4px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  cursor: pointer;
  transition: transform 0.2s var(--ease);
}

@media (hover: hover) {
  .ved-signature__btn:hover {
    transform: scale(1.03);
  }
}

.ved-signature__btn svg {
  display: block;
  max-width: 100%;
  height: auto;
}

.ved-signature__caption {
  font-size: 9px;
  letter-spacing: 0.1em;
  color: var(--muted);
}

.doodle-note {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-hand);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.1;
  pointer-events: none;
  white-space: nowrap;
}

html[data-lang="gu"] .doodle-note__text {
  font-family: var(--font-sans);
  font-size: 11.5px;
}

.hero__doodle {
  transform: rotate(-2deg);
}

@media (max-width: 479px) {
  .hero__doodle,
  .docs-doodle {
    display: none;
  }
}

/* Anchored Hand-Drawn Oval, Wave & Sound/Haptic Header Toggle */
.doodle-anchor,
.section__title-wrap--anchored {
  position: relative;
  display: inline-block;
  width: fit-content;
}

.ai-verified-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
}

.ai-verified-oval {
  position: absolute;
  top: -7px;
  left: -13px;
  width: calc(100% + 26px);
  height: calc(100% + 14px);
  max-width: none !important;
  pointer-events: none;
  opacity: 0.78;
}

.work-title-wave {
  position: absolute;
  left: 0;
  bottom: -8px;
  width: 100%;
  display: block;
  opacity: 0.78;
  pointer-events: none;
}

/* Header Sound & Haptics Studio Toggle */
.sfx-toggle {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--muted);
  cursor: pointer;
  transition: border-color 0.2s var(--ease), color 0.2s var(--ease), background-color 0.2s var(--ease);
}

.sfx-toggle.is-on {
  color: var(--accent);
  border-color: rgba(29, 78, 216, 0.28);
  background: rgba(29, 78, 216, 0.08);
}

@media (hover: hover) {
  .sfx-toggle:hover {
    border-color: var(--accent);
  }
}

.sfx-wave {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 12px;
}

.sfx-wave i {
  display: block;
  width: 2px;
  border-radius: 999px;
  background: currentColor;
  animation: sfxEq 1.1s ease-in-out infinite;
}

.sfx-wave i:nth-child(1) { height: 6px; animation-delay: 0s; }
.sfx-wave i:nth-child(2) { height: 11px; animation-delay: 0.2s; }
.sfx-wave i:nth-child(3) { height: 7px; animation-delay: 0.4s; }

@keyframes sfxEq {
  0%, 100% { transform: scaleY(0.55); }
  50% { transform: scaleY(1); }
}

.docs-doodle {
  margin-top: 8px;
}

.contact__sparkle {
  opacity: 0.65;
  flex: none;
}

@media print {
  .p-foot__sig {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .ved-sig-compact {
    display: block;
    width: 58px;
    height: 29px;
  }
}

/* Desktop Footer Keyboard Shortcut Strip */
.footer__shortcuts {
  display: none;
}

@media (min-width: 900px) {
  .footer__shortcuts {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 10.5px;
    color: var(--muted);
  }
}

.footer__keybtn {
  padding: 2px 6px;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: var(--surface-2);
  color: var(--text-soft);
  font-family: inherit;
  font-size: inherit;
  cursor: pointer;
  transition: border-color 0.18s var(--ease), color 0.18s var(--ease);
}

.footer__keybtn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

/* ============================================================
   PRINT — 2-PAGE A4 CV
   ============================================================ */
.print-cv {
  display: none;
}

@media print {
  @page {
    size: A4 portrait;
    margin: 10mm;
  }

  html,
  body {
    background: #ffffff !important;
    color: #0f172a !important;
    overflow: visible !important;
    font-size: 9pt;
  }

  .bg-stage,
  .site,
  .mobile-bar,
  .toast,
  .skip-link,
  dialog,
  .modal-overlay,
  .chapter-pill,
  .scroll-ruler,
  .glass-cursor,
  .scroll-progress-bar,
  .shader-backdrop {
    display: none !important;
  }

  .print-cv {
    display: block !important;
    width: 100%;
    color: #0f172a;
    font-family: "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .print-cv * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .print-cv a {
    color: #075985;
    text-decoration: underline;
    text-decoration-color: #cbd5e1;
    text-underline-offset: 1pt;
  }

  .print-cv a:hover {
    color: #075985;
  }

  .print-cv h1,
  .print-cv h2,
  .print-cv h3,
  .print-cv h4 {
    color: #0f172a;
    margin: 0;
    letter-spacing: -0.01em;
    text-wrap: pretty;
  }

  .print-cv p,
  .print-cv ul,
  .print-cv ol,
  .print-cv dl,
  .print-cv dd,
  .print-cv figure {
    margin: 0;
    padding: 0;
  }

  .print-cv ul,
  .print-cv ol {
    list-style: none;
  }

  .p-page--one {
    break-after: page;
  }

  .p-page--two {
    break-before: page;
  }

  .p-head {
    display: flex;
    justify-content: space-between;
    gap: 8mm;
    padding-bottom: 2.6mm;
    border-bottom: 1.4pt solid #0f172a;
  }

  .p-head__main h1 {
    font-size: 22pt;
    font-weight: 800;
    line-height: 0.98;
    letter-spacing: -0.035em;
  }

  .p-role {
    max-width: 108mm;
    margin-top: 1.8mm !important;
    color: #334155;
    font-size: 8.6pt;
    font-weight: 600;
    line-height: 1.45;
  }

  .p-head__contact {
    flex: none;
    max-width: 80mm;
    color: #334155;
    font-size: 6.7pt;
    line-height: 1.6;
    text-align: right;
  }
  .p-head__contact a {
    color: #075985;
    text-decoration: underline;
    text-decoration-color: #cbd5e1;
  }

  .p-grid {
    display: grid;
    grid-template-columns: 1.55fr 1fr;
    gap: 7mm;
    margin-top: 3.4mm;
  }

  .p-section {
    margin-bottom: 4mm;
    break-inside: avoid;
  }

  .p-section h2 {
    margin-bottom: 1.7mm;
    padding-bottom: 0.8mm;
    border-bottom: 0.6pt solid #cbd5e1;
    color: #0369a1;
    font-size: 7.6pt;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .p-copy {
    color: #1e293b;
    font-size: 8.6pt;
    line-height: 1.52;
    text-align: justify;
  }
  .p-copy--tight {
    font-size: 8.2pt;
    text-align: left;
  }

  .p-skills-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.2mm 4mm;
  }

  .p-skill {
    margin-bottom: 0;
    break-inside: avoid;
  }
  .p-skill h3 {
    font-size: 7.9pt;
    font-weight: 700;
  }
  .p-skill ul {
    margin-top: 0.3mm;
  }
  .p-skill li {
    position: relative;
    padding-left: 2.2mm;
    color: #334155;
    font-size: 7.4pt;
    line-height: 1.34;
  }
  .p-skill li::before {
    position: absolute;
    left: 0;
    top: 0;
    color: #0284c7;
    content: "•";
  }

  .p-project {
    margin-bottom: 1.6mm;
    font-size: 7.7pt;
    line-height: 1.42;
    color: #334155;
  }
  .p-project strong {
    display: block;
    color: #0f172a;
    font-size: 8.1pt;
  }
  .p-project a {
    color: #0369a1;
    word-break: break-all;
  }

  .p-repogrid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.6mm;
    margin-top: 1.2mm;
  }
  .p-repo {
    padding: 1.3mm 1.6mm;
    border: 0.5pt solid #cbd5e1;
    border-radius: 1mm;
    background: #f8fafc;
    break-inside: avoid;
  }
  .p-repo__top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1.5mm;
  }
  .p-repo__top strong {
    font-size: 7.3pt;
    color: #0f172a;
  }
  .p-repo__top span {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 5.8pt;
    color: #0369a1;
  }
  .p-repo p {
    margin-top: 0.3mm;
    font-size: 6.7pt;
    line-height: 1.32;
    color: #334155;
  }
  .p-repo a {
    display: inline-block;
    margin-top: 0.3mm;
    color: #0369a1;
    font-size: 6pt;
    word-break: break-all;
  }

  .p-edu {
    margin-bottom: 1.8mm;
  }
  .p-edu strong {
    display: block;
    font-size: 8.4pt;
    line-height: 1.4;
  }
  .p-edu span {
    display: block;
    margin-top: 0.4mm;
    color: #475569;
    font-size: 7.8pt;
    line-height: 1.45;
  }

  .p-details div {
    display: flex;
    justify-content: space-between;
    gap: 2mm;
    padding: 1mm 0;
    border-bottom: 0.5pt dotted #cbd5e1;
    font-size: 8pt;
    line-height: 1.45;
  }
  .p-details dt {
    flex: none;
    color: #64748b;
  }
  .p-details dd {
    text-align: right;
    font-weight: 600;
  }

  .p-metrics {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5mm;
    overflow: hidden;
    border: 0.6pt solid #e2e8f0;
    background: #e2e8f0;
    border-radius: 1mm;
  }
  .p-metrics div {
    padding: 1.5mm;
    background: #f8fafc;
  }
  .p-metrics strong {
    display: block;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 12pt;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .p-metrics span {
    display: block;
    margin-top: 0.6mm;
    color: #64748b;
    font-size: 6.4pt;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .p-linklist li {
    margin-bottom: 1mm;
    font-size: 7.9pt;
  }
  .p-linklist a {
    color: #0369a1;
    text-decoration: underline;
    text-decoration-color: #cbd5e1;
    text-underline-offset: 1pt;
    word-break: break-word;
  }

  .p-ailist {
    display: flex;
    flex-wrap: wrap;
    gap: 1mm 3.2mm;
    color: #334155;
    font-size: 7.6pt;
    line-height: 1.5;
  }
  .p-ailist li {
    display: flex;
    align-items: center;
    gap: 0.9mm;
  }
  .p-ailist img {
    width: 2.5mm;
    height: 2.5mm;
    object-fit: contain;
  }

  .p-style li {
    position: relative;
    margin-bottom: 1.1mm;
    padding-left: 2.8mm;
    color: #334155;
    font-size: 7.9pt;
    line-height: 1.45;
  }
  .p-style li::before {
    position: absolute;
    left: 0;
    color: #0284c7;
    content: "—";
  }

  .p-foot {
    display: flex;
    justify-content: space-between;
    gap: 4mm;
    margin-top: 2mm;
    padding-top: 1.2mm;
    border-top: 0.6pt solid #cbd5e1;
    color: #64748b;
    font-size: 6.3pt;
  }

  /* ---------- Page 2 ---------- */
  .p-pagehead {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 6mm;
    padding-bottom: 2.2mm;
    border-bottom: 1.4pt solid #0f172a;
  }
  .p-kicker {
    color: #0369a1;
    font-size: 6.6pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .p-pagehead h2 {
    margin-top: 1mm;
    font-size: 15pt;
    font-weight: 800;
    letter-spacing: -0.025em;
    line-height: 1.05;
  }
  .p-pagehead p {
    flex: none;
    color: #475569;
    font-size: 6.9pt;
    line-height: 1.5;
    text-align: right;
  }

  .p-sec {
    margin-top: 3.2mm;
  }
  .p-h3 {
    display: flex;
    justify-content: space-between;
    gap: 4mm;
    padding-bottom: 0.9mm;
    border-bottom: 0.6pt solid #cbd5e1;
    color: #0369a1;
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .p-h3 span {
    color: #94a3b8;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 7pt;
  }

  .p-videos {
    margin-top: 1mm;
  }
  .p-video {
    display: grid;
    grid-template-columns: 5.5mm 1fr;
    gap: 1.8mm;
    padding: 1mm 0;
    border-bottom: 0.5pt solid #e2e8f0;
    break-inside: avoid;
  }
  .p-video:last-child {
    border-bottom: 0;
  }
  .p-video__num {
    padding-top: 0.4mm;
    color: #94a3b8;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 6.8pt;
  }
  .p-video__body strong {
    display: block;
    font-size: 7.8pt;
    line-height: 1.3;
  }
  .p-video__meta {
    display: block;
    margin-top: 0.2mm;
    color: #64748b;
    font-size: 6.6pt;
    line-height: 1.35;
  }
  .p-video__body a {
    display: block;
    margin-top: 0.2mm;
    color: #0369a1;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 5.6pt;
    line-height: 1.35;
    word-break: break-all;
  }

  .p-folder {
    margin-top: 1.2mm !important;
    color: #475569;
    font-size: 6.8pt;
    line-height: 1.4;
  }
  .p-folder a {
    color: #0369a1;
    word-break: break-all;
  }

  .p-postgrid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2.6mm;
    margin-top: 1.8mm;
  }
  .p-post {
    overflow: hidden;
    border: 0.6pt solid #cbd5e1;
    border-radius: 1mm;
    background: #fff;
    break-inside: avoid;
  }
  .p-post__frame {
    display: grid;
    place-items: center;
    height: 52mm;
    padding: 1.4mm;
    border-bottom: 0.6pt solid #e2e8f0;
    background: #f8fafc;
  }
  .p-post .print-portfolio-img {
    display: block !important;
    width: 100% !important;
    height: 48mm !important;
    max-height: none !important;
    margin: 0 auto !important;
    padding: 4px !important;
    border: 1px solid #e2e8f0 !important;
    border-radius: 6px !important;
    background: #f8fafc !important;
    object-fit: contain !important;
    object-position: center !important;
  }
  .p-post figcaption {
    padding: 1.3mm;
  }
  .p-post figcaption strong {
    display: block;
    font-size: 6.6pt;
    line-height: 1.3;
  }
  .p-post figcaption span {
    display: block;
    margin-top: 0.3mm;
    color: #64748b;
    font-size: 5.8pt;
    line-height: 1.3;
  }
  .p-post figcaption a {
    display: inline-block;
    margin-top: 0.7mm;
    color: #0369a1;
    font-size: 6pt;
    text-decoration: underline;
    text-decoration-color: #cbd5e1;
  }
}

````

---

## 4. AUDIT & NEXT-STEP SUGGESTION REQUESTS FOR THE REVIEWING MODEL

1. **Bundle Splitting & Code Chunking**: Main entry `index.js` is now down to `174.20 kB` (`51.84 kB` gzip) with lazy-loaded `GithubShowcase`, `HeroGlassCanvas`, and `PrintCV`; monitor chunk preloading on slow mobile connections.
2. **Responsive Edge Cases**: Verify exact behavior at `360px`, `393px`, `768px`, `1024px`, and `1440px` across both `EN` and `ગુજરાતી` (`gu`), plus auto-hiding mobile header vs `.chapter-pill` overlap avoidance.
3. **Motion & Print Typography**: Verify `ScrollStackDeck` (`6` dossiers), `VelocityTicker` speed scaling, `ScrollTiltStage`, and 2-page A4 `@media print` pagination with 6 Capabilities blocks.
