# Full Codebase Audit Dossier — Ved Mangukiya Portfolio & CV (`d:\02_Academics & Career\CV`)

> **Purpose**: Complete, verbatim single-file codebase snapshot prepared for deep engineering review by a frontier LLM (bug hunting, React 19 runtime/hook audits, CSS cascade & specificity conflicts, accessibility/keyboard focus gaps, responsive & print PDF issues, performance bottlenecks, dead code / unused dependency removal, and concrete fixes).

## How to Audit This Dossier (Prompt Instructions for Reviewing LLM)
Please inspect the full repository source code below and return concrete, prioritized findings with exact filenames, symbol names, and surgical code patches across:
1. **Bugs & Edge Cases**: Stale closures, race conditions in async image/PDF printing, modal focus management/aria-hidden hazards, Lenis vs native scroll sync issues, iframe loading/cleanup bugs.
2. **CSS Cascade & Dead Rules Audit**: Duplicate/overridden selectors inside `src/styles/main.css` (e.g., older card/cream classes left from prior iterations), z-index layering, responsive overflows, `@media print` A4 page-break risks.
3. **Performance & Bundle Hygiene**: Unused npm packages (`package.json`), image/font loading optimizations, main-thread listeners, CSS selector weight, or layout thrashing.
4. **Accessibility & Keyboard UX**: Focus trapping in `.modal-overlay` / `#zoom-viewer`, `aria-expanded` / `aria-pressed` accuracy, reduced-motion adherence, color contrast, touch target sizing.
5. **Code Quality & Maintainability**: Duplication across components or between `WorkShowcase.jsx` and `PrintCV.jsx`, cleaner state modeling.

---

## 1. Repository File Inventory (`src/` & Config)
| File | Lines | Size (KB) |
|---|---:|---:|
| `package.json` | 23 | 0.6 KB |
| `vite.config.js` | 22 | 0.6 KB |
| `index.html` | 48 | 2.1 KB |
| `src/main.jsx` | 16 | 0.4 KB |
| `src/hooks/usePerformanceTier.js` | 83 | 2.6 KB |
| `src/i18n.js` | 234 | 17.5 KB |
| `src/utils/feedbackEngine.js` | 392 | 12.3 KB |
| `src/components/icons/TechIcons.jsx` | 144 | 3.9 KB |
| `src/components/brand/VedSignature.jsx` | 166 | 4.9 KB |
| `src/components/motion/ScrollRuler.jsx` | 40 | 1.3 KB |
| `src/components/motion/ScrollStack.jsx` | 235 | 6.9 KB |
| `src/components/sections/WorkShowcase.jsx` | 582 | 22.0 KB |
| `src/components/sections/GithubShowcase.jsx` | 413 | 14.8 KB |
| `src/components/sections/PrintCV.jsx` | 551 | 21.2 KB |
| `src/config/portfolioData.js` | 997 | 57.0 KB |
| `src/App.jsx` | 2042 | 78.2 KB |
| `src/styles/main.css` | 6934 | 134.3 KB |
| `src/config/githubContribSnapshot.json` | 1 | 45.0 KB (schema summarized below) |

## 2. Public Assets Inventory (`public/`)
| Asset Path | Size (KB) |
|---|---:|
| `public/favicon.svg` | 0.4 KB |
| `public/logos/amazon.svg` | 2.0 KB |
| `public/logos/anthropic.svg` | 0.3 KB |
| `public/logos/antigravity.svg` | 6.6 KB |
| `public/logos/canva.svg` | 2.8 KB |
| `public/logos/claude.svg` | 2.0 KB |
| `public/logos/cursor.svg` | 0.8 KB |
| `public/logos/deepseek.svg` | 2.1 KB |
| `public/logos/elevenlabs.svg` | 0.1 KB |
| `public/logos/firebase.svg` | 1.2 KB |
| `public/logos/flipkart.svg` | 0.7 KB |
| `public/logos/githubcopilot.svg` | 1.5 KB |
| `public/logos/google-drive.svg` | 1.3 KB |
| `public/logos/google-flow.webp` | 3.6 KB |
| `public/logos/google-sheets.svg` | 1.5 KB |
| `public/logos/googlegemini.svg` | 3.6 KB |
| `public/logos/grok.svg` | 0.9 KB |
| `public/logos/html5.svg` | 0.9 KB |
| `public/logos/meesho.png` | 26.5 KB |
| `public/logos/ms-excel.svg` | 4.7 KB |
| `public/logos/ms-powerpoint.svg` | 5.9 KB |
| `public/logos/ms-word.svg` | 3.9 KB |
| `public/logos/openai.svg` | 2.4 KB |
| `public/logos/perplexity.svg` | 0.5 KB |
| `public/logos/react.svg` | 3.6 KB |
| `public/logos/vercel.svg` | 0.1 KB |
| `public/logos/vscode.svg` | 3.3 KB |
| `public/logos/windsurf.svg` | 0.8 KB |
| `public/og.png` | 69.0 KB |
| `public/portfolio/design/web-page-001-1400.webp` | 21.0 KB |
| `public/portfolio/design/web-page-001-700.webp` | 16.6 KB |
| `public/portfolio/design/web-page-002-1400.webp` | 41.6 KB |
| `public/portfolio/design/web-page-002-700.webp` | 32.1 KB |
| `public/portfolio/design/web-page-003-1400.webp` | 19.2 KB |
| `public/portfolio/design/web-page-003-700.webp` | 15.2 KB |
| `public/portfolio/design/web-page-004-1400.webp` | 24.3 KB |
| `public/portfolio/design/web-page-004-700.webp` | 19.3 KB |
| `public/portfolio/design/web-page-005-1400.webp` | 36.6 KB |
| `public/portfolio/design/web-page-005-700.webp` | 29.0 KB |
| `public/portfolio/design/web-page-006-1400.webp` | 19.1 KB |
| `public/portfolio/design/web-page-006-700.webp` | 15.0 KB |
| `public/portfolio/masters/aura-campaign.png` | 2452.4 KB |
| `public/portfolio/masters/aurex-brochure-p1.png` | 796.0 KB |
| `public/portfolio/masters/aurex-brochure-p2.png` | 566.3 KB |
| `public/portfolio/masters/aurex-brochure-p3.png` | 367.4 KB |
| `public/portfolio/masters/aurex-brochure-p4.png` | 508.7 KB |
| `public/portfolio/masters/aurex-brochure-p5.png` | 669.5 KB |
| `public/portfolio/masters/aurex-brochure-p6.png` | 103.1 KB |
| `public/portfolio/masters/aurex-brochure.png` | 2660.6 KB |
| `public/portfolio/masters/certificate-design.png` | 1217.0 KB |
| `public/portfolio/masters/marketing-poster.png` | 1278.6 KB |
| `public/portfolio/masters/monolith-3d-poster.png` | 7371.8 KB |
| `public/portfolio/masters/nexa-brochure-p1.png` | 1018.7 KB |
| `public/portfolio/masters/nexa-brochure-p2.png` | 408.9 KB |
| `public/portfolio/masters/nexa-brochure-p3.png` | 156.2 KB |
| `public/portfolio/masters/nexa-brochure-p4.png` | 120.3 KB |
| `public/portfolio/masters/nexa-brochure.png` | 2632.5 KB |
| `public/portfolio/masters/solea-editorial-p2.png` | 1296.0 KB |
| `public/portfolio/masters/solea-editorial-p3.png` | 592.7 KB |
| `public/portfolio/masters/solea-editorial.png` | 4147.9 KB |
| `public/portfolio/masters/swiss-poster.png` | 2610.1 KB |
| `public/portfolio/masters/terra-packaging.png` | 2297.9 KB |
| `public/portfolio/masters/vastu-brochure-p1.png` | 1992.0 KB |
| `public/portfolio/masters/vastu-brochure-p2.png` | 544.0 KB |
| `public/portfolio/masters/vastu-brochure-p3.png` | 431.0 KB |
| `public/portfolio/masters/vastu-brochure-p4.png` | 131.8 KB |
| `public/portfolio/masters/vastu-brochure.png` | 2958.6 KB |
| `public/portfolio/masters/veriflow-carousel.png` | 160.9 KB |
| `public/portfolio/masters/veriflow-s1.png` | 160.9 KB |
| `public/portfolio/masters/veriflow-s2.png` | 131.1 KB |
| `public/portfolio/masters/veriflow-s3.png` | 116.5 KB |
| `public/portfolio/masters/veriflow-s4.png` | 119.4 KB |
| `public/portfolio/masters/veriflow-s5.png` | 104.3 KB |
| `public/portfolio/posts/aura-campaign-600.webp` | 38.5 KB |
| `public/portfolio/posts/aura-campaign.webp` | 112.7 KB |
| `public/portfolio/posts/aurex-brochure-600.webp` | 21.8 KB |
| `public/portfolio/posts/aurex-brochure-p1.webp` | 87.4 KB |
| `public/portfolio/posts/aurex-brochure-p2.webp` | 155.3 KB |
| `public/portfolio/posts/aurex-brochure-p3.webp` | 127.7 KB |
| `public/portfolio/posts/aurex-brochure-p4.webp` | 134.3 KB |
| `public/portfolio/posts/aurex-brochure-p5.webp` | 150.0 KB |
| `public/portfolio/posts/aurex-brochure-p6.webp` | 93.8 KB |
| `public/portfolio/posts/aurex-brochure.webp` | 110.2 KB |
| `public/portfolio/posts/certificate-design-600.webp` | 43.2 KB |
| `public/portfolio/posts/certificate-design.webp` | 116.9 KB |
| `public/portfolio/posts/marketing-poster-600.webp` | 60.4 KB |
| `public/portfolio/posts/marketing-poster.webp` | 140.4 KB |
| `public/portfolio/posts/monolith-3d-poster-600.webp` | 80.3 KB |
| `public/portfolio/posts/monolith-3d-poster.webp` | 266.3 KB |
| `public/portfolio/posts/nails-post-1-600.webp` | 41.0 KB |
| `public/portfolio/posts/nails-post-1.webp` | 104.0 KB |
| `public/portfolio/posts/nails-post-2-600.webp` | 69.3 KB |
| `public/portfolio/posts/nails-post-2.webp` | 195.4 KB |
| `public/portfolio/posts/nails-post-3-600.webp` | 80.7 KB |
| `public/portfolio/posts/nails-post-3.webp` | 224.8 KB |
| `public/portfolio/posts/nails-post-4-600.webp` | 30.7 KB |
| `public/portfolio/posts/nails-post-4.webp` | 69.3 KB |
| `public/portfolio/posts/nexa-brochure-600.webp` | 26.7 KB |
| `public/portfolio/posts/nexa-brochure-p1.webp` | 169.8 KB |
| `public/portfolio/posts/nexa-brochure-p2.webp` | 122.7 KB |
| `public/portfolio/posts/nexa-brochure-p3.webp` | 135.8 KB |
| `public/portfolio/posts/nexa-brochure-p4.webp` | 98.1 KB |
| `public/portfolio/posts/nexa-brochure.webp` | 133.9 KB |
| `public/portfolio/posts/solea-editorial-600.webp` | 39.9 KB |
| `public/portfolio/posts/solea-editorial-p2.webp` | 155.6 KB |
| `public/portfolio/posts/solea-editorial-p3.webp` | 103.0 KB |
| `public/portfolio/posts/solea-editorial.webp` | 154.4 KB |
| `public/portfolio/posts/swiss-poster-600.webp` | 59.6 KB |
| `public/portfolio/posts/swiss-poster.webp` | 209.6 KB |
| `public/portfolio/posts/terra-packaging-600.webp` | 23.2 KB |
| `public/portfolio/posts/terra-packaging.webp` | 129.6 KB |
| `public/portfolio/posts/vastu-brochure-600.webp` | 22.2 KB |
| `public/portfolio/posts/vastu-brochure-p1.webp` | 210.6 KB |
| `public/portfolio/posts/vastu-brochure-p2.webp` | 138.7 KB |
| `public/portfolio/posts/vastu-brochure-p3.webp` | 175.4 KB |
| `public/portfolio/posts/vastu-brochure-p4.webp` | 100.4 KB |
| `public/portfolio/posts/vastu-brochure.webp` | 128.2 KB |
| `public/portfolio/posts/veriflow-carousel-600.webp` | 21.5 KB |
| `public/portfolio/posts/veriflow-carousel.webp` | 54.1 KB |
| `public/portfolio/posts/veriflow-s1-600.webp` | 21.5 KB |
| `public/portfolio/posts/veriflow-s1.webp` | 54.1 KB |
| `public/portfolio/posts/veriflow-s2.webp` | 44.0 KB |
| `public/portfolio/posts/veriflow-s3.webp` | 35.3 KB |
| `public/portfolio/posts/veriflow-s4.webp` | 45.9 KB |
| `public/portfolio/posts/veriflow-s5.webp` | 36.1 KB |
| `public/portfolio/videos/cmat-reel-ai.webp` | 50.6 KB |
| `public/portfolio/videos/docs-formify-demo.mp4` | 4950.7 KB |
| `public/portfolio/videos/docs-formify-video.webp` | 34.8 KB |
| `public/portfolio/videos/mk-advisor-peak-female-107s-60fps.webp` | 28.1 KB |
| `public/portfolio/videos/ssasit-cmat-2027-help-desk-master-vintage-60fps.webp` | 40.0 KB |
| `public/portfolio/videos/ssasit-cmat-reel-ai.webp` | 67.4 KB |
| `public/portfolio/videos/ssasit-mba-cinematic-fpv-3d.webp` | 32.2 KB |
| `public/portfolio/videos/ssasit-mba-fpv-3d-45s-final.webp` | 41.4 KB |

---

## 3. Schema Summary: `src/config/githubContribSnapshot.json`
- **File size**: 45.0 KB (offline snapshot fallback for `GithubShowcase.jsx` and `PrintCV.jsx`).
- **Top-level keys**: `['total', 'contributions']`
- **Yearly totals (`total`)**: `{"2024": 5, "2025": 274, "2026": 372}`
- **Total day entries (`contributions`)**: `1096` (`2026-01-01` to `2024-12-31`)
- **Sample entry**: `{"date": "2026-01-01", "count": 0, "level": 0}`

---

## 4. Complete Verbatim Source Files

### File: `package.json` (23 lines, 0.6 KB)
```json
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
    "@vitejs/plugin-react": "^6.3.1",
    "lenis": "^1.3.30",
    "lucide-react": "^1.88.0",
    "motion": "^15.0.1",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "vite": "^8.4.1"
  }
}
```

### File: `vite.config.js` (22 lines, 0.6 KB)
```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: './' keeps the build portable across Vercel (root) and GitHub Pages (sub-path).
export default defineConfig({
  base: "./",
  plugins: [react()],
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
```

### File: `index.html` (48 lines, 2.1 KB)
```html
<!doctype html>
<html lang="en" data-lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>Ved Mangukiya — Computer Operator, Visual Designer &amp; Frontend Developer, Surat</title>
    <meta
      name="description"
      content="Portfolio and CV of Ved Mangukiya — e-commerce and back-office computer operator, programmatic video editor and visual designer in Katargam, Surat. 7+ years on a PC, ~70 WPM, 95.31 PR."
    />
    <meta name="color-scheme" content="light" />
    <meta name="theme-color" content="#f8f9fb" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Ved Mangukiya — Computer Operator &amp; Visual Systems Designer" />
    <meta
      property="og:description"
      content="E-commerce and office operations, 60fps video edits, multi-page brand brochures and frontend utilities. Based in Katargam, Surat."
    />
    <meta property="og:image" content="./og.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="./favicon.svg" type="image/svg+xml" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="dns-prefetch" href="https://drive.google.com" />
    <link rel="dns-prefetch" href="https://lh3.googleusercontent.com" />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Gujarati:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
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
```

### File: `src/main.jsx` (16 lines, 0.4 KB)
```jsx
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
```

### File: `src/hooks/usePerformanceTier.js` (83 lines, 2.6 KB)
```js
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
```

