/**
 * Turns a design's `framework` record into drawable shapes, one layer at a time.
 *
 * Both the site's X-Ray overlay (React) and the studio preview (sharp) render this output,
 * so a guide that lines up in the studio lines up on the site.
 *
 * Shapes, all in artwork px:
 *   { k: "line", x1, y1, x2, y2, tone, dash? }
 *   { k: "rect", x, y, w, h, tone, fill? }
 *   { k: "circle", cx, cy, r, tone }
 *   { k: "path", d, tone, weight? }
 *   { k: "text", x, y, text, tone, anchor? }
 *   { k: "node", x, y, n?, label? }          a focal point, numbered when n is set
 *
 * Tones: "brass" main line, "faint" supporting line, "signal" the point that matters.
 */
import {
  PHI,
  dynamicSymmetry,
  eyeFlowPath,
  goldenSections,
  goldenSpiral,
  isometricGrid,
  modularGrid,
  printMarks,
  radialGrid,
  ruleOfThirds,
} from "./geometryMath.js";

export const FRAMEWORK_LAYERS = [
  { id: "primary", label: { en: "Primary framework", gu: "મુખ્ય ફ્રેમવર્ક" } },
  { id: "golden", label: { en: "Fibonacci / golden", gu: "ફિબોનાચી / ગોલ્ડન" } },
  { id: "thirds", label: { en: "Rule of thirds", gu: "રૂલ ઓફ થર્ડ્સ" } },
  { id: "grid", label: { en: "Modular grid", gu: "મોડ્યુલર ગ્રિડ" } },
  { id: "armature", label: { en: "Diagonal armature", gu: "ડાયગોનલ આર્મેચર" } },
  { id: "flow", label: { en: "Eye-flow path", gu: "નજરનો રસ્તો" } },
  { id: "bleed", label: { en: "Print bleed marks", gu: "પ્રિન્ટ બ્લીડ માર્ક્સ" } },
];

export const PRIMARY_LABELS = {
  fibonacci: "Golden spiral",
  "golden-grid": "Golden sections",
  "swiss-12": "12-column Swiss grid",
  "modular-6": "6-column modular grid",
  thirds: "Rule of thirds",
  "dynamic-symmetry": "Dynamic symmetry",
  radial: "Radial construction",
  "comic-gutter": "Comic panel gutters",
  isometric: "30° isometric grid",
  trifold: "Fold panels",
};

/** The words the drawing adds itself. Guides and stops bring their own, in the language of the record. */
const WORDS = {
  en: {
    focal: "focal point",
    fold: (n, at) => `fold ${n} · ${at}%`,
    uncut: "safe margin 2.4% · this board is never cut",
    bleed: (mm) => `safe area 5mm · bleed ${mm}mm outside the trim`,
    dry: "safe area 5mm · nothing at the edge, no bleed",
  },
  gu: {
    focal: "ફોકલ પોઇન્ટ",
    fold: (n, at) => `ફોલ્ડ ${n} · ${at}%`,
    uncut: "સેફ માર્જિન 2.4% · આ બોર્ડ કપાતું નથી",
    bleed: (mm) => `સેફ એરિયા 5 mm · કાપની બહાર ${mm} mm બ્લીડ`,
    dry: "સેફ એરિયા 5 mm · ધાર પર કંઈ નથી, બ્લીડની જરૂર નથી",
  },
};

const lines = (list, tone, extra = {}) =>
  list.map(([x1, y1, x2, y2]) => ({ k: "line", x1, y1, x2, y2, tone, ...extra }));

