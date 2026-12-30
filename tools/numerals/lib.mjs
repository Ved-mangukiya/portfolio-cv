/**
 * What the numeral scripts share: outlines to points, distance fields, noise, and writing the picture.
 * Nothing to run here; the commands are at the top of one.mjs, three.mjs and five.mjs.
 *
 * Lengths are font units with the baseline at y = 700, as in src/components/acts/process/shapes.js.
 * K is the number of pixels per unit. Loops that run for every pixel use plain numbers: taking arrays apart
 * there makes them ten times slower.
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../src/components/acts/process/img");

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* ---------- Chance. The same seed always gives the same picture. ---------- */

export function rng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.sign = () => (r() < 0.5 ? -1 : 1);
  r.gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28318 * r());
  return r;
}

/** Soft noise from 0 to 1 between the points of a grid. */
export function noise(seed) {
  const r = rng(seed);
  const N = 256;
  const tab = new Float32Array(N * N);
  for (let i = 0; i < tab.length; i += 1) tab[i] = r();
  const at = (a, b) => tab[((b & 255) << 8) | (a & 255)];
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y);
    const fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
  };
}

/* ---------- Outlines: SVG paths made of M, L, C and Z ---------- */

const bezier = ([p, q, r, s], t) => {
  const m = 1 - t;
  const [a, b, c, d] = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
  return [a * p[0] + b * q[0] + c * r[0] + d * s[0], a * p[1] + b * q[1] + c * r[1] + d * s[1]];
};

/** One row of points for every line and every curve; a curve is cut into n pieces. */
export function segments(path, n = 18) {
  const rows = [];
  let at = null;
  let start = null;
  for (const [, op, numbers] of path.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const v = numbers.trim().split(/[ ,]+/).filter(Boolean).map(Number);
    const p = Array.from({ length: v.length / 2 }, (_, i) => [v[i * 2], v[i * 2 + 1]]);
    if (op === "M") {
      at = start = p[0];
    } else if (op === "L") {
      rows.push([at, p[0]]);
      at = p[0];
    } else if (op === "C") {
      const curve = [at, ...p];
      rows.push(Array.from({ length: n + 1 }, (_, i) => bezier(curve, i / n)));
      at = p[2];
    } else if (at[0] !== start[0] || at[1] !== start[1]) {
      rows.push([at, start]);
      at = start;
    }
  }
  return rows;
}
export const polygon = (path, n) => segments(path, n).flatMap((row) => row.slice(0, -1));

/** A smooth line through all points (Catmull-Rom), n pieces between two of them. */
export function spline(points, n) {
  const line = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let s = 0; s < n; s += 1) {
      const t = s / n;
      const f = (k) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      line.push([f(0), f(1)]);
    }
  }
  line.push(points[points.length - 1]);
  return line;
}

/* ---------- Fields: one number per pixel, W by H ---------- */

/** How far each pixel is from the edge of a polygon, in units. Negative inside. */
export function distance(poly, { x0, y0, W, H, K }) {
  const out = new Float32Array(W * H);
  for (let j = 0; j < H; j += 1) {
    const y = y0 + (j + 0.5) / K;
    for (let i = 0; i < W; i += 1) {
      const x = x0 + (i + 0.5) / K;
      let best = 1e9;
      let inside = false;
      for (let a = 0, b = poly.length - 1; a < poly.length; b = a, a += 1) {
        const ax = poly[a][0], ay = poly[a][1], bx = poly[b][0], by = poly[b][1];
        const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay;
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1));
        const dx = wx - ex * t, dy = wy - ey * t;
        best = Math.min(best, dx * dx + dy * dy);
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      }
      out[j * W + i] = inside ? -Math.sqrt(best) : Math.sqrt(best);
    }
  }
  return out;
}

/** Reads a field between its pixels. */
export const sampler = (field, W, H) => (x, y) => {
  x = clamp(x - 0.5, 0, W - 1.001);
  y = clamp(y - 0.5, 0, H - 1.001);
  const i = x | 0, j = y | 0, o = j * W + i;
  const u = x - i, v = y - j;
  return mix(mix(field[o], field[o + 1], u), mix(field[o + W], field[o + W + 1], u), v);
};

export function blur(field, W, H, r) {
  const n = 2 * r + 1;
  const pass = (from, count, length, index) => {
    const to = new Float32Array(from.length);
    for (let j = 0; j < count; j += 1) {
      const at = (i) => from[index(j, clamp(i, 0, length - 1))];
      let sum = 0;
      for (let i = -r; i <= r; i += 1) sum += at(i);
      for (let i = 0; i < length; i += 1) {
        to[index(j, i)] = sum / n;
        sum += at(i + r + 1) - at(i - r);
      }
    }
    return to;
  };
  const rows = pass(field, H, W, (j, i) => j * W + i);
  return pass(rows, W, H, (i, j) => j * W + i);
}

/* ---------- Out ---------- */

/** Writes src/components/acts/process/img/<name>.webp from RGBA bytes. */
export async function write(name, rgba, W, H, { crop, ...webp }) {
  let picture = sharp(rgba, { raw: { width: W, height: H, channels: 4 } });
  if (crop) picture = picture.extract(crop);
  const { width, height, size } = await picture.webp({ effort: 6, ...webp }).toFile(join(OUT, `${name}.webp`));
  console.log(`${name}.webp  ${width} × ${height}  ${(size / 1024).toFixed(1)} KB`);
}
