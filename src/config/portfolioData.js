/**
 * The facts behind the site and the print CV: who, where, since when, which films, tools and repos.
 * Change something here and both follow. Designs are the exception: each has its own file in
 * tools/design-studio/meta/, see the note further down.
 *
 * Drive links use the file id only. Embed and thumbnail addresses are derived below.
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
  headline: "QA Tester @ Invica Infotech · FY BBA (GTU) · Designer & Builder",
  availability: {
    en: "QA Tester @ Invica Infotech · FY BBA (GTU) side-by-side",
    gu: "QA ટેસ્ટર @ Invica Infotech · સાથે FY BBA (GTU)",
  },
  availabilityShort: {
    en: "QA Tester @ Invica Infotech",
    gu: "QA ટેસ્ટર @ Invica Infotech",
  },
  languages: { en: "English, Gujarati, Hindi", gu: "ઇંગ્લિશ, ગુજરાતી, હિન્દી" },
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
    logo: "logos/small/invica-infotech.webp",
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
      { en: "Cross-Browser Testing", gu: "ક્રોસ-બ્રાઉઝર ટેસ્ટિંગ" },
      { en: "Regression Verification", gu: "રિગ્રેશન ચેક" },
    ],
  },
];

export const driveFolder =
  "https://drive.google.com/drive/folders/1-NCbzrq3O3Tr83QD4zCVHold37PSSY6F?usp=sharing";
export const studioDriveFolder =
  "https://drive.google.com/drive/folders/1GeSIXFidZiU0eSkHajm3KBs0jsBjmNWO?usp=sharing";

export const links = {
  // The live address. The QR codes on the printed CV hold it too: see components/print/qr.js.
  site: "https://portfolio-cv-ved-mangukiya.vercel.app",
  linkedin: "https://www.linkedin.com/in/ved-mangukiya/",
  github: "https://github.com/Ved-mangukiya",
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
 * Six edited films. Length and frame rate were read from the source files.
 * Stills are 720x1080, cut from the lower part of the frame so that the
 * college logo some of the films carry never appears on the site.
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
      gu: "2027 ના એડમિશન માટે 45 સેકન્ડની 3D FPV રીલ — 4K સ્માર્ટ લેબ, લાઇવ માર્કેટ સિમ્યુલેશન અને એક્ઝિક્યુટિવ બોર્ડરૂમ, Instagram માટે ફાસ્ટ પેસમાં.",
    },
    duration: "0:45",
    seconds: 45,
    fps: 60,
    poster: "portfolio/videos/ssasit-mba-3d-still.webp",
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
      en: "A 60fps advisory commercial of not quite two minutes: clean programmatic motion, crisp typography and a structured script-to-screen pace.",
      gu: "M & K Advisor માટે બે મિનિટથી સહેજ ટૂંકો 60fps કોમર્શિયલ — ક્લીન કોડ-બેઝ્ડ મોશન, ચોખ્ખી ટાઇપોગ્રાફી અને સ્ટ્રક્ચર્ડ પેસિંગ સાથે.",
    },
    duration: "1:48",
    seconds: 108,
    fps: 60,
    poster: "portfolio/videos/mk-advisor-still.webp",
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
      en: "A 3D FPV flight through the campus — boardroom pitches, startup debates and practical business exposure.",
      gu: "કેમ્પસની 3D FPV સફર — બોર્ડરૂમ પિચ, સ્ટાર્ટઅપ ડિબેટ અને પ્રેક્ટિકલ બિઝનેસ એક્સપોઝર.",
    },
    duration: "0:46",
    seconds: 46,
    fps: 60,
    poster: "portfolio/videos/ssasit-cinematic-still.webp",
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
      gu: "CMAT 2027 ના ફ્રી હેલ્પ ડેસ્ક માટે વિન્ટેજ સ્ટાઇલની 60fps ઇન્ફો રીલ — ફોર્મ ફિલિંગ, પોર્ટલ ડાઉટ અને 1-on-1 MBA કાઉન્સેલિંગ.",
    },
    duration: "1:04",
    seconds: 64,
    fps: 60,
    poster: "portfolio/videos/ssasit-helpdesk-still.webp",
  },
  {
    id: "ssasit-campus",
    driveId: "1uX24Dt7UTFeeBKxIu6uaGooo3DUWaHxC",
    title: {
      en: "SSASIT MBA — Campus & Career Promo",
      gu: "SSASIT MBA — કેમ્પસ અને કરિયર પ્રોમો",
    },
    client: "SSASIT MBA Department, Surat",
    category: { en: "Promotional reel", gu: "પ્રમોશનલ રીલ" },
    summary: {
      en: "English-language campus reel: teamwork, faculty mentorship, live projects, cultural fests and job-ready placement support.",
      gu: "SSASIT MBA ની કેમ્પસ લાઇફ — ટીમવર્ક, ફેકલ્ટી મેન્ટરશિપ, લાઇવ પ્રોજેક્ટ, ફેસ્ટિવલ અને પ્લેસમેન્ટ સપોર્ટ બતાવતી ઇંગ્લિશ રીલ.",
    },
    duration: "1:09",
    seconds: 69,
    fps: 60,
    poster: "portfolio/videos/ssasit-campus-still.webp",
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
    poster: "portfolio/videos/cmat-explainer-still.webp",
  },
];

/* ------------------------------------------------------------------ *
 * Designs. Records live in tools/design-studio/meta/*.json and are built into config/designs/.
 * What hangs on the main page loads with it. All 50, with case studies, credits and
 * frameworks, load when a visitor opens the vault or a design.
 * ------------------------------------------------------------------ */