### File: `src/i18n.js` (234 lines, 17.5 KB)
```js
/** UI copy in direct everyday English and crisp spoken Surat Gujarati. */
export const ui = {
  "a11y.skip": { en: "Skip to main content", gu: "સીધા મેઇન સેક્શન પર જાઓ" },
  "nav.work": { en: "Work", gu: "કામ" },
  "nav.skills": { en: "Skills", gu: "સ્કિલ્સ" },
  "nav.projects": { en: "Projects", gu: "પ્રોજેક્ટ્સ" },
  "nav.background": { en: "Background", gu: "બેકગ્રાઉન્ડ" },
  "nav.contact": { en: "Contact", gu: "સંપર્ક" },
  "nav.cv": { en: "Download PDF", gu: "PDF ડાઉનલોડ" },
  "nav.cvShort": { en: "PDF", gu: "PDF" },
  "nav.videos": { en: "Videos", gu: "વિડિયો" },
  "nav.posts": { en: "Posts", gu: "પોસ્ટ્સ" },
  "nav.sound": { en: "Sound", gu: "અવાજ" },
  "nav.muted": { en: "Muted", gu: "મ્યૂટ" },

  "hero.badge": {
    en: "Open to work · Surat, Gujarat",
    gu: "કામ માટે તૈયાર · સુરત, ગુજરાત",
  },
  "hero.role": {
    en: "Computer Operator, Visual Designer & Frontend Builder",
    gu: "કમ્પ્યુટર ઓપરેટર, વિઝ્યુઅલ ડિઝાઇનર અને ફ્રન્ટએન્ડ બિલ્ડર",
  },
  "hero.lead": {
    en: "No prior formal office title yet — backed by 7+ years of daily desktop work, English-medium schooling, and verified client samples ready to inspect. I handle fast Excel & Google Sheets workflows, 60fps video edits, brand publications, and modern frontend builds with manual review on every deliverable.",
    gu: "ઓફિસ જોબનો ફોર્મલ અનુભવ હજી નથી — પણ 7+ વર્ષથી રોજ કમ્પ્યુટર પર કામ, પૂરું સ્કૂલિંગ ઇંગ્લિશ મીડિયમમાં, અને ક્લાયન્ટ પ્રોડક્શન સેમ્પલ્સ તૈયાર છે. Excel, Google Sheets, 60fps વિડિયો એડિટ, બ્રાન્ડ ડિઝાઇન અને કોડિંગ ટૂલ્સથી ફાસ્ટ કામ કરીને દરેક ફાઇલ જાતે ચેક કરી આપું છું.",
  },
  "hero.whatsapp": { en: "Message on WhatsApp", gu: "WhatsApp કરો" },
  "hero.copyEmail": { en: "Copy email", gu: "ઈમેલ કોપી" },
  "hero.viewWork": { en: "Explore work", gu: "કામ જુઓ" },

  "idcard.eyebrow": { en: "Profile 2026", gu: "પ્રોફાઇલ 2026" },
  "idcard.status": { en: "Available — Surat", gu: "કામ માટે તૈયાર" },
  "idcard.based": { en: "Location", gu: "જગ્યા" },
  "idcard.age": { en: "Age", gu: "ઉંમર" },
  "idcard.languages": { en: "Languages", gu: "ભાષા" },
  "idcard.availability": { en: "Availability", gu: "સમય" },
  "idcard.years": { en: "yrs", gu: "વર્ષ" },

  "metric.years": { en: "Years on a computer", gu: "કમ્પ્યુટર અનુભવ" },
  "metric.wpm": { en: "WPM typing speed", gu: "WPM ટાઇપિંગ સ્પીડ" },
  "metric.commerce": { en: "12th Commerce H.S.C.", gu: "12મું કોમર્સ H.S.C." },
  "metric.portfolio": { en: "Work samples", gu: "ક્લાયન્ટ અને કોન્સેપ્ટ સેમ્પલ્સ" },
  "metric.note": {
    en: "No prior formal job title — seven years of practical desktop skills with verifiable samples right below.",
    gu: "અગાઉ કોઈ ઓફિસ ટાઇટલ નથી — પણ 7 વર્ષમાં બનાવેલું કામ અને ક્લાયન્ટ સેમ્પલ્સ નીચે જોઈ શકાય છે.",
  },

  "tools.label": { en: "Daily tools", gu: "રોજના ટૂલ્સ" },
  "ai.label": { en: "Software & workflow", gu: "સોફ્ટવેર અને વર્કફ્લો" },
  "ai.pitchTitle": {
    en: "Practical AI workflow, manually verified",
    gu: "પ્રૅક્ટિકલ AI વર્કફ્લો, મેન્યુઅલ ચેકિંગ સાથે",
  },
  "ai.pitchBody": {
    en: "I work daily across ChatGPT, Gemini, Claude, Antigravity, Cursor, Excel, and Google Sheets. Using AI tools cuts turnaround time in half, and I check every sheet, layout, and edit manually so the final output is ready to use straight away.",
    gu: "હું રોજ ChatGPT, Gemini, Claude, Antigravity, Cursor, Excel અને Google Sheets પર કામ કરું છું. AI થી કામ ઝડપી થાય છે, અને દરેક શીટ, ડિઝાઇન કે વિડિયો જાતે ચેક કરીને સીધું વાપરી શકાય એવું આપું છું.",
  },

  "work.eyebrow": { en: "Design & Media Archive", gu: "ડિઝાઇન અને મીડિયા આર્કાઇવ" },
  "work.title": { en: "Selected Work", gu: "મારું એડિટેડ કામ" },
  "work.sub": {
    en: "Multi-page A4 brochures, editorial carousels, posters, packaging, and client visuals shown first — with 60fps video reels in the second tab.",
    gu: "પ્રથમ સ્ટેટિક ડિઝાઇન, મલ્ટિ-પેજ A4 બ્રોશર, કેરોસેલ, પોસ્ટર્સ અને પેકેજિંગ — અને બીજા ટેબમાં 60fps વિડિયો એડિટ્સ.",
  },
  "work.swipe": { en: "Swipe to browse", gu: "વધુ જોવા સ્વાઇપ કરો" },
  "work.tabVideos": { en: "Video edits", gu: "વિડિયો એડિટ્સ" },
  "work.tabPosts": { en: "Designs & case studies", gu: "ડિઝાઇન્સ અને કેસ સ્ટડી" },
  "work.play": { en: "Play video", gu: "વિડિયો ચલાવો" },
  "work.watchLarger": { en: "Watch in theater", gu: "મોટું જુઓ" },
  "work.openDrive": { en: "Open in Drive", gu: "Drive માં ખોલો" },
  "work.closePlayer": { en: "Close player", gu: "પ્લેયર બંધ કરો" },
  "work.tapPost": { en: "Open image", gu: "ફોટો ખોલો" },

  "skills.eyebrow": { en: "Core Capabilities", gu: "મુખ્ય સ્કિલ્સ" },
  "skills.title": { en: "Capabilities & Operations", gu: "મારી સ્કિલ્સ" },
  "skills.sub": {
    en: "Practical office, e-commerce, editing, and web skills built over 7 years. Explain your workflow once and I handle recurring execution.",
    gu: "7 વર્ષમાં શીખેલું ઓફિસ, ઈ-કોમર્સ, એડિટિંગ અને વેબ કામ. પ્રોસેસ એક વાર સમજાવો, પછી નિયમિત સંભાળી લઈશ.",
  },

  "projects.eyebrow": { en: "Software & Automation", gu: "વેબ અને ટૂલ્સ" },
  "projects.title": { en: "Tools & Frontend Builds", gu: "મેં બનાવેલા ટૂલ્સ" },
  "projects.sub": {
    en: "Browser-based document utilities, landing pages, and small scripts built to automate repetitive daily tasks cleanly.",
    gu: "રોજના કામ સરળ બનાવવા માટે બનાવેલા બ્રાઉઝર ટૂલ્સ, બિઝનેસ પેજ અને નાના ઓટોમેશન.",
  },
  "projects.docs.role": { en: "Creator & Frontend Developer", gu: "ક્રિએટર અને ફ્રન્ટએન્ડ" },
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
    en: "Quality Control",
    gu: "ક્વોલિટી કંટ્રોલ",
  },
  "projects.vibe.title": {
    en: "Fast Delivery, Verified Output",
    gu: "ફાસ્ટ ડિલિવરી, ક્લીન ફાઇનલ કામ",
  },
  "projects.vibe.desc": {
    en: "I use modern coding editors and automation scripts to handle tight deadlines cleanly, then verify every spreadsheet formula, layout margin, and video frame manually.",
    gu: "ડેડલાઇન પર ઝડપી કામ માટે AI ટૂલ્સનો સારો ઉપયોગ કરું છું, અને મોકલતા પહેલા દરેક ફોર્મ્યુલા, ડિઝાઇન કે વિડિયો જાતે ચેક કરું છું.",
  },
  "projects.vibe.b1": {
    en: "Daily hands-on work with Cursor, Claude Code & Antigravity",
    gu: "Cursor, Claude Code અને Antigravity પર રોજ કામ",
  },
  "projects.vibe.b2": {
    en: "Ready-to-use deliverables tested on desktop and mobile",
    gu: "ડેસ્કટોપ અને મોબાઇલ બંને પર ટેસ્ટ કરેલી ફાઇલ્સ",
  },
  "projects.vibe.b3": {
    en: "Full ownership of formatting, naming, and on-time handoff",
    gu: "ફોર્મેટિંગ અને સમયસર કામ પૂરું કરવાની જવાબદારી",
  },
  "ai.stage1": { en: "AI Models", gu: "AI મોડલ્સ" },
  "ai.stage1Sub": { en: "Research & Writing", gu: "રિસર્ચ" },
  "ai.stage2": { en: "Code Editors", gu: "કોડ એડિટર્સ" },
  "ai.stage2Sub": { en: "Build & Automation", gu: "બિલ્ડ અને ઓટોમેશન" },
  "ai.stage3": { en: "Office & Design", gu: "ઓફિસ અને ડિઝાઇન" },
  "ai.stage3Sub": { en: "Production Suite", gu: "પ્રોડક્શન" },
  "ai.verified": { en: "Verified manually by Ved", gu: "Ved દ્વારા ચેક કરેલું" },
  "projects.gh.eyebrow": { en: "GitHub activity & code", gu: "GitHub એક્ટિવિટી અને કોડ" },
  "projects.gh.title": { en: "Contribution Log & Repositories", gu: "GitHub ગ્રાફ અને પ્રોજેક્ટ્સ" },
  "projects.gh.viewProfile": { en: "GitHub profile", gu: "GitHub જુઓ" },
  "projects.gh.less": { en: "Less", gu: "ઓછું" },
  "projects.gh.more": { en: "More", gu: "વધુ" },
  "projects.gh.live": { en: "Live", gu: "લાઇવ" },
  "projects.gh.code": { en: "Repo", gu: "કોડ" },

  "background.eyebrow": { en: "Academic & Work Approach", gu: "બેકગ્રાઉન્ડ" },
  "background.title": { en: "Education & Working Style", gu: "અભ્યાસ અને કામ કરવાની રીત" },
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
    en: "Quick onboarding — explain a process once and I run it smoothly from day two.",
    gu: "ઝડપથી સમજી જાઉં — પ્રોસેસ એક વાર બતાવો એટલે બીજા દિવસથી જાતે ચાલે.",
  },
  "background.style2": {
    en: "Organised folders, sheets, and clear file naming so nothing requires rework.",
    gu: "ફોલ્ડર, Sheets અને ફાઇલના નામ વ્યવસ્થિત રાખું જેથી ફરી મહેનત ન પડે.",
  },
  "background.style3": {
    en: "Reliable turnaround with careful checking before closing any task.",
    gu: "સમયસર અને ચોક્કસ કામ — ફાઇલ મોકલતા પહેલા પૂરું ચેક.",
  },

  "contact.eyebrow": { en: "Contact", gu: "સંપર્ક" },
  "contact.title": { en: "Get in Touch", gu: "કામ માટે સંપર્ક કરો" },
  "contact.lead": {
    en: "Looking for part-time or full-time work as a computer operator, data entry assistant, video/photo editor, or social media handler in Surat. Message anytime.",
    gu: "સુરતમાં પાર્ટ-ટાઇમ અથવા ફુલ-ટાઇમ કમ્પ્યુટર ઓપરેટર, ડેટા એન્ટ્રી, વિડિયો/ફોટો એડિટર કે સોશ્યલ મીડિયા કામ માટે સંપર્ક કરી શકો છો.",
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

  "footer.rights": { en: "Ved Mangukiya — Katargam, Surat", gu: "Ved Mangukiya — કાતારગામ, સુરત" },

  "modal.nowPlaying": { en: "Now playing", gu: "ચાલુ છે" },
  "modal.close": { en: "Close", gu: "બંધ કરો" },
  "modal.openDrive": { en: "Open in Drive", gu: "Drive માં ખોલો" },
  "modal.prev": { en: "Previous", gu: "પાછળ" },
  "modal.next": { en: "Next", gu: "આગળ" },
  "modal.openOriginal": { en: "Open original in Drive", gu: "ઓરિજિનલ Drive માં જુઓ" },
  "modal.openFull": { en: "Open full-res image", gu: "ફુલ-સાઇઝ ઇમેજ જુઓ" },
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
```

### File: `src/utils/feedbackEngine.js` (392 lines, 12.3 KB)
```js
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
```

### File: `src/components/icons/TechIcons.jsx` (144 lines, 3.9 KB)
```jsx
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
```

### File: `src/components/brand/VedSignature.jsx` (166 lines, 4.9 KB)
```jsx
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
```

### File: `src/components/motion/ScrollRuler.jsx` (40 lines, 1.3 KB)
```jsx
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
```

### File: `src/components/motion/ScrollStack.jsx` (235 lines, 6.9 KB)
```jsx
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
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
  const targetScale = Math.max(isMobile ? 0.92 : 0.9, 1 - (total - 1 - index) * (isMobile ? 0.015 : 0.018));
  const targetDim = index < total - 1 ? Math.min(0.14, (total - 1 - index) * 0.035) : 0;

  const scale = useTransform(progress, [start, end, 1], [1, 1, targetScale]);
  const dimOpacity = useTransform(progress, [start, end, 1], [0, 0, targetDim]);
  const topOffset = (isMobile ? 64 : 78) + index * (isMobile ? 8 : 11);

  if (reduceMotion) {
    return (
      <div className={`stack-slot ${isMobile ? "stack-slot--mobile" : ""} ${className}`.trim()}>
        {children}
      </div>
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

export function ScrollChapterHeader({ id, eyebrow, title, sub }) {
  return (
    <header className="section__head" id={id}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <div className="section__headrow">
        <div className="section__title-wrap">
          <h2>{title}</h2>
        </div>
        {sub ? <p className="section__sub">{sub}</p> : null}
      </div>
    </header>
  );
}

/**
 * Single-pass cryptographic scramble-to-settle role reveal in the hero.
 * Settles once on load (~480ms), never loops continuously, respects reduced motion.
 */
const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_-";
export function ScrambleDecodeText({ text = "", className = "" }) {
  const { reduceMotion } = usePerformanceTier();
  const [output, setOutput] = useState(text);

  useEffect(() => {
    if (reduceMotion || !text) {
      setOutput(text);
      return undefined;
    }
    let frame = 0;
    const totalFrames = 18;
    const len = text.length;
    let rafId = 0;
    let lastTime = 0;

    const step = (now) => {
      if (now - lastTime < 26) {
        rafId = requestAnimationFrame(step);
        return;
      }
      lastTime = now;
      frame += 1;
      const revealed = Math.floor((frame / totalFrames) * len);
      let next = "";
      for (let i = 0; i < len; i += 1) {
        const ch = text[i];
        if (i < revealed || ch === " " || ch === "," || ch === "&") {
          next += ch;
        } else {
          next += SCRAMBLE_GLYPHS[(frame * 7 + i * 3) % SCRAMBLE_GLYPHS.length];
        }
      }
      setOutput(next);
      if (frame < totalFrames) {
        rafId = requestAnimationFrame(step);
      } else {
        setOutput(text);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [text, reduceMotion]);

  return (
    <span className={className} aria-label={text}>
      {output}
    </span>
  );
}

export function CinemaShutter({ className = "", children }) {
  return <div className={className}>{children}</div>;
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

export function ScrollTiltStage({ className = "", children }) {
  const { reduceMotion, isMobile } = usePerformanceTier();
  if (reduceMotion || isMobile) return <div className={className}>{children}</div>;
  return <TiltStageScrubbed className={className}>{children}</TiltStageScrubbed>;
}

/**
 * True-spring Magnetic CTA wrapper on desktop + haptic tap press on mobile.
 */
export function MagneticWrap({ className = "", strength = 4, children }) {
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
      whileTap={{ scale: 0.97 }}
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
```

### File: `src/components/sections/WorkShowcase.jsx` (582 lines, 22.0 KB)
```jsx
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
import { ScrollChapterHeader } from "../motion/ScrollStack";
import { playCarouselSnap, playHover, playModalOpen, playSwitch } from "../../utils/feedbackEngine";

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

const POST_FILTERS = [
  { id: "all", label: { en: "All", gu: "બધા" } },
  { id: "brochures", label: { en: "Brochures (4–6p)", gu: "બ્રોશર (4–6p)" } },
  { id: "carousels", label: { en: "Carousels & Lookbooks", gu: "કેરોસેલ" } },
  { id: "posters", label: { en: "Posters & Campaigns", gu: "પોસ્ટર્સ અને એડ્સ" } },
  { id: "branding", label: { en: "Brand & Packaging", gu: "બ્રાન્ડ અને પેકેજિંગ" } },
  { id: "client", label: { en: "Client Work", gu: "ક્લાયન્ટ કામ" } },
];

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
  const [postFilter, setPostFilter] = useState("all");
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
    // Open the spacious unobstructed Cinema Modal on all viewports (avoids cramped card iframes)
    playModalOpen();
    onOpenCinema(id);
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
        />

        <div className="work-controls-row">
          <div
            className="tabs"
            role="tablist"
            aria-label="Portfolio sections"
            data-active={activeTab}
          >
            <button
              className={`tab ${activeTab === "posts" ? "is-active" : ""}`}
              id="tab-posts"
              type="button"
              role="tab"
              aria-selected={activeTab === "posts"}
              aria-controls="panel-posts"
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
            <button
              className={`tab ${activeTab === "videos" ? "is-active" : ""}`}
              id="tab-videos"
              type="button"
              role="tab"
              aria-selected={activeTab === "videos"}
              aria-controls="panel-videos"
              tabIndex={activeTab === "videos" ? 0 : -1}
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
          </div>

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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rail-filmhead">
                <div className="rail-sprockets" aria-hidden="true" />
                <div className="rail-filmhead__meta">
                  <span className="mono rail-reel-counter">
                    REEL 0{activeVideoDot + 1} / 0{videos.length} — 60FPS
                  </span>
                  <span className="mono rail-reel-sub">
                    {lang === "gu" ? "ક્લાયન્ટ પ્રોડક્શન રીલ્સ" : "Client production reels"}
                  </span>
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
                    <article
                      key={video.id}
                      className={`video-card ${isActiveRail ? "is-focused" : ""}`}
                      data-id={video.id}
                    >
                      <div className="video-media">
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
                      </div>

                      <div className="video-body">
                        <div className="video-meta-row">
                          <span className="video-cat">{video.category[lang] || video.category.en}</span>
                          <span className="video-duration-pill">
                            {video.duration}, {video.fps}fps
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
                          </a>
                        </div>
                      </div>
                    </article>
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
              <div className="post-filters" role="group" aria-label="Filter designs by category">
                {POST_FILTERS.map((f) => {
                  const count =
                    f.id === "all"
                      ? posts.length
                      : posts.filter((p) => p.filterGroup === f.id).length;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      className={`post-filter-pill ${postFilter === f.id ? "is-active" : ""}`}
                      aria-pressed={postFilter === f.id}
                      onClick={() => {
                        playSwitch();
                        setPostFilter(f.id);
                        setActivePostDot(0);
                      }}
                    >
                      <span>{f.label[lang] || f.label.en}</span>
                      <span className="post-filter-pill__count">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div
                className="post-grid post-grid--rail"
                id="post-grid"
                ref={postGridRef}
                onScroll={() => {
                  const filtered =
                    postFilter === "all"
                      ? posts
                      : posts.filter((p) => p.filterGroup === postFilter);
                  handleRailScroll(postGridRef, filtered.length, setActivePostDot);
                }}
              >
                {(postFilter === "all"
                  ? posts
                  : posts.filter((p) => p.filterGroup === postFilter)
                ).map((post, index) => {
                  const realIndex = posts.indexOf(post);
                  const title = post.title[lang] || post.title.en;
                  const isLandscape = post.ratio === "landscape";
                  return (
                    <article key={post.id} className="post-card">
                      <button
                        className={`post-card__media ${post.fit === "contain" ? "is-contain" : ""}`}
                        type="button"
                        data-cursor="Inspect"
                        aria-label={`${t("work.tapPost", lang)} — ${title}`}
                        onPointerEnter={playHover}
                        onClick={() => {
                          playModalOpen();
                          onOpenPost(realIndex);
                        }}
                      >
                        <SmartImage
                          src={asset(post.thumb)}
                          driveId={post.driveId}
                          driveSize={600}
                          width={600}
                          height={isLandscape ? 424 : 600}
                          priority={index < 4}
                          alt={post.title.en}
                        />
                        {post.badge ? (
                          <span className="post-card__badge">{post.badge[lang] || post.badge.en}</span>
                        ) : null}
                        <span className="post-card__zoom" aria-hidden="true">
                          <ActionIcon name="expand" size={14} />
                        </span>
                      </button>
                      <div className="post-card__body">
                        <span className="post-card__cat">
                          {post.category[lang] || post.category.en}
                        </span>
                        <h3 className="post-card__title">{title}</h3>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="video-carousel-meta video-carousel-meta--mobile-only" aria-hidden="true">
                <div className="video-dots">
                  {(postFilter === "all"
                    ? posts
                    : posts.filter((p) => p.filterGroup === postFilter)
                  ).map((p, i) => (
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
```

