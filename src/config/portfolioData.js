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
      en: "E-Commerce, Office & Godown Operations",
      gu: "E-Commerce, ઓફિસ અને ગોડાઉન ઓપરેશન્સ",
    },
    items: [
      {
        en: "Product listing on Amazon, Flipkart and Meesho — explain the process once, and I will handle it myself.",
        gu: "Amazon, Flipkart અને Meesho પર પ્રોડક્ટ લિસ્ટિંગ — એક વાર પ્રોસેસ સમજાવી દો, પછી હું જાતે સંભાળી લઈશ.",
      },
      {
        en: "7+ years of computer experience — Windows, file management and daily office work.",
        gu: "7+ વર્ષનો કમ્પ્યુટર અનુભવ — Windows, ફાઇલ મેનેજમેન્ટ અને રોજનું ઓફિસ કામ.",
      },
      {
        en: "Data entry at ~70 WPM, order sheets, dispatch and stock updates.",
        gu: "~70 WPM ની સ્પીડથી ડેટા એન્ટ્રી, ઓર્ડર શીટ, ડિસ્પેચ અને સ્ટોક અપડેટ.",
      },
      {
        en: "MS Excel and Google Sheets — formulas, sorting, filtering and clean reports.",
        gu: "MS Excel અને Google Sheets — ફોર્મ્યુલા, સોર્ટિંગ, ફિલ્ટર અને ચોખ્ખા રિપોર્ટ.",
      },
      {
        en: "Structured office documents in MS Word, basic billing and invoice work.",
        gu: "MS Word માં વ્યવસ્થિત ઓફિસ ડોક્યુમેન્ટ્સ, બેઝિક બિલિંગ અને ઇન્વોઇસ કામ.",
      },
    ],
  },
  {
    id: "design",
    icon: "palette",
    title: {
      en: "E-Commerce Image Editing & Brand Graphics",
      gu: "E-Commerce ઈમેજ એડિટિંગ અને બ્રાન્ડ ગ્રાફિક્સ",
    },
    items: [
      {
        en: "E-commerce product photo editing, background cleanup, colour correction and catalogue images.",
        gu: "E-Commerce પ્રોડક્ટ ફોટો એડિટિંગ, બેકગ્રાઉન્ડ ક્લીનઅપ, કલર કરેક્શન અને કેટલોગ ઈમેજ.",
      },
      {
        en: "Canva work for Instagram posts, course posters, print-ready certificates and presentations.",
        gu: "Canva દ્વારા Instagram પોસ્ટ્સ, કોર્સ પોસ્ટર, પ્રિન્ટ-રેડી સર્ટિફિકેટ અને પ્રેઝન્ટેશન.",
      },
      {
        en: "Keeping a brand's visual look clean, professional and consistent.",
        gu: "બ્રાન્ડનું વિઝ્યુઅલ લુક ક્લીન, પ્રોફેશનલ અને એકસરખું રાખવું.",
      },
    ],
  },
  {
    id: "video",
    icon: "clapperboard",
    title: {
      en: "Programmatic Video Editing & Visual Work",
      gu: "પ્રોગ્રામેટિક વિડિયો એડિટિંગ અને વિઝ્યુઅલ કામ",
    },
    items: [
      {
        en: "Code-based 2D/3D motion and 60fps video edits — not ready-made AI slop.",
        gu: "કોડિંગથી બનેલા 2D/3D મોશન અને 60fps વિડિયો એડિટ્સ — રેડીમેડ AI slop નહીં.",
      },
      {
        en: "FPV-style promo reels and explainer videos for admissions campaigns and local brands.",
        gu: "એડમિશન કેમ્પેન અને લોકલ બ્રાન્ડ્સ માટે FPV-સ્ટાઇલ પ્રોમો રીલ્સ અને એક્સપ્લેનર વિડિયો.",
      },
      {
        en: "Product and campus shoots — good framing, lighting and clean editing.",
        gu: "પ્રોડક્ટ અને કેમ્પસ શૂટ — સારું ફ્રેમિંગ, લાઇટિંગ અને ક્લીન એડિટિંગ.",
      },
    ],
  },
  {
    id: "web",
    icon: "workflow",
    title: {
      en: "AI Workflows & Website Landing Pages",
      gu: "AI વર્કફ્લો અને વેબસાઇટ લેન્ડિંગ પેજ",
    },
    items: [
      {
        en: "Daily work in ChatGPT, Gemini, Claude, Grok, Perplexity and Copilot — research, drafting, Excel formulas, image cleanup and code.",
        gu: "ChatGPT, Gemini, Claude, Grok, Perplexity અને Copilot સાથે રોજનું કામ — રિસર્ચ, ડ્રાફ્ટિંગ, Excel ફોર્મ્યુલા, ઈમેજ ક્લીનઅપ અને કોડ.",
      },
      {
        en: "Every AI output is checked and finished by hand — speed without copy-paste mistakes.",
        gu: "AI નું દરેક આઉટપુટ જાતે ચેક અને ફાઇનલ કરું છું — ઝડપ, પણ કોપી-પેસ્ટ ભૂલો વગર.",
      },
      {
        en: "Fast, mobile-friendly landing pages in HTML, CSS, JS and React.",
        gu: "HTML, CSS, JS અને React માં ફાસ્ટ અને મોબાઇલ-ફ્રેન્ડલી લેન્ડિંગ પેજ.",
      },
    ],
  },
];

export const tools = [
  "MS Excel",
  "Google Sheets",
  "MS Word",
  "Canva",
  "Amazon Seller",
  "Flipkart",
  "Meesho",
  "HTML / CSS / JS",
  "React",
];

/** Real AI tools used daily — logos are local SVG files, not generated art. */
export const aiTools = [
  { name: "ChatGPT", slug: "openai", brand: "#10a37f" },
  { name: "Gemini", slug: "googlegemini", brand: "#8e75b2" },
  { name: "Claude", slug: "claude", brand: "#d97757" },
  { name: "Grok", slug: "grok", brand: "#94a3b8" },
  { name: "Perplexity", slug: "perplexity", brand: "#1fb8cd" },
  { name: "Copilot", slug: "githubcopilot", brand: "#8b5cf6" },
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