function spiralShapes(f, w, h) {
  const o = f.spiralOrigin || {};
  const s = goldenSpiral({
    width: w,
    height: h,
    eye: [o.x ?? 61.8, o.y ?? 38.2],
    rotation: o.rotation || 0,
    flipX: Boolean(o.flipX),
    flipY: Boolean(o.flipY),
    scale: o.scale || 1,
  });
  return [
    { k: "rect", ...s.frame, tone: "faint" },
    ...s.squares.map((q) => ({ k: "rect", x: q.x, y: q.y, w: q.size, h: q.size, tone: "faint" })),
    ...s.squares
      .filter((q) => q.label && q.size > w * 0.045)
      .map((q) => ({
        k: "text",
        x: q.x + q.size / 2,
        y: q.y + q.size / 2,
        text: String(q.label),
        tone: "faint",
        anchor: "middle",
      })),
    { k: "path", d: s.path, tone: "brass", weight: 1.8 },
    { k: "node", x: s.eye[0], y: s.eye[1], label: "φ 1.618" },
  ];
}

function goldenLineShapes(w, h) {
  const g = goldenSections(w, h);
  return [
    ...lines(g.vertical.map((x) => [x, 0, x, h]), "brass"),
    ...lines(g.horizontal.map((y) => [0, y, w, y]), "brass"),
  ];
}

function thirdsShapes(w, h) {
  const t = ruleOfThirds(w, h);
  return [
    ...lines(t.vertical.map((x) => [x, 0, x, h]), "brass"),
    ...lines(t.horizontal.map((y) => [0, y, w, y]), "brass"),
    ...t.powerPoints.map(([x, y]) => ({ k: "circle", cx: x, cy: y, r: Math.max(w, h) * 0.008, tone: "signal" })),
  ];
}

function gridShapes(f, w, h) {
  const g = modularGrid({
    width: w,
    height: h,
    columns: f.columns || 12,
    gutterPct: f.gutterPct ?? 2,
    marginPct: f.marginPct ?? 5,
    baselines: f.baselines || 0,
  });
  return [
    ...g.columns.map((c) => ({ k: "rect", ...c, tone: "faint", fill: true })),
    ...lines(g.baselines.map((y) => [g.margin.x, y, g.margin.x + g.margin.w, y]), "faint", { dash: true }),
    { k: "rect", ...g.margin, tone: "brass" },
  ];
}

function armatureShapes(w, h) {
  const a = dynamicSymmetry(w, h);
  return [...lines([a.baroque, a.sinister], "brass"), ...lines(a.reciprocals, "faint")];
}

function foldShapes(f, w, h, words) {
  return (f.foldLinesPct || []).flatMap((p, i) => {
    const x = (p / 100) * w;
    return [
      { k: "line", x1: x, y1: 0, x2: x, y2: h, tone: "signal", dash: true },
      { k: "text", x: x + w * 0.006, y: h * 0.03, text: words.fold(i + 1, p), tone: "signal" },
    ];
  });
}

/** Guides authored for one specific design, in percent of the artwork. Radii are percent of the width. */
function guideShapes(f, w, h) {
  const X = (p) => (p / 100) * w;
  const Y = (p) => (p / 100) * h;
  return (f.guides || []).flatMap((g) => {
    const tone = g.tone || "brass";
    const label = (x, y) => (g.label ? [{ k: "text", x, y, text: g.label, tone }] : []);
    if (g.type === "line") {
      return [
        { k: "line", x1: X(g.from[0]), y1: Y(g.from[1]), x2: X(g.to[0]), y2: Y(g.to[1]), tone, dash: g.dash },
        ...label(X(g.from[0]) + w * 0.006, Y(g.from[1]) - h * 0.006),
      ];
    }
    if (g.type === "rect") {
      return [
        { k: "rect", x: X(g.x), y: Y(g.y), w: X(g.w), h: Y(g.h), tone },
        ...label(X(g.x) + w * 0.006, Y(g.y) + h * 0.022),
      ];
    }
    if (g.type === "circle") {
      return [
        { k: "circle", cx: X(g.x), cy: Y(g.y), r: X(g.r), tone },
        ...label(X(g.x) + X(g.r) * 0.72, Y(g.y) - X(g.r) * 0.72),
      ];
    }
    if (g.type === "poly") {
      const d = `${g.points.map(([x, y], i) => `${i ? "L" : "M"} ${X(x)} ${Y(y)}`).join(" ")} Z`;
      return [{ k: "path", d, tone }, ...label(X(g.points[0][0]) + w * 0.006, Y(g.points[0][1]) + h * 0.022)];
    }
    return [];
  });
}