### File: `src/components/sections/GithubShowcase.jsx` (413 lines, 14.8 KB)
```jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import githubContribSnapshot from "../../config/githubContribSnapshot.json";
import { githubRepoCount, githubRepos, githubUsername, links } from "../../config/portfolioData";
import { t } from "../../i18n";
import { ActionIcon } from "../icons/TechIcons";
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
        <div className={`gh-panel ${animated ? "is-animated" : ""}`}>
          <div className="gh-card__head">
            <div className="gh-card__titleblock">
              <div className="gh-card__eyebrow-row">
                <span className="mono gh-card__kicker">{t("projects.gh.eyebrow", lang)}</span>
              </div>
              <h3>{t("projects.gh.title", lang)}</h3>
            </div>
            <div className="gh-card__stats">
              <div className="gh-stat">
                <strong id="gh-total-count">{animated ? displayTotal : total}</strong>
                <span>{yearFilter === "all" ? "contributions (2024–2026)" : `contributions (${yearFilter})`}</span>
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
                <ActionIcon name="github" size={14} />
                <span>{t("projects.gh.viewProfile", lang)}</span>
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
        </div>
      </div>

      {/* 2x2 Architectural Repository Index */}
      <div className="repo-grid" id="gh-repos">
        {githubRepos.map((repo) => (
          <article key={repo.name} className="repo-card repo-entry">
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
                  <ActionIcon name="github" size={13} />
                  <span>{t("projects.gh.code", lang)}</span>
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
                    <ActionIcon name="external" size={13} />
                    <span>{t("projects.gh.live", lang)}</span>
                  </a>
                ) : null}
              </div>
              {repo.tag ? (
                <span className="repo-card__tag mono">{repo.tag[lang] || repo.tag.en}</span>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
```

### File: `src/components/sections/PrintCV.jsx` (551 lines, 21.2 KB)
```jsx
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

/** Resolve one or more official brand marks for a print list item. */
const logoFiles = (item = {}) => {
  if (Array.isArray(item.dual) && item.dual.length) return item.dual;
  if (item.file) return [item.file];
  if (item.slug) return [`${item.slug}.svg`];
  return [];
};

export function PrintCV({ lang = "en" }) {
  const contribData = contribSnapshot;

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

  const codePosts = posts.filter((p) => p.codeBuilt);
  const clientPosts = posts.filter((p) => !p.codeBuilt);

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
                    {logoFiles(item).map((file) => (
                      <img
                        key={file}
                        src={asset(`logos/${file}`)}
                        alt=""
                        width="10"
                        height="10"
                        loading="eager"
                        decoding="async"
                      />
                    ))}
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
            {isGu ? "ક્લાયન્ટ પોસ્ટ્સ અને સર્ટિફિકેટ" : "Client Posts & Certificate"}{" "}
            <span>{String(clientPosts.length).padStart(2, "0")}</span>
          </h3>
          <div className="p-postgrid">
            {clientPosts.map((p) => {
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
                    {p.driveId ? (
                      <a href={driveView(p.driveId)}>
                        {isGu ? "Drive માં જુઓ" : "View in Drive"}
                      </a>
                    ) : null}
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

      {/* ==================== PAGE 3 : MULTI-PAGE INDUSTRY BROCHURES (6P + 4P + 4P) ==================== */}
      {codePosts.length > 0 ? (
        <article className="p-page p-page--three">
          <header className="p-pagehead">
            <div>
              <p className="p-kicker">
                {isGu
                  ? "02 / મલ્ટિ-પેજ A4 કોર્પોરેટ બ્રોશર્સ · સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ્સ"
                  : "02 / MULTI-PAGE A4 BROCHURE SYSTEMS · SELF-INITIATED CONCEPTS"}
              </p>
              <h2>
                {isGu
                  ? "ફાર્મા (6p), આર્કિટેક્ચર (4p) અને IT કોર્પોરેટ (4p) બ્રોશર્સ"
                  : "Pharma (6p), Architecture (4p) & IT Corporate (4p) Brochures"}
              </h2>
            </div>
            <p>
              Complete Multi-Page Publications (Cover, About, Operations &amp; Contact)
              <br />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </header>

          {["aurex-brochure", "vastu-brochure", "nexa-brochure"]
            .map((id) => codePosts.find((p) => p.id === id))
            .filter(Boolean)
            .map((bro) => {
              const cs = bro.caseStudy;
              const pages = bro.gallery.slice(1);
              return (
                <section key={bro.id} className="p-cs-block p-cs-block--brochure">
                  <div className="p-cs-split p-cs-split--bro">
                    <img
                      className="print-portfolio-img p-cs-heroimg p-cs-heroimg--bro"
                      src={asset(bro.image)}
                      alt={bro.title.en}
                      loading="eager"
                    />
                    <div className="p-cs-info">
                      <span className="p-cs-tag">{bro.projectType.en} · {bro.badge.en}</span>
                      <h3>{bro.title[lang] || bro.title.en}</h3>
                      <p>{cs.concept}</p>
                      <p className="p-cs-meta"><strong>Fonts:</strong> {cs.typography}</p>
                      <div className="p-cs-swatches">
                        {cs.palette.map((c) => (
                          <span key={c.hex} className="p-cs-chip">
                            <i style={{ background: c.hex }} />
                            {c.hex}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className={pages.length === 6 ? "p-strip-6" : "p-strip-4"}>
                    {pages.map((g) => (
                      <figure key={g.image} className="p-mini p-mini--bro">
                        <img className="print-portfolio-img" src={asset(g.image)} alt={g.label} loading="eager" />
                        <figcaption>{g.label}</figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              );
            })}

          <footer className="p-foot">
            <span className="p-foot__sig">
              <VedSignature compact />
              <span>All 14 A4 brochure pages coded deterministically in HTML/CSS/SVG + 4K stock photo compositing</span>
            </span>
            <span>{profile.name} · Page 3 of 4</span>
          </footer>
        </article>
      ) : null}

      {/* ==================== PAGE 4 : CAROUSEL, PACKAGING, EDITORIAL & POSTERS ==================== */}
      {codePosts.length > 0 ? (
        <article className="p-page p-page--four">
          <header className="p-pagehead">
            <div>
              <p className="p-kicker">03 / CAROUSELS, PACKAGING &amp; ART DIRECTION · SELF-INITIATED CONCEPTS</p>
              <h2>
                {isGu
                  ? "5-સ્લાઇડ કેરોસેલ, પેકેજિંગ, એડિટોરિયલ અને 3D પોસ્ટર્સ"
                  : "5-Slide Carousel, Front/Back Packaging, Editorial & Posters"}
              </h2>
            </div>
            <p>
              Distinct Typography, HEX Tokens &amp; Grid Rationale
              <br />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </header>

          {(() => {
            const vf = codePosts.find((p) => p.id === "veriflow-carousel");
            if (!vf) return null;
            const cs = vf.caseStudy;
            return (
              <section className="p-cs-block p-cs-block--tight">
                <div className="p-cs-rowhead">
                  <div>
                    <span className="p-cs-tag">{vf.projectType.en} · {vf.badge.en}</span>
                    <h3>{vf.title[lang] || vf.title.en}</h3>
                  </div>
                  <div className="p-cs-swatches">
                    {cs.palette.map((c) => (
                      <span key={c.hex} className="p-cs-chip"><i style={{ background: c.hex }} />{c.hex}</span>
                    ))}
                  </div>
                </div>
                <p className="p-cs-line"><strong>Type &amp; Grid:</strong> {cs.typography} — {cs.concept}</p>
                <div className="p-strip-5">
                  {vf.gallery.map((g) => (
                    <figure key={g.image} className="p-mini p-mini--sq">
                      <img className="print-portfolio-img" src={asset(g.image)} alt={g.label} loading="eager" />
                      <figcaption>{g.label}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            );
          })()}

          {(() => {
            const terra = codePosts.find((p) => p.id === "terra-packaging");
            if (!terra) return null;
            const cs = terra.caseStudy;
            return (
              <section className="p-cs-block p-cs-block--tight">
                <div className="p-cs-split p-cs-split--compact">
                  <img className="print-portfolio-img p-cs-heroimg p-cs-heroimg--xs" src={asset(terra.image)} alt={terra.title.en} loading="eager" />
                  <div className="p-cs-info">
                    <span className="p-cs-tag">{terra.projectType.en} · {terra.badge.en}</span>
                    <h3>{terra.title[lang] || terra.title.en}</h3>
                    <p>{cs.concept}</p>
                    <p className="p-cs-meta"><strong>Fonts:</strong> {cs.typography}</p>
                    <div className="p-cs-swatches">
                      {cs.palette.map((c) => (
                        <span key={c.hex} className="p-cs-chip"><i style={{ background: c.hex }} />{c.hex}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}

          <div className="p-casegrid p-casegrid--compact">
            {["solea-editorial", "swiss-poster", "aura-campaign", "monolith-3d-poster"]
              .map((id) => codePosts.find((p) => p.id === id))
              .filter(Boolean)
              .map((p) => {
                const cs = p.caseStudy;
                return (
                  <figure key={p.id} className="p-casecard p-casecard--compact">
                    <div className="p-casecard__frame">
                      <img className="print-portfolio-img" src={asset(p.thumb || p.image)} alt={p.title.en} loading="eager" />
                    </div>
                    <figcaption>
                      <span className="p-cs-tag">{p.projectType.en} · {p.badge.en}</span>
                      <strong>{p.title[lang] || p.title.en}</strong>
                      <p>{cs.concept}</p>
                      <div className="p-cs-meta"><strong>Type:</strong> {cs.typography}</div>
                      <div className="p-cs-swatches">
                        {cs.palette.map((c) => (
                          <span key={c.hex} className="p-cs-chip"><i style={{ background: c.hex }} />{c.hex}</span>
                        ))}
                      </div>
                    </figcaption>
                  </figure>
                );
              })}
          </div>

          <footer className="p-foot">
            <span className="p-foot__sig">
              <VedSignature compact />
              <span>Interactive multi-page brochures, 3-look lookbook &amp; full case studies available on the portfolio website</span>
            </span>
            <span>{profile.name} · Page 4 of 4</span>
          </footer>
        </article>
      ) : null}
    </div>
  );
}
```

