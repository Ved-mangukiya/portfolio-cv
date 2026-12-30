/**
 * Drafting geometry for the Framework X-Ray.
 *
 * Pure functions, no DOM: the site overlay and the design studio's x-ray preview both draw
 * from these, so what an art director checks in the studio is what a visitor sees.
 * Every function takes the artwork size in px and returns plain numbers or SVG path strings.
 */

export const PHI = (1 + Math.sqrt(5)) / 2; // 1.618033988749895
export const FIBONACCI = [1, 1, 2, 3, 5, 8, 13, 21];

/** The pole of the spiral inside its golden rectangle, as a fraction of each side. */
const POLE = 1 / (1 + PHI ** -2); // 0.7236…

const round = (n) => Math.round(n * 100) / 100;

/**
 * Golden spiral built by true golden-rectangle subdivision: cut the largest square off a
 * PHI:1 rectangle, sweep a quarter arc through it, and repeat on the golden rectangle left over.
 *
 * The figure is placed so its pole (the eye) sits exactly on `eye` and is scaled to the
 * largest size that still fits the artwork, times `scale`.
 *
 * @param {object} o
 * @param {number} o.width   artwork width in px
 * @param {number} o.height  artwork height in px
 * @param {[number, number]} [o.eye]  pole position in percent of the artwork
 * @param {0|90|180|270} [o.rotation]
 * @param {boolean} [o.flipX]
 * @param {boolean} [o.flipY]
 * @param {number} [o.scale]
 */
export function goldenSpiral({
  width,
  height,
  eye = [61.8, 38.2],
  rotation = 0,
  flipX = false,
  flipY = false,
  scale = 1,
}) {
  const steps = FIBONACCI.length + 1;
  let rect = { x: 0, y: 0, w: PHI, h: 1 };
  const cells = [];
  for (let i = 0; i < steps; i += 1) {
    const side = i % 4;
    const s = Math.min(rect.w, rect.h);
    if (side === 0) {
      const { x, y } = rect;
      cells.push({ x, y, s, from: [x, y + s], to: [x + s, y] });
      rect = { x: x + s, y, w: rect.w - s, h: rect.h };
    } else if (side === 1) {
      const { x, y } = rect;
      cells.push({ x, y, s, from: [x, y], to: [x + s, y + s] });
      rect = { x, y: y + s, w: rect.w, h: rect.h - s };
    } else if (side === 2) {
      const x = rect.x + rect.w - s;
      const { y } = rect;
      cells.push({ x, y, s, from: [x + s, y], to: [x, y + s] });
      rect = { x: rect.x, y, w: rect.w - s, h: rect.h };
    } else {
      const { x } = rect;
      const y = rect.y + rect.h - s;
      cells.push({ x, y, s, from: [x + s, y + s], to: [x, y] });
      rect = { x, y: rect.y, w: rect.w, h: rect.h - s };
    }
  }

  const pole = [PHI * POLE, POLE];
  const turns = (((Math.round(rotation / 90) % 4) + 4) % 4) * (Math.PI / 2);
  const cos = Math.round(Math.cos(turns));
  const sin = Math.round(Math.sin(turns));
  const local = ([px, py]) => {
    const dx = (px - pole[0]) * (flipX ? -1 : 1);
    const dy = (py - pole[1]) * (flipY ? -1 : 1);
    return [dx * cos - dy * sin, dx * sin + dy * cos];
  };

  const corners = [local([0, 0]), local([PHI, 1])];
  const left = Math.min(corners[0][0], corners[1][0]);
  const right = Math.max(corners[0][0], corners[1][0]);
  const top = Math.min(corners[0][1], corners[1][1]);
  const bottom = Math.max(corners[0][1], corners[1][1]);
  const ex = (eye[0] / 100) * width;
  const ey = (eye[1] / 100) * height;
  const fit = Math.min(ex / -left, (width - ex) / right, ey / -top, (height - ey) / bottom) * scale;

  const place = (p) => {
    const [x, y] = local(p);
    return [round(ex + x * fit), round(ey + y * fit)];
  };
  const sweep = flipX !== flipY ? 0 : 1;

  const squares = cells.map((c, i) => {
    const a = place([c.x, c.y]);
    const b = place([c.x + c.s, c.y + c.s]);
    return {
      x: Math.min(a[0], b[0]),
      y: Math.min(a[1], b[1]),
      size: round(c.s * fit),
      label: FIBONACCI[FIBONACCI.length - 1 - i] ?? null,
    };
  });
  const start = place(cells[0].from);
  const arcs = cells.map((c) => {
    const r = round(c.s * fit);
    const [x, y] = place(c.to);
    return `A ${r} ${r} 0 0 ${sweep} ${x} ${y}`;
  });

  return {
    frame: {
      x: round(ex + left * fit),
      y: round(ey + top * fit),
      w: round((right - left) * fit),
      h: round((bottom - top) * fit),
    },
    squares,
    path: `M ${start[0]} ${start[1]} ${arcs.join(" ")}`,
    eye: [round(ex), round(ey)],
  };
}

/** Golden-section lines on both axes, from both ends. */
export function goldenSections(width, height) {
  const near = 1 - 1 / PHI;
  const far = 1 / PHI;
  return {
    vertical: [round(width * near), round(width * far)],
    horizontal: [round(height * near), round(height * far)],
  };
}

