import { GOLDEN_RATIO_TEXT, isSheet } from "../../utils/frameworkLayers";

/** Which layer draws the geometry a design was really built on. */
export const BUILT_ON = {
  fibonacci: "golden",
  "golden-grid": "golden",
  "swiss-12": "grid",
  "modular-6": "grid",
  thirds: "thirds",
  "dynamic-symmetry": "armature",
  trifold: "bleed",
};

export const PRIMARY = {
  fibonacci: {
    name: { en: "Golden spiral", gu: "ગોલ્ડન સ્પાયરલ" },
    note: { en: "Every square is 1.618 times the next. The spiral crosses them all and closes on the focal point.", gu: "દરેક ચોરસ એના પછીના કરતાં 1.618 ગણો મોટો. સ્પાયરલ બધામાંથી ફરીને ફોકલ પોઇન્ટ પર પૂરો થાય." },
  },
  "golden-grid": {
    name: { en: "Golden sections", gu: "ગોલ્ડન સેક્શન" },
    note: { en: "The board is cut at 38.2% and 61.8%, across and down. Small part to large part is 1 to 1.618.", gu: "બોર્ડ આડું અને ઊભું 38.2% અને 61.8% પર કપાય છે. નાના ભાગ સામે મોટો ભાગ 1.618 ગણો." },
  },
  "swiss-12": {
    name: { en: "12-column Swiss grid", gu: "12 કોલમની સ્વિસ ગ્રિડ" },
    note: { en: "Twelve equal columns with the same gap between them. They decide where things sit.", gu: "બાર સરખી કોલમ, વચ્ચે સરખી જગ્યા. કઈ ચીજ ક્યાં બેસે એ આનાથી નક્કી થાય." },
  },
  "modular-6": {
    name: { en: "6-column modular grid", gu: "6 કોલમની મોડ્યુલર ગ્રિડ" },
    note: { en: "Six equal columns. A block takes one of them, or two, or all six.", gu: "છ સરખી કોલમ. કોઈ બ્લોક એક કોલમ લે, કોઈ બે, તો કોઈ આખી છ." },
  },
  thirds: {
    name: { en: "Rule of thirds", gu: "રૂલ ઓફ થર્ડ્સ" },
    note: { en: "Two lines each way cut the board in three. What matters goes near one of the four points where they cross.", gu: "બે આડી અને બે ઊભી લાઇન બોર્ડના ત્રણ-ત્રણ સરખા ભાગ કરે. જ્યાં લાઇનો મળે એ ચાર બિંદુમાંથી એકની પાસે મહત્ત્વની ચીજ મુકાય." },
  },
  "dynamic-symmetry": {
    name: { en: "Dynamic symmetry", gu: "ડાયનેમિક સિમેટ્રી" },
    note: { en: "The two diagonals, and from each corner a line that meets a diagonal at a right angle.", gu: "બે ત્રાંસી લાઇન, અને દરેક ખૂણેથી એને કાટખૂણે મળતી એક લાઇન." },
  },
  radial: {
    name: { en: "Radial construction", gu: "રેડિયલ રચના" },
    note: { en: "Rings and spokes around one centre. The main parts take their distance from that point.", gu: "એક કેન્દ્રની આસપાસ કુંડાળાં અને કિરણો. મુખ્ય ભાગ એ બિંદુથી મપાય." },
  },
  "comic-gutter": {
    name: { en: "Comic panels and gutters", gu: "કોમિક પેનલ અને વચ્ચેની જગ્યા" },
    note: { en: "A comic is read panel by panel. The gap between two panels is the gutter, and the time between them passes there.", gu: "કોમિક એક પછી એક પેનલમાં વંચાય. બે પેનલ વચ્ચે જે ખાલી જગ્યા રહે, વાર્તાનો વચ્ચેનો સમય ત્યાં પસાર થાય." },
  },
  isometric: {
    name: { en: "30° isometric grid", gu: "30° આઇસોમેટ્રિક ગ્રિડ" },
    note: { en: "A lattice at 30 degrees. Parallel edges stay parallel, so depth needs no vanishing point.", gu: "30 ડિગ્રીની જાળી. સમાંતર ધાર સમાંતર જ રહે, એટલે ઊંડાઈ સહેલાઈથી દોરાય." },
  },
  trifold: {
    name: { en: "Fold panels", gu: "ફોલ્ડ પેનલ" },
    note: { en: "The sheet folds on these lines. Each panel has to work alone before the whole one opens.", gu: "કાગળ આ લાઇન પર વળે છે. ખૂલે એ પહેલાં દરેક પેનલ એકલી પણ ચાલવી જોઈએ." },
    screen: { en: "Divided the way a folded sheet is. Each panel has to make sense on its own.", gu: "વળેલા કાગળની જેમ ભાગ પાડ્યા છે. દરેક પેનલ એકલી પણ સમજાય એવી હોવી જોઈએ." },
  },
};