### File: `src/config/portfolioData.js` (997 lines, 57.0 KB)
```js
/**
 * Single source of truth for every portfolio item.
 * Add a new video/post here and it appears on the site + in the print PDF.
 *
 * Drive links use the file id only; embed/thumbnail URLs are derived below.
 */

const BASE = import.meta.env.BASE_URL;
export const asset = (path) => `${BASE}${path.replace(/^\/+/, "")}`;

const MASTER_PNGS = new Set([
  "aura-campaign",
  "aurex-brochure",
  "aurex-brochure-p1",
  "aurex-brochure-p2",
  "aurex-brochure-p3",
  "aurex-brochure-p4",
  "aurex-brochure-p5",
  "aurex-brochure-p6",
  "certificate-design",
  "marketing-poster",
  "monolith-3d-poster",
  "nexa-brochure",
  "nexa-brochure-p1",
  "nexa-brochure-p2",
  "nexa-brochure-p3",
  "nexa-brochure-p4",
  "solea-editorial",
  "solea-editorial-p2",
  "solea-editorial-p3",
  "swiss-poster",
  "terra-packaging",
  "vastu-brochure",
  "vastu-brochure-p1",
  "vastu-brochure-p2",
  "vastu-brochure-p3",
  "vastu-brochure-p4",
  "veriflow-carousel",
  "veriflow-s1",
  "veriflow-s2",
  "veriflow-s3",
  "veriflow-s4",
  "veriflow-s5",
]);

/** Resolves lightweight preview WebP paths to uncompressed lossless PNG masters on click/zoom. */
export function masterAsset(path = "") {
  const clean = path.replace(/^\/+/, "");
  const m = clean.match(/^portfolio\/posts\/([^/]+)\.webp$/);
  if (m && MASTER_PNGS.has(m[1])) {
    return asset(`portfolio/masters/${m[1]}.png`);
  }
  return asset(clean);
}

export const profile = {
  name: "Ved Mangukiya",
  firstName: "Ved",
  age: 17,
  location: "Katargam, Surat, Gujarat",
  email: "vedmangukiya05@gmail.com",
  phoneDisplay: "+91 98258 81172",
  phoneHref: "tel:+919825881172",
  whatsapp: "https://wa.me/919825881172",
  headline: "E-Commerce & Office Computer Operator, Image & Video Editor",
  availability: {
    en: "Part-time schedule, full-time output — Surat (office)",
    gu: "પાર્ટ-ટાઇમ શેડ્યૂલ, ફુલ-ટાઇમ આઉટપુટ — સુરત (ઓફિસ)",
  },
  availabilityShort: {
    en: "Part-time, full-time output",
    gu: "પાર્ટ-ટાઇમ, ફુલ-ટાઇમ આઉટપુટ",
  },
  languages: { en: "English, Gujarati, Hindi", gu: "English, ગુજરાતી, હિન્દી" },
};

export const driveFolder =
  "https://drive.google.com/drive/folders/1-NCbzrq3O3Tr83QD4zCVHold37PSSY6F?usp=sharing";
export const studioDriveFolder =
  "https://drive.google.com/drive/folders/1GeSIXFidZiU0eSkHajm3KBs0jsBjmNWO?usp=sharing";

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
      en: "Extended 3D FPV walkthrough of the NAAC A+ campus — boardroom pitches, startup debates and practical business exposure.",
      gu: "NAAC A+ કેમ્પસનો લાંબો સિનેમેટિક 3D FPV વોકથ્રુ — બોર્ડરૂમ પિચ, સ્ટાર્ટઅપ ડિબેટ અને પ્રૅક્ટિકલ બિઝનેસ એક્સપોઝર.",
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
 * PART B — 15 portfolio designs: 9 Art-Directed Studio Concepts (including
 * 3 complete multi-page brochures, multi-slide carousels, posters, packaging)
 * + 6 real client works
 * ------------------------------------------------------------------ */
export const posts = [
  {
    id: "aurex-brochure",
    driveId: "1OwAoFmGRpSXa7ykI89_0sIHPz3ooH9o8",
    codeBuilt: true,
    filterGroup: "brochures",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "6 A4 Pages", gu: "6 A4 પેજ" },
    method: { en: "HTML · CSS · SVG + 4K Photo Grading", gu: "HTML · CSS · SVG + 4K ફોટો" },
    title: {
      en: "Aurex Biopharma — 6-Page A4 Corporate Brochure",
      gu: "Aurex Biopharma — 6-પેજ A4 કોર્પોરેટ બ્રોશર",
    },
    category: { en: "Print & editorial · 6-page brochure", gu: "પ્રિન્ટ અને એડિટોરિયલ · 6-પેજ બ્રોશર" },
    summary: {
      en: "Complete 6-page A4 pharmaceutical concept publication (Cover, About & Vision, Formulations, QA Workflow, Packaging Matrix, Why Aurex & Back Cover) with perspective-mapped vial labeling.",
      gu: "સંપૂર્ણ 6-પેજ A4 ફાર્મા કોન્સેપ્ટ બ્રોશર (કવર, અબાઉટ અને વિઝન, ફોર્મ્યુલેશન, QA વર્કફ્લો, પેકેજિંગ મેટ્રિક્સ, બેક કવર).",
    },
    image: "portfolio/posts/aurex-brochure.webp",
    thumb: "portfolio/posts/aurex-brochure-600.webp",
    ratio: "landscape",
    fit: "contain",
    gallery: [
      { label: "Cover & Spread Mockup", image: "portfolio/posts/aurex-brochure.webp" },
      { label: "Page 01 · Cover & Intro", image: "portfolio/posts/aurex-brochure-p1.webp" },
      { label: "Page 02 · About & Vision", image: "portfolio/posts/aurex-brochure-p2.webp" },
      { label: "Page 03 · Products & Ops", image: "portfolio/posts/aurex-brochure-p3.webp" },
      { label: "Page 04 · QA Workflow", image: "portfolio/posts/aurex-brochure-p4.webp" },
      { label: "Page 05 · Storage Matrix", image: "portfolio/posts/aurex-brochure-p5.webp" },
      { label: "Page 06 · Why Us & Back", image: "portfolio/posts/aurex-brochure-p6.webp" },
    ],
    caseStudy: {
      brief: "Design a 6-page A4 corporate brochure for a fictional regional pharmaceutical formulation company targeting hospital pharmacies and clinic stockists (concept work with zero invented medical approvals).",
      objective: "Communicate cleanroom discipline, dosage clarity, and structured company credibility across 6 cohesive A4 pages.",
      audience: "Hospital pharmacy managers, regional medical distributors, and clinic buyers.",
      concept: "Swiss Clinical Monograph: strict 12-column grid pairing real laboratory vial/capsule photography (with curved 3D label mapping on Page 1) against structured About, Operations, Workflow, and Back Cover sections.",
      typography: "Space Grotesk (700/500 display & headings) · IBM Plex Sans (400/600 editorial copy) · IBM Plex Mono (500/700 batch & data labels)",
      palette: [
        { hex: "#0A2239", role: "Primary · Deep Cobalt" },
        { hex: "#0891B2", role: "Accent · Surgical Cyan" },
        { hex: "#F4F7FA", role: "Background · Sterile Ice" },
        { hex: "#D97706", role: "Secondary · Amber Accent" },
        { hex: "#0F172A", role: "Text · Ink Black" },
      ],
      composition: "A4 portrait (210×297mm @ 1240×1754px), 16mm safe margins, 12-column modular grid, 3mm bleed awareness.",
      techniques: "Curved glass vial perspective label mapping, structured 4-stage QA workflow diagram, deterministic QR catalog block.",
      tools: "HTML5 · CSS3 · SVG · Chromium 2× Print Engine · Pexels 4K Pharma Photography",
    },
  },
  {
    id: "vastu-brochure",
    driveId: "14_XT5j2P9-BYi3QdyAdUHAKgOH8u1dEh",
    codeBuilt: true,
    filterGroup: "brochures",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "4 A4 Pages", gu: "4 A4 પેજ" },
    method: { en: "HTML · CSS + 4K Architecture", gu: "HTML · CSS + 4K આર્કિટેક્ચર" },
    title: {
      en: "Vastu & Void — 4-Page A4 Architecture Brochure",
      gu: "Vastu & Void — 4-પેજ A4 આર્કિટેક્ચર બ્રોશર",
    },
    category: { en: "Print & editorial · architecture brochure", gu: "પ્રિન્ટ અને એડિટોરિયલ · આર્કિટેક્ચર બ્રોશર" },
    summary: {
      en: "Complete 4-page A4 architectural practice monograph (Cover Manifesto, About & Climate Philosophy, Spatial Services & Material Index, Execution Advantages & Contact) built with limestone warmth.",
      gu: "સંપૂર્ણ 4-પેજ A4 આર્કિટેક્ચર સ્ટુડિયો બ્રોશર (કવર, સ્ટુડિયો ફિલોસોફી, સ્પેશિયલ સર્વિસિસ અને મટિરિયલ ઇન્ડેક્સ, કોન્ટેક્ટ).",
    },
    image: "portfolio/posts/vastu-brochure.webp",
    thumb: "portfolio/posts/vastu-brochure-600.webp",
    ratio: "landscape",
    fit: "contain",
    gallery: [
      { label: "Cover & Spread Mockup", image: "portfolio/posts/vastu-brochure.webp" },
      { label: "Page 01 · Cover Manifesto", image: "portfolio/posts/vastu-brochure-p1.webp" },
      { label: "Page 02 · About & Vision", image: "portfolio/posts/vastu-brochure-p2.webp" },
      { label: "Page 03 · Services & Stone", image: "portfolio/posts/vastu-brochure-p3.webp" },
      { label: "Page 04 · Why Us & Contact", image: "portfolio/posts/vastu-brochure-p4.webp" },
    ],
    caseStudy: {
      brief: "Create a 4-page A4 studio profile brochure for a fictional Surat architecture & interior practice focused on passive-cooled concrete and stone spaces.",
      objective: "Present studio philosophy, leadership approach, architectural services, and material palette with serene editorial pacing.",
      audience: "Private residential homeowners, boutique workspace founders, and hospitality developers.",
      concept: "Light, Mass & Climate: contrast sunlit raw concrete photography with warm travertine paper tones, refined Cormorant Garamond serif headlines, and disciplined monospace specification tables.",
      typography: "Cormorant Garamond (600/700 display & quotes) · Plus Jakarta Sans (400/600 body) · Space Mono (400/700 index metadata)",
      palette: [
        { hex: "#EAE6DF", role: "Background · Limestone" },
        { hex: "#181715", role: "Primary · Basalt Ink" },
        { hex: "#9E5A3C", role: "Accent · Terracotta Earth" },
        { hex: "#6E6A63", role: "Secondary · Raw Concrete" },
        { hex: "#F7F5F0", role: "Surface · Warm Plaster" },
      ],
      composition: "A4 editorial grid (1240×1754px), full-bleed cover photography with vertical scrim, balanced 50/50 studio spread.",
      techniques: "Architectural tonal grading, multi-page consistent folio headers/footers, physical cover + spread presentation.",
      tools: "HTML5 · CSS3 · Pexels 4K Concrete Interior Photography · Chromium 2× Renderer",
    },
  },
  {
    id: "nexa-brochure",
    driveId: "1CFX0oZ8ytokdcdiVTWfRL9o1D4h2GyRI",
    codeBuilt: true,
    filterGroup: "brochures",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "4 A4 Pages", gu: "4 A4 પેજ" },
    method: { en: "HTML · CSS + Enterprise IT Grid", gu: "HTML · CSS + IT કોર્પોરેટ ગ્રિડ" },
    title: {
      en: "NexaGrid Systems — 4-Page A4 Tech Brochure",
      gu: "NexaGrid Systems — 4-પેજ A4 IT કોર્પોરેટ બ્રોશર",
    },
    category: { en: "Print & editorial · IT corporate brochure", gu: "પ્રિન્ટ અને એડિટોરિયલ · IT બ્રોશર" },
    summary: {
      en: "4-page B2B technology & UI QA engineering brochure covering company mission, automated testing & web engineering practices, industries served, and sprint delivery SLA.",
      gu: "4-પેજ B2B ટેક્નોલોજી અને UI QA એન્જિનિયરિંગ બ્રોશર — કંપની મિશન, કોર સર્વિસિસ, ઇન્ડસ્ટ્રીઝ અને કોન્ટેક્ટ.",
    },
    image: "portfolio/posts/nexa-brochure.webp",
    thumb: "portfolio/posts/nexa-brochure-600.webp",
    ratio: "landscape",
    fit: "contain",
    gallery: [
      { label: "Cover & Spread Mockup", image: "portfolio/posts/nexa-brochure.webp" },
      { label: "Page 01 · Cover Profile", image: "portfolio/posts/nexa-brochure-p1.webp" },
      { label: "Page 02 · About & Culture", image: "portfolio/posts/nexa-brochure-p2.webp" },
      { label: "Page 03 · Core Practices", image: "portfolio/posts/nexa-brochure-p3.webp" },
      { label: "Page 04 · Why Us & Back", image: "portfolio/posts/nexa-brochure-p4.webp" },
    ],
    caseStudy: {
      brief: "Design a 4-page B2B corporate capabilities brochure for a fictional software engineering and automated UI QA firm.",
      objective: "Present technical services (UI QA, React frontends, sheet/PDF automation, e-commerce catalog ops) clearly for non-technical founders and IT leads.",
      audience: "SaaS founders, IT agency directors, and e-commerce operations heads.",
      concept: "Precision Infrastructure: deep midnight slate covers paired with crisp ice-white interior specification sheets, engineering cobalt accents, and structured capability rows.",
      typography: "Space Grotesk (700/500 headlines) · IBM Plex Sans (400/600 body) · JetBrains Mono (500/700 stack tags)",
      palette: [
        { hex: "#0B1120", role: "Primary · Midnight Slate" },
        { hex: "#2563EB", role: "Accent · Engineering Cobalt" },
        { hex: "#F8FAFC", role: "Background · Ice Surface" },
        { hex: "#10B981", role: "Secondary · Uptime Mint" },
        { hex: "#1E293B", role: "Text · Slate Ink" },
      ],
      composition: "Modular B2B dossier layout, strict hairline rules, 4-column sector matrix, structured back cover.",
      techniques: "Dual-contrast cover/back framing around clean white interior technical spreads, QR dossier link.",
      tools: "HTML5 · CSS3 · Pexels 4K Server Hardware Photography · Chromium 2× Renderer",
    },
  },
  {
    id: "solea-editorial",
    driveId: "15VJeuBT4O-7HeDngEIShVKN1NyUxQriV",
    codeBuilt: true,
    filterGroup: "carousels",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "3 Looks", gu: "3 લુક્સ" },
    method: { en: "HTML · CSS + 4K Portrait", gu: "HTML · CSS + 4K પોર્ટ્રેટ" },
    title: {
      en: "Soléa Atelier — SS ’26 Linen Lookbook (3 Looks)",
      gu: "Soléa Atelier — SS ’26 લિનન લુકબુક (3 લુક્સ)",
    },
    category: { en: "Editorial & fashion lookbook", gu: "એડિટોરિયલ અને ફેશન લુકબુક" },
    summary: {
      en: "3-part coastal linen lookbook pairing sunlit portrait photography with monumental off-canvas Instrument Serif display typography, rotated vertical colophon, and earth-dye palette.",
      gu: "3-પાર્ટ લિનન લુકબુક — રિયલ પોર્ટ્રેટ ફોટોગ્રાફી, ઓફ-કેનવાસ Instrument Serif ટાઇપોગ્રાફી અને અસિમેટ્રિક લેઆઉટ.",
    },
    image: "portfolio/posts/solea-editorial.webp",
    thumb: "portfolio/posts/solea-editorial-600.webp",
    ratio: "square",
    fit: "contain",
    gallery: [
      { label: "Look 01 · Flax Wrap", image: "portfolio/posts/solea-editorial.webp" },
      { label: "Look 02 · Studio Drapery", image: "portfolio/posts/solea-editorial-p2.webp" },
      { label: "Look 03 · Menswear Resort", image: "portfolio/posts/solea-editorial-p3.webp" },
    ],
    caseStudy: {
      brief: "Art-direct a 3-look seasonal lookbook series for an independent coastal linen label launching its Summer Resort 2026 drop.",
      objective: "Evoke tactile warmth and understated luxury through negative space and extreme typographic scale contrast across 3 distinct editorial frames.",
      audience: "Design-conscious apparel buyers and boutique fashion editors.",
      concept: "Archival Paper & Sunlight: oversized editorial serif type bleeds past canvas margins, paired with crisp mono garment specs and earth-dye chips across three natural-light portraits.",
      typography: "Instrument Serif (400 / 400 italic display) · Plus Jakarta Sans (500 editorial copy) · Space Mono (400/700 garment telemetry)",
      palette: [
        { hex: "#ECE5D8", role: "Background · Raw Travertine" },
        { hex: "#1F1813", role: "Text · Espresso Ink" },
        { hex: "#B45338", role: "Accent · Sunbaked Clay" },
        { hex: "#5F6F52", role: "Secondary · Olive Dye" },
        { hex: "#FAF7F2", role: "Surface · Bone Paper" },
      ],
      composition: "Asymmetric 35/65 editorial split, off-canvas headline crop, vertical rotated colophon, zero card borders.",
      techniques: "Soft horizontal paper-fade mask blending photo edge seamlessly into archival backdrop, optical baseline alignment.",
      tools: "HTML5 · CSS3 · Pexels 4K Editorial Photography · Chromium 2× Renderer",
    },
  },
  {
    id: "swiss-poster",
    driveId: "1WxzX3zLghyZaZlxqGn6bW0L_c-xyTrvd",
    codeBuilt: true,
    filterGroup: "posters",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "A3 Poster", gu: "A3 પોસ્ટર" },
    method: { en: "Swiss Grid · Experimental Type", gu: "સ્વિસ ગ્રિડ · એક્સપેરિમેન્ટલ ટાઇપ" },
    title: {
      en: "Kinetic Form ’26 — Experimental Swiss A3 Poster",
      gu: "Kinetic Form ’26 — એક્સપેરિમેન્ટલ સ્વિસ A3 પોસ્ટર",
    },
    category: { en: "Experimental typography poster", gu: "એક્સપેરિમેન્ટલ ટાઇપોગ્રાફી પોસ્ટર" },
    summary: {
      en: "Brutalist A3 exhibition poster intersecting silver-gelatin concrete architecture with boundary-breaking Syne typography, multiply blend modes, and a diagonal vermilion slash.",
      gu: "બ્રુટાલિસ્ટ કોંક્રિટ ફોટોગ્રાફી પર બાઉન્ડ્રી તોડતી Syne ટાઇપોગ્રાફી, મલ્ટિપ્લાય બ્લેન્ડ મોડ અને સ્વિસ ગ્રિડ.",
    },
    image: "portfolio/posts/swiss-poster.webp",
    thumb: "portfolio/posts/swiss-poster-600.webp",
    ratio: "square",
    fit: "contain",
    caseStudy: {
      brief: "Design an A3 exhibition poster for a fictional architecture and graphic design symposium in Surat.",
      objective: "Stop viewers immediately through raw structural tension, kinetic letterforms, and zero decorative gradients or drop shadows.",
      audience: "Graphic designers, architects, and creative directors.",
      concept: "Breaking the Fourth Wall: monumental 'KINETIC FORM' headlines bleed off the top and left boundaries and fuse with monochrome brutalist concrete via CSS mix-blend-mode: multiply, pierced by a single angled Signal Vermilion bar.",
      typography: "Syne (800 ultra-bold headline) · Archivo Black (400 monumental numerals) · JetBrains Mono (500/700 grid index)",
      palette: [
        { hex: "#F1EFEA", role: "Background · Raw Newsprint" },
        { hex: "#0B0B0C", role: "Primary · Carbon Black" },
        { hex: "#E12D1B", role: "Accent · Signal Vermilion" },
        { hex: "#8C8B88", role: "Secondary · Concrete Grey" },
      ],
      composition: "Strict 6-column visible Swiss hairline grid, diagonal dynamic shear, extreme scale contrast (290px vs 11.5px).",
      techniques: "Monochrome silver-gelatin photo grading, CSS mix-blend-mode typography over architectural geometry.",
      tools: "HTML5 · CSS3 · Pexels 4K Brutalist Photography · Chromium 2× Renderer",
    },
  },
  {
    id: "veriflow-carousel",
    driveId: "1-l7Da-ce5_x83v0Mh8DLB-VHl4so9dtd",
    codeBuilt: true,
    filterGroup: "carousels",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "5 Slides", gu: "5 સ્લાઇડ્સ" },
    method: { en: "HTML · CSS · 5-Slide System", gu: "HTML · CSS · 5-સ્લાઇડ સિસ્ટમ" },
    title: {
      en: "VeriFlow QA — 5-Slide Technical Carousel",
      gu: "VeriFlow QA — 5-સ્લાઇડ ટેક્નિકલ કેરોસેલ",
    },
    category: { en: "Multi-slide Instagram carousel", gu: "મલ્ટિ-સ્લાઇડ Instagram કેરોસેલ" },
    summary: {
      en: "Complete 5-slide educational carousel built on a continuous horizontal datum line, Fibonacci breakpoint blocks, and live CSS layout-leak diagrams.",
      gu: "સળંગ હોરિઝોન્ટલ ડેટમ લાઇન, બ્રેકપોઇન્ટ ડાયાગ્રામ અને UI QA કોડ સ્પેક સાથે 5-સ્લાઇડનું સંપૂર્ણ કેરોસેલ.",
    },
    image: "portfolio/posts/veriflow-carousel.webp",
    thumb: "portfolio/posts/veriflow-carousel-600.webp",
    ratio: "square",
    gallery: [
      { label: "Slide 01 · Hook (48% Bug Stat)", image: "portfolio/posts/veriflow-s1.webp" },
      { label: "Slide 02 · The 3px Overflow Leak", image: "portfolio/posts/veriflow-s2.webp" },
      { label: "Slide 03 · Proportional Viewports", image: "portfolio/posts/veriflow-s3.webp" },
      { label: "Slide 04 · Code-Level Assertions", image: "portfolio/posts/veriflow-s4.webp" },
      { label: "Slide 05 · Release Checklist", image: "portfolio/posts/veriflow-s5.webp" },
    ],
    caseStudy: {
      brief: "Create a 5-slide LinkedIn/Instagram carousel explaining why automated responsive UI QA catches layout bugs missed in desktop reviews.",
      objective: "Maintain unmistakable visual continuity across all 5 swipeable frames while giving each slide a distinct structural diagram.",
      audience: "Software engineering leads, UI QA engineers, and IT agencies.",
      concept: "Bauhaus Darkroom Blueprint: an industrial 80px grid and continuous 2px amber datum line lock all 5 slides into one unified visual narrative, progressing from bold hook statistic to side-by-side overflow proof, proportional device bars, code gate, and actionable checklist.",
      typography: "Bricolage Grotesque (800 display & titles) · IBM Plex Mono (500/700 telemetry, code & footer indices)",
      palette: [
        { hex: "#0D0F12", role: "Background · Matte Obsidian" },
        { hex: "#F5B700", role: "Accent · Industrial Amber" },
        { hex: "#F4F4F0", role: "Text · Chalk White" },
        { hex: "#1E242D", role: "Grid · Blueprint Hairline" },
        { hex: "#22C55E", role: "Status · Pass Green" },
      ],
      composition: "Locked top datum header & bottom continuity rail across all 5 frames; progressive visual pacing from macro numeral to structured checklist.",
      techniques: "Pure HTML/CSS structural overflow diagramming (literal 118% overflowing element inside Slide 02) with zero decorative illustrations.",
      tools: "HTML5 · CSS3 · Chromium 2× Renderer",
    },
  },
  {
    id: "terra-packaging",
    driveId: "1BbO07RM7pEy448NHIGWlkUKNmgRQROEx",
    codeBuilt: true,
    filterGroup: "branding",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "Front + Back", gu: "ફ્રન્ટ + બેક" },
    method: { en: "Packaging · Brand System", gu: "પેકેજિંગ · બ્રાન્ડ સિસ્ટમ" },
    title: {
      en: "Terra & Roast — Brand Identity & Packaging",
      gu: "Terra & Roast — બ્રાન્ડ આઇડેન્ટિટી અને પેકેજિંગ",
    },
    category: { en: "Brand identity & packaging", gu: "બ્રાન્ડ આઇડેન્ટિટી અને પેકેજિંગ" },
    summary: {
      en: "Tactile roastery identity system showing BOTH Front & Back kraft pouches (die-cut macro coffee bean window on front, brew guide & barcode on back), T&R monogram seal, stationery, and HEX tokens.",
      gu: "ફ્રન્ટ અને બેક બંને ક્રાફ્ટ કોફી પાઉચ, મોનોગ્રામ સીલ, બિઝનેસ કાર્ડ અને કલર સિસ્ટમ.",
    },
    image: "portfolio/posts/terra-packaging.webp",
    thumb: "portfolio/posts/terra-packaging-600.webp",
    ratio: "landscape",
    fit: "contain",
    caseStudy: {
      brief: "Develop a complete brand identity and front/back 250g retail pouch packaging system for a specialty single-estate Indian coffee roaster.",
      objective: "Convey craft materiality, brewing guidance, and roast transparency on shelf without glossy plastic lamination.",
      audience: "Specialty coffee drinkers and boutique cafe buyers.",
      concept: "Honest Materiality: pair raw textured kraft board with a front die-cut oval window showing dark roasted beans inside, paired with a structured back-of-pack brew ratio guide, barcode, QR, serif monogram, and dark espresso stationery.",
      typography: "Cormorant Garamond (700 / 600 italic brand wordmark) · Space Grotesk (500/700 headers) · IBM Plex Mono (500 estate & brew metadata)",
      palette: [
        { hex: "#C8A986", role: "Primary · Raw Kraft" },
        { hex: "#231712", role: "Secondary · Roast Espresso" },
        { hex: "#F7F2EA", role: "Surface · Parchment Cream" },
        { hex: "#C84B31", role: "Accent · Terracotta Stamp" },
        { hex: "#1A1918", role: "Text · Charcoal" },
      ],
      composition: "60/40 split presentation board pairing front + back physical pouches on left with identity seal, stationery card, and HEX tokens on right.",
      techniques: "Procedural kraft paper grain, crimped heat-seal texture, recessed inset-shadow die-cut photo window.",
      tools: "HTML5 · CSS3 · Pexels 4K Coffee Macro Photography · Chromium 2× Renderer",
    },
  },
  {
    id: "aura-campaign",
    driveId: "1pO2TDADL7PWXXGwv993f3wN8y9er-0eW",
    codeBuilt: true,
    filterGroup: "posters",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "Label Map", gu: "લેબલ મેપ" },
    method: { en: "3D Label Map + Campaign", gu: "3D લેબલ મેપ + કેમ્પેન" },
    title: {
      en: "Aura Botanicals — Label-Mapped Skincare Ad",
      gu: "Aura Botanicals — લેબલ-મેપ્ડ સ્કિનકેર એડ",
    },
    category: { en: "Advertising & photo manipulation", gu: "એડવર્ટાઇઝિંગ અને ફોટો મેનિપ્યુલેશન" },
    summary: {
      en: "Apothecary ad where programmatic typography is 3D-perspective warped and multiply-blended directly inside a blank physical bottle label in studio sunlight photography.",
      gu: "અસલી સ્ટુડિયો ફોટોમાં ખાલી બોટલ લેબલ પર CSS 3D પર્સ્પેક્ટિવથી બ્રાન્ડિંગ મેપ કરીને બનાવેલી સ્કિનકેર એડ.",
    },
    image: "portfolio/posts/aura-campaign.webp",
    thumb: "portfolio/posts/aura-campaign-600.webp",
    ratio: "square",
    caseStudy: {
      brief: "Art-direct a high-contrast botanical skincare launch ad using studio sunlit glass refraction photography.",
      objective: "Avoid artificial floating UI badges and integrate custom product branding physically onto an unbranded studio bottle.",
      audience: "D2C skincare buyers and clean-beauty retail platforms.",
      concept: "Pure Refraction: split 54/46 square composition contrasting prismatic sunlit amber glass against deep forest typography, with 'AURA BOTANICALS / 20% Vit-C Ferulic' warped in 3D space onto the bottle's blank paper label so natural light and shadows fall over the ink.",
      typography: "Playfair Display (600 / 600 italic editorial headline) · DM Sans (500/700 clinical data & CTA)",
      palette: [
        { hex: "#0D261F", role: "Background · Deep Forest" },
        { hex: "#F5F0E4", role: "Text · Warm Ivory" },
        { hex: "#D4A338", role: "Accent · Botanical Gold" },
        { hex: "#111312", role: "Ink · Bottle Label" },
      ],
      composition: "Asymmetric vertical split dividing raw photographic energy on the left from disciplined clinical typography on the right.",
      techniques: "CSS 3D perspective + rotateZ/rotateY transform + mix-blend-mode: multiply physical label compositing.",
      tools: "HTML5 · CSS3 · Pexels 4K Studio Bottle Photo · Chromium 2× Renderer",
    },
  },
  {
    id: "monolith-3d-poster",
    driveId: "1rMTMjjGWVkYcHV4Aqb_NX2-Q7ctVIJjI",
    codeBuilt: true,
    filterGroup: "posters",
    projectType: { en: "Self-Initiated Concept", gu: "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ" },
    badge: { en: "3D + Photo", gu: "3D + ફોટો" },
    method: { en: "3D Extruded Type + 4K Macro", gu: "3D એક્સ્ટ્રુડેડ ટાઇપ + 4K મેક્રો" },
    title: {
      en: "Monolith 04 — 3D Extruded Horology Poster",
      gu: "Monolith 04 — 3D એક્સ્ટ્રુડેડ હોરોલોજી પોસ્ટર",
    },
    category: { en: "3D typography & luxury ad", gu: "3D ટાઇપોગ્રાફી અને લક્ઝરી એડ" },
    summary: {
      en: "Experimental depth poster combining a 4K macro mechanical chronograph dial with perspective-extruded 3D brass '04' numerals and precision tachymeter telemetry.",
      gu: "4K મેકેનિકલ વોચ મેક્રો ફોટોગ્રાફી સાથે 3D એક્સ્ટ્રુડેડ બ્રાસ '04' ન્યુમરલ્સ અને ટેક્નિકલ ટેલિમેટ્રી.",
    },
    image: "portfolio/posts/monolith-3d-poster.webp",
    thumb: "portfolio/posts/monolith-3d-poster-600.webp",
    ratio: "square",
    fit: "contain",
    caseStudy: {
      brief: "Design an experimental luxury timepiece campaign poster demonstrating 3D typographic depth combined with macro product photography.",
      objective: "Create physical depth layering where sculptural numerals interact with the bezel silhouette rather than sitting passively in a margin.",
      audience: "Luxury retail brands, watch collectors, and creative agencies.",
      concept: "Mechanical Precision: pair a heavily graded 4K guilloché chronograph macro shot with multi-layered perspective-extruded '04' brass numerals tucked behind the upper bezel rim and anchored by crisp foreground display type.",
      typography: "Unbounded (900 extruded numerals, 700 headline) · IBM Plex Mono (500 horological telemetry)",
      palette: [
        { hex: "#090A0D", role: "Background · Studio Obsidian" },
        { hex: "#D4D8DF", role: "Primary · Brushed Silver" },
        { hex: "#C99A49", role: "Accent · Warm Brass" },
        { hex: "#E63928", role: "Detail · Tachymeter Red" },
      ],
      composition: "Z-axis depth sandwich (background macro photo -> extruded 3D numeral plane -> foreground bezel & crisp bottom headline).",
      techniques: "13-step directional CSS 3D text extrusion + perspective rotation + high-contrast radial vignette grading.",
      tools: "HTML5 · CSS3 · Wikimedia 4K Chronograph Macro · Chromium 2× Renderer",
    },
  },
  {
    id: "marketing-poster",
    driveId: "12Fu5BomHwlUIBd8pMmi7dAThBtK9_RhK",
    filterGroup: "client",
    projectType: { en: "Client Work", gu: "ક્લાયન્ટ કામ" },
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
    filterGroup: "client",
    projectType: { en: "Client Work", gu: "ક્લાયન્ટ કામ" },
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
    filterGroup: "client",
    projectType: { en: "Client Work", gu: "ક્લાયન્ટ કામ" },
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
    filterGroup: "client",
    projectType: { en: "Client Work", gu: "ક્લાયન્ટ કામ" },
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
    filterGroup: "client",
    projectType: { en: "Client Work", gu: "ક્લાયન્ટ કામ" },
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
    filterGroup: "client",
    projectType: { en: "Client Work", gu: "ક્લાયન્ટ કામ" },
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
        en: "Art-directed brochures (6-page A4), Swiss posters, carousels, packaging & 3D photo-compositing built in HTML/CSS/SVG via Antigravity & Claude Code.",
        gu: "HTML/CSS/SVG થી બનાવેલા 6-પેજ A4 બ્રોશર, સ્વિસ પોસ્ટર, કેરોસેલ, પેકેજિંગ અને 3D ફોટો એડિટિંગ.",
      },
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
        en: "Production shipping — from domain setup and bilingual EN/GU UIs to zero-lag mobile interaction.",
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
```