const PRIMARY = {
  fibonacci: spiralShapes,
  "golden-grid": (f, w, h) => goldenLineShapes(w, h),
  "swiss-12": gridShapes,
  "modular-6": gridShapes,
  thirds: (f, w, h) => thirdsShapes(w, h),
  "dynamic-symmetry": (f, w, h) => armatureShapes(w, h),
  radial: (f, w, h) => {
    const r = radialGrid(w, h, f.focalPoint, f.rings || 5, f.spokes || 12);
    return [
      ...lines(r.spokes, "faint"),
      ...r.rings.map((radius) => ({ k: "circle", cx: r.center[0], cy: r.center[1], r: radius, tone: "brass" })),
    ];
  },
  "comic-gutter": () => [],
  isometric: (f, w, h) => lines(isometricGrid(w, h, f.columns || 12), "faint"),
  trifold: foldShapes,
};

/**
 * True when the board itself is the sheet that gets cut, so millimetres can be drawn on it to scale.
 * A phone screen, or a picture of printed things on a table, is never cut.
 */
export const isSheet = (f, w, h) => Boolean(f.trimMm) && Math.abs(f.trimMm[0] / f.trimMm[1] / (w / h) - 1) < 0.02;

export function frameworkLayer(layer, framework, w, h, lang = "en") {
  const f = framework || {};
  const words = WORDS[lang];
  if (layer === "golden") return [...goldenLineShapes(w, h).map((s) => ({ ...s, tone: "faint" })), ...spiralShapes(f, w, h)];
  if (layer === "thirds") return thirdsShapes(w, h);
  if (layer === "grid") return gridShapes(f, w, h);
  if (layer === "armature") return armatureShapes(w, h);
  if (layer === "flow") {
    const stops = f.eyeFlow || [];
    return [
      { k: "path", d: eyeFlowPath(w, h, stops), tone: "brass", weight: 1.6, dash: true },
      ...stops.map((s) => ({ k: "node", x: (s.x / 100) * w, y: (s.y / 100) * h, n: s.step, label: s.label })),
    ];
  }
  if (layer === "bleed") {
    const sheet = isSheet(f, w, h);
    const trimMm = sheet ? f.trimMm : [210, (210 * h) / w];
    const m = printMarks({ width: w, height: h, trimMm, bleedMm: f.bleedMm || 0, foldLinesPct: f.foldLinesPct });
    const u = Math.max(w, h) * 0.02;
    const inset = Math.max(w, h) * 0.002;
    const corners = [
      [0, 0, 1, 1],
      [w, 0, -1, 1],
      [0, h, 1, -1],
      [w, h, -1, -1],
    ].flatMap(([x, y, sx, sy]) => [
      [x + sx * inset, y + sy * inset, x + sx * u * 1.6, y + sy * inset],
      [x + sx * inset, y + sy * inset, x + sx * inset, y + sy * u * 1.6],
    ]);
    return [
      { k: "rect", ...m.safe, tone: "faint" },
      ...lines(corners, "signal"),
      ...foldShapes(f, w, h, words),
      {
        k: "text",
        x: m.safe.x + w * 0.008,
        y: m.safe.y + h * 0.024,
        text: !sheet ? words.uncut : f.bleedMm ? words.bleed(f.bleedMm) : words.dry,
        tone: "brass",
      },
    ];
  }
  const draw = PRIMARY[f.primary] || PRIMARY["golden-grid"];
  const focal = f.focalPoint || [61.8, 38.2];
  const hasEye = f.primary === "fibonacci";
  return [
    ...draw(f, w, h, words),
    ...guideShapes(f, w, h),
    ...(hasEye ? [] : [{ k: "node", x: (focal[0] / 100) * w, y: (focal[1] / 100) * h, label: words.focal }]),
  ];
}

export const GOLDEN_RATIO_TEXT = `φ = (1 + √5) / 2 ≈ ${PHI.toFixed(3)}`;