export const LAYERS = {
  primary: { short: { en: "Primary", gu: "મુખ્ય" } },
  golden: {
    short: { en: "Fibonacci", gu: "ફિબોનાચી" },
    name: { en: "Fibonacci and golden sections", gu: "ફિબોનાચી અને ગોલ્ડન સેક્શન" },
    note: { en: "Squares that grow by 1.618, the quarter circles through them, and the cuts at 38.2% and 61.8%.", gu: "1.618 ગણા વધતા ચોરસ, એમાંથી જતો સ્પાયરલ, અને 38.2% તથા 61.8% પરના કાપ." },
  },
  thirds: { short: { en: "Thirds", gu: "થર્ડ્સ" }, name: PRIMARY.thirds.name, note: PRIMARY.thirds.note },
  grid: {
    short: { en: "Modular grid", gu: "ગ્રિડ" },
    name: { en: "Modular grid", gu: "મોડ્યુલર ગ્રિડ" },
    note: { en: "The columns, the gaps between them and the margin around them.", gu: "કોલમ, વચ્ચેની જગ્યા અને ચારે બાજુનો માર્જિન." },
    lined: { en: "The columns, the gaps between them, the margin around them and the lines that text sits on.", gu: "કોલમ, વચ્ચેની જગ્યા, ચારે બાજુનો માર્જિન અને લખાણની લાઇનો." },
  },
  armature: {
    short: { en: "Diagonals", gu: "ડાયગોનલ" },
    name: { en: "Diagonal armature", gu: "ડાયગોનલ આર્મેચર" },
    note: PRIMARY["dynamic-symmetry"].note,
  },
  flow: {
    short: { en: "Eye flow", gu: "નજરનો રસ્તો" },
    name: { en: "Eye flow", gu: "નજરનો રસ્તો" },
    note: { en: "The order this piece wants to be read in, from the first thing you see to the last.", gu: "આ ડિઝાઇન કયા ક્રમમાં જોવાય: પહેલાં શું દેખાય અને છેલ્લે શું." },
  },
  bleed: { short: { en: "Bleed", gu: "બ્લીડ" }, name: { en: "Print bleed and safe area", gu: "પ્રિન્ટ બ્લીડ અને સેફ એરિયા" } },
};

const BLEED = {
  print: (mm) => ({ en: `To print it, the picture has to run ${mm} mm past the cut on every side. The inner line is 5 mm in. Small type should stay inside it.`, gu: `છાપવા માટે ફોટો કાપથી ચારે બાજુ ${mm} mm બહાર જવો જોઈએ. અંદરની લાઇન 5 mm અંદર છે. ઝીણું લખાણ એની અંદર રહેવું જોઈએ.` }),
  // Printed, but nothing reaches the edge of the sheet.
  dry: { en: "No ink reaches the edge of the sheet, so it needs no bleed. The inner line is 5 mm in. Small type should stay inside it.", gu: "કાગળની ધાર સુધી કંઈ છપાતું નથી, એટલે બ્લીડની જરૂર નથી. અંદરની લાઇન 5 mm અંદર છે. ઝીણું લખાણ એની અંદર રહેવું જોઈએ." },
  // A phone screen, or a picture of printed things.
  picture: { en: "This board is never cut, so nothing has to run past its edge. The inner line is a safe margin, 2.4% of the width.", gu: "આ બોર્ડ કપાતું નથી, એટલે ધારની બહાર કંઈ જવાની જરૂર નથી. અંદરની લાઇન સેફ માર્જિન છે, પહોળાઈના 2.4%." },
};