### File: `src/App.jsx` (2042 lines, 78.2 KB)
```jsx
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
  masterAsset,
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
import { VedSignature } from "./components/brand/VedSignature";
import { ScrollRuler } from "./components/motion/ScrollRuler";
import {
  primeAudioOnGesture,
  playHover,
  playModalClose,
  playModalOpen,
  playPuckHover,
  playSuccess,
  playSwitch,
  playTap,
  initScrollSoundEngine,
  isSfxEnabled,
  setSfxEnabled,
  subscribeSfx,
} from "./utils/feedbackEngine";
import {
  MagneticWrap,
  ScrambleDecodeText,
  ScrollChapterHeader,
  ScrollInkRule,
  ScrollTiltStage,
} from "./components/motion/ScrollStack";
import { WorkShowcase } from "./components/sections/WorkShowcase";

const GithubShowcase = lazy(() =>
  import("./components/sections/GithubShowcase").then((m) => ({ default: m.GithubShowcase }))
);
// Mounted only for printing so the hidden CV's ~40 images never load on a normal visit.
const loadPrintCV = () => import("./components/sections/PrintCV").then((m) => ({ default: m.PrintCV || m.default }));
const PrintCV = lazy(loadPrintCV);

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

function ProgressiveLightboxImg({ thumbSrc, fullSrc, alt, onInspect }) {
  const [fullLoaded, setFullLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setFullLoaded(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setFullLoaded(true);
    }
  }, [fullSrc]);

  return (
    <div
      className={`lb-prog ${fullLoaded ? "is-hd" : "is-loading"}`}
      onClick={onInspect}
      role="button"
      tabIndex={0}
      aria-label="Inspect full-resolution artwork on site"
      data-cursor="Zoom"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspect?.();
        }
      }}
    >
      {thumbSrc && thumbSrc !== fullSrc && !fullLoaded ? (
        <img
          className="lb-prog__thumb"
          src={thumbSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
        />
      ) : null}
      <motion.img
        ref={imgRef}
        key={fullSrc}
        id="lightbox-img"
        className="lb-prog__full"
        src={fullSrc}
        alt={alt}
        width="1400"
        height="1400"
        decoding="async"
        onLoad={() => setFullLoaded(true)}
        initial={{ opacity: thumbSrc && thumbSrc !== fullSrc ? 0.01 : 0.4, scale: 0.985 }}
        animate={{ opacity: fullLoaded || thumbSrc === fullSrc ? 1 : 0.01, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      />
      <span className="lb-prog__hint" aria-hidden="true">
        {fullLoaded ? "Full PNG · Click to Zoom" : "Loading Full PNG…"}
      </span>
    </div>
  );
}

const CHAPTERS = [
  { id: "top", tag: "Overview" },
  { id: "work", tag: "Selected Work" },
  { id: "skills", tag: "Capabilities" },
  { id: "projects", tag: "Builds" },
  { id: "background", tag: "Background" },
  { id: "contact", tag: "Contact" },
];

/**
 * Moves focus into an open dialog, keeps Tab inside it, and restores the
 * trigger when it closes. Works for the cinema, lightbox and zoom overlays.
 */
function useDialogFocus(active) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const panel = panelRef.current;
    if (!panel) return undefined;

    const previous = document.activeElement;
    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusable = () =>
      Array.from(panel.querySelectorAll(selector)).filter(
        (el) => el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"]')
      );

    const focusTimer = window.setTimeout(() => {
      const first = focusable()[0];
      (first || panel).focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (event) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || current === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    panel.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      panel.removeEventListener("keydown", onKeyDown);
      if (previous && typeof previous.focus === "function") {
        previous.focus({ preventScroll: true });
      }
    };
  }, [active]);

  return panelRef;
}

export default function App() {
  const [lang, setLang] = useState(readInitialLang);
  const [workTab, setWorkTab] = useState("posts");
  const [activePlayingId, setActivePlayingId] = useState(null);
  const [cinemaState, setCinemaState] = useState(null);
  const [lightboxState, setLightboxState] = useState(null);
  const [lightboxSubIdx, setLightboxSubIdx] = useState(0);
  const [showCaseStudy, setShowCaseStudy] = useState(false);
  const [fullResZoom, setFullResZoom] = useState(null);
  const [zoomScale, setZoomScale] = useState(1.5);
  const [zoomPan, setZoomPan] = useState({ x: 0, y: 0 });
  const zoomDragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const [toastMsg, setToastMsg] = useState("");
  const [printBusy, setPrintBusy] = useState(false);
  const [printReady, setPrintReady] = useState(false);
  const [activeChapter, setActiveChapter] = useState("Overview");
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [sfxOn, setSfxOn] = useState(isSfxEnabled);

  const { reduceMotion, isTouch, isMobile } = usePerformanceTier();
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  const siteRef = useRef(null);
  const headerElRef = useRef(null);
  const timelineWrapRef = useRef(null);
  const lenisRef = useRef(null);
  const toastTimerRef = useRef(0);
  const copyTimerRef = useRef(0);
  const dragStartXRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const zoomCanvasRef = useRef(null);
  const cinemaPanelRef = useDialogFocus(Boolean(cinemaState));
  const lightboxPanelRef = useDialogFocus(Boolean(lightboxState));
  const zoomPanelRef = useDialogFocus(Boolean(fullResZoom));

  const { scrollYProgress: beamRaw } = useScroll({
    target: timelineWrapRef,
    offset: ["start 78%", "end 65%"],
  });
  const beamScaleY = useSpring(beamRaw, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const year = new Date().getFullYear();

  const showToast = useCallback((message) => {
    setToastMsg(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(""), 2600);
  }, []);

  useEffect(() => {
    const unsub = subscribeSfx(setSfxOn);
    const cleanupAudio = primeAudioOnGesture();
    const cleanupScrollSound = initScrollSoundEngine();
    return () => {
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

  // Update active section indicator cleanly via IntersectionObserver (zero scroll reflows)
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const ch = CHAPTERS.find((c) => c.id === entry.target.id);
            if (ch) setActiveChapter(ch.tag);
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
  const isModalOpen = Boolean(cinemaState || lightboxState || fullResZoom);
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

  // Escape & arrow keyboard controls for bounded Lightbox, Zoom Viewer & Cinema overlays
  useEffect(() => {
    if (!cinemaState && !lightboxState && !fullResZoom) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        playModalClose();
        if (fullResZoom) {
          setFullResZoom(null);
          return;
        }
        setCinemaState(null);
        setLightboxState(null);
        return;
      }
      if (lightboxState && !fullResZoom) {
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
  }, [cinemaState, lightboxState, fullResZoom]);

  // React attaches wheel listeners passively at the root, so preventDefault()
  // inside onWheel is ignored. Bind a native non-passive listener instead.
  useEffect(() => {
    if (!fullResZoom) return undefined;
    const canvas = zoomCanvasRef.current;
    if (!canvas) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.25 : -0.25;
      setZoomScale((prev) => {
        const next = Math.min(3.5, Math.max(1, Number((prev + delta).toFixed(2))));
        if (next <= 1) setZoomPan({ x: 0, y: 0 });
        return next;
      });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [fullResZoom]);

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
    setPrintReady(true);

    await loadPrintCV();
    await new Promise((resolve) => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)));

    // The lazy chunk resolves before Suspense commits; poll for its nodes.
    let imgs = Array.from(document.querySelectorAll("#print-cv img"));
    for (let attempt = 0; attempt < 60 && imgs.length === 0; attempt += 1) {
      await new Promise((resolve) => window.requestAnimationFrame(resolve));
      imgs = Array.from(document.querySelectorAll("#print-cv img"));
    }

    await Promise.all(
      imgs.map(
        (img) =>
          new Promise((resolve) => {
            img.loading = "eager";
            if (img.complete && img.naturalWidth > 0) {
              resolve();
              return;
            }
            let settled = false;
            const done = () => {
              if (settled) return;
              settled = true;
              window.clearTimeout(timer);
              img.removeEventListener("load", done);
              img.removeEventListener("error", done);
              resolve();
            };
            const timer = window.setTimeout(done, 4000);
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            if (img.decode) img.decode().then(done).catch(done);
          })
      )
    );

    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {});
    }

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
      if (isModalOpen) return;
      // Take over Ctrl/Cmd+P so the prepared print CV is used instead of a
      // bare browser print of the site.
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        handlePrintPDF();
        return;
      }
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
  }, [handlePrintPDF, scrollToSection, isModalOpen]);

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
  const currentGallery = currentLightboxItem?.gallery || null;
  const activeGalleryItem = currentGallery ? currentGallery[lightboxSubIdx] || currentGallery[0] : null;
  const activeLightboxSrc = activeGalleryItem?.image || currentLightboxItem?.image || "";
  const activeLightboxThumb =
    (!activeGalleryItem || lightboxSubIdx === 0) && currentLightboxItem?.thumb
      ? currentLightboxItem.thumb
      : activeLightboxSrc;

  useEffect(() => {
    setLightboxSubIdx(0);
    setShowCaseStudy(false);
    setFullResZoom(false);
    setZoomPan({ x: 0, y: 0 });
  }, [lightboxState?.index, lightboxState?.type]);

  // Prefetch active PNG master + neighboring slides inside multi-page brochures/carousels
  useEffect(() => {
    if (!lightboxState || !currentLightboxItem) return;
    const targets = [];
    if (currentGallery?.length) {
      const nextSub = currentGallery[(lightboxSubIdx + 1) % currentGallery.length]?.image;
      const prevSub = currentGallery[(lightboxSubIdx - 1 + currentGallery.length) % currentGallery.length]?.image;
      if (nextSub) targets.push(masterAsset(nextSub));
      if (prevSub) targets.push(masterAsset(prevSub));
    }
    const items = lightboxState.items || [];
    if (items.length > 1) {
      const nextItem = items[(lightboxState.index + 1) % items.length];
      const prevItem = items[(lightboxState.index - 1 + items.length) % items.length];
      if (nextItem?.thumb || nextItem?.image) targets.push(asset(nextItem.thumb || nextItem.image));
      if (prevItem?.thumb || prevItem?.image) targets.push(asset(prevItem.thumb || prevItem.image));
    }
    targets.forEach((url) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
    });
  }, [lightboxState, lightboxSubIdx, currentLightboxItem, currentGallery]);

  const openFullResZoom = useCallback(() => {
    playModalOpen();
    setZoomScale(isMobile ? 1.25 : 1.75);
    setZoomPan({ x: 0, y: 0 });
    setFullResZoom(true);
  }, [isMobile]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-stage" aria-hidden="true">
        <div className="bg-grid" />
      </div>

      {/* Hairline progress bar + subtle section indicator + right-edge scroll ruler */}
      <motion.div className="scroll-progress-bar" style={{ scaleX }} aria-hidden="true" />
      <ScrollRuler scrollYProgress={scrollYProgress} reduceMotion={reduceMotion} />
      <div className="chapter-pill" aria-hidden="true">
        <span className="chapter-pill__label">{activeChapter}</span>
      </div>

      <div className="site" ref={siteRef}>
        <a className="skip-link" href="#main">
          {t("a11y.skip", lang)}
        </a>

        <header id="site-header" className="site-header">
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
              <span className="brand__mark mono" aria-hidden="true">
                VM
              </span>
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
        </header>

        <main id="main">
          {/* ============================== HERO + STRUCTURAL STACK INDEX ============================== */}
          <section className="hero" id="top">
            <div className="container hero__grid">
              <div className="hero__copy">
                <h1 className="hero__name">
                  <span className="hero__name-mask">
                    <motion.span
                      className="hero__name-slide"
                      initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                    >
                      Ved
                    </motion.span>
                  </span>
                  <span className="hero__name-mask">
                    <motion.span
                      className="hero__name-slide"
                      initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.58, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                    >
                      Mangukiya
                    </motion.span>
                  </span>
                </h1>

                <p className="hero__role">
                  <span className="hero__role-rule" aria-hidden="true" />
                  <ScrambleDecodeText text={t("hero.role", lang)} className="hero__role-text" />
                </p>

                <p className="hero__lead">{t("hero.lead", lang)}</p>

                <div className="hero__actions">
                  <MagneticWrap strength={4}>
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
                  <MagneticWrap strength={3}>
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
                  </a>
                </div>
              </div>

              <div className="hero__visual">
                <aside className="dossier" aria-label="Profile summary">
                  <div className="dossier__top">
                    <span className="mono">{t("idcard.eyebrow", lang)}</span>
                    <span className="dossier__status mono">{t("idcard.status", lang)}</span>
                  </div>

                  <div className="dossier__person">
                    <strong>Ved Mangukiya</strong>
                    <span>
                      {lang === "gu" ? "ઉંમર 17 — BBA 1લું વર્ષ, SSASIT" : "Age 17 — Pursuing BBA, SSASIT"}
                    </span>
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
                </aside>
              </div>
            </div>

            {/* Open Architectural 3-Column Tool & Workflow Specification Index */}
            <div className="container">
              <div className="stack-index">
                <div className="stack-index__head">
                  <div>
                    <span className="mono stack-index__label">{t("ai.label", lang)}</span>
                    <h2 className="stack-index__heading">{t("ai.pitchTitle", lang)}</h2>
                  </div>
                  <p className="stack-index__note">{t("ai.pitchBody", lang)}</p>
                </div>

                <div className="stack-table">
                  <div className="stack-col">
                    <div className="stack-col__head">
                      <span className="mono stack-col__tag">{t("ai.stage1", lang)}</span>
                      <span className="stack-col__sub">{t("ai.stage1Sub", lang)}</span>
                    </div>
                    <ul className="ai-puck-grid" id="ai-list">
                      {aiTools.map((tool, index) => (
                        <li
                          key={tool.name}
                          className="ai-puck"
                          onPointerEnter={() => playPuckHover(index)}
                        >
                          <span className="ai-puck__icon">
                            <BrandLogo file={`${tool.slug}.svg`} size={18} className="ai-chip__logo" />
                          </span>
                          <span className="ai-puck__meta">
                            <strong>{tool.name}</strong>
                            <span>{tool.company}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="stack-col">
                    <div className="stack-col__head">
                      <span className="mono stack-col__tag">{t("ai.stage2", lang)}</span>
                      <span className="stack-col__sub">{t("ai.stage2Sub", lang)}</span>
                    </div>
                    <ul className="ai-puck-grid" id="ide-list">
                      {aiIdes.map((ide, index) => (
                        <li
                          key={ide.name}
                          className="ai-puck"
                          onPointerEnter={() => playPuckHover(index)}
                        >
                          <span className="ai-puck__icon">
                            <BrandLogo file={`${ide.slug}.svg`} size={18} className="ai-chip__logo" />
                          </span>
                          <span className="ai-puck__meta">
                            <strong>{ide.name}</strong>
                            <span>{ide.company}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="stack-col stack-col--wide">
                    <div className="stack-col__head">
                      <span className="mono stack-col__tag">{t("ai.stage3", lang)}</span>
                      <span className="stack-col__sub">{t("ai.stage3Sub", lang)}</span>
                    </div>
                    <ul className="ai-puck-grid ai-puck-grid--wide" id="tool-list">
                      {tools.map((tool, index) => (
                        <li
                          key={tool.name}
                          className="ai-puck"
                          onPointerEnter={() => playPuckHover(index)}
                        >
                          <span className={`ai-puck__icon ${tool.dual ? "ai-puck__icon--dual" : ""}`}>
                            {tool.dual ? (
                              <>
                                <BrandLogo file={tool.dual[0]} size={14} className="ai-chip__logo" />
                                <BrandLogo file={tool.dual[1]} size={13} className="ai-chip__logo" />
                              </>
                            ) : (
                              <BrandLogo file={tool.file || `${tool.slug}.svg`} size={18} className="ai-chip__logo" />
                            )}
                          </span>
                          <span className="ai-puck__meta">
                            <strong>{tool.name}</strong>
                            <span>{tool.category}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== WORK SHOWCASE ============================== */}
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

          {/* ============== CAPABILITIES (ASYMMETRIC STICKY EDITORIAL MATRIX — ZERO CARD BOXES) ============== */}
          <section className="section section--alt" id="skills">
            <div className="container caps-layout">
              <div className="caps-aside">
                <p className="eyebrow">{t("skills.eyebrow", lang)}</p>
                <h2 className="caps-aside__title">{t("skills.title", lang)}</h2>
                <p className="caps-aside__sub">{t("skills.sub", lang)}</p>
                <nav className="caps-jump" aria-label="Capability categories">
                  {skills.map((skill) => (
                    <a key={skill.id} href={`#cap-${skill.id}`} className="caps-jump__link">
                      {skill.title[lang]}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="caps-rows" id="skills-grid">
                {skills.map((skill) => (
                  <article key={skill.id} id={`cap-${skill.id}`} className="cap-row">
                    <div className="cap-row__head">
                      <span className="cap-row__icon">
                        <ActionIcon name={skill.icon} size={18} />
                      </span>
                      <h3>{skill.title[lang]}</h3>
                    </div>
                    <ul className="skill-list">
                      {skill.items.map((item) => (
                        <li key={item.en}>{item[lang]}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== SOFTWARE & ENGINEERING ============================== */}
          <section className="section" id="projects">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("projects.eyebrow", lang)}
                title={t("projects.title", lang)}
                sub={t("projects.sub", lang)}
              />

              <article className="docs-showcase">
                <div className="docs-card__copy">
                  <div className="docs-card__kicker">
                    <span className="chip chip--live">Live</span>
                    <span className="mono">{t("projects.docs.role", lang)}</span>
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
                      </a>
                    </MagneticWrap>
                    <MagneticWrap strength={3}>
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
                </div>

                <ScrollTiltStage>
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
                      alt="Docs Formify homepage with built-in browser document utility"
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                </ScrollTiltStage>
              </article>

              <div className="screens-block">
                <div className="screens-block__head">
                  <h3>{t("projects.docs.screens", lang)}</h3>
                  <span className="mono muted screens-block__hint">
                    {t("projects.docs.swipe", lang)}
                  </span>
                </div>
                <div className="screens screens--rail" id="screens-grid">
                  {webScreens.map((screen, index) => (
                    <figure className="screen" key={screen.image}>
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
                          width="700"
                          height="458"
                          alt={screen.alt[lang]}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    </figure>
                  ))}
                </div>
              </div>

              <div className="split-breakdown">
                <article className="breakdown-col">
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
                </article>

                <article className="breakdown-col">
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
                </article>
              </div>

              <Suspense fallback={<div className="gh-loading mono">Loading GitHub history…</div>}>
                <GithubShowcase lang={lang} />
              </Suspense>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============== EDUCATION & WORKING APPROACH (OPEN CURRICULUM LEDGER) ============== */}
          <section className="section section--alt" id="background">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("background.eyebrow", lang)}
                title={t("background.title", lang)}
                sub={t("background.sub", lang)}
              />

              <div className="bg-ledger">
                <section className="bg-col">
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
                      {education.map((item) => (
                        <li key={item.id}>
                          <h4>{item.degree[lang]}</h4>
                          <span className="detail">{item.detail[lang]}</span>
                          <p className="school">{item.school[lang]}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>

                <section className="bg-col">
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
                </section>

                <section className="bg-col">
                  <h3 className="panel__title">
                    <ActionIcon name="timer" size={18} />
                    <span>{t("background.style", lang)}</span>
                  </h3>
                  <ul className="style-list">
                    <li>{t("background.style1", lang)}</li>
                    <li>{t("background.style2", lang)}</li>
                    <li>{t("background.style3", lang)}</li>
                  </ul>
                </section>
              </div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== CONTACT BAND ============================== */}
          <section className="section contact" id="contact">
            <div className="container">
              <div className="contact__band">
                <h2 className="contact__title">{t("contact.title", lang)}</h2>
                <p className="contact__lead">{t("contact.lead", lang)}</p>

                <div className="contact__actions">
                  <MagneticWrap strength={4}>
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
                  <MagneticWrap strength={3}>
                    <a className="btn btn--ghost" href={profile.phoneHref} data-cursor="Call">
                      <ActionIcon name="phone" size={15} />
                      <span>{t("contact.call", lang)}</span>
                    </a>
                  </MagneticWrap>
                  <MagneticWrap strength={3}>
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
                      </a>
                    </div>
                  </div>

                  <div>
                    <h3>{t("contact.liveWork", lang)}</h3>
                    <div className="link-list">
                      <a href={links.docsFormify} target="_blank" rel="noopener">
                        <ActionIcon name="globe" size={15} />
                        <span>Docs Formify</span>
                      </a>
                      <a href={links.projectHub} target="_blank" rel="noopener">
                        <ActionIcon name="layers" size={15} />
                        <span>ProjectUnifyX</span>
                      </a>
                      <a href={links.drive} target="_blank" rel="noopener">
                        <ActionIcon name="folderOpen" size={15} />
                        <span>{t("contact.drive", lang)}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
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
              <button
                type="button"
                className="footer__keybtn"
                onClick={() => setLang((prev) => (prev === "en" ? "gu" : "en"))}
              >
                [G] EN/ગુજરાતી
              </button>
              <button type="button" className="footer__keybtn" onClick={handlePrintPDF}>
                [P] Print PDF
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile quick actions */}
      <nav className="mobile-bar" aria-label="Quick actions">
        <a href={profile.whatsapp} target="_blank" rel="noopener">
          <ActionIcon name="messageCircle" size={17} />
          <span>WhatsApp</span>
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
        <button
          type="button"
          aria-pressed={sfxOn}
          aria-label={sfxOn ? "Mute sound & haptics" : "Enable sound & haptics"}
          onClick={() => setSfxEnabled(!sfxOn)}
        >
          {sfxOn ? <ActionIcon name="volumeOn" size={17} /> : <ActionIcon name="volumeOff" size={17} />}
          <span>{sfxOn ? t("nav.sound", lang) : t("nav.muted", lang)}</span>
        </button>
        <button
          className={`js-print ${printBusy ? "is-busy" : ""}`}
          type="button"
          disabled={printBusy}
          onClick={handlePrintPDF}
        >
          <ActionIcon name="download" size={17} />
          <span>{printBusy ? t("print.preparing", lang) : t("nav.cvShort", lang)}</span>
        </button>
      </nav>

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
              ref={cinemaPanelRef}
              tabIndex={-1}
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
              ref={lightboxPanelRef}
              tabIndex={-1}
              className={`lightbox__panel lightbox__panel--card ${
                showCaseStudy && currentLightboxItem?.caseStudy ? "is-split" : ""
              }`}
              initial={{ opacity: 0, scale: 0.9, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
            >
              <div className="lightbox__bar">
                <div className="lightbox__bar-left">
                  <button
                    type="button"
                    className="lightbox__design-btn"
                    onClick={() => {
                      playSwitch();
                      setLightboxState((prev) =>
                        prev ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length } : null
                      );
                    }}
                  >
                    ‹ Prev Design
                  </button>
                  <span className="mono lightbox__counter" id="lightbox-counter">
                    {`${lightboxState.index + 1} / ${lightboxState.items.length}`}
                  </span>
                  <button
                    type="button"
                    className="lightbox__design-btn"
                    onClick={() => {
                      playSwitch();
                      setLightboxState((prev) =>
                        prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
                      );
                    }}
                  >
                    Next Design ›
                  </button>
                  {currentGallery ? (
                    <span className="mono lightbox__page-badge">
                      {activeGalleryItem?.label || `Page ${lightboxSubIdx + 1}`}
                    </span>
                  ) : null}
                </div>
                <button
                  className="modal-close-pill"
                  type="button"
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
              <div className="lightbox__main-layout">
                <div className="lightbox__visual">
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
                      if (Math.abs(diff) > 48) {
                        if (currentGallery && currentGallery.length > 1) {
                          setLightboxSubIdx((si) =>
                            diff < 0
                              ? (si + 1) % currentGallery.length
                              : (si - 1 + currentGallery.length) % currentGallery.length
                          );
                        } else {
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
                      }
                    }}
                  >
                    <button
                      className="lightbox__nav lightbox__nav--prev"
                      type="button"
                      aria-label={currentGallery && currentGallery.length > 1 ? "Previous page" : t("modal.prev", lang)}
                      onClick={() => {
                        playSwitch();
                        if (currentGallery && currentGallery.length > 1) {
                          setLightboxSubIdx((si) => (si - 1 + currentGallery.length) % currentGallery.length);
                        } else {
                          setLightboxState((prev) =>
                            prev
                              ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }
                              : null
                          );
                        }
                      }}
                    >
                      <ActionIcon name="chevronLeft" size={20} />
                    </button>
                    {currentLightboxItem ? (
                      <ProgressiveLightboxImg
                        thumbSrc={asset(activeLightboxThumb)}
                        fullSrc={masterAsset(activeLightboxSrc)}
                        alt={`${currentLightboxItem.title[lang]}${
                          activeGalleryItem ? ` — ${activeGalleryItem.label}` : ""
                        } — Ved Mangukiya`}
                        onInspect={openFullResZoom}
                      />
                    ) : null}
                    <button
                      className="lightbox__nav lightbox__nav--next"
                      type="button"
                      aria-label={currentGallery && currentGallery.length > 1 ? "Next page" : t("modal.next", lang)}
                      onClick={() => {
                        playSwitch();
                        if (currentGallery && currentGallery.length > 1) {
                          setLightboxSubIdx((si) => (si + 1) % currentGallery.length);
                        } else {
                          setLightboxState((prev) =>
                            prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
                          );
                        }
                      }}
                    >
                      <ActionIcon name="chevronRight" size={20} />
                    </button>
                  </div>
                  {currentGallery ? (
                    <div className="lightbox__subbar" role="tablist" aria-label="Pages or slides">
                      {currentGallery.map((g, gi) => (
                        <button
                          key={g.image}
                          type="button"
                          role="tab"
                          aria-selected={gi === lightboxSubIdx}
                          className={`lightbox__subpill ${gi === lightboxSubIdx ? "is-active" : ""}`}
                          onClick={() => {
                            playSwitch();
                            setLightboxSubIdx(gi);
                          }}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <div className="lightbox__meta">
                    <div>
                      <p className="kicker" id="lightbox-cat">
                        {lightboxState?.type === "posts"
                          ? `${currentLightboxItem?.category[lang]}${
                              currentLightboxItem?.projectType
                                ? ` · ${currentLightboxItem.projectType[lang] || currentLightboxItem.projectType.en}`
                                : ""
                            }`
                          : "Docs Formify"}
                      </p>
                      <h3 id="lightbox-title">{currentLightboxItem?.title[lang] || ""}</h3>
                      <p className="lightbox__desc" id="lightbox-desc">
                        {lightboxState?.type === "posts"
                          ? currentLightboxItem?.summary[lang]
                          : t("projects.docs.desc", lang)}
                      </p>
                    </div>
                    <div className="lightbox__actions">
                      {currentLightboxItem?.caseStudy ? (
                        <button
                          type="button"
                          className={`btn btn--ghost btn--sm ${showCaseStudy ? "is-active" : ""}`}
                          id="lightbox-casestudy-btn"
                          onClick={() => {
                            playSwitch();
                            setShowCaseStudy((v) => !v);
                          }}
                        >
                          <span>{showCaseStudy ? "Hide Details" : "Design Details"}</span>
                        </button>
                      ) : null}
                      {lightboxState?.type !== "posts" ? (
                        <a
                          className="btn btn--ghost btn--sm"
                          href={links.docsFormify}
                          target="_blank"
                          rel="noopener"
                        >
                          <span>{t("modal.openLive", lang)}</span>
                        </a>
                      ) : null}
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        id="lightbox-link"
                        onClick={openFullResZoom}
                      >
                        <span id="lightbox-link-label">Zoom Full Quality</span>
                        <ActionIcon name="expand" size={14} />
                      </button>
                    </div>
                  </div>
                </div>
                {showCaseStudy && currentLightboxItem?.caseStudy ? (
                  <div className="lightbox__casestudy" id="lightbox-casestudy">
                    <div className="cs-grid">
                      <div>
                        <span className="cs-label">Creative Brief &amp; Objective</span>
                        <p>{currentLightboxItem.caseStudy.brief}</p>
                        <p className="cs-sub">{currentLightboxItem.caseStudy.objective}</p>
                      </div>
                      <div>
                        <span className="cs-label">Concept &amp; Target Audience</span>
                        <p>{currentLightboxItem.caseStudy.concept}</p>
                        <p className="cs-sub">Audience: {currentLightboxItem.caseStudy.audience}</p>
                      </div>
                      <div>
                        <span className="cs-label">Typography &amp; Weights</span>
                        <p className="mono cs-mono">{currentLightboxItem.caseStudy.typography}</p>
                        <span className="cs-label" style={{ marginTop: 10 }}>
                          Composition &amp; Techniques
                        </span>
                        <p>{currentLightboxItem.caseStudy.composition}</p>
                        <p className="cs-sub">{currentLightboxItem.caseStudy.techniques}</p>
                      </div>
                      <div>
                        <span className="cs-label">Colour Palette (HEX)</span>
                        <div className="cs-palette">
                          {currentLightboxItem.caseStudy.palette.map((c) => (
                            <div key={c.hex} className="cs-swatch">
                              <span className="cs-chip" style={{ background: c.hex }} />
                              <div>
                                <strong className="mono">{c.hex}</strong>
                                <small>{c.role}</small>
                              </div>
                            </div>
                          ))}
                        </div>
                        <span className="cs-label" style={{ marginTop: 10 }}>
                          Tools Used
                        </span>
                        <p className="mono cs-mono">{currentLightboxItem.caseStudy.tools}</p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ============================== ON-SITE FULL-RES ZOOM & PAN VIEWER ============================== */}
      <AnimatePresence>
        {fullResZoom && currentLightboxItem ? (
          <motion.div
            ref={zoomPanelRef}
            tabIndex={-1}
            key="zoom-viewer-overlay"
            className="zoom-viewer"
            id="zoom-viewer"
            role="dialog"
            aria-modal="true"
            aria-label="Full-resolution artwork viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="zoom-viewer__bar">
              <div className="zoom-viewer__title">
                <span className="mono zoom-viewer__tag">FULL QUALITY VIEW</span>
                <strong>
                  {currentLightboxItem.title[lang] || currentLightboxItem.title.en}
                  {activeGalleryItem ? ` — ${activeGalleryItem.label}` : ""}
                </strong>
              </div>
              <div className="zoom-viewer__controls">
                {[1, 1.75, 2.5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`zoom-pill ${Math.abs(zoomScale - lvl) < 0.08 ? "is-active" : ""}`}
                    onClick={() => {
                      playSwitch();
                      setZoomScale(lvl);
                      if (lvl <= 1) setZoomPan({ x: 0, y: 0 });
                    }}
                  >
                    {lvl === 1 ? "Fit Screen" : `${lvl}×`}
                  </button>
                ))}
                {currentGallery && currentGallery.length > 1 ? (
                  <>
                    <button
                      type="button"
                      className="zoom-pill"
                      onClick={() => {
                        playSwitch();
                        setZoomPan({ x: 0, y: 0 });
                        setLightboxSubIdx((si) => (si - 1 + currentGallery.length) % currentGallery.length);
                      }}
                    >
                      ‹ Prev Page
                    </button>
                    <button
                      type="button"
                      className="zoom-pill"
                      onClick={() => {
                        playSwitch();
                        setZoomPan({ x: 0, y: 0 });
                        setLightboxSubIdx((si) => (si + 1) % currentGallery.length);
                      }}
                    >
                      Next Page ›
                    </button>
                  </>
                ) : null}
                <button
                  type="button"
                  className="zoom-pill zoom-pill--close"
                  id="zoom-viewer-close"
                  onClick={() => {
                    playModalClose();
                    setFullResZoom(false);
                  }}
                >
                  <span>Back to Preview</span>
                  <ActionIcon name="x" size={15} />
                </button>
              </div>
            </div>

            <div
              ref={zoomCanvasRef}
              className={`zoom-viewer__canvas ${zoomScale > 1 ? "is-pannable" : ""}`}
              onDoubleClick={() => {
                playSwitch();
                if (zoomScale > 1.1) {
                  setZoomScale(1);
                  setZoomPan({ x: 0, y: 0 });
                } else {
                  setZoomScale(2);
                }
              }}
              onPointerDown={(e) => {
                if (e.target === e.currentTarget && zoomScale <= 1) {
                  setFullResZoom(false);
                  return;
                }
                if (zoomScale <= 1) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                zoomDragRef.current = {
                  active: true,
                  startX: e.clientX,
                  startY: e.clientY,
                  originX: zoomPan.x,
                  originY: zoomPan.y,
                };
              }}
              onPointerMove={(e) => {
                if (!zoomDragRef.current.active) return;
                const dx = e.clientX - zoomDragRef.current.startX;
                const dy = e.clientY - zoomDragRef.current.startY;
                setZoomPan({
                  x: zoomDragRef.current.originX + dx,
                  y: zoomDragRef.current.originY + dy,
                });
              }}
              onPointerUp={() => {
                zoomDragRef.current.active = false;
              }}
              onPointerCancel={() => {
                zoomDragRef.current.active = false;
              }}
            >
              <img
                src={masterAsset(activeLightboxSrc)}
                alt={`${currentLightboxItem.title[lang]} full-resolution view`}
                decoding="async"
                draggable={false}
                style={{
                  transform: `translate3d(${zoomPan.x}px, ${zoomPan.y}px, 0) scale(${zoomScale})`,
                }}
              />
            </div>

            <div className="zoom-viewer__foot mono">
              <span>Scroll or double-tap to zoom · Drag to pan · Esc closes zoom</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={`toast ${toastMsg ? "is-visible" : ""}`} id="toast" role="status" aria-live="polite">
        {toastMsg}
      </div>

      <Suspense fallback={null}>{printReady ? <PrintCV lang={lang} /> : null}</Suspense>
    </MotionConfig>
  );
}
```

### File: `src/styles/main.css` (6934 lines, 134.3 KB)
```css
/* ============================================================
   TOKENS
   ============================================================ */
:root {
  color-scheme: light;
  --bg: #f8f9fb;
  --bg-deep: #eef1f6;
  --surface: #ffffff;
  --surface-2: #f2f5f9;
  --surface-3: #e7ecf3;
  --line: rgba(15, 23, 42, 0.1);
  --line-strong: rgba(15, 23, 42, 0.22);
  --text: #0f172a;
  --text-soft: #334155;
  --muted: #526071;
  --accent: #1d4ed8;
  --accent-hover: #1e40af;
  --accent-2: #0f766e;
  --ink-coral: #0f766e;
  --ink-emerald: #1d4ed8;
  --ink-amber: #334155;
  --ink-violet: #1d4ed8;
  --ink-teal: #0f766e;
  --accent-glow: rgba(29, 78, 216, 0.14);
  --ok: #0f766e;
  --warn: #b45309;
  --font-sans: "Plus Jakarta Sans", "Noto Sans Gujarati", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-editorial: "Space Grotesk", "Noto Sans Gujarati", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Space Grotesk", "Noto Sans Gujarati", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", "Noto Sans Gujarati", ui-monospace, "SFMono-Regular", Consolas, monospace;
  --maxw: 1140px;
  --gutter: clamp(18px, 4.5vw, 32px);
  --header-h: 64px;
  --radius: 14px;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --on-accent: #ffffff;
  --skeleton-a: #f1f5f9;
  --skeleton-b: #f8fafc;
  --spotlight: rgba(29, 78, 216, 0.06);
  --card-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  --card-shadow-hover: 0 10px 26px -14px rgba(15, 23, 42, 0.14);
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
   CLEAN ARCHITECTURAL GRID STAGE (ZERO BLOBS / ZERO DITHER)
   ============================================================ */
.bg-stage {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: var(--bg);
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(15, 23, 42, 0.032) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.032) 1px, transparent 1px);
  background-size: 48px 48px;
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
  background: rgba(248, 249, 251, 0.92);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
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

.hero {
  position: relative;
  padding-block: clamp(32px, 5.5vw, 64px) clamp(28px, 4.5vw, 52px);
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
  column-gap: 0.22em;
  row-gap: 0.02em;
  margin-top: 0;
  font-family: var(--font-display);
  font-size: clamp(2.7rem, 7.6vw, 4.95rem);
  font-weight: 700;
  line-height: 1.03;
  letter-spacing: -0.04em;
  color: var(--text);
}

.hero__role {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 18px;
  max-width: 56ch;
  font-size: clamp(13.5px, 1.6vw, 15.5px);
  font-weight: 600;
  line-height: 1.5;
  color: var(--text-soft);
}

.hero__role-rule {
  width: 20px;
  height: 2px;
  flex: none;
  margin-top: 10px;
  background: var(--accent);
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
    align-items: center;
    gap: 10px 14px;
  }
  .hero__actions > :first-child {
    grid-column: 1 / -1;
    width: 100%;
  }
  .hero__actions .btn--primary,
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

.post-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.post-filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: rgba(255, 253, 248, 0.85);
  color: var(--text-soft);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s var(--ease);
}

.post-filter-pill:hover {
  border-color: var(--accent);
  color: var(--text);
}

.post-filter-pill.is-active {
  background: var(--text);
  border-color: var(--text);
  color: #fffdf8;
}

.post-filter-pill__count {
  font-family: var(--font-mono);
  font-size: 10.5px;
  opacity: 0.72;
}

.post-card__badge {
  position: absolute;
  left: 10px;
  top: 10px;
  z-index: 2;
  padding: 4px 8px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.84);
  color: #f8fafc;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  backdrop-filter: blur(6px);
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
  grid-template-columns: repeat(5, 1fr);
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

  .header__inner {
    gap: 8px;
  }

  .brand {
    gap: 8px;
  }

  .brand__text strong {
    font-size: 13.5px;
  }

  .header__actions {
    gap: 6px;
  }

  .header__actions .sfx-toggle {
    display: none;
  }

  .lang {
    gap: 1px;
    padding: 2px;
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

.modal__panel:focus,
.modal__panel:focus-visible,
.lightbox__panel:focus,
.lightbox__panel:focus-visible,
.zoom-viewer:focus,
.zoom-viewer:focus-visible {
  outline: none;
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

.gh-card.is-animated .gh-col,
.gh-panel.is-animated .gh-col {
  animation: ghColRise 0.34s var(--ease) calc(var(--col, 0) * 10ms) forwards;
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
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 3px;
  background: #e9edf3;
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

/* Disable per-card SVG optical backdrop readback so scrolling decks run at 120fps */
.lg-surface--optical {
  background: linear-gradient(
    155deg,
    rgba(255, 253, 248, 0.94) 0%,
    rgba(255, 250, 240, 0.88) 55%,
    rgba(246, 239, 224, 0.92) 100%
  );
  transform-style: flat;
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
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: -0.03em;
}

/* Section architectural top-rule */
.section__head {
  padding-top: 16px;
  border-top: 1px solid var(--line-strong);
}

.chapter-pill {
  position: fixed;
  top: 74px;
  right: max(16px, env(safe-area-inset-right));
  z-index: 44;
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 4px 12px -6px rgba(15, 23, 42, 0.14);
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-soft);
  pointer-events: none;
}

@media (max-width: 1120px) {
  .chapter-pill {
    display: none;
  }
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
  height: 2px;
  margin-top: 7px;
  transform-origin: left center;
  background: var(--accent);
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

  .post-filter-pill {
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
  will-change: transform;
}

@media (max-width: 767px) {
  .stack-deck {
    gap: 16px;
    padding-bottom: 42px;
  }
  .stack-slot {
    position: sticky;
    top: var(--stack-top, 64px);
    z-index: calc(10 + var(--stack-index, 0));
  }
  .stack-deck .skill-card {
    padding: 18px;
  }
}

.stack-deck .skill-card {
  width: 100%;
  background-color: #fffdf8;
  background-image:
    radial-gradient(rgba(52, 41, 28, 0.05) 0.75px, transparent 0.75px),
    linear-gradient(155deg, #fffdf8 0%, #fffaf0 55%, #f6efe0 100%);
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

/* Bounded Lightbox & Cinema Overlay above all fixed chrome (z-index: 950) */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 950;
  display: grid;
  place-items: center;
  padding: clamp(8px, 2vw, 20px);
  background: radial-gradient(circle at center, rgba(15, 23, 42, 0.86) 0%, rgba(9, 12, 18, 0.94) 100%);
}

.modal-overlay .modal__panel {
  width: min(96vw, 980px);
  height: min(90dvh, 840px);
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #f8fafc;
  box-shadow: 0 36px 96px -24px rgba(0, 0, 0, 0.82);
}

@media (max-width: 639px) {
  .modal-overlay .modal__panel {
    width: 96vw;
    height: min(86dvh, 720px);
    border-radius: 18px;
  }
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
  width: min(96vw, 1140px);
  height: min(92dvh, 900px);
  max-height: 92dvh;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  border-radius: 22px;
  background: #fffdf8;
  color: var(--text);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    0 32px 84px -24px rgba(28, 25, 23, 0.56);
}

.modal-overlay .lightbox__panel--card.is-split {
  width: min(97vw, 1380px);
}

.lightbox__bar-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.lightbox__page-badge {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(29, 78, 216, 0.1);
  border: 1px solid rgba(29, 78, 216, 0.22);
  color: var(--ink-cobalt);
  font-size: 10.5px;
  font-weight: 700;
}

.lightbox__main-layout {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

.lightbox__visual {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

@media (min-width: 900px) {
  .modal-overlay .lightbox__panel--card.is-split .lightbox__main-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.48fr) minmax(330px, 0.92fr);
    align-items: stretch;
  }
  .modal-overlay .lightbox__panel--card.is-split .lightbox__casestudy {
    max-height: none;
    height: 100%;
    border-top: 0;
    border-left: 1px solid var(--line);
    padding: 18px 20px 24px;
  }
  .modal-overlay .lightbox__panel--card.is-split .cs-grid {
    grid-template-columns: 1fr;
  }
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
  flex: 1 1 0%;
  min-height: 200px;
  padding: 10px 52px;
  display: block;
  background: #f1f5f9;
  overflow: hidden;
}

.lb-prog {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  cursor: zoom-in;
}

.lb-prog__thumb,
.lb-prog__full {
  position: absolute;
  inset: 0;
  margin: auto;
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 12px 32px -12px rgba(15, 23, 42, 0.25);
  image-rendering: auto;
}

.lb-prog__thumb {
  filter: none;
  transform: none;
}

.lb-prog__hint {
  position: absolute;
  bottom: 8px;
  right: 8px;
  padding: 4px 9px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  color: #f8fafc;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s var(--ease);
}

.lb-prog.is-loading .lb-prog__hint,
.lb-prog:hover .lb-prog__hint {
  opacity: 1;
}

.lightbox__panel--card .lightbox__stage img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 10px;
}

.lightbox__panel--card .lightbox__nav {
  background: rgba(255, 253, 248, 0.92);
  color: var(--text);
  border-color: var(--line-strong);
  box-shadow: 0 6px 18px -6px rgba(28, 25, 23, 0.22);
  opacity: 0.86;
}

.lightbox__panel--card .lightbox__nav--prev {
  left: 10px;
}

.lightbox__panel--card .lightbox__nav--next {
  right: 10px;
}

.lightbox__panel--card .lightbox__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 10px 16px 12px;
  border-top: 1px solid var(--line);
  background: #f8fafc;
}

.lightbox__design-btn {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: #ffffff;
  color: var(--text);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.lightbox__design-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

@media (max-height: 820px) {
  .modal-overlay .lightbox__panel--card {
    width: min(97vw, 1220px);
    height: min(95dvh, 780px);
    max-height: 95dvh;
  }
  .lightbox__panel--card .lightbox__bar {
    padding: 8px 14px;
  }
  .lightbox__panel--card .lightbox__stage {
    padding: 8px 48px;
  }
  .lightbox__panel--card .lightbox__desc {
    display: none;
  }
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

.lightbox__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.lightbox__subbar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 16px;
  background: #faf4e8;
  border-top: 1px solid var(--line);
}

@media (max-width: 639px) {
  .lightbox__subbar {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: thin;
  }
}

.lightbox__subpill {
  flex: none;
  min-height: 32px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: #ffffff;
  color: var(--text-soft);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s var(--ease);
}

.lightbox__subpill.is-active {
  background: var(--text);
  color: #fffdf8;
  border-color: var(--text);
}

.lightbox__casestudy {
  max-height: 30dvh;
  overflow-y: auto;
  padding: 14px 18px 18px;
  border-top: 1px solid var(--line);
  background: #f8f3e8;
}

.cs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 18px;
}

.cs-label {
  display: block;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 4px;
}

.cs-grid p {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text);
  margin: 0;
}

.cs-grid .cs-sub {
  margin-top: 4px;
  color: var(--muted);
  font-size: 11.5px;
}

.cs-grid .cs-mono {
  font-size: 11px;
  color: var(--text-soft);
}

.cs-palette {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.cs-swatch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: #ffffff;
}

.cs-chip {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 1px solid rgba(15, 23, 42, 0.16);
}

.cs-swatch strong {
  display: block;
  font-size: 10px;
  line-height: 1.1;
}

.cs-swatch small {
  display: block;
  font-size: 9.5px;
  color: var(--muted);
}

@media (max-width: 639px) {
  .cs-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 639px) {
  .modal-overlay .lightbox__panel--card {
    width: 97vw;
    height: min(92dvh, 840px);
    max-height: 92dvh;
    border-radius: 18px;
  }
  .lightbox__panel--card .lightbox__stage {
    padding: 8px 10px;
    min-height: 220px;
  }
  .lightbox__panel--card .lightbox__nav {
    width: 34px;
    height: 34px;
    opacity: 0.72;
  }
  .lightbox__panel--card .lightbox__meta {
    padding: 10px 14px 14px;
    gap: 8px 12px;
  }
  .lightbox__panel--card .lightbox__meta h3 {
    font-size: 15.5px;
  }
}

/* ============================================================
   ON-SITE FULL-RES ZOOM & PAN VIEWER
   ============================================================ */
.zoom-viewer {
  position: fixed;
  inset: 0;
  z-index: 980;
  display: flex;
  flex-direction: column;
  background: rgba(8, 11, 17, 0.96);
  color: #f8fafc;
}

.zoom-viewer__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  padding: 12px clamp(12px, 3vw, 24px);
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.92);
  z-index: 3;
}

.zoom-viewer__title {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
}

.zoom-viewer__tag {
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(249, 115, 22, 0.16);
  color: #fb923c;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.zoom-viewer__title strong {
  font-size: 14px;
  font-weight: 700;
  color: #f8fafc;
}

.zoom-viewer__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.zoom-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.34);
  background: rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.zoom-pill.is-active {
  background: #f97316;
  border-color: #f97316;
  color: #ffffff;
}

.zoom-pill--close {
  background: #ffffff;
  border-color: #ffffff;
  color: #0f172a;
}

.zoom-viewer__canvas {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  padding: 16px;
  touch-action: none;
  cursor: zoom-out;
}

.zoom-viewer__canvas.is-pannable {
  cursor: grab;
}

.zoom-viewer__canvas.is-pannable:active {
  cursor: grabbing;
}

.zoom-viewer__canvas img {
  max-width: 92vw;
  max-height: calc(100dvh - 110px);
  width: auto;
  height: auto;
  object-fit: contain;
  user-select: none;
  will-change: transform;
  transition: transform 0.14s cubic-bezier(0.22, 1, 0.36, 1);
  border-radius: 6px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.65);
}

.zoom-viewer__foot {
  padding: 8px 16px calc(10px + env(safe-area-inset-bottom));
  text-align: center;
  font-size: 10.5px;
  color: #94a3b8;
  border-top: 1px solid rgba(148, 163, 184, 0.14);
  background: rgba(15, 23, 42, 0.9);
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
   ANTI-SLOP ARCHITECTURAL SYSTEM & OPEN LAYOUT COMPOSITIONS
   ============================================================ */
.section--alt {
  background: var(--bg-deep);
  border-block: 1px solid var(--line);
}

.brand__mark {
  border-radius: 8px;
  border: 1.5px solid var(--text);
  background: var(--surface);
  color: var(--text);
  box-shadow: none;
}

.btn--primary {
  background: var(--text);
  color: #ffffff;
  box-shadow: none;
}

@media (hover: hover) {
  .btn--primary:hover {
    background: var(--accent);
    transform: translateY(-1px);
    box-shadow: 0 8px 20px -10px rgba(29, 78, 216, 0.45);
  }
}

/* Hero Right Specification Ledger (Open Architectural Layout — Zero Floating Card) */
.dossier {
  padding: 20px 0 18px;
  border-top: 2px solid var(--text);
  border-bottom: 1px solid var(--line-strong);
}

.dossier__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 10.5px;
}

.dossier__status {
  color: var(--accent);
  font-weight: 600;
}

.dossier__person {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 0;
  border-bottom: 1px dashed var(--line);
}

.dossier__person strong {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
}

.dossier__person span {
  font-size: 12.5px;
  color: var(--muted);
}

.dossier .idcard__metrics {
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  padding-block: 14px;
  background: transparent;
}

.dossier .metric {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
}

.dossier .idcard__note {
  margin-top: 14px;
  margin-bottom: 0;
}

/* Open 3-Column Ruled Tool & Workflow Index */
.stack-index {
  margin-top: clamp(32px, 4.5vw, 52px);
  padding-top: 24px;
  border-top: 1px solid var(--line-strong);
  display: grid;
  gap: 22px;
}

.stack-index__head {
  display: grid;
  gap: 10px 32px;
}

@media (min-width: 900px) {
  .stack-index__head {
    grid-template-columns: minmax(0, 1fr) minmax(300px, 1.1fr);
    align-items: end;
  }
}

.stack-index__label {
  display: block;
  color: var(--accent);
  font-size: 10.5px;
  margin-bottom: 4px;
}

.stack-index__heading {
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 2.2vw, 1.55rem);
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--text);
}