export function ruleOfThirds(width, height) {
  const xs = [round(width / 3), round((width * 2) / 3)];
  const ys = [round(height / 3), round((height * 2) / 3)];
  return { vertical: xs, horizontal: ys, powerPoints: ys.flatMap((y) => xs.map((x) => [x, y])) };
}

/** Columns, gutters, margins and baselines. Percentages are of the artwork width. */
export function modularGrid({ width, height, columns = 12, gutterPct = 2, marginPct = 5, baselines = 0 }) {
  const margin = (marginPct / 100) * width;
  const gutter = columns > 1 ? (gutterPct / 100) * width : 0;
  const colWidth = (width - margin * 2 - gutter * (columns - 1)) / columns;
  const top = Math.min(margin, height * 0.12);
  return {
    margin: { x: round(margin), y: round(top), w: round(width - margin * 2), h: round(height - top * 2) },
    columns: Array.from({ length: columns }, (_, i) => ({
      x: round(margin + i * (colWidth + gutter)),
      y: round(top),
      w: round(colWidth),
      h: round(height - top * 2),
    })),
    baselines: Array.from({ length: Math.max(0, baselines + 1) }, (_, i) =>
      round(top + ((height - top * 2) / baselines) * i)
    ).filter(Number.isFinite),
  };
}

/** Dynamic symmetry: both diagonals plus the reciprocal dropped square onto each from every corner. */
export function dynamicSymmetry(width, height) {
  const w = width;
  const h = height;
  const alongBase = (h * h) / w <= w;
  const rx = round((h * h) / w);
  const ry = round((w * w) / h);
  const reciprocals = alongBase
    ? [
        [0, 0, rx, h],
        [w, 0, w - rx, h],
        [0, h, rx, 0],
        [w, h, w - rx, 0],
      ]
    : [
        [0, 0, w, ry],
        [w, 0, 0, ry],
        [0, h, w, h - ry],
        [w, h, 0, h - ry],
      ];
  return { baroque: [0, h, w, 0], sinister: [0, 0, w, h], reciprocals: reciprocals.map((l) => l.map(round)) };
}

/** 30-degree isometric lattice, clipped by the viewer's viewBox. */
export function isometricGrid(width, height, cells = 12) {
  const step = width / cells;
  const rise = Math.tan(Math.PI / 6) * width;
  const lines = [];
  for (let y = -rise; y <= height + rise; y += step * Math.tan(Math.PI / 6) * 2) {
    lines.push([0, round(y), width, round(y + rise)], [0, round(y + rise), width, round(y)]);
  }
  // The slanted lines cross on the centre line and at every whole step from it, so the uprights start there too.
  const first = (((width / 2) % step) + step) % step;
  for (let x = step - first < 0.01 ? 0 : first; x <= width + 0.5; x += step) lines.push([round(x), 0, round(x), height]);
  return lines;
}

export function radialGrid(width, height, center = [50, 50], rings = 5, spokes = 12) {
  const cx = (center[0] / 100) * width;
  const cy = (center[1] / 100) * height;
  const reach = Math.max(
    Math.hypot(cx, cy),
    Math.hypot(width - cx, cy),
    Math.hypot(cx, height - cy),
    Math.hypot(width - cx, height - cy)
  );
  const outer = Math.min(width, height) / 2;
  return {
    center: [round(cx), round(cy)],
    rings: Array.from({ length: rings }, (_, i) => round((outer * (i + 1)) / rings)),
    spokes: Array.from({ length: spokes }, (_, i) => {
      const a = (i / spokes) * Math.PI * 2;
      return [round(cx), round(cy), round(cx + Math.cos(a) * reach), round(cy + Math.sin(a) * reach)];
    }),
  };
}

/** Trim and safe area for a print piece, from its real size in millimetres. */
export function printMarks({ width, height, trimMm = [210, 297], bleedMm = 3, safeMm = 5, foldLinesPct = [] }) {
  const pxPerMm = width / trimMm[0];
  const bleed = bleedMm * pxPerMm;
  const safe = safeMm * pxPerMm;
  return {
    bleed: { x: round(-bleed), y: round(-bleed), w: round(width + bleed * 2), h: round(height + bleed * 2) },
    trim: { x: 0, y: 0, w: width, h: height },
    safe: { x: round(safe), y: round(safe), w: round(width - safe * 2), h: round(height - safe * 2) },
    folds: foldLinesPct.map((p) => round((p / 100) * width)),
    pxPerMm: round(pxPerMm),
  };
}

/** Smooth path through the numbered eye-flow stops (Catmull-Rom converted to cubic Béziers). */
export function eyeFlowPath(width, height, stops = []) {
  const p = stops.map((s) => [(s.x / 100) * width, (s.y / 100) * height]);
  if (p.length < 2) return "";
  let d = `M ${round(p[0][0])} ${round(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i += 1) {
    const a = p[i - 1] || p[i];
    const b = p[i];
    const c = p[i + 1];
    const e = p[i + 2] || c;
    d += ` C ${round(b[0] + (c[0] - a[0]) / 6)} ${round(b[1] + (c[1] - a[1]) / 6)} ${round(
      c[0] - (e[0] - b[0]) / 6
    )} ${round(c[1] - (e[1] - b[1]) / 6)} ${round(c[0])} ${round(c[1])}`;
  }
  return d;
}