export function describe(layer, framework, size, lang) {
  const primary = PRIMARY[framework.primary] || PRIMARY["golden-grid"];
  const { bleedMm, trimMm, baselines } = framework;
  if (layer === "primary") return { name: primary.name[lang], note: ((!bleedMm && !trimMm && primary.screen) || primary.note)[lang] };
  const { name, note, lined } = LAYERS[layer];
  let text = baselines ? lined || note : note;
  if (layer === "bleed") text = !isSheet(framework, ...size) ? BLEED.picture : bleedMm ? BLEED.print(bleedMm) : BLEED.dry;
  // The path, the bleed and the margins belong to every piece. The rest is only laid over it to compare.
  const compared = BUILT_ON[framework.primary] !== layer && ["golden", "thirds", "armature"].includes(layer);
  return { name: name[lang], note: text[lang], builtOn: compared ? primary.name[lang] : null };
}

const tenth = (n) => Math.round(n * 10) / 10;
const pct = (n) => `${tenth(n)}%`;
/** "210 × 297 mm" never breaks across two lines, and no line starts with a dot. */
const whole = (s) => s.replace(/ ([×:]) /g, "\u00a0$1\u00a0").replace(/ mm\b/g, "\u00a0mm").replace(/ · /g, "\u00a0· ");

/** The real numbers of this board. `on` lists the layers that draw each one. */
export function figures(f, [w, h], lang) {
  const t = (en, gu) => (lang === "gu" ? gu : en);
  const none = t("none", "નથી");
  const sheet = isSheet(f, w, h);
  // In the unit the piece was made in: mm for a sheet, px for a post. A picture of something else has neither.
  const share = (p) => {
    if (!p) return none;
    if (sheet) return `${pct(p)}, ${tenth((p / 100) * f.trimMm[0])} mm`;
    return / px\b/.test(f.ratioLabel) ? `${pct(p)}, ${Math.round((p / 100) * w)} px` : pct(p);
  };
  let bleed = none;
  if (f.bleedMm) bleed = sheet ? `${f.bleedMm} mm` : t(`${f.bleedMm} mm on the printed piece`, `છાપેલા પીસ પર ${f.bleedMm} mm`);
  else if (sheet) bleed = t("none needed", "જરૂર નથી");
  const grid = ["grid"];
  const golden = ["golden"];
  const built = BUILT_ON[f.primary];
  const rows = [
    { name: t("Board", "બોર્ડ"), value: whole(f.ratioLabel), on: ["bleed", "thirds", "armature"] },
    { name: t("Columns", "કોલમ"), value: f.columns, on: grid },
    { name: t("Gutter", "ગેપ"), value: share(f.gutterPct), on: grid },
    { name: t("Margin", "માર્જિન"), value: share(f.marginPct), on: grid },
    f.baselines ? { name: t("Baselines", "બેઝલાઇન"), value: f.baselines, on: grid } : null,
    { name: t("Ratio", "રેશિયો"), value: GOLDEN_RATIO_TEXT, on: golden },
    f.focalPoint ? { name: t("Focal point", "ફોકલ પોઇન્ટ"), value: f.focalPoint.map(pct).join(", "), on: [...golden, "flow"], always: true } : null,
    f.foldLinesPct?.length ? { name: t("Folds", "ફોલ્ડ"), value: f.foldLinesPct.map(pct).join(", "), on: ["bleed"] } : null,
    { name: t("Bleed", "બ્લીડ"), value: bleed, on: ["bleed"] },
  ].filter(Boolean);
  return rows.map((r) => ({ ...r, lit: (layer) => r.on.includes(layer) || (layer === "primary" && (r.always || r.on.includes(built))) }));
}