.stack-index__note {
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--muted);
}

.stack-table {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

@media (min-width: 860px) {
  .stack-table {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.55fr);
  }
}

.stack-col {
  padding: 18px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stack-col + .stack-col {
  border-top: 1px solid var(--line);
}

@media (min-width: 860px) {
  .stack-col {
    padding: 20px 20px 20px 0;
  }
  .stack-col + .stack-col {
    border-top: 0;
    border-left: 1px solid var(--line);
    padding-left: 20px;
  }
  .stack-col:last-child {
    padding-right: 0;
  }
}

.stack-col__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.stack-col__tag {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--text);
}

.stack-col__sub {
  font-size: 11px;
  color: var(--muted);
}

.stack-table .ai-puck {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
}

.ai-puck-grid--wide {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (min-width: 540px) {
  .ai-puck-grid--wide {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* Capabilities: Asymmetric Sticky Intro + Open Specification Rows (Zero Card Boxes) */
.caps-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 28px 48px;
  align-items: start;
}

@media (min-width: 900px) {
  .caps-layout {
    grid-template-columns: minmax(250px, 0.72fr) minmax(0, 1.38fr);
  }
  .caps-aside {
    position: sticky;
    top: 86px;
  }
}

.caps-aside__title {
  margin-top: 10px;
  font-family: var(--font-display);
  font-size: clamp(1.7rem, 3.2vw, 2.35rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.08;
  color: var(--text);
}

.caps-aside__sub {
  margin-top: 12px;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--muted);
}

.caps-jump {
  display: none;
}

@media (min-width: 900px) {
  .caps-jump {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 22px;
    padding-top: 16px;
    border-top: 1px solid var(--line);
  }
}

.caps-jump__link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-soft);
  padding: 5px 0;
  transition: color 0.18s var(--ease), transform 0.18s var(--ease);
}

