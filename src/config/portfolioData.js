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
  headline: "QA Tester @ Invica Infotech · FY BBA (GTU) · Designer & Builder",
  availability: {
    en: "QA Tester @ Invica Infotech · FY BBA (GTU) side-by-side",
    gu: "QA ટેસ્ટર @ Invica Infotech · સાથે FY BBA (GTU)",
  },
  availabilityShort: {
    en: "QA Tester @ Invica Infotech",
    gu: "QA ટેસ્ટર @ Invica Infotech",
  },
  languages: { en: "English, Gujarati, Hindi", gu: "English, ગુજરાતી, હિન્દી" },
};

/** Inclusive day counter from YYYY-MM-DD in local calendar date (Dec 16 = Day 1). */
export function getDaysSinceStart(isoDate = "2026-12-16") {
  const [sy, sm, sd] = isoDate.split("-").map(Number);
  const now = new Date();
  const startUtc = Date.UTC(sy, (sm || 1) - 1, sd || 1);
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((todayUtc - startUtc) / 86400000) + 1;
  return diffDays;
}

export const experience = [
  {
    id: "invica-infotech",
    role: { en: "QA Tester", gu: "QA ટેસ્ટર" },
    company: "Invica Infotech",
    companyTagline: {
      en: "Software, Web & Mobile App Development",
      gu: "સોફ્ટવેર, વેબ અને મોબાઇલ એપ ડેવલપમેન્ટ",
    },
    period: { en: "16 Dec 2026 – Present", gu: "16 ડિસે 2026 – ચાલુ" },
    startDate: "2026-12-16",
    startLabel: { en: "16 Dec 2026", gu: "16 ડિસે 2026" },
    location: { en: "Uttran, Surat, Gujarat", gu: "ઉત્રાણ, સુરત, ગુજરાત" },
    address: "2058, Silver Business Point, VIP Circle, Green Rd, Uttran, Surat 394105",
    status: "current",
    logo: "logos/invica-infotech.png",
    brandColor: "#206B3E",
    website: "https://invicainfotech.com",
    summary: {
      en: "Joined Invica Infotech as a QA Tester on 16 December 2026 — focusing on software quality across web and mobile builds through structured test execution, responsive UI inspection, reproducible bug reporting, and regression verification alongside FY BBA studies.",
      gu: "16 ડિસેમ્બર 2026 ના રોજ Invica Infotech માં QA ટેસ્ટર તરીકે જોડાયો — વેબ અને મોબાઇલ એપ્સમાં ફંક્શનલ ટેસ્ટિંગ, રિસ્પોન્સિવ UI ચેક, સ્પષ્ટ બગ રિપોર્ટિંગ અને રિગ્રેશન વેરિફિકેશન, FY BBA અભ્યાસ સાથે.",
    },
    focusTags: [
      { en: "Functional QA", gu: "ફંક્શનલ QA" },
      { en: "UI & Responsive Checks", gu: "UI / રિસ્પોન્સિવ ચેક" },
      { en: "Bug Reporting & Repro", gu: "બગ રિપોર્ટિંગ" },
      { en: "Cross-Browser Testing", gu: "ક્રોસ-બ્રાઉઝર" },
      { en: "Regression Verification", gu: "રિગ્રેશન ચેક" },
    ],
  },
];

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
    id: "qa",
    icon: "shieldCheck",
    title: {
      en: "QA & Software Testing",
      gu: "QA અને સોફ્ટવેર ટેસ્ટિંગ",
    },
    items: [
      {
        en: "Currently working as QA Tester at Invica Infotech, Surat (since 16 Dec 2026).",
        gu: "હાલમાં Invica Infotech, સુરત ખાતે QA ટેસ્ટર તરીકે કાર્યરત (16 ડિસે 2026 થી).",
      },
      {
        en: "Manual functional testing, edge-case checks and structured pre-release regression sweeps.",
        gu: "મેન્યુઅલ ફંક્શનલ ટેસ્ટિંગ, એજ-કેસ ચેક અને રિલીઝ પહેલાં રિગ્રેશન વેરિફિકેશન.",
      },
      {
        en: "Responsive UI & layout QA across desktop, laptop and mobile viewports (overflow, alignment, contrast).",
        gu: "ડેસ્કટોપ, લેપટોપ અને મોબાઇલ બધા સ્ક્રીન પર રિસ્પોન્સિવ UI અને લેઆઉટ QA.",
      },
      {
        en: "Clear, reproducible bug documentation — exact steps, expected vs actual results and visual proof.",
        gu: "સ્પષ્ટ બગ રિપોર્ટિંગ — રીપ્રો સ્ટેપ્સ, એક્સપેક્ટેડ vs એક્ચ્યુઅલ રિઝલ્ટ અને સ્ક્રીનશોટ.",
      },
    ],
  },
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
    detail: { en: "FY BBA (1st Year · 2026–2030) · Pursuing side-by-side", gu: "FY BBA (પહેલું વર્ષ · 2026–2030) · જોબ સાથે ચાલુ" },
    school: {
      en: "Shri Swami Atmanand Saraswati Institute of Technology (SSASIT), Surat · Affiliated with GTU",
      gu: "શ્રી સ્વામી આત્માનંદ સરસ્વતી ઇન્સ્ટિટ્યૂટ ઓફ ટેક્નોલોજી (SSASIT), સુરત · GTU સંલગ્ન",
    },
    instituteName: "SSASIT, Surat",
    university: "Gujarat Technological University (GTU)",
    universityShort: "GTU · Estd. 2007",
    universityLogo: "logos/gtu-logo.png",
    universityLockup: "logos/gtu-lockup.png",
    universityUrl: "https://www.gtu.ac.in",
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
