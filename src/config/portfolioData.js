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
    icon: "workflow",
    title: {
      en: "AI Workflows & Rapid Automation",
      gu: "AI વર્કફ્લો અને ઝડપી ઓટોમેશન",
    },
    items: [
      {
        en: "Hands-on AI agent direction across Antigravity, Claude Code, Cursor, ChatGPT and Gemini — turning specs into working builds.",
        gu: "Antigravity, Claude Code, Cursor, ChatGPT અને Gemini સાથે સ્પેસિફિકેશનમાંથી ઝડપી વર્કિંગ ટૂલ્સ.",
      },
      {
        en: "Spreadsheet & document automation — Excel formulas, batch PDF renaming/stamping and automated reporting pipelines.",
        gu: "Excel ફોર્મ્યુલા, બેચ PDF પ્રોસેસિંગ અને ઓટોમેટેડ રિપોર્ટિંગ પાઇપલાઇન્સ.",
      },
      {
        en: "Human-verified output — every AI-assisted spreadsheet, graphic or codebase is manually audited before shipping.",
        gu: "Human-verified આઉટપુટ — દરેક શીટ, ગ્રાફિક અને કોડ જાતે ટેસ્ટ કરીને જ ફાઇનલ.",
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
  { name: "Veo 3 / Flow", category: "AI Video", slug: "google-veo", file: "google-veo.png", brand: "#4285f4" },
  { name: "HTML / CSS / JS", category: "Frontend", slug: "html5", file: "html5.svg", brand: "#e34c26" },
  { name: "React", category: "UI Apps", slug: "react", file: "react.svg", brand: "#0ea5e9" },
  { name: "Firebase & Vercel", category: "Cloud Deploy", slug: "vercel", file: "vercel.svg", brand: "#1c1917" },
];

export const toolNames = tools.map((tool) => tool.name);

/** Real AI models & companies used daily — official SVG brand marks. */
export const aiTools = [
  { name: "ChatGPT", company: "OpenAI", slug: "openai", brand: "#10a37f" },
  { name: "Gemini", company: "Google", slug: "googlegemini", brand: "#4285f4" },
  { name: "Claude", company: "Anthropic", slug: "claude", brand: "#d97757" },
  { name: "Grok", company: "xAI", slug: "grok", brand: "#0f172a" },
  { name: "Perplexity", company: "Perplexity AI", slug: "perplexity", brand: "#1fb8cd" },
  { name: "Copilot", company: "GitHub", slug: "githubcopilot", brand: "#6e40c9" },
];

/** AI IDEs & coding agents used for vibe coding and real-world shipping. */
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
      gu: "રીયલ-ટાઇમ WebSocket ઓર્ડર મેચિંગ અને સર્કિટ બ્રેકર્સ સાથે ઓફલાઇન-ફર્સ્ટ સ્ટોક માર્કેટ સિમ્યુલેટર.",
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
    tag: { en: "All-in-One Hub", gu: "ઓલ-ઇન-વન હબ" },
    description: {
      en: "Centralized student & developer workspace unifying curated web apps, utilities and project directories under one fast portal.",
      gu: "એક જ ફાસ્ટ પોર્ટલ પર વેબ એપ્સ, યુટિલિટીઝ અને પ્રોજેક્ટ ડિરેક્ટરીઝને જોડતું સેન્ટ્રલાઇઝ્ડ વર્કસ્પેસ.",
    },
    language: "HTML",
    langColor: "#e34c26",
    stars: 0,
    url: "https://github.com/Ved-mangukiya/ProjectUnifyX",
    live: "https://ved-mangukiya.github.io/ProjectUnifyX/",
  },
  {
    name: "UnifyX-Bill-Maker",
    tag: { en: "Billing · PDF", gu: "બિલિંગ · PDF" },
    description: {
      en: "Fast browser-based invoice & billing generator crafted for daily shopkeepers and office dispatch — clean print & PDF export.",
      gu: "દૈનિક ઓફિસ અને બિઝનેસ બિલિંગ માટે ઝડપી બ્રાઉઝર ઇન્વોઇસ જનરેટર — પ્રિન્ટ અને PDF સપોર્ટ સાથે.",
    },
    language: "JavaScript",
    langColor: "#f1e05a",
    stars: 0,
    url: "https://github.com/Ved-mangukiya/UnifyX-Bill-Maker",
    live: "",
  },
  {
    name: "dentaverse-web",
    tag: { en: "VR Health", gu: "VR હેલ્થ" },
    description: {
      en: "Dependency-free dental technology landing page featuring VR distraction therapy for patient care.",
      gu: "ડેન્ટલ ટેક્નોલોજી માટે ઝડપી લેન્ડિંગ પેજ અને VR થેરાપી શોકેસ.",
    },
    language: "HTML",
    langColor: "#e34c26",
    stars: 0,
    url: "https://github.com/Ved-mangukiya/dentaverse-web",
    live: "https://ved-mangukiya.github.io/dentaverse-web/",
  },
  {
    name: "portfolio-cv",
    tag: { en: "Interactive CV", gu: "ઇન્ટરેક્ટિવ CV" },
    description: {
      en: "Interactive portfolio & 2-page A4 print CV built with tactile archival surfaces, GPU scroll choreography and EN/GU UI.",
      gu: "આર્કાઇવલ સપાટી, GPU સ્ક્રોલ એનિમેશન અને EN/GU સપોર્ટ સાથે ઇન્ટરેક્ટિવ પોર્ટફોલિયો અને પ્રિન્ટ CV.",
    },
    language: "JavaScript",
    langColor: "#f1e05a",
    stars: 0,
    url: "https://github.com/Ved-mangukiya/portfolio-cv",
    live: "https://portfolio-cv-six-rho.vercel.app",
  },
];