.caps-jump__link:hover {
  color: var(--accent);
  transform: translateX(3px);
}

.caps-rows {
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid var(--line-strong);
}

.cap-row {
  padding: 22px 0;
  border-top: 1px solid var(--line-strong);
  scroll-margin-top: 88px;
}

.cap-row__head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.cap-row__icon {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--surface);
  border: 1px solid var(--line-strong);
  color: var(--accent);
  flex: none;
}

.cap-row__head h3 {
  font-family: var(--font-display);
  font-size: clamp(1.08rem, 2vw, 1.28rem);
  font-weight: 700;
  color: var(--text);
}

/* Docs Formify Split Showcase + 2-Col Ruled Breakdown */
.docs-showcase {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 28px 42px;
  align-items: center;
  padding-block: 26px 30px;
  border-top: 1px solid var(--line-strong);
  border-bottom: 1px solid var(--line);
}

@media (min-width: 900px) {
  .docs-showcase {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  }
}

.split-breakdown {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  margin-top: 32px;
  padding-top: 26px;
  border-top: 1px solid var(--line-strong);
  border-bottom: 1px solid var(--line);
}

@media (min-width: 760px) {
  .split-breakdown {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.breakdown-col {
  padding-bottom: 24px;
}

.breakdown-col h3 {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--text);
}

.breakdown-col p {
  font-size: 14px;
  line-height: 1.65;
  color: var(--muted);
  margin-bottom: 14px;
}

@media (min-width: 760px) {
  .breakdown-col:first-child {
    padding-right: 28px;
  }
  .breakdown-col:last-child {
    padding-left: 28px;
    border-left: 1px solid var(--line);
  }
}

/* Education & Working Approach Open 3-Column Ledger */
.bg-ledger {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  border-top: 1px solid var(--line-strong);
  border-bottom: 1px solid var(--line-strong);
}

@media (min-width: 900px) {
  .bg-ledger {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr) minmax(0, 1fr);
  }
}

