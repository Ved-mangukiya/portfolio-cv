import { homePosts } from "../../../config/portfolioData";

const byId = new Map(homePosts.map((post) => [post.id, post]));

/** The hanging order. Neighbours never share a style, a size or a way of hanging. */
export const REELS = [
  ["helios-solar-report", "ignis-cinema-poster", "surat-sticker-sheet"],
  ["midnight-comic-issue", "orbit-nasa-poster", "vortex-sneaker-drop", "kaveri-spice-tins", "saurashtra-coast-express"],
  ["ledger-fintech-carousel", "nocturne-vinyl-sleeve", "surat-diamond-monograph", "kite-uttarayan-poster"],
].map((ids) => ids.map((id) => byId.get(id)));

export const work = (id) => byId.get(id);
export const anchorOf = (post) => `work-${post.id}`;

/** "Helios Grid — Annual Sustainability Report" is a name and a description. The wall label only needs the name. */
export const nameOf = (post, lang) => post.title[lang].split(" — ")[0];

/** The light records carry only the main board, but page files follow one naming pattern. */
export const pageOf = (post, n, label, size = [1400, 1980]) => ({ image: post.image.replace(/\.webp$/, `-p${n}.webp`), size, label });

/** One line per work, in Ved's words. Only what can be checked against the piece itself. */
export const LINES = {
  "helios-solar-report": {
    en: "Four pages for a solar company I made up. Its figures are invented too. The daylight in Surat is not.",
    gu: "મેં વિચારેલી સોલાર કંપનીનાં ચાર પાનાં. એના આંકડા પણ વિચારેલા છે, સુરતનું અજવાળું સાચું છે.",
  },
  "ignis-cinema-poster": {
    en: "The poster for a film nobody has shot.",
    gu: "જે ફિલ્મ હજી કોઈએ શૂટ નથી કરી, એનું પોસ્ટર.",
  },
  "surat-sticker-sheet": {
    en: "Eleven stickers for software testers in Surat, each drawn as if by somebody else.",
    gu: "સુરતના સોફ્ટવેર ટેસ્ટર માટે અગિયાર સ્ટીકર, જાણે દરેક અલગ માણસે દોર્યું હોય.",
  },
  "midnight-comic-issue": {
    en: "A tester alone at 2 a.m., and a bug that only shows when nobody looks.",
    gu: "રાતે 2 વાગ્યે એક જ ટેસ્ટર, અને કોઈ ન જુએ ત્યારે જ દેખાતો બગ.",
  },
  "orbit-nasa-poster": {
    en: "Apollo 8, hour by hour. The gold line goes through both O's on its way round the Moon.",
    gu: "Apollo 8, કલાકે કલાક. સોનેરી લાઇન બંને O માંથી પસાર થઈને ચંદ્ર ફરતે જાય છે.",
  },
  "vortex-sneaker-drop": {
    en: "DROP is built in one-millimetre layers: 28 under the heel, 20 under the forefoot.",
    gu: "DROP એક-એક મિલીમીટરના પડથી બનેલો છે: એડી નીચે 28, પંજા નીચે 20.",
  },
  "kaveri-spice-tins": {
    en: "Every dot on these tins is a hole. When the masala is over, they roll a rangoli.",
    gu: "ડબ્બા પરનું દરેક ટપકું એક કાણું છે. મસાલો પૂરો થાય પછી એ રંગોળી પાડે.",
  },
  "saurashtra-coast-express": {
    en: "Leaves Surat at nine at night and reaches the sea at nine in the morning.",
    gu: "રાતે નવ વાગ્યે સુરતથી ઊપડે, સવારે નવ વાગ્યે દરિયે પહોંચે.",
  },
  "ledger-fintech-carousel": {
    en: "Five slides on what 10,000 rupees do if nobody touches them.",
    gu: "10,000 રૂપિયાને કોઈ અડે નહીં તો શું થાય, એની પાંચ સ્લાઇડ.",
  },
  "nocturne-vinyl-sleeve": {
    en: "The moon is a hole in the cover. Pull the record out and it lights up.",
    gu: "ચાંદો એટલે કવરમાં કાપેલું કાણું. રેકોર્ડ બહાર ખેંચો એટલે અજવાળું થાય.",
  },
  "surat-diamond-monograph": {
    en: "The cover of a book on cutting diamonds in Surat: 57 facets, one line of light.",
    gu: "સુરતના હીરાકામ પરની બુકનું કવર: 57 પાસા, પ્રકાશની એક લીટી.",
  },
  "kite-uttarayan-poster": {
    en: "The Gujarati word for the kite festival, flown as five kites from the terraces of Surat.",
    gu: "‘ઉત્તરાયણ’ શબ્દ પાંચ પતંગ બનીને સુરતની અગાસી પરથી ઊડે છે.",
  },
};