export { designCounts, flagshipPosts } from "./designs/flagship";
export { homePosts } from "./designs/home";
export const loadAllPosts = () => import("./designs/all").then((m) => m.posts);

/** What a record says in English only, in Gujarati: { [id]: { caseStudy, framework, gallery } }. Null when it does not load. */
export const loadGujaratiNotes = () => import("./designs/gu").then((m) => m.notes, () => null);

/** A record with its case study, its page names and the words of its X-Ray in Gujarati. */
export const inGujarati = (post, notes) => {
  if (!notes) return post;
  const { palette, ...study } = notes.caseStudy || {};
  const { ratioLabel, guides, eyeFlow } = notes.framework;
  return {
    ...post,
    notesIn: "gu",
    gallery: post.gallery?.map((page, i) => ({ ...page, label: notes.gallery[i] })),
    caseStudy: post.caseStudy && { ...study, palette: post.caseStudy.palette.map((c, i) => ({ ...c, role: palette[i] })) },
    framework: {
      ...post.framework,
      ratioLabel,
      guides: post.framework.guides?.map((g, i) => ({ ...g, label: guides[i] })),
      eyeFlow: post.framework.eyeFlow.map((stop, i) => ({ ...stop, label: eyeFlow[i] })),
    },
  };
};

/* ------------------------------------------------------------------ *
 * Docs Formify — real interface screens, taken from the live site on 30 December 2026.
 * All six have one shape: 1600 x 1046 px, the small ones 700 x 458 px.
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
      gu: "ઈ-કોમર્સ અને સોશિયલ મીડિયા",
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
  { name: "Meesho", category: "Marketplace", slug: "meesho", file: "small/meesho.webp", brand: "#9f2089" },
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
  { name: "Windsurf", company: "Cognition", slug: "windsurf", brand: "#09b6a2" },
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
    universityLockup: "logos/small/gtu-lockup.webp",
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

/**
 * AI & I, a course by The Times of India (TOI In Campus) with GenWise.
 * Progress is a dated fact: change `asOf` whenever `weeksDone` changes.
 */
export const learning = {
  id: "ai-and-i",
  name: "AI & I",
  title: { en: "20-week practical AI course", gu: "20 અઠવાડિયાનો પ્રેક્ટિકલ AI કોર્સ" },
  by: "The Times of India (TOI In Campus) × GenWise",
  track: { en: "Commerce & Management track", gu: "કોમર્સ અને મેનેજમેન્ટ ટ્રેક" },
  url: "https://ai-and-i.genwise.in/",
  campusUrl: "https://campus.timesofindia.com",
  weeksTotal: 20,
  weeksDone: 4,
  asOf: { en: "29 Dec 2026", gu: "29 ડિસે 2026" },
  parts: [
    { weeks: [1, 12], title: { en: "AI foundations", gu: "AI નો પાયો" }, period: { en: "Nov 2026 – Feb 2027", gu: "નવે 2026 – ફેબ્રુ 2027" } },
    { weeks: [13, 20], title: { en: "AI for your field and career", gu: "તમારા ફિલ્ડ અને કરિયર માટે AI" }, period: { en: "Mar – Apr 2027", gu: "માર્ચ – એપ્રિલ 2027" } },
  ],
  project: {
    name: "CampusPulse",
    detail: {
      en: "A placement portal, built a piece at a time through the first 12 weeks",
      gu: "પ્લેસમેન્ટ પોર્ટલ, શરૂઆતનાં 12 અઠવાડિયાંમાં થોડું થોડું કરીને બને છે",
    },
  },
  quiz: {
    name: "TOI InQUIZitive",
    round: { en: "Round 2, 2 Dec 2026", gu: "રાઉન્ડ 2, 2 ડિસે 2026" },
    correct: 19,
    questions: 20,
    seconds: 200,
    points: 216.67,
    ranks: [
      { place: 2, of: { en: "in college", gu: "કોલેજમાં" } },
      { place: 35, of: { en: "in Surat", gu: "સુરતમાં" } },
      { place: 80, of: { en: "in India", gu: "ભારતમાં" } },
    ],
  },
};

/** Real public GitHub repositories for Ved-mangukiya (verified from GitHub API). */
export const githubUsername = "Ved-mangukiya";
export const githubRepoCount = 19;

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
    live: "", // its page is only the README with raw badge code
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
    live: "", // its page makes medical claims and quotes reviews. Link it once Ved has confirmed them
  },
];