.bg-col {
  padding: 24px 0;
}

.bg-col + .bg-col {
  border-top: 1px solid var(--line);
}

@media (min-width: 900px) {
  .bg-col {
    padding: 26px 24px;
  }
  .bg-col:first-child {
    padding-left: 0;
  }
  .bg-col:last-child {
    padding-right: 0;
  }
  .bg-col + .bg-col {
    border-top: 0;
    border-left: 1px solid var(--line);
  }
}

/* Contact Open Architectural Closing Band */
.contact__band {
  padding-top: 32px;
  border-top: 2px solid var(--text);
}

.contact__band .contact__lead {
  max-width: 60ch;
}

.contact__band .contact__details {
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  padding-block: 18px;
  margin-top: 26px;
}

/* Clean Structural Cards Inside Interactive Galleries & GitHub (Zero Cream Tint) */
.tabs {
  background: var(--surface-2);
  border: 1px solid var(--line-strong);
}

.tabs__pill--motion {
  background: var(--text) !important;
  box-shadow: none !important;
}

.post-card,
.video-card,
.repo-entry {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: var(--card-shadow);
  background-image: none;
}

.post-card {
  transition: transform 0.22s var(--ease), border-color 0.22s var(--ease), box-shadow 0.22s var(--ease);
}

@media (hover: hover) {
  .post-card:hover,
  .repo-entry:hover {
    border-color: var(--line-strong);
    box-shadow: var(--card-shadow-hover);
  }
}

.gh-panel {
  margin-top: 34px;
  padding: clamp(18px, 3vw, 26px);
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-radius: 16px;
}

.mobile-bar {
  background: rgba(255, 255, 255, 0.94);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--line-strong);
}

.modal-overlay .lightbox__panel--card {
  background: #ffffff;
}

.lightbox__panel--card .lightbox__bar,
.lightbox__panel--card .lightbox__meta,
.lightbox__subbar {
  background: #f8fafc;
}

.lightbox__panel--card .lightbox__stage {
  background: #f1f5f9;
}

.lightbox__casestudy {
  background: #ffffff;
}

.modal-close-pill:hover,
.lightbox__subpill.is-active {
  color: #ffffff;
}

.rail-reel-sub {
  font-size: 11px;
  color: var(--muted);
}

.chip--live {
  background: #eff6ff;
  color: var(--accent);
  border-color: rgba(29, 78, 216, 0.24);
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

  .p-page--two,
  .p-page--three {
    break-before: page;
    break-after: page;
  }

  .p-page--four {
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
    margin-top: 2.6mm;
  }

  .p-section {
    margin-bottom: 2.4mm;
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
    font-size: 7.15pt;
    line-height: 1.28;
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
    margin-top: 1.4mm;
    padding-top: 1mm;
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

  /* ---------- Pages 3 & 4 : Multi-Page Systems & Art-Directed Case Studies ---------- */
  .p-cs-block {
    margin-top: 2mm;
    padding: 1.5mm 1.8mm;
    border: 0.6pt solid #cbd5e1;
    border-radius: 1.2mm;
    background: #fff;
    break-inside: avoid;
  }

  .p-cs-block--brochure {
    margin-top: 2mm;
    padding: 1.5mm 1.8mm;
  }

  .p-cs-block--tight {
    margin-top: 1.8mm;
    padding: 1.3mm 1.7mm;
  }

  .p-cs-split {
    display: grid;
    grid-template-columns: 50mm 1fr;
    gap: 2.8mm;
    align-items: center;
  }

  .p-cs-split--bro {
    grid-template-columns: 44mm 1fr;
    gap: 2.5mm;
  }

  .p-cs-split--compact {
    grid-template-columns: 44mm 1fr;
  }

  .p-cs-heroimg {
    display: block !important;
    width: 100% !important;
    height: 34mm !important;
    object-fit: contain !important;
    background: #f1f5f9 !important;
    border: 0.5pt solid #e2e8f0 !important;
    border-radius: 1mm !important;
    padding: 0.6mm !important;
  }

  .p-cs-heroimg--bro {
    height: 30mm !important;
  }

  .p-cs-heroimg--xs {
    height: 28mm !important;
  }

  .p-cs-tag {
    display: inline-block;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 5.5pt;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #0369a1;
  }

  .p-cs-info h3,
  .p-cs-rowhead h3 {
    font-size: 8pt;
    font-weight: 800;
    color: #0f172a;
    margin: 0.3mm 0 0.5mm;
  }

  .p-cs-info p,
  .p-cs-line {
    font-size: 6.1pt;
    line-height: 1.32;
    color: #334155;
  }

  .p-cs-meta {
    margin-top: 0.6mm !important;
    font-size: 5.8pt !important;
    color: #475569 !important;
  }

  .p-cs-swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 1.2mm;
    margin-top: 0.8mm;
  }

  .p-cs-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.7mm;
    padding: 0.3mm 1mm;
    border: 0.4pt solid #cbd5e1;
    border-radius: 0.7mm;
    background: #f8fafc;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 5.2pt;
    font-weight: 700;
    color: #0f172a;
  }

  .p-cs-chip i {
    display: inline-block;
    width: 2mm;
    height: 2mm;
    border-radius: 0.4mm;
    border: 0.3pt solid rgba(15, 23, 42, 0.25);
  }

  .p-cs-rowhead {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 3mm;
  }

  .p-strip-6 {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 1.4mm;
    margin-top: 1.3mm;
  }

  .p-strip-4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1.8mm;
    margin-top: 1.3mm;
  }

  .p-strip-5 {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 1.5mm;
    margin-top: 1.1mm;
  }

  .p-mini {
    border: 0.4pt solid #e2e8f0;
    border-radius: 0.8mm;
    background: #f8fafc;
    overflow: hidden;
  }

  .p-mini .print-portfolio-img {
    display: block !important;
    width: 100% !important;
    height: 32mm !important;
    object-fit: contain !important;
    background: #f1f5f9 !important;
  }

  .p-mini--bro .print-portfolio-img {
    height: 31mm !important;
  }

  .p-mini--sq .print-portfolio-img {
    height: 22mm !important;
  }

  .p-mini figcaption {
    padding: 0.5mm 0.7mm;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 4.5pt;
    color: #475569;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .p-casegrid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 2mm;
    margin-top: 1.8mm;
  }

  .p-casecard {
    border: 0.6pt solid #cbd5e1;
    border-radius: 1.2mm;
    background: #fff;
    overflow: hidden;
    break-inside: avoid;
  }

  .p-casecard__frame {
    display: grid;
    place-items: center;
    height: 38mm;
    padding: 0.9mm;
    background: #f1f5f9;
    border-bottom: 0.5pt solid #e2e8f0;
  }

  .p-casecard .print-portfolio-img {
    display: block !important;
    width: 100% !important;
    height: 36mm !important;
    object-fit: contain !important;
  }

  .p-casecard figcaption {
    padding: 1.2mm 1.8mm;
  }

  .p-casecard figcaption strong {
    display: block;
    font-size: 6.9pt;
    color: #0f172a;
    margin: 0.2mm 0 0.4mm;
  }

  .p-casecard figcaption p {
    font-size: 5.5pt;
    line-height: 1.26;
    color: #334155;
  }
}
```
