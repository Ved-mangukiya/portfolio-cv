/**
 * Ink-and-dots drawing kit for MIDNIGHT REGRESSION no. 1.
 * Every function returns SVG markup (or path data) as a string, so a page is just strings stacked in order.
 * All randomness is seeded: every render is identical.
 */
const INK = "#131015";
const PAPER = "#ecdfc2";
const COB = "#1d4ab8";
const COBL = "#5f86dc";
const YEL = "#fcc417";
const RED = "#dc2a1c";

const PI = Math.PI;
const { sin, cos, abs, min, max, hypot, atan2, sqrt, floor } = Math;
const f1 = (v) => Math.round(v * 10) / 10;
const lerp = (a, b, t) => a + (b - a) * t;
const mixp = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const ease = (t) => t * t * (3 - 2 * t);
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);

function rnd(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- paths ---------- */
const D = (pts) => "M" + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L");
const DZ = (pts) => `${D(pts)}Z`;
const P = (d, fill = INK, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const S = (d, stroke = INK, w = 4, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const G = (inner, attrs = "") => `<g ${attrs}>${inner}</g>`;
const at = (x, y, inner, s = 1, r = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})">${inner}</g>`;
let uid = 0;
/** Clip `inner` to path data `d`. */
const clip = (d, inner, extra = "") => {
  const id = `c${(uid += 1)}`;
  return `<clipPath id="${id}"><path d="${d}" ${extra}/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};
const ell = (cx, cy, rx, ry = rx, rot = 0, n = 44) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * PI;
    const x = cos(a) * rx;
    const y = sin(a) * ry;
    return [cx + x * cos(rot) - y * sin(rot), cy + x * sin(rot) + y * cos(rot)];
  });

function cr(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const k = (i) =>
    0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3);
  return [k(0), k(1)];
}
/** Catmull-Rom through the points. */
function smooth(pts, closed = false, k = 9) {
  const n = pts.length;
  if (n < 3) return pts.slice();
  const out = [];
  const g = (i) => (closed ? pts[(i + n) % n] : pts[max(0, min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i += 1) for (let j = 0; j < k; j += 1) out.push(cr(g(i - 1), g(i), g(i + 1), g(i + 2), j / k));
  if (!closed) out.push(pts[n - 1]);
  return out;
}
/** Closed shape. A point written [x, y, 1] is a sharp corner, the rest are curves. */
function blob(pts, k = 9) {
  const first = pts.findIndex((p) => p[2]);
  if (first < 0) return DZ(smooth(pts, true, k));
  const loop = [...pts.slice(first), ...pts.slice(0, first), pts[first]];
  let run = [loop[0]];
  let out = [];
  for (let i = 1; i < loop.length; i += 1) {
    run.push(loop[i]);
    if (loop[i][2]) {
      const s = smooth(run, false, k);
      out = out.concat(out.length ? s.slice(1) : s);
      run = [loop[i]];
    }
  }
  return DZ(out);
}
const alongLine = (pts) => {
  const len = [0];
  for (let i = 1; i < pts.length; i += 1) len.push(len[i - 1] + dist(pts[i], pts[i - 1]));
  const total = len[len.length - 1] || 1;
  return { total, t: len.map((l) => l / total) };
};
const widthAt = (w) => {
  if (typeof w === "function") return w;
  if (!Array.isArray(w)) return () => w;
  return (t) => {
    const x = t * (w.length - 1);
    const i = min(w.length - 2, floor(x));
    return lerp(w[i], w[i + 1], ease(x - i));
  };
};
/** A brush stroke: thick and thin along a curve. `w` is a number, a list of widths or a function of 0..1. */
function brush(pts, w, { rough = 0, seed = 7, sharp = false, k = 9 } = {}) {
  let line = sharp ? pts : smooth(pts, false, k);
  if (sharp || line.length < 6) {
    const dense = [];
    for (let i = 0; i < line.length - 1; i += 1) for (let j = 0; j < 8; j += 1) dense.push(mixp(line[i], line[i + 1], j / 8));
    dense.push(line[line.length - 1]);
    line = dense;
  }
  const { t } = alongLine(line);
  const W = widthAt(w);
  const R = rnd(seed);
  const L = [];
  const Q = [];
  line.forEach((p, i) => {
    const a = line[max(0, i - 1)];
    const b = line[min(line.length - 1, i + 1)];
    const l = dist(a, b) || 1;
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const h = W(t[i]) / 2;
    const j1 = rough ? (R() - 0.5) * rough : 0;
    const j2 = rough ? (R() - 0.5) * rough : 0;
    L.push([p[0] + nx * (h + j1), p[1] + ny * (h + j1)]);
    Q.push([p[0] - nx * (h + j2), p[1] - ny * (h + j2)]);
  });
  return DZ([...L, ...Q.reverse()]);
}
/** Tapered on both ends, the everyday ink line. */
const line = (pts, w = 6, o) => brush(pts, (t) => w * (0.25 + 0.75 * sin(PI * clamp(t * 0.94 + 0.03)) ** 0.6), o);
/** Starts thick, ends in a point. */
const flick = (pts, w = 6, o) => brush(pts, (t) => w * (1 - t) ** 0.8, o);

/** Short tapered strokes growing off a curve: how an inker turns black into light. */
function feather(pts, { n = 14, len = 40, w = 7, dir, seed = 3, curve = 0.15 } = {}) {
  const R = rnd(seed);
  const l = smooth(pts, false, 12);
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const x = ((i + 0.2 + R() * 0.6) / n) * (l.length - 2);
    const k = floor(x);
    const p = mixp(l[k], l[k + 1], x - k);
    const a = typeof dir === "function" ? dir(i / n, p) : dir;
    const L = len * (0.55 + R() * 0.75);
    const e = [p[0] + cos(a) * L, p[1] + sin(a) * L];
    const m = [(p[0] + e[0]) / 2 - sin(a) * L * curve, (p[1] + e[1]) / 2 + cos(a) * L * curve];
    d += flick([[p[0] - cos(a) * 5, p[1] - sin(a) * 5], m, e], w * (0.7 + R() * 0.6));
  }
  return d;
}

/* ---------- dots, rays ---------- */
/** Ben-Day dots on a turned grid. f(x, y) gives the tone, 0 to 1. */
function dots([x0, y0, x1, y1], f, { p = 15, a = 0.26, m = 0.72 } = {}) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const R = hypot(x1 - x0, y1 - y0) / 2 + p;
  const n = Math.ceil(R / p);
  let d = "";
  for (let i = -n; i <= n; i += 1)
    for (let j = -n; j <= n; j += 1) {
      const x = cx + (i * cos(a) - j * sin(a)) * p;
      const y = cy + (i * sin(a) + j * cos(a)) * p;
      if (x < x0 - p || x > x1 + p || y < y0 - p || y > y1 + p) continue;
      const r = p * m * sqrt(clamp(f(x, y)));
      if (r < 0.9) continue;
      const q = f1(r);
      d += `M${f1(x - r)} ${f1(y)}a${q} ${q} 0 1 0 ${f1(2 * r)} 0a${q} ${q} 0 1 0 ${f1(-2 * r)} 0`;
    }
  return d;
}
/** Speed lines or a burst: wedges that run from radius r1 in to a point near r0. */
function rays(cx, cy, { r0 = 100, r1 = 900, n = 80, w = 12, a0 = 0, a1 = 2 * PI, jit = 0.5, seed = 5, out = false } = {}) {
  const R = rnd(seed);
  let d = "";
  for (let i = 0; i < n; i += 1) {
    const a = lerp(a0, a1, (i + (R() - 0.5) * 0.9) / n);
    const s = r0 * (1 + R() * jit);
    const h = ((w * (0.3 + R() * 1.1)) / r1) * 0.5;
    const pt = (r, b) => `${f1(cx + cos(b) * r)} ${f1(cy + sin(b) * r)}`;
    d += out ? `M${pt(r1 * (1 - R() * jit * 0.5), a)}L${pt(s, a - h * (r1 / s))}L${pt(s, a + h * (r1 / s))}Z` : `M${pt(s, a)}L${pt(r1, a - h)}L${pt(r1, a + h)}Z`;
  }
  return d;
}
/** A spiky star, for impacts. */
function star(cx, cy, n, r0, r1, seed = 4, sx = 1, sy = 1, rot = 0) {
  const R = rnd(seed);
  const pts = [];
  for (let i = 0; i < n * 2; i += 1) {
    const a = rot + (i / (n * 2)) * 2 * PI + (R() - 0.5) * (1.1 / n);
    const r = i % 2 ? r0 * (0.85 + R() * 0.3) : r1 * (0.66 + R() * 0.5);
    pts.push([cx + cos(a) * r * sx, cy + sin(a) * r * sy]);
  }
  return pts;
}

/* ---------- 3D ---------- */
const v3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => {
    const l = hypot(...a) || 1;
    return a.map((v) => v / l);
  },
};
/** Pinhole camera. x right, y up, z away. Returns [screenX, screenY, depth]. */
function camera({ eye, look, f, c, roll = 0 }) {
  const z = v3.norm(v3.sub(look, eye));
  const x0 = v3.norm(v3.cross([0, 1, 0], z));
  const y0 = v3.cross(z, x0);
  const x = x0.map((v, i) => v * cos(roll) + y0[i] * sin(roll));
  const y = y0.map((v, i) => v * cos(roll) - x0[i] * sin(roll));
  const cam = (p) => {
    const d = v3.sub(p, eye);
    const q = max(0.02, v3.dot(d, z));
    return [c[0] + (f * v3.dot(d, x)) / q, c[1] - (f * v3.dot(d, y)) / q, q];
  };
  cam.eye = eye;
  return cam;
}
const quad3 = (cam, pts) => DZ(pts.map(cam));
/** Visible faces of a box, far ones first: [{ side, d, pts }]. */
function box3(cam, [x0, y0, z0], [x1, y1, z1]) {
  const [ex, ey, ez] = cam.eye;
  const f = [];
  const add = (side, seen, pts) => seen && f.push({ side, pts: pts.map(cam) });
  add("back", ez > z1, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
  add("bottom", ey < y0, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  add("left", ex < x0, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
  add("right", ex > x1, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]]);
  add("top", ey > y1, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]);
  add("front", ez < z0, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]);
  return f.map((q) => ({ ...q, d: DZ(q.pts) }));
}
const drawBox = (cam, a, b, fills, w = 4, stroke = INK) =>
  box3(cam, a, b)
    .map((q) => P(q.d, fills[q.side] || fills.any || INK, w ? `stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"` : ""))
    .join("");

/* ---------- the bug ---------- */
/**
 * One jointed leg. j: joints from body to foot, w: width at each joint.
 * light: which side catches the light (+1 or -1), rim: thin line that separates black from black.
 */
function leg(j, w, { hl = COBL, light = 1, hair = 1, seed = 1, fill = INK, rim = null, shine = 1, bend = 0.05 } = {}) {
  const R = rnd(seed * 7919 + 13);
  let body = "";
  let hairs = "";
  let hi = "";
  for (let i = 0; i < j.length - 1; i += 1) {
    const a = j[i];
    const b = j[i + 1];
    const L = dist(a, b) || 1;
    const ux = (b[0] - a[0]) / L;
    const uy = (b[1] - a[1]) / L;
    const nx = -uy;
    const ny = ux;
    const last = i === j.length - 2;
    const wa = w[i];
    const wb = last ? w[i + 1] : w[i + 1] * 0.74;
    const k = L * bend * (i % 2 ? 1 : -1);
    const mid = [lerp(a[0], b[0], 0.45) + nx * k, lerp(a[1], b[1], 0.45) + ny * k];
    const W = (t) => lerp(wa, wb, t) * (1 + 0.2 * sin(PI * clamp(t * 1.7))) * (t < 0.06 ? 0.86 : 1);
    body += brush([a, mid, b], W, { k: 14 });
    if (!last) body += DZ(ell(b[0], b[1], w[i + 1] * 0.62, w[i + 1] * 0.52, atan2(uy, ux), 20).reverse());
    else
      body +=
        flick([[lerp(a[0], b[0], 0.94), lerp(a[1], b[1], 0.94)], [b[0] + ux * 4 + nx * wb, b[1] + uy * 4 + ny * wb], [b[0] + (ux * 1.6 + nx * 1.5) * wb, b[1] + (uy * 1.6 + ny * 1.5) * wb]], wb * 0.9) +
        flick([[lerp(a[0], b[0], 0.94), lerp(a[1], b[1], 0.94)], [b[0] + ux * 4 - nx * wb, b[1] + uy * 4 - ny * wb], [b[0] + (ux * 1.6 - nx * 1.3) * wb, b[1] + (uy * 1.6 - ny * 1.3) * wb]], wb * 0.9);
    if (shine) {
      const off = (t, q) => {
        const x = lerp(a[0], b[0], t) + nx * (k * 4 * t * (1 - t) + light * W(t) * q);
        const y = lerp(a[1], b[1], t) + ny * (k * 4 * t * (1 - t) + light * W(t) * q);
        return [x, y];
      };
      const cut = 0.5 + R() * 0.16;
      const run = (t0, t1, q, m) => {
        const pts = [0, 0.33, 0.66, 1].map((s) => off(lerp(t0, t1, s), q));
        hi += line(pts, max(1.4, lerp(wa, wb, (t0 + t1) / 2) * m));
      };
      run(0.08, cut, 0.27, 0.15 * shine);
      run(cut + 0.05, 0.9, 0.27, 0.11 * shine);
      if (wa > 26) run(0.14, cut * 0.72, 0.08, 0.06 * shine);
    }
    const n = Math.round((L / 17) * hair);
    for (let h = 0; h < n; h += 1) {
      const t = 0.05 + R() * 0.92;
      const side = R() < 0.5 ? 1 : -1;
      const base = [lerp(a[0], b[0], t) + nx * (k * 4 * t * (1 - t) + side * W(t) * 0.42), lerp(a[1], b[1], t) + ny * (k * 4 * t * (1 - t) + side * W(t) * 0.42)];
      const len = (7 + lerp(wa, wb, t) * 0.75) * (0.5 + R() * 0.9);
      const q = 0.55 + R() * 0.5;
      const e = [base[0] + (ux * q + nx * side) * len, base[1] + (uy * q + ny * side) * len];
      hairs += flick([base, e], max(1.8, lerp(wa, wb, t) * 0.16), { sharp: true });
    }
  }
  const r = rim ? P(body, rim, `stroke="${rim}" stroke-width="7" stroke-linejoin="round"`) : "";
  return P(hairs, fill) + r + P(body, fill) + (hi ? P(hi, hl) : "");
}

/** One red compound eye with a heavy lid and a window of light in it. */
function bugEye(cx, cy, r, { seed = 1, spark = YEL, tilt = 0 } = {}) {
  const ring = DZ(ell(cx, cy, r * 1.14, r * 1.1));
  const ball = DZ(ell(cx, cy, r));
  const tone = dots([cx - r, cy - r, cx + r, cy + r], (x, y) => clamp(0.95 - ((y - cy) / r + 0.75) * 0.85 + ((x - cx) / r) * 0.18), {
    p: max(7, r * 0.15),
    a: 0.4,
  });
  const sh = blob([[cx - r * 0.98, cy - r * 0.05], [cx - r * 0.5, cy - r * 0.62], [cx + r * 0.3, cy - r * 0.66], [cx + r * 0.98, cy - r * 0.1], [cx + r * 0.75, cy - r * 1.05], [cx, cy - r * 1.2], [cx - r * 0.8, cy - r * 0.95]]);
  const win = blob([[cx - r * 0.56, cy - r * 0.2], [cx - r * 0.34, cy - r * 0.46], [cx - r * 0.06, cy - r * 0.5], [cx - r * 0.12, cy - r * 0.2], [cx - r * 0.42, cy + r * 0.06]]);
  const low = brush([[cx - r * 0.5, cy + r * 0.66], [cx, cy + r * 0.8], [cx + r * 0.52, cy + r * 0.62]], (t) => r * 0.13 * sin(PI * t));
  return P(ring, INK) + P(ball, RED) + clip(ball, P(tone, INK) + P(sh, INK) + P(win, PAPER) + P(low, spark) + `<circle cx="${f1(cx + r * 0.38)}" cy="${f1(cy - r * 0.22)}" r="${f1(r * 0.08)}" fill="${PAPER}"/>`);
}

/* ---------- letters ---------- */
/* Heavy block capitals cut with a knife: [advance, contour, contour …], 100 units high. */
const CUT = {
  A: [86, [[23, 0], [63, 0], [87, 100], [56, 100], [52, 81], [35, 81], [31, 100], [0, 100]], [[38, 59], [49, 59], [43.5, 29]]],
  C: [73, [[17, 0], [58, 0], [73, 14], [72, 37], [43, 36], [43, 27], [31, 27], [31, 73], [43, 73], [43, 61], [72, 63], [73, 86], [58, 100], [16, 100], [0, 84], [0, 17]]],
  D: [77, [[0, 0], [54, 0], [77, 22], [77, 78], [54, 100], [0, 100]], [[30, 27], [30, 73], [40, 73], [46, 67], [46, 33], [40, 27]]],
  E: [62, [[0, 0], [62, 0], [60, 27], [30, 27], [30, 37], [55, 37], [53, 62], [30, 62], [30, 73], [62, 73], [62, 100], [0, 100]]],
  G: [77, [[17, 0], [60, 0], [76, 14], [76, 34], [46, 33], [46, 27], [31, 27], [31, 73], [46, 73], [46, 64], [38, 64], [38, 45], [77, 45], [77, 100], [57, 100], [53, 91], [44, 100], [16, 100], [0, 84], [0, 17]]],
  H: [77, [[0, 0], [30, 0], [30, 36], [47, 36], [47, 0], [77, 0], [77, 100], [47, 100], [47, 63], [30, 63], [30, 100], [0, 100]]],
  I: [32, [[0, 0], [32, 0], [31, 100], [1, 100]]],
  K: [82, [[0, 0], [30, 0], [30, 34], [46, 0], [79, 0], [57, 46], [83, 100], [49, 100], [34, 66], [30, 74], [30, 100], [0, 100]]],
  L: [58, [[0, 0], [30, 0], [30, 72], [59, 70], [58, 100], [0, 100]]],
  M: [104, [[0, 0], [34, 0], [52, 44], [70, 0], [104, 0], [104, 100], [75, 100], [75, 47], [61, 84], [43, 84], [29, 47], [29, 100], [0, 100]]],
  N: [80, [[0, 0], [30, 0], [51, 48], [51, 0], [80, 0], [80, 100], [52, 100], [29, 51], [29, 100], [0, 100]]],
  O: [79, [[18, 0], [61, 0], [79, 18], [79, 82], [61, 100], [18, 100], [0, 82], [0, 18]], [[31, 30], [31, 70], [35, 74], [44, 74], [48, 70], [48, 30], [44, 26], [35, 26]]],
  P: [74, [[0, 0], [56, 0], [74, 16], [74, 50], [57, 66], [31, 66], [31, 100], [0, 100]], [[31, 25], [31, 42], [41, 42], [45, 38], [45, 29], [41, 25]]],
  R: [79, [[0, 0], [56, 0], [75, 16], [75, 45], [63, 56], [80, 100], [48, 100], [34, 63], [31, 63], [31, 100], [0, 100]], [[31, 25], [31, 41], [41, 41], [45, 37], [45, 29], [41, 25]]],
  S: [71, [[16, 0], [56, 0], [70, 14], [70, 33], [42, 33], [42, 25], [30, 25], [30, 36], [58, 38], [71, 51], [71, 84], [55, 100], [14, 100], [0, 86], [0, 65], [29, 65], [29, 75], [41, 75], [41, 63], [12, 61], [0, 48], [0, 16]]],
  T: [71, [[0, 0], [71, 0], [70, 28], [50, 28], [50, 100], [20, 100], [20, 28], [1, 28]]],
  Z: [71, [[0, 0], [71, 0], [71, 28], [36, 72], [72, 72], [70, 100], [0, 100], [0, 72], [34, 28], [2, 28]]],
  "!": [34, [[0, 0], [34, 0], [28, 65], [7, 65]], [[5, 74], [30, 74], [30, 100], [5, 100]]],
  " ": [30],
};
/** Lay a word out in units, then bend every edge through warp(u, v), with u and v from 0 to 1. */
function letters(text, warp, { gap = 9, jump = null, steps = 6 } = {}) {
  let x = 0;
  const raw = [...text].map((ch, i) => {
    const [w, ...cs] = CUT[ch];
    const j = jump ? jump(i, text.length) : {};
    const out = cs.map((c) =>
      c.map(([px, py]) => {
        const s = j.s || 1;
        const cx = (px - w / 2) * s;
        const cy = (py - 50) * s;
        const r = j.r || 0;
        return [x + w / 2 + cx * cos(r) - cy * sin(r) + (j.x || 0), 50 + cx * sin(r) + cy * cos(r) + (j.y || 0)];
      })
    );
    x += w + gap;
    return out;
  });
  const W = x - gap;
  return raw.map((cs) =>
    cs.map((c) => {
      const pts = [];
      c.forEach((p, i) => {
        const q = c[(i + 1) % c.length];
        for (let s = 0; s < steps; s += 1) {
          const m = mixp(p, q, s / steps);
          pts.push(warp(m[0] / W, m[1] / 100));
        }
      });
      return pts;
    })
  );
}
/** Straight-edged envelope from four corners: top-left, top-right, bottom-right, bottom-left. */
const envelope = (a, b, c, d) => (u, v) => mixp(mixp(a, b, u), mixp(d, c, u), v);
/** Same, but the top and bottom edges bow by `up` and `down` px. */
const bowed = (a, b, c, d, up, down) => (u, v) => {
  const p = envelope(a, b, c, d)(u, v);
  const k = 4 * u * (1 - u);
  return [p[0], p[1] + lerp(up, down, v) * k];
};
/** True perspective: letters on a wall that runs away to a vanishing point. */
const homography = (a, b, c, d) => {
  const [x0, y0] = a;
  const [x1, y1] = b;
  const [x2, y2] = c;
  const [x3, y3] = d;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const h = (dx1 * sy - sx * dy1) / den;
  return (u, v) => {
    const w = g * u + h * v + 1;
    return [((x1 - x0 + g * x1) * u + (x3 - x0 + h * x3) * v + x0) / w, ((y1 - y0 + g * y1) * u + (y3 - y0 + h * y3) * v + y0) / w];
  };
};
const area = (c) => c.reduce((s, p, i) => s + p[0] * c[(i + 1) % c.length][1] - c[(i + 1) % c.length][0] * p[1], 0) / 2;
/** Solid block behind the letters: every edge swept along `e` (a vector, or a function of the point). */
function sweep(glyphs, e) {
  const E = typeof e === "function" ? e : () => e;
  let d = "";
  const add = (q) => {
    d += DZ(area(q) < 0 ? [...q].reverse() : q);
  };
  glyphs.forEach((cs) =>
    cs.forEach((c, i) => {
      c.forEach((p, k) => {
        const q = c[(k + 1) % c.length];
        const a = E(p);
        const b = E(q);
        add([p, q, [q[0] + b[0], q[1] + b[1]], [p[0] + a[0], p[1] + a[1]]]);
      });
      if (i === 0 || c.length < 40) add(c);
    })
  );
  return d;
}
const glyphPath = (glyphs, e = [0, 0]) => glyphs.map((cs) => cs.map((c) => DZ(c.map((p) => [p[0] + e[0], p[1] + e[1]]))).join("")).join("");
/**
 * Finished comic lettering.
 * ext: block depth, stroke: outline weight, halo: outer keyline, tone: dots over the face, shine: light cut on the left of each stem.
 */
function sfx(glyphs, { fill = YEL, ext = [14, 18], extFill = INK, stroke = 9, halo = 0, haloFill = PAPER, tone = null, toneFill = RED, shine = 0, shineFill = PAPER, plate = [0, 0] } = {}) {
  const face = glyphPath(glyphs);
  const deep = sweep(glyphs, ext);
  let s = "";
  if (halo) s += `<path d="${deep}" fill="${haloFill}" stroke="${haloFill}" stroke-width="${stroke * 2 + halo * 2}" stroke-linejoin="round"/>`;
  s += `<path d="${deep}" fill="${extFill}" stroke="${INK}" stroke-width="${stroke * 2}" stroke-linejoin="miter" stroke-miterlimit="3"/>`;
  s += `<path d="${face}" fill="${INK}" fill-rule="evenodd" stroke="${INK}" stroke-width="${stroke * 2}" stroke-linejoin="miter" stroke-miterlimit="3"/>`;
  let top = `<path d="${face}" fill="${fill}" fill-rule="evenodd"/>`;
  if (tone) top += clip(face, P(tone, toneFill), 'clip-rule="evenodd"');
  if (shine)
    top += clip(
      face,
      `<path d="${glyphPath(glyphs, [shine, shine])}" fill="none" stroke="${shineFill}" stroke-width="${max(2.5, shine * 0.7)}" stroke-linejoin="round"/>` +
        `<path d="${glyphPath(glyphs, [-shine * 0.4, -shine * 0.4])}" fill="none" stroke="${fill}" stroke-width="${shine * 0.9}" stroke-linejoin="round"/>`,
      'clip-rule="evenodd"'
    );
  return s + G(top, `transform="translate(${plate[0]} ${plate[1]})"`);
}

/* ---------- balloons and captions ---------- */
const FONT = "'Shantell Sans'";
const SQUEEZE = 0.94;
const pen = document.createElement("canvas").getContext("2d");
/** Width of a lettered line, with *stressed* words counted as heavy italics. */
const lineWidth = (t, size, { weight = 700, italic = false } = {}) =>
  t.split("*").reduce((w, part, i) => {
    pen.font = `${i % 2 || italic ? "italic " : ""}${i % 2 ? 800 : weight} ${size}px ${FONT}`;
    return w + pen.measureText(part).width;
  }, 0) * SQUEEZE;
/** Letter and draw only once the fonts are in, so every box fits its words. */
function inked(draw) {
  window.__ready = false;
  const faces = ["700", "800", "italic 700", "italic 800"].map((f) => document.fonts.load(`${f} 30px ${FONT}`));
  Promise.all([...faces, document.fonts.load("30px 'Jersey 10'").catch(() => {})]).then(() => {
    draw();
    window.__ready = true;
  });
}
const styled = (t) => esc(t).replace(/\*([^*]+)\*/g, '<tspan font-weight="800" font-style="italic">$1</tspan>');
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function textLines(lines, x, y, size, { fill = INK, lead = 1.08, anchor = "middle", weight = 700, squeeze = SQUEEZE, italic = false, extra = "" } = {}) {
  const top = y - ((lines.length - 1) * size * lead) / 2 + size * 0.36;
  return lines
    .map(
      (l, i) =>
        `<text transform="translate(${f1(x)} ${f1(top + i * size * lead)}) scale(${squeeze} 1)" text-anchor="${anchor}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" ${italic ? 'font-style="italic"' : ""} fill="${fill}" class="say" data-overlap ${extra}>${styled(l)}</text>`
    )
    .join("");
}
/** Speech balloon; rx and ry of 0 fit the words. tail: where it points; from: the angle (degrees) it leaves the balloon at. */
function balloon(lines, x, y, rx, ry, tail, { size = 30, from = null, fill = PAPER, w = 5, tw = 26, bend = 0.18, seed = 2, shout = false, textFill = INK, stroke = INK, dy = 0 } = {}) {
  const R = rnd(seed * 31);
  if (!rx) {
    const wide = max(...lines.map((l) => lineWidth(l, size)));
    const tall = lines.length * size * 1.08;
    rx = wide / 2 + size * 1.05;
    ry = tall / 2 + size * 0.72;
  }
  let shape;
  if (shout) shape = star(x, y, shout === true ? 15 : shout, 1, 1.32, seed, rx * 1.04, ry * 1.04, 0.1);
  else {
    const pts = [];
    for (let i = 0; i < 26; i += 1) {
      const a = (i / 26) * 2 * PI;
      const q = 2.35;
      const c = cos(a);
      const s = sin(a);
      const j = 1 + (R() - 0.5) * 0.022;
      pts.push([x + Math.sign(c) * abs(c) ** (2 / q) * rx * j, y + Math.sign(s) * abs(s) ** (2 / q) * ry * j]);
    }
    shape = smooth(pts, true, 5);
  }
  let t = "";
  if (tail) {
    const a = from === null ? atan2(tail[1] - y, tail[0] - x) : (from * PI) / 180;
    const base = [x + cos(a) * rx * 0.72, y + sin(a) * ry * 0.72];
    const b = atan2(tail[1] - base[1], tail[0] - base[0]);
    const L = dist(base, tail);
    const n = [-sin(b), cos(b)];
    const m = (k) => [lerp(base[0], tail[0], 0.55) + n[0] * (L * bend + k), lerp(base[1], tail[1], 0.55) + n[1] * (L * bend + k)];
    const l = smooth([[base[0] + n[0] * tw, base[1] + n[1] * tw], m(tw * 0.42), tail], false, 12);
    const r = smooth([[base[0] - n[0] * tw, base[1] - n[1] * tw], m(-tw * 0.42), tail], false, 12);
    t = DZ([...l, ...r.reverse()]);
  }
  const d = DZ(shape);
  return (
    G(P(d, stroke) + (t ? P(t, stroke) : ""), `stroke="${stroke}" stroke-width="${w * 2}" stroke-linejoin="${shout ? "miter" : "round"}" stroke-miterlimit="5"`) +
    P(d, fill) +
    (t ? P(t, fill) : "") +
    textLines(lines, x, y + dy, size, { fill: textFill })
  );
}
/** Caption box, a little out of square, with its own drop of ink. A width or height of 0 fits the words. */
function caption(lines, x, y, w, h, { size = 27, fill = YEL, seed = 1, stroke = 5, textFill = INK, pad = 16, tilt = 0, drop = 6, anchor = "start", weight = 700, lead = 1.08 } = {}) {
  const R = rnd(seed * 97);
  if (!w) w = max(...lines.map((l) => lineWidth(l, size, { weight, italic: true }))) + pad * 2 + 4;
  if (!h) h = lines.length * size * lead + size * 0.62;
  if (anchor === "end") x -= w;
  const j = () => (R() - 0.5) * 5;
  const pts = [[x + j(), y + j()], [x + w + j(), y + j()], [x + w + j(), y + h + j()], [x + j(), y + h + j()]];
  const tx = anchor === "middle" ? x + w / 2 : x + pad;
  const s =
    (drop ? P(DZ(pts.map((p) => [p[0] + drop, p[1] + drop])), INK) : "") +
    P(DZ(pts), fill, `stroke="${INK}" stroke-width="${stroke}" stroke-linejoin="round"`) +
    textLines(lines, tx, y + h / 2, size, { anchor: anchor === "middle" ? anchor : "start", fill: textFill, weight, italic: true, lead });
  return tilt ? G(s, `transform="rotate(${tilt} ${x + w / 2} ${y + h / 2})"`) : s;
}

/* ---------- paper and press ---------- */
/** Filters used on every page. `rough` gives ink its edge, `paper` and `specks` print the page. */
const DEFS = `
<filter id="rough" filterUnits="userSpaceOnUse" x="-30" y="-30" width="1460" height="2160"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.2" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="rougher" filterUnits="userSpaceOnUse" x="-30" y="-30" width="1460" height="2160"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="pulp" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .55" numOctaves="3" seed="3" result="n"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .33  0 0 0 0 .2  .9 .6 0 0 -.62"/></filter>
<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02 .06" numOctaves="4" seed="17" result="n"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .34  0 0 0 0 .2  1.2 0 0 0 -.62"/></filter>
<filter id="specks" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="44" result="n"/><feColorMatrix values="0 0 0 0 .93  0 0 0 0 .87  0 0 0 0 .75  0 9 0 0 -6.35"/></filter>
<filter id="soft"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="soft8"><feGaussianBlur stdDeviation="8"/></filter>`;

/** Tooth of the paper: brown flecks in the light, pinholes of bare paper in the solid ink. */
const pressWork = (W, H, { fibre = 0.5, pulp = 0.32, specks = 0.42 } = {}) => `
<rect width="${W}" height="${H}" filter="url(#pulp)" opacity="${pulp}" style="mix-blend-mode:multiply"/>
<rect width="${W}" height="${H}" filter="url(#fibre)" opacity="${fibre}" style="mix-blend-mode:multiply"/>
<rect width="${W}" height="${H}" filter="url(#specks)" opacity="${specks}"/>`;

/** Put the finished page on the board. CROP = [x, y, w, h] zooms in while drawing. */
function publish(markup, W, H) {
  const box = window.CROP || [0, 0, W, H];
  document.body.insertAdjacentHTML(
    "beforeend",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" width="${window.innerWidth}" height="${window.innerHeight}" style="display:block"><defs>${DEFS}</defs>${markup}</svg>`
  );
}
