import { flagshipPosts } from "../../../config/portfolioData";

const byId = new Map(flagshipPosts.map((post) => [post.id, post]));

/** The hanging order. Neighbours never share a style, a size or a way of hanging. */
export const REELS = [
  ["aurex-brochure", "ignis-cinema-poster", "surat-sticker-sheet"],
  ["vastu-brochure", "midnight-comic-issue", "solea-editorial", "swiss-poster", "terra-packaging", "monolith-3d-poster"],
  ["nexa-brochure", "veriflow-carousel", "nocturne-vinyl-sleeve", "aura-campaign", "certificate", "marketing-poster"],
].map((ids) => ids.map((id) => byId.get(id)));

export const work = (id) => byId.get(id);
export const anchorOf = (post) => `work-${post.id}`;

/** "Aurex Biopharma — 6-Page A4 Corporate Brochure" is a name and a description. The wall label only needs the name. */
export const nameOf = (post, lang) => post.title[lang].split(" — ")[0];

const A4 = [1240, 1754];
/** The light records carry only the main board, but page files follow one naming pattern. */
export const pageOf = (post, n, label, size = A4) => ({ image: post.image.replace(/\.webp$/, `-p${n}.webp`), size, label });
export const slideOf = (n, label) => ({ image: `portfolio/posts/veriflow-s${n}.webp`, size: [1200, 1200], label });

/** One line per work, in Ved's words. Only what can be checked against the piece itself. */
export const LINES = {
  "aurex-brochure": {
    en: "Six A4 pages for a medicine company that does not exist.",
    gu: "જે દવા કંપની છે જ નહીં, એના માટે છ A4 પેજ.",
  },
  "ignis-cinema-poster": {
    en: "The poster for a film nobody has shot.",
    gu: "જે ફિલ્મ હજી કોઈએ શૂટ નથી કરી, એનું પોસ્ટર.",
  },
  "surat-sticker-sheet": {
    en: "Eleven stickers for software testers in Surat, each drawn as if by somebody else.",
    gu: "સુરતના સોફ્ટવેર ટેસ્ટર માટે અગિયાર સ્ટીકર, જાણે દરેક અલગ માણસે દોર્યું હોય.",
  },
  "vastu-brochure": {
    en: "Four A4 pages for an architecture studio I\u00a0made up. One sheet, folded once.",
    gu: "મેં વિચારેલા આર્કિટેક્ચર સ્ટુડિયો માટે ચાર A4 પેજ. એક જ શીટ, એક વાર વાળેલી.",
  },
  "midnight-comic-issue": {
    en: "A tester alone at 2 a.m., and a bug that only shows when nobody looks.",
    gu: "રાતે 2 વાગ્યે એક જ ટેસ્ટર, અને કોઈ ન જુએ ત્યારે જ દેખાતો બગ.",
  },
  "solea-editorial": {
    en: "Three looks in linen for summer 2026.",
    gu: "સમર 2026 માટે લિનનના ત્રણ લુક.",
  },
  "swiss-poster": {
    en: "An event poster. The 26 runs off the paper on purpose.",
    gu: "ઇવેન્ટનું પોસ્ટર. 26 કાગળની બહાર જાય છે, એ જાણી જોઈને.",
  },
  "terra-packaging": {
    en: "A coffee pouch, front and back, and the brand around it.",
    gu: "કોફી પાઉચ, આગળ અને પાછળ, અને એની આખી બ્રાન્ડ.",
  },
  "monolith-3d-poster": {
    en: "A photo of a real watch, with the 04 built in 3D over it.",
    gu: "અસલી ઘડિયાળનો ફોટો, ઉપર 3D માં બનાવેલો 04.",
  },
  "nexa-brochure": {
    en: "Four A4 pages for an IT company, before the cut and the fold.",
    gu: "IT કંપની માટે ચાર A4 પેજ, કટિંગ અને ફોલ્ડિંગ પહેલાં.",
  },
  "veriflow-carousel": {
    en: "Five slides on the bugs that hide between 360 and 768 px.",
    gu: "360 અને 768 px વચ્ચે છુપાતા બગ વિશે પાંચ સ્લાઇડ.",
  },
  "nocturne-vinyl-sleeve": {
    en: "The moon is a hole in the cover. Pull the record out and it lights up.",
    gu: "ચાંદો એટલે કવરમાં કાપેલું કાણું. રેકોર્ડ બહાર ખેંચો એટલે અજવાળું થાય.",
  },
  "aura-campaign": {
    en: "The bottle in the photo was blank. I put the label on afterwards.",
    gu: "ફોટામાં બોટલ કોરી હતી. લેબલ મેં પછીથી લગાવ્યું.",
  },
  "marketing-poster": {
    en: "Vogue Luxury Nails: prices, days and a number to call.",
    gu: "Vogue Luxury Nails: ફી, દિવસ અને ફોન કરવાનો નંબર.",
  },
  certificate: {
    en: "What a nail art student takes home after the full course.",
    gu: "નેઇલ આર્ટનો ફુલ કોર્સ પૂરો થાય ત્યારે સ્ટુડન્ટને મળે છે એ.",
  },
};
