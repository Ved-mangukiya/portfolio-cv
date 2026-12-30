/** What is on the table: the filters, the search, and the sentence that says what you are looking at. */

export const isClient = (p) => p.projectType.en === "Client Work";

export const TIERS = [
  { id: "all", label: { en: "All", gu: "બધી" }, test: () => true },
  { id: "flagship", label: { en: "On stage", gu: "સ્ટેજ પર" }, test: (p) => p.archiveTier === "flagship" },
  { id: "vault", label: { en: "Vault", gu: "વોલ્ટ" }, test: (p) => p.archiveTier === "vault" },
  { id: "client", label: { en: "Client", gu: "ક્લાયન્ટ" }, test: isClient },
];

export const DISCIPLINES = {
  posters: { en: "Posters", gu: "પોસ્ટર" },
  editorial: { en: "Editorial", gu: "એડિટોરિયલ" },
  packaging: { en: "Packaging", gu: "પેકેજિંગ" },
  branding: { en: "Branding", gu: "બ્રાન્ડિંગ" },
  brochures: { en: "Brochures", gu: "બ્રોશર" },
  digital: { en: "Digital", gu: "ડિજિટલ" },
  regional: { en: "Regional", gu: "દેશી" },
  campaigns: { en: "Campaigns", gu: "કેમ્પેન" },
  typography: { en: "Typography", gu: "ટાઇપોગ્રાફી" },
};

/** Doors on the main page open two or three disciplines at once. */
const GROUPS = {
  print: ["brochures", "editorial"],
  identity: ["packaging", "branding"],
  digital: ["digital", "campaigns", "typography"],
  posters: ["posters", "regional"],
};

/** A filter is one tier, or a set of disciplines. */
export function readFilter(name) {
  if (TIERS.some((tier) => tier.id === name)) return { tier: name, disciplines: [] };
  const disciplines = GROUPS[name] || (name in DISCIPLINES ? [name] : []);
  return { tier: "all", disciplines };
}

const haystacks = new WeakMap();
function haystack(post) {
  if (!haystacks.has(post)) {
    const cs = post.caseStudy || {};
    const both = (v) => (v ? `${v.en} ${v.gu}` : "");
    const discipline = DISCIPLINES[post.discipline];
    haystacks.set(
      post,
      [post.number, both(post.title), both(post.category), both(post.styleLabel), both(discipline), both(post.projectType), both(post.badge), both(post.summary), cs.typography, cs.tools]
        .join(" ")
        .normalize("NFC")
        .toLowerCase()
    );
  }
  return haystacks.get(post);
}

export function find(posts, filter, query) {
  const words = query.normalize("NFC").toLowerCase().split(/\s+/).filter(Boolean);
  const tier = TIERS.find((x) => x.id === filter.tier);
  return posts.filter(
    (p) =>
      tier.test(p) &&
      (!filter.disciplines.length || filter.disciplines.includes(p.discipline)) &&
      words.every((w) => haystack(p).includes(w))
  );
}

const list = (names, and) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} ${and} ${names.at(-1)}` : names[0]);

/**
 * What is on the table, in one plain line, always counted from what is really there.
 * Returns [before, circled, after]: the number in the middle is the one drawn with a red circle.
 */
export function sentence(shown, filter, query, lang) {
  const n = shown.length;
  const circled = shown.filter((p) => p.archiveTier === "flagship").length;
  const q = query.trim();
  const { tier, disciplines } = filter;

  if (lang === "gu") {
    const onPage = circled ? [circled, "મેઇન પેજ પર છે."] : [null, ""];
    if (q) return [`“${q}” શોધતાં ${n} ડિઝાઇન મળી.`, ...onPage];
    if (disciplines.length) return [`${list(disciplines.map((d) => DISCIPLINES[d].gu), "અને")}: ${n} ડિઝાઇન.`, ...onPage];
    if (tier === "flagship") return ["", circled, "ડિઝાઇન જે મેઇન પેજ પર છે."];
    if (tier === "vault") return [`${n} ડિઝાઇન જે મેઇન પેજ પર સમાઈ નહીં.`, null, ""];
    if (tier === "client") return [`${n} કામ, અસલી ક્લાયન્ટ માટે.`, ...onPage];
    return [`બધી ${n} ડિઝાઇન. લાલ ગોળ કરેલી`, circled, "મેઇન પેજ પર છે."];
  }

  const onPage = circled ? [circled, circled === 1 ? "is on the main page." : "are on the main page."] : [null, "None of them on the main page."];
  const designs = n === 1 ? "design" : "designs";
  if (q) return [`${n} ${designs} for “${q}”.`, ...(circled ? onPage : [null, ""])];
  if (disciplines.length) return [`${list(disciplines.map((d, i) => (i ? DISCIPLINES[d].en.toLowerCase() : DISCIPLINES[d].en)), "and")}: ${n} ${designs}.`, ...onPage];
  if (tier === "flagship") return ["The", circled, "that hang on the main page."];
  if (tier === "vault") return [`The ${n} that did not fit on the main page.`, null, ""];
  if (tier === "client") return [`${n} real ${n === 1 ? "job, not a concept" : "jobs, not concepts"}.`, ...onPage];
  return [`All ${n} designs. The`, circled, "circled in red are on the main page."];
}
