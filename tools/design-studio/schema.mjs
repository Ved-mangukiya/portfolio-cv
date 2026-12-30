/** What a finished design record must contain. Shared by verify.mjs and build-data.mjs. */

export const DISCIPLINES = [
  "brochures",
  "editorial",
  "posters",
  "packaging",
  "branding",
  "campaigns",
  "digital",
  "typography",
  "regional",
  "client",
];

export const STYLES = {
  "nolan-cinema": { en: "Dramatic cinema", gu: "ડ્રામેટિક સિનેમા" },
  stickers: { en: "Die-cut stickers", gu: "ડાઇ-કટ સ્ટીકર" },
  comic: { en: "Comic & manga", gu: "કોમિક અને માંગા" },
  "sculptural-3d": { en: "Sculptural 3D", gu: "સ્કલ્પ્ચરલ 3D" },
  y2k: { en: "Y2K retro", gu: "Y2K રેટ્રો" },
  risograph: { en: "Risograph", gu: "રિસોગ્રાફ" },
  swiss: { en: "Swiss typographic", gu: "સ્વિસ ટાઇપોગ્રાફી" },
  bauhaus: { en: "Bauhaus", gu: "બાઉહાઉસ" },
  "paper-cut": { en: "Torn-paper collage", gu: "પેપર કોલાજ" },
  "art-deco": { en: "Art Deco", gu: "આર્ટ ડેકો" },
  "editorial-fashion": { en: "Editorial & luxury", gu: "એડિટોરિયલ અને લક્ઝરી" },
  botanical: { en: "Archival botanical", gu: "બોટનિકલ આર્કાઇવ" },
  blueprint: { en: "Technical blueprint", gu: "ટેકનિકલ બ્લુપ્રિન્ટ" },
  "indian-heritage": { en: "Indian heritage", gu: "ભારતીય વારસો" },
  noir: { en: "Noir & collector's", gu: "નોઆર કલેક્શન" },
  fmcg: { en: "Retail packaging", gu: "રિટેલ પેકેજિંગ" },
  corporate: { en: "Corporate print", gu: "કોર્પોરેટ પ્રિન્ટ" },
  "pop-sport": { en: "Pop & sport", gu: "પોપ અને સ્પોર્ટ" },
};

export const FRAMEWORKS = [
  "fibonacci",
  "golden-grid",
  "swiss-12",
  "modular-6",
  "thirds",
  "dynamic-symmetry",
  "radial",
  "comic-gutter",
  "isometric",
  "trifold",
];

const GUJARATI = /[\u0A80-\u0AFF]/;
const DEVANAGARI = /[\u0900-\u097F]/;
const CLAIMS = /\b(award[- ]winning|iso[- ]?\d{3,}|fda|certified by|government approved|trusted by|clients? (?:love|include))\b/i;

export function validatePost(post) {
  const bad = [];
  const need = (ok, message) => ok || bad.push(message);
  const both = (value, name) => {
    need(value?.en?.trim(), `${name}.en is missing`);
    need(value?.gu?.trim(), `${name}.gu is missing`);
    if (value?.gu) need(GUJARATI.test(value.gu), `${name}.gu has no Gujarati script`);
  };
  const pct = (n) => Number.isFinite(n) && n >= 0 && n <= 100;

  need(/^[a-z0-9-]+$/.test(post.id || ""), "id is missing or not kebab-case");
  need(["flagship", "vault"].includes(post.archiveTier), "archiveTier must be flagship or vault");
  if (post.archiveTier === "flagship") need(post.featuredSlot >= 1 && post.featuredSlot <= 15, "flagship needs featuredSlot 1-15");
  need(["Self-Initiated Concept", "Client Work"].includes(post.projectType?.en), 'projectType.en must be "Self-Initiated Concept" or "Client Work"');
  need(DISCIPLINES.includes(post.discipline), `discipline must be one of ${DISCIPLINES.join(", ")}`);
  need(post.style in STYLES, `style must be one of ${Object.keys(STYLES).join(", ")}`);
  need(["landscape", "square", "portrait"].includes(post.ratio), "ratio must be landscape, square or portrait");
  for (const field of ["title", "category", "summary", "badge", "marginNote", "projectType"]) both(post[field], field);
  if (post.gallery) {
    post.gallery.forEach((g, i) => {
      need(g.label, `gallery[${i}].label is missing`);
      need(/^portfolio\/posts\/.+\.webp$/.test(g.image || ""), `gallery[${i}].image must be portfolio/posts/….webp`);
    });
  }

  const cs = post.caseStudy;
  if (post.projectType?.en === "Self-Initiated Concept") {
    need(cs, "caseStudy is missing");
    for (const field of ["brief", "objective", "audience", "concept", "typography", "composition", "techniques", "tools"]) {
      need(cs?.[field]?.trim(), `caseStudy.${field} is missing`);
    }
    need(cs?.palette?.length >= 3 && cs.palette.length <= 6, "caseStudy.palette needs 3-6 colours");
  }
  (cs?.palette || []).forEach((c) => need(/^#[0-9a-f]{6}$/i.test(c.hex) && c.role, `palette entry ${c.hex} needs a 6-digit hex and a role`));

  const f = post.framework;
  need(f, "framework is missing");
  if (f) {
    need(FRAMEWORKS.includes(f.primary), `framework.primary must be one of ${FRAMEWORKS.join(", ")}`);
    need(pct(f.spiralOrigin?.x) && pct(f.spiralOrigin?.y), "framework.spiralOrigin needs x and y in percent");
    need(Array.isArray(f.focalPoint) && f.focalPoint.every(pct), "framework.focalPoint needs [x, y] in percent");
    need(f.columns >= 1 && Number.isFinite(f.gutterPct) && Number.isFinite(f.marginPct), "framework needs columns, gutterPct and marginPct");
    need(f.ratioLabel, "framework.ratioLabel is missing");
    need(Number.isFinite(f.bleedMm), "framework.bleedMm is missing (0 for screen pieces)");
    need(f.eyeFlow?.length >= 3 && f.eyeFlow.length <= 6, "framework.eyeFlow needs 3-6 stops");
    (f.eyeFlow || []).forEach((s, i) => need(s.step === i + 1 && pct(s.x) && pct(s.y) && s.label, `eyeFlow stop ${i + 1} is incomplete`));
    if (f.primary === "comic-gutter") need(f.guides?.some((g) => g.type === "poly" || g.type === "rect"), "comic-gutter needs its panels in framework.guides");
    if (f.primary === "trifold") need(f.foldLinesPct?.length, "trifold needs framework.foldLinesPct");
    both(f.rationale, "framework.rationale");
  }

  const all = JSON.stringify(post);
  need(!DEVANAGARI.test(all), "contains Devanagari (Hindi) characters; Gujarati only");
  need(!/lorem ipsum/i.test(all), "contains lorem ipsum");
  const claim = all.match(CLAIMS);
  need(!claim, `contains a claim we cannot back up: "${claim?.[0]}"`);
  return bad;
}
