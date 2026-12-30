/* Drawing helpers shared by the stickers. Everything is seeded, so every render is identical. */
window.ART = {};
const TAU = Math.PI * 2;
const n2 = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Points along a Catmull-Rom spline. Every extra component (such as a width) is interpolated too. */
function samp(pts, closed = false, per = 14) {
  const out = [];
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < per; k += 1) {
      const t = k / per;
      out.push(
        p1.map((_, c) => {
          const [a, b, d, e] = [p0[c], p1[c], p2[c], p3[c]];
          if (c > 1) return lerp(b, d, t * t * (3 - 2 * t));
          return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
        })
      );
    }
  }
  if (!closed) out.push([...pts[n - 1]]);
  return out;
}

const poly = (pts, close = true) => `M${pts.map((p) => `${n2(p[0])} ${n2(p[1])}`).join("L")}${close ? "Z" : ""}`;

/** Smooth path through points, as real cubic Béziers. */
function curve(pts, closed = false) {
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M${n2(pts[0][0])} ${n2(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n2(p1[0] + (p2[0] - p0[0]) / 6)} ${n2(p1[1] + (p2[1] - p0[1]) / 6)} ${n2(p2[0] - (p3[0] - p1[0]) / 6)} ${n2(p2[1] - (p3[1] - p1[1]) / 6)} ${n2(p2[0])} ${n2(p2[1])}`;
  }
  return d + (closed ? "Z" : "");
}

/** An inked line: control points are [x, y, width]. Swells and tapers like a brush or a gouge. */
function brush(pts, per = 12) {
  const s = samp(pts, false, per);
  const L = [];
  const Rr = [];
  s.forEach((p, i) => {
    const a = s[Math.max(0, i - 1)];
    const b = s[Math.min(s.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const w = (p[2] ?? 4) / 2;
    L.push([p[0] + nx * w, p[1] + ny * w]);
    Rr.push([p[0] - nx * w, p[1] - ny * w]);
  });
  return poly([...L, ...Rr.reverse()]);
}
const ink = (pts, fill = "#000", extra = "") => `<path d="${brush(pts)}" fill="${fill}" ${extra}/>`;

/**
 * Engraver's lines: one path whose lines swell where `dark(x, y)` is high and break where it is zero.
 * `line(i, t)` gives the i-th line's point at t = 0..1.
 */
function engrave({ count, line, dark, gap, steps = 90, min = 0.12, max = 0.92, jitter = 0, seed = 1 }) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i += 1) {
    let run = [];
    const flush = () => {
      if (run.length > 2) {
        const top = run.map((q) => [q[0] + q[3] * q[2], q[1] + q[4] * q[2]]);
        const bot = run.map((q) => [q[0] - q[3] * q[2], q[1] - q[4] * q[2]]).reverse();
        d += poly([...top, ...bot]);
      }
      run = [];
    };
    const wob = jitter ? (r() - 0.5) * jitter : 0;
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const p = line(i, t);
      const q = line(i, Math.min(1, t + 0.004));
      const o = line(i, Math.max(0, t - 0.004));
      const len = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
      const nx = -(q[1] - o[1]) / len;
      const ny = (q[0] - o[0]) / len;
      let v = dark(p[0], p[1], t, i);
      if (jitter) v += (r() - 0.5) * 0.05;
      if (v < min) flush();
      else run.push([p[0] + nx * wob, p[1] + ny * wob, (clamp(v, 0, max) * gap) / 2, nx, ny]);
    }
    flush();
  }
  return d;
}

/** Text whose outlines were extracted from the font: move every point with fn(x, y) -> [x, y]. */
function warp(word, fn, split = 5) {
  let d = "";
  for (const g of word.g) {
    let cx = 0, cy = 0, sx = 0, sy = 0;
    const P = (x, y) => { const q = fn(x, y); return `${n2(q[0])} ${n2(q[1])}`; };
    for (const c of g) {
      if (c[0] === "M") { d += `M${P(c[1], c[2])}`; [cx, cy, sx, sy] = [c[1], c[2], c[1], c[2]]; }
      else if (c[0] === "Z") { d += "Z"; [cx, cy] = [sx, sy]; }
      else {
        const [x1, y1, x2, y2, x3, y3] = c[0] === "L"
          ? [lerp(cx, c[1], 1 / 3), lerp(cy, c[2], 1 / 3), lerp(cx, c[1], 2 / 3), lerp(cy, c[2], 2 / 3), c[1], c[2]]
          : c.slice(1);
        const len = Math.hypot(x3 - cx, y3 - cy);
        const parts = len < 3 ? 1 : split;
        for (let k = 1; k <= parts; k += 1) {
          const t = k / parts, u = 1 - t;
          d += `L${P(u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3)}`;
        }
        [cx, cy] = [x3, y3];
      }
    }
  }
  return d;
}
