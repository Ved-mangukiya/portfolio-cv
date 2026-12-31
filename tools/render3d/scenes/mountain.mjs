/**
 * A limestone mountain, and the hall that is cut out of it, frame by frame. It has a small renderer of its own, because
 * stone does not shine: the light on it can be worked out once for every point and is then right from every side. That
 * costs a tenth of what a browser needs for the same pictures.
 *
 *   node tools/render3d/scenes/mountain.mjs --look 0,14,24 --out sheet.png     a few frames on one sheet
 *   node tools/render3d/scenes/mountain.mjs --write [--part 0/2]               the frames for the site, wide and tall
 *
 * The stone is one bent sheet (ground, cliff, slope). Each of its points knows two places: where the rough rock is and where
 * the finished front is. Block by block, from the top down, they go from the first to the second. Behind the door stands a
 * hall with daylight at its far end, and that daylight is the paper of the page.
 *
 * Units: a person is 0.42 high, the door 3.05. y = 0 is the threshold, the valley lies at -1, the cliff stands at z = 0.
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { setPriority } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const sharp = createRequire(join(ROOT, "tools/package.json"))("sharp");
setPriority(5);

const arg = (key, other) => (process.argv.includes(`--${key}`) ? process.argv[process.argv.indexOf(`--${key}`) + 1] : other);
const FRAMES = 40;
const WIDE = [1040, 650];
const TALL = [560, 760];
const SS = 2; // points across a pixel

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const soft = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- noise ---------- */
const P = new Uint8Array(512);
{
  let s = 9241;
  const rand = () => ((s = (Math.imul(s ^ (s >>> 13), 1274126177) + 0x6d2b79f5) | 0) >>> 0) / 4294967296;
  const base = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i += 1) P[i] = base[i & 255];
}
const grad = (h, x, y, z) => {
  const u = (h & 8) === 0 ? x : y;
  const v = (h & 12) === 0 ? y : (h & 13) === 12 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
};
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const fx = x - X, fy = y - Y, fz = z - Z;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), w = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  const a = P[X & 255] + (Y & 255), b = P[(X + 1) & 255] + (Y & 255);
  const aa = P[a & 255] + (Z & 255), ab = P[(a + 1) & 255] + (Z & 255), ba = P[b & 255] + (Z & 255), bb = P[(b + 1) & 255] + (Z & 255);
  return mix(
    mix(mix(grad(P[aa], fx, fy, fz), grad(P[ba], fx - 1, fy, fz), u), mix(grad(P[ab], fx, fy - 1, fz), grad(P[bb], fx - 1, fy - 1, fz), u), v),
    mix(mix(grad(P[aa + 1], fx, fy, fz - 1), grad(P[ba + 1], fx - 1, fy, fz - 1), u), mix(grad(P[ab + 1], fx, fy - 1, fz - 1), grad(P[bb + 1], fx - 1, fy - 1, fz - 1), u), v),
    w
  );
}
const fbm = (x, y, z, n) => {
  let sum = 0, a = 0.5;
  for (let i = 0; i < n; i += 1) {
    sum += a * noise(x, y, z);
    x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.3; a *= 0.5;
  }
  return sum;
};
const ridged = (x, y, z, n) => {
  let sum = 0, a = 0.55, keep = 1;
  for (let i = 0; i < n; i += 1) {
    const r = (1 - Math.abs(noise(x, y, z))) ** 2 * keep;
    sum += a * r;
    keep = clamp(r * 1.4);
    x = x * 2.1 + 5.2; y = y * 2.1 + 1.9; z = z * 2.1 + 8.4; a *= 0.5;
  }
  return sum;
};
const hash = (i, j, k) => {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Fractured rock: every cell is a block with its own height and its own tilt. Returns [height, distance to the crack]. */
function facet(x, y, z, tilt) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let f1 = 9, f2 = 9, bi = 0, bj = 0, bk = 0, bx = 0, by = 0;
  for (let i = X - 1; i <= X + 1; i += 1) for (let j = Y - 1; j <= Y + 1; j += 1) for (let k = Z - 1; k <= Z + 1; k += 1) {
    const cx = i + 0.15 + 0.7 * hash(i, j, k), cy = j + 0.15 + 0.7 * hash(k + 71, i, j), cz = k + 0.15 + 0.7 * hash(j, k + 13, i);
    const d = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2;
    if (d < f1) { f2 = f1; f1 = d; bi = i; bj = j; bk = k; bx = x - cx; by = y - cy; } else if (d < f2) f2 = d;
  }
  const h = hash(bi + 5, bj, bk + 9) - 0.5 + (hash(bi, bj + 31, bk) - 0.5) * bx * tilt * 2 + (hash(bi + 17, bj, bk) - 0.62) * by * tilt * 2;
  return [h, Math.sqrt(f2) - Math.sqrt(f1)];
}

/* ---------- the plan of the front ---------- */
const FACE = -1.15; // how deep the front lies in the cliff
const HALF = 4.6; // half its width
const DOOR = { half: 0.8, tall: 3.05 };
const COLUMNS = [-3.55, -1.72, 1.72, 3.55];
const PANEL = { half: 4.12, low: 4.95, high: 8.2 };

/** Does a point of the cliff belong to the front? Its top is straight, with a round head in the middle. */
const inFront = (x, y) => Math.abs(x) < HALF && y < (Math.abs(x) < 1.55 ? 8.55 + Math.sqrt(1.55 ** 2 - x * x) : 8.55);

/** Depth of the finished front at a point. */
function front(x, y) {
  const ax = Math.abs(x);
  // The eye over the panel: rings, like a lens.
  if (y > 8.42) {
    const r = Math.hypot(x, y - 8.62);
    if (r < 0.34) return FACE - 0.62;
    if (r < 1.3) return FACE - 0.16 + 0.1 * Math.floor(((r - 0.34) / 0.96) * 4);
    return FACE + (r < 1.42 ? 0.24 : 0);
  }
  if (y > 8.28) return FACE + 0.36;
  if (y > PANEL.low - 0.2) return ax > PANEL.half || y > PANEL.high || y < PANEL.low ? FACE + 0.13 : FACE;
  // The beam and its cornice.
  if (y > 4.58) return FACE + 0.62;
  if (y > 4.46) return FACE + 0.46;
  if (y > 3.92) return FACE + 0.3;
  if (y > 3.86) return FACE + 0.36;
  let deep = FACE - 0.42;
  for (const c of COLUMNS) {
    const d = Math.abs(x - c);
    if (y < 0.16 && d < 0.46) return FACE + 0.34;
    if (y < 0.34 && d < 0.4) return FACE + 0.28;
    if (y > 3.66 && d < 0.44) return FACE + 0.32;
    if (y > 3.5 && d < 0.37) return FACE + 0.24;
    const r = 0.315 - 0.045 * (y / 3.6);
    if (d < r) return Math.max(deep, FACE - 0.1 + Math.sqrt(r * r - d * d) - 0.02 * (0.5 + 0.5 * Math.cos(Math.asin(d / r) * 14)));
  }
  if (ax < DOOR.half + 0.3 && y < DOOR.tall + 0.32) {
    if (ax < DOOR.half && y < DOOR.tall) return FACE - 0.7;
    return ax < DOOR.half + 0.12 && y < DOOR.tall + 0.12 ? deep + 0.1 : deep + 0.2;
  }
  // Two blind niches with round heads.
  const n = Math.abs(ax - 2.635);
  if (n < 0.36 && y > 0.7 && (y < 2.3 || Math.hypot(n, y - 2.3) < 0.36)) deep -= 0.34;
  else if (n < 0.45 && y > 0.6 && (y < 2.3 || Math.hypot(n, y - 2.3) < 0.45)) deep += 0.07;
  return deep;
}

/* ---------- what happens when ---------- */
const CARVE = [0.24, 0.585];
const LETTERS = [0.6, 0.78];
const BW = 1.24, BH = 0.92;
const block = (x, y) => {
  const row = Math.floor((y + 1) / BH);
  return [row, Math.floor((x + 40 + (row & 1) * 0.62) / BW)];
};
const middle = (row, col) => (col + 0.5) * BW - 40 - (row & 1) * 0.62;
/** The moment a block comes off. The work goes from the top down and from the middle outwards. */
const moment = (x, y) => {
  const [row, col] = block(x, y);
  return CARVE[0] + (CARVE[1] - CARVE[0]) * clamp(0.9 * (1 - row / 11) + Math.abs(middle(row, col)) * 0.012 + hash(row, col, 3) * 0.07);
};

/* ---------- everything there is, in one long list of points ---------- */
const MAX = 460000;
const pos = new Float32Array(MAX * 3), nor = new Float32Array(MAX * 3), alb = new Float32Array(MAX * 3), lit = new Float32Array(MAX * 3), uv = new Float32Array(MAX * 2);
const kind = new Uint8Array(MAX); // 0 stone, 1 far ridge, 10+n picture n, which shines by itself
let points = 0;
const groups = [];
const group = (index, from, to, extra) => {
  const g = { index: Uint32Array.from(index), from, to, on: true, ...extra };
  groups.push(g);
  return g;
};

/* the sheet */
const xs = [];
for (let x = 0; x <= 5.35; x += 0.036) xs.push(x);
for (let x = 5.4, d = 0.05; x < 36; d *= 1.036) xs.push((x += d));
const cols = [...xs.slice(1).reverse().map((x) => -x), ...xs];
const rows = [];
{
  const far = [];
  for (let z = 3.2, d = 0.06; z < 46; d *= 1.09) far.push(["ground", (z += d)]);
  rows.push(...far.reverse());
}
for (let z = 3.2; z > 0.001; z -= 0.045) rows.push(["ground", z]);
for (let y = -1; y <= 10.6; y += 0.038) rows.push(["cliff", y]);
for (let w = 0.006, d = 0.006; w < 1; d *= 1.022) rows.push(["slope", Math.min(1, (w += d))]);
const NX = cols.length, NY = rows.length, SHEET = NX * NY;
points = SHEET;
const rough = new Float32Array(SHEET * 3), done = new Float32Array(SHEET * 3), old = new Float32Array(SHEET * 3), cut = new Float32Array(SHEET * 3);
const when = new Float32Array(SHEET).fill(9);
const peak = (x) => 9.4 * Math.exp(-(((x + 2) / 9) ** 2)) + 6 * Math.exp(-(((x - 17) / 7) ** 2)) + 6.6 * Math.exp(-(((x + 20) / 8) ** 2));

for (let j = 0, i = 0, run = 0; j < NY; j += 1) {
  const [part, at] = rows[j];
  if (j) run += part === "slope" ? 0.14 : Math.min(1.5, Math.abs(at - rows[j - 1][1]) || 0.04);
  for (let k = 0; k < NX; k += 1, i += 1) {
    const x = cols[k], ax = Math.abs(x), wide = soft(6, 26, ax);
    const high = 10.6 - 4.6 * wide + 1.5 * noise(x * 0.16, 3.1, 0) * soft(5.5, 9, ax);
    const back = -6.5 * wide - 1.2 * soft(5, 8, ax) * (0.5 + noise(x * 0.2, 9.4, 2));
    let by, bz, dy = 0, dz = 0, crack = 1, bed = 0;
    if (part === "ground") {
      by = -1; bz = at + back * soft(9, 0, at);
      const foot = Math.exp(-at / 2.1), path = soft(0.9, 3.2, ax);
      dy = foot * (0.5 + 1.1 * ridged(x * 0.35, 0, bz * 0.35, 3)) * mix(0.35, 1, path) + 0.34 * fbm(x * 0.33, 1, bz * 0.33, 4) * mix(0.25, 1, path) + 0.03;
      const [h, c] = facet(x * 1.5, 4, bz * 1.5, 0.3);
      dy += (h + 0.4) * 0.24 * foot * path;
      crack = mix(1, c, foot);
      bed = 0.4 + 0.4 * noise(x * 0.4, 7, bz * 0.4);
    } else {
      if (part === "cliff") {
        by = -1 + clamp((at + 1) / 11.6) * (high + 1);
        bz = back - 0.05 * (by + 1);
      } else {
        by = high + peak(x) * (1 - (1 - at) ** 1.7);
        bz = back - 0.58 - 15 * at;
      }
      const slope = part === "slope" ? soft(0, 0.22, at) : 0;
      const warp = 0.9 * noise(x * 0.13, by * 0.1, bz * 0.13);
      const big = ridged(x * 0.13 + 3, by * 0.1, bz * 0.13, 4) - 0.55;
      const [fa, ca] = facet(x * 0.42 + warp * 0.3, by * 0.72 + warp, bz * 0.42, 0.55);
      const [fb, cb] = facet(x * 1.25, by * 2.1 + warp * 2, bz * 1.25, 0.6);
      bed = (by * 0.62 + warp * 1.5 + 60) % 1;
      const ledge = 0.24 * (soft(0, 0.14, bed) - soft(0.72, 1, bed));
      const push = big * mix(1.15, 4.4, slope) + fa * mix(0.95, 1.5, slope) + fb * 0.34 + ledge + fbm(x * 2.6, by * 3.2, bz * 2.6, 3) * 0.13 + 0.35;
      dz = push * mix(1, 0.55, slope);
      dy = push * mix(0, 0.85, slope);
      crack = Math.min(soft(0, 0.13, ca), 0.45 + 0.55 * soft(0, 0.16, cb));
    }
    const o = i * 3;
    rough[o] = done[o] = x; rough[o + 1] = done[o + 1] = by + dy; rough[o + 2] = done[o + 2] = bz + dz;
    uv[i * 2] = x / 3.4; uv[i * 2 + 1] = run / 3.4;
    // Weathered stone: warm grey, rust along the beds, dark in the cracks.
    const age = 0.5 + 0.5 * noise(x * 0.23, by * 0.3, 5), rust = soft(0.62, 0.95, bed) * 0.5 + 0.35 * soft(0.1, 0.5, noise(x * 0.5, by * 1.6, 8));
    const lum = mix(0.5, 0.68, age) * mix(0.45, 1, crack);
    old[o] = cut[o] = lum * mix(1, 1.05, rust); old[o + 1] = cut[o + 1] = lum * mix(0.92, 0.82, rust); old[o + 2] = cut[o + 2] = lum * mix(0.8, 0.6, rust);
    const vein = 0.965 + 0.05 * noise(x * 0.5, at * 2.4, 3) + 0.03 * noise(x * 2, at * 9, 1);
    if (part === "cliff" && at < 10.55) {
      if (inFront(x, at)) {
        when[i] = moment(x, Math.max(at, -0.4));
        const wall = front(x, Math.max(at, 0.02));
        if (at < 0) {
          const q = at + 1;
          done[o + 1] = q < 0.5 ? -1 + 2 * q : 0;
          done[o + 2] = q < 0.5 ? 0.02 : wall * (2 * q - 1);
        } else { done[o + 1] = at; done[o + 2] = wall; }
        const low = mix(1, 0.88, soft(FACE, FACE - 0.6, wall));
        cut[o] = 0.8 * vein * low; cut[o + 1] = 0.725 * vein * low; cut[o + 2] = 0.605 * vein * low;
      } else {
        // The rock around the front is dressed: it comes down to a clean edge.
        const gap = Math.max(ax - HALF, 0) + (ax < 1.55 ? Math.max(0, Math.hypot(x, at - 8.55) - 1.55) : Math.max(0, at - 8.55));
        if (gap < 1.1) {
          when[i] = moment(clamp(x, -HALF + 0.1, HALF - 0.1), Math.min(at, 8.4)) - 0.006;
          const free = soft(0, 1.1, gap);
          done[o + 2] = mix(0.16, rough[o + 2], free);
          for (const [n, c] of [0.8, 0.725, 0.605].entries()) cut[o + n] = mix(c * vein * 0.9, old[o + n], soft(0.1, 0.9, gap));
        }
      }
    } else if (part === "ground" && at < 3.2 && ax < 3.5) {
      when[i] = CARVE[1] - 0.05 + at * 0.012 + hash(Math.floor(x * 1.2 + 40), Math.floor(at * 2), 4) * 0.02;
      const steps = 7, deep = 2.5, n = clamp(Math.ceil((deep - at) / (deep / steps)), 0, steps);
      done[o + 1] = ax < 3.15 ? -1 + n / steps : at < deep + 0.2 ? -0.62 : -1; done[o + 2] = at;
      const w = n || ax >= 3.15 ? 0.97 : 0.86;
      cut[o] = 0.8 * vein * w; cut[o + 1] = 0.725 * vein * w; cut[o + 2] = 0.605 * vein * w;
    }
  }
}
const inDoor = (i) => when[i] < 9 && Math.abs(done[i * 3]) < DOOR.half - 0.01 && done[i * 3 + 1] > -0.001 && done[i * 3 + 1] < DOOR.tall - 0.01 && done[i * 3 + 2] < FACE - 0.5;
const whole = [], open = [], coarseWhole = [], coarseOpen = [];
for (let j = 0; j < NY - 1; j += 1) for (let k = 0; k < NX - 1; k += 1) {
  const a = j * NX + k, b = a + 1, c = a + NX, d = c + 1;
  const hole = inDoor(a) && inDoor(b) && inDoor(c) && inDoor(d);
  whole.push(a, b, c, b, d, c);
  if (!hole) open.push(a, b, c, b, d, c);
  if (j % 2 === 0 && k % 2 === 0 && j < NY - 2 && k < NX - 2) {
    const e = a + 2, f = a + 2 * NX, g = f + 2;
    coarseWhole.push(a, e, f, e, g, f);
    if (!hole) coarseOpen.push(a, e, f, e, g, f);
  }
}
const INDEX = { whole: Uint32Array.from(whole), open: Uint32Array.from(open), coarseWhole: Uint32Array.from(coarseWhole), coarseOpen: Uint32Array.from(coarseOpen) };
const sheet = group([], 0, SHEET);

/** Small round things: a lump of stone, a person. Adds one and returns its group. */
function lump(nu, nv, shape, colour) {
  const from = points, index = [];
  for (let j = 0; j <= nv; j += 1) for (let k = 0; k <= nu; k += 1) {
    const [x, y, z] = shape((k / nu) * Math.PI * 2, (j / nv) * Math.PI);
    pos.set([x, y, z], points * 3);
    alb.set(colour, points * 3);
    uv.set([x, y + z], points * 2);
    points += 1;
  }
  for (let j = 0; j < nv; j += 1) for (let k = 0; k < nu; k += 1) {
    const a = from + j * (nu + 1) + k;
    index.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1);
  }
  const g = group(index, from, points);
  g.shape = pos.slice(from * 3, points * 3);
  return g;
}

/** A broken block: a box with its corners pulled out of place. Every side has its own points, so the edges stay sharp. */
function rubble(size, seed) {
  const corner = Array.from({ length: 8 }, (_, i) => [i & 1, (i >> 1) & 1, i >> 2].map((v, n) => (v - 0.5) * [1.06, 0.78, 0.9][n] * size * (0.72 + 0.5 * hash(i, Math.floor(seed * 7), n + 5))));
  const from = points, index = [], cells = 3;
  for (const [p0, p1, p2, p3] of [[4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 2, 6], [5, 1, 7, 3], [6, 7, 2, 3], [0, 1, 4, 5]]) {
    const first = points;
    for (let j = 0; j <= cells; j += 1) for (let k = 0; k <= cells; k += 1) {
      const u = k / cells, v = j / cells, at = [0, 1, 2].map((n) => mix(mix(corner[p0][n], corner[p1][n], u), mix(corner[p2][n], corner[p3][n], u), v));
      const rough2 = 1 + 0.22 * noise(at[0] * 3 + seed, at[1] * 3, at[2] * 3);
      pos.set(at.map((c) => c * rough2), points * 3);
      alb.set([0.7, 0.62, 0.5], points * 3);
      uv.set([at[0] * 0.5 + at[2] * 0.4 + seed, at[1] * 0.5 + at[2] * 0.2], points * 2);
      points += 1;
      if (j < cells && k < cells) { const a = first + j * (cells + 1) + k; index.push(a, a + 1, a + cells + 1, a + 1, a + cells + 2, a + cells + 1); }
    }
  }
  const g = group(index, from, points);
  g.shape = pos.slice(from * 3, points * 3);
  return g;
}

/* blocks on their way down */
const loose = [];
{
  const seen = new Map();
  for (let y = -0.5; y < 10; y += 0.46) for (let x = -HALF + 0.3; x < HALF; x += 0.62) {
    if (!inFront(x, y)) continue;
    const [row, col] = block(x, y);
    if (!seen.has(`${row}:${col}`)) seen.set(`${row}:${col}`, { x: middle(row, col), y: (row + 0.5) * BH - 1, when: moment(x, Math.max(y, -0.4)), r: hash(row, col, 8), q: hash(col, row, 21) });
  }
  loose.push(...seen.values());
  for (const b of loose) {
    b.parts = [0, 1, 2].map((n) => {
      const s = [1, 0.46, 0.3][n];
      const g = rubble(s, b.r * 97 + n * 13 + b.q * 31);
      g.on = false;
      return g;
    });
  }
}
/* somebody came to look: without a person nobody knows how big a door is */
const visitor = lump(10, 14, (u, v) => {
  const h = 0.5 + Math.cos(v) / 2; // 1 at the head, 0 at the feet
  const r = h > 0.86 ? 0.036 * Math.sin(((1 - h) / 0.14) * Math.PI) ** 0.5 : h > 0.82 ? 0.018 : mix(0.075, 0.055, h) * (h < 0.02 ? 0.4 : 1);
  return [Math.cos(u) * r, h * 0.46, Math.sin(u) * r * 0.8];
}, [0.12, 0.085, 0.06]);

/* the ridges behind it, and the ones behind those */
const ridges = [[-31, 14, 2], [-52, 20, 5], [-78, 27, 9]].map(([z, tall, seed]) => {
  const from = points, nx = 300, nz = 34, index = [];
  for (let j = 0; j <= nz; j += 1) for (let k = 0; k <= nx; k += 1) {
    const x = (k / nx - 0.5) * 190, d = (0.5 - j / nz) * 26;
    const body = Math.max(0, 1 - Math.abs(d) / 13);
    const h = tall * body ** 0.9 * (0.28 + 0.95 * ridged(x * 0.028 + seed, seed, d * 0.05, 5)) + 0.8 * fbm(x * 0.3, seed, d * 0.3, 3) * body;
    pos.set([x, h - 2.4, z + d], points * 3);
    const l = 0.6 * (0.9 + 0.2 * noise(x * 0.1, h * 0.6, seed));
    alb.set([l, l * 0.92, l * 0.8], points * 3);
    uv.set([x / 9, h / 9], points * 2);
    kind[points] = 1;
    points += 1;
    if (j < nz && k < nx) { const a = from + j * (nx + 1) + k; index.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  }
  return group(index, from, points);
});

/* the hall */
const IN = FACE - 0.9, END = -15.5, GATE = { half: 1.25, tall: 3.3 };
const hall = [], posts = [], prints = [];
/** One side of a box, cut into small squares, because the light is worked out at their corners. */
function wall(origin, u, v, normal, colour = [0.62, 0.55, 0.44], size = 0.16) {
  const lu = Math.hypot(...u), lv = Math.hypot(...v), nu = Math.max(1, Math.ceil(lu / size)), nv = Math.max(1, Math.ceil(lv / size));
  const from = points, index = [];
  for (let j = 0; j <= nv; j += 1) for (let k = 0; k <= nu; k += 1) {
    for (let n = 0; n < 3; n += 1) pos[points * 3 + n] = origin[n] + (u[n] * k) / nu + (v[n] * j) / nv;
    nor.set(normal, points * 3);
    alb.set(colour, points * 3);
    uv.set([(k / nu) * lu * 0.3 + origin[0], (j / nv) * lv * 0.3 + origin[2]], points * 2);
    points += 1;
    if (j < nv && k < nu) { const a = from + j * (nu + 1) + k; index.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
  }
  const g = group(index, from, points);
  hall.push(g);
  return g;
}
{
  const L = END - IN, W = 2.85, H = 4.3, bright = [0.9, 0.86, 0.78];
  wall([-W, 0, IN], [2 * W, 0, 0], [0, 0, L], [0, 1, 0], [0.56, 0.5, 0.41], 0.14);
  wall([-DOOR.half, -0.004, FACE - 0.45], [2 * DOOR.half, 0, 0], [0, 0, IN - FACE + 0.45], [0, 1, 0], [0.56, 0.5, 0.41], 0.1);
  wall([-W, H, IN], [2 * W, 0, 0], [0, 0, L], [0, -1, 0], undefined, 0.3);
  wall([-W, 0, IN], [0, 0, L], [0, H, 0], [1, 0, 0]);
  wall([W, 0, IN], [0, 0, L], [0, H, 0], [-1, 0, 0]);
  // The wall with the far door in it, and the thickness of that wall.
  wall([-W, 0, END], [W - GATE.half, 0, 0], [0, H, 0], [0, 0, 1]);
  wall([GATE.half, 0, END], [W - GATE.half, 0, 0], [0, H, 0], [0, 0, 1]);
  wall([-GATE.half, GATE.tall, END], [2 * GATE.half, 0, 0], [0, H - GATE.tall, 0], [0, 0, 1]);
  wall([-GATE.half, 0, END], [0, 0, -0.7], [0, GATE.tall, 0], [1, 0, 0], bright);
  wall([GATE.half, 0, END], [0, 0, -0.7], [0, GATE.tall, 0], [-1, 0, 0], bright);
  wall([-GATE.half, GATE.tall, END], [2 * GATE.half, 0, 0], [0, 0, -0.7], [0, -1, 0], bright);
  wall([-GATE.half, 0, END], [2 * GATE.half, 0, 0], [0, 0, -0.7], [0, 1, 0], bright);
  // The thickness of the front door.
  wall([-DOOR.half, 0, FACE - 0.4], [0, 0, IN - FACE + 0.4], [0, DOOR.tall, 0], [1, 0, 0]);
  wall([-DOOR.half, DOOR.tall, FACE - 0.4], [2 * DOOR.half, 0, 0], [0, 0, IN - FACE + 0.4], [0, -1, 0]);
  // The inner side of the front wall, so nobody looks past the door into the stone.
  wall([-W, 0, IN], [W - DOOR.half, 0, 0], [0, H, 0], [0, 0, -1], undefined, 0.4);
  wall([DOOR.half, 0, IN], [W - DOOR.half, 0, 0], [0, H, 0], [0, 0, -1], undefined, 0.4);
  wall([-DOOR.half, DOOR.tall, IN], [2 * DOOR.half, 0, 0], [0, H - DOOR.tall, 0], [0, 0, -1], undefined, 0.4);
  wall([DOOR.half, 0, FACE - 0.4], [0, 0, IN - FACE + 0.4], [0, DOOR.tall, 0], [-1, 0, 0]);
  const box = (x, y, z, w, h, d, size) => {
    const a = x - w / 2, b = x + w / 2, f = z + d / 2, r = z - d / 2;
    wall([a, y, f], [w, 0, 0], [0, h, 0], [0, 0, 1], undefined, size);
    wall([a, y, r], [w, 0, 0], [0, h, 0], [0, 0, -1], undefined, size);
    wall([a, y, r], [0, 0, d], [0, h, 0], [-1, 0, 0], undefined, size);
    wall([b, y, r], [0, 0, d], [0, h, 0], [1, 0, 0], undefined, size);
    if (y > 1) wall([a, y, r], [w, 0, 0], [0, 0, d], [0, -1, 0], undefined, size);
    else wall([a, y + h, r], [w, 0, 0], [0, 0, d], [0, 1, 0], undefined, size);
  };
  for (let n = 0; n < 6; n += 1) for (const side of [-1, 1]) {
    const z = IN - 1.9 - n * 2.15;
    box(side * 2.02, 0.24, z - 1.07, 0.46, 3.4, 0.46, 0.13);
    box(side * 2.02, 0, z - 1.07, 0.66, 0.24, 0.66, 0.12);
    box(side * 2.02, 3.64, z - 1.07, 0.66, 0.66, 0.66, 0.17);
    posts.push([side * 2.02 - 0.23, 0, z - 1.3, side * 2.02 + 0.23, 4.3, z - 0.84]);
    prints.push({ side, z, n: n * 2 + (side > 0 ? 1 : 0) });
  }
}
const PICTURES = ["ignis-cinema-poster", "midnight-comic-issue", "nocturne-vinyl-sleeve", "surat-sticker-sheet", "orbit-nasa-poster", "kaveri-spice-tins"];
const pictures = await Promise.all(PICTURES.map(async (name) => {
  const { data, info } = await sharp(join(ROOT, `public/portfolio/posts/${name}-600.webp`)).resize(160).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}));
for (const print of prints) {
  const img = pictures[print.n % 6], ratio = img.w / img.h, wide = ratio > 1 ? 1.12 : 0.86, tall = wide / ratio;
  Object.assign(print, { x: print.side * 1.36, y: 1.85, tall, wide });
  // Turned a little towards the middle of the hall. A brass frame, then the picture, which carries its own lamp.
  const turn = -print.side * 0.42, c = Math.cos(turn), s = Math.sin(turn), out = [s, 0, c];
  const sheetOf = (w, h, off, colour) => wall([print.x - (c * w) / 2 + s * off, print.y - h / 2, print.z + (s * w) / 2 + c * off], [c * w, 0, -s * w], [0, h, 0], out, colour, 9);
  sheetOf(wide + 0.1, tall + 0.1, 0, [0.62, 0.43, 0.2]);
  const g = sheetOf(wide, tall, 0.02, [1, 1, 1]);
  [[0, 1], [1, 1], [0, 0], [1, 0]].forEach((v, i) => uv.set(v, (g.from + i) * 2));
  kind.fill(10 + (print.n % 6), g.from, g.to);
  // Two thin cords up to the ceiling.
  for (const e of [-0.42, 0.42]) wall([print.x + c * wide * e - 0.008, print.y + tall / 2, print.z - s * wide * e], [0.016, 0, 0], [0, 4.3 - print.y - tall / 2, 0], [0, 0, 1], [0.3, 0.24, 0.16], 9);
}
// The two leaves of the far door. They slide into the wall once somebody has come in.
const leaves = [-1, 1].map((side) => {
  const g = wall([side < 0 ? -GATE.half - 0.02 : 0.006, 0, END - 0.3], [GATE.half + 0.014, 0, 0], [0, GATE.tall + 0.02, 0], [0, 0, 1], [0.34, 0.25, 0.16], 0.2);
  return Object.assign(g, { side, shape: pos.slice(g.from * 3, g.to * 3) });
});

/** Normals of everything that has a shape of its own. */
function normals(index, from, to) {
  nor.fill(0, from * 3, to * 3);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    nor[a] += x; nor[a + 1] += y; nor[a + 2] += z; nor[b] += x; nor[b + 1] += y; nor[b + 2] += z; nor[c] += x; nor[c + 1] += y; nor[c + 2] += z;
  }
  for (let o = from * 3; o < to * 3; o += 3) { const s = 1 / (Math.sqrt(nor[o] ** 2 + nor[o + 1] ** 2 + nor[o + 2] ** 2) || 1); nor[o] *= s; nor[o + 1] *= s; nor[o + 2] *= s; }
}
ridges.forEach((g) => normals(g.index, g.from, g.to));

/* ---------- light ---------- */
const unit = (v) => { const s = 1 / Math.hypot(...v); return v.map((n) => n * s); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const SUN = unit([-0.92, 0.66, 0.86]);
const SUNLIGHT = [2.75, 2.12, 1.38];
const SKYLIGHT = [0.8, 0.84, 0.92];
const halton = (i, base) => { let f = 1, r = 0; for (let n = i + 1; n > 0; n = Math.floor(n / base)) r += (n % base) * (f /= base); return r; };
const U = new Float32Array(MAX), V = new Float32Array(MAX), D = new Float32Array(MAX);

/** Seen from the light, what is in front? Then every point asks whether that is itself. */
function shine(dir, size, reach, centre, lists, from, to, colour, power) {
  const side = unit(cross(Math.abs(dir[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], dir)), up = cross(dir, side), s = size / (2 * reach);
  const near = new Float32Array(size * size).fill(-1e9);
  for (let i = from, o = from * 3; i < to; i += 1, o += 3) {
    const x = pos[o] - centre[0], y = pos[o + 1] - centre[1], z = pos[o + 2] - centre[2];
    U[i] = (x * side[0] + y * side[1] + z * side[2] + reach) * s;
    V[i] = (x * up[0] + y * up[1] + z * up[2] + reach) * s;
    D[i] = x * dir[0] + y * dir[1] + z * dir[2];
  }
  for (const list of lists) for (let i = 0; i < list.length; i += 3) {
    const a = list[i], b = list[i + 1], c = list[i + 2];
    const ax = U[a], ay = V[a], bx = U[b], by = V[b], cx = U[c], cy = V[c];
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(size - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    if (x0 > x1) continue;
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(size - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    if (y0 > y1) continue;
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (!area) continue;
    const inv = 1 / area, da = D[a], db = D[b], dc = D[c];
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv, w2 = 1 - w0 - w1;
      if (w0 < -0.001 || w1 < -0.001 || w2 < -0.001) continue;
      const d = w0 * da + w1 * db + w2 * dc;
      if (d > near[y * size + x]) near[y * size + x] = d;
    }
  }
  const lift = 0.05, give = 1.2 / s + 0.015;
  for (let i = from, o = from * 3; i < to; i += 1, o += 3) {
    const face = nor[o] * dir[0] + nor[o + 1] * dir[1] + nor[o + 2] * dir[2];
    if (face <= 0) continue;
    const x = Math.floor(U[i] + (nor[o] * side[0] + nor[o + 1] * side[1] + nor[o + 2] * side[2]) * lift * s), y = Math.floor(V[i] + (nor[o] * up[0] + nor[o + 1] * up[1] + nor[o + 2] * up[2]) * lift * s);
    if (x >= 0 && y >= 0 && x < size && y < size && near[y * size + x] > D[i] + face * lift + give) continue;
    const e = face * power;
    lit[o] += e * colour[0]; lit[o + 1] += e * colour[1]; lit[o + 2] += e * colour[2];
  }
}
/** `calm`: nothing moves in this light, so it is used for many frames and may take longer. */
function daylight(lists, coarse, from, to, reach, centre, size, calm) {
  for (let o = from * 3; o < to * 3; o += 3) { lit[o] = 0.13; lit[o + 1] = 0.1; lit[o + 2] = 0.066; }
  const suns = calm ? 9 : 5, skies = calm ? 34 : 16;
  const side = unit(cross([0, 1, 0], SUN)), up = cross(SUN, side);
  for (let n = 0; n < suns; n += 1) {
    const r = 0.036 * Math.sqrt(halton(n, 2)), a = halton(n, 3) * Math.PI * 2;
    shine(unit(SUN.map((v, k) => v + side[k] * r * Math.cos(a) + up[k] * r * Math.sin(a))), size, reach, centre, lists, from, to, SUNLIGHT, 1 / suns);
  }
  for (let n = 0; n < skies; n += 1) {
    const y = halton(n, 2), a = halton(n, 3) * Math.PI * 2, r = Math.sqrt(1 - y * y);
    shine([r * Math.cos(a), y, r * Math.sin(a)], size >> 1, reach, centre, coarse, from, to, SKYLIGHT, 2 / skies);
  }
}
const start = Date.now();
const say = (...words) => console.log(`${((Date.now() - start) / 1000).toFixed(1)}s`, ...words);
daylight(ridges.map((g) => g.index), ridges.map((g) => g.index), ridges[0].from, ridges.at(-1).to, 100, [0, 6, -45], 1024, true);

/* In the hall there is only the daylight at the end and the lamps over the pictures. Pillars stand in the way of both. */
const lampLight = new Float32Array(MAX * 3), doorLight = new Float32Array(MAX * 3);
{
  const blocked = (a, b) => posts.some((p) => {
    let t0 = 0.02, t1 = 0.98;
    for (let n = 0; n < 3; n += 1) {
      const d = b[n] - a[n] || 1e-9, u = (p[n] - a[n]) / d, v = (p[n + 3] - a[n]) / d;
      t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    }
    return t0 < t1;
  });
  const lamps = [];
  for (const [gx, gy] of [[-0.8, 0.6], [0.8, 0.6], [-0.8, 2.7], [0.8, 2.7], [0, 1.6]]) lamps.push({ at: [gx, gy, END - 0.9], to: [0, 0, 1], power: [4.4, 3.9, 3.1] });
  for (const p of prints) lamps.push({ at: [p.x, p.y, p.z + 0.3], to: [-p.side * 0.42, 0, 0.9], power: [0.62, 0.42, 0.21], print: p });
  for (const p of prints) lamps.push({ at: [p.x, p.y - p.tall / 2 - 0.1, p.z + 0.12], to: [0, -1, 0], power: [0.5, 0.33, 0.16], print: p });
  for (const g of hall) for (let i = g.from, o = g.from * 3; i < g.to; i += 1, o += 3) {
    lampLight[o] = 0.014; lampLight[o + 1] = 0.012; lampLight[o + 2] = 0.011;
    const a = [pos[o] + nor[o] * 0.01, pos[o + 1] + nor[o + 1] * 0.01, pos[o + 2] + nor[o + 2] * 0.01];
    for (const lamp of lamps) {
      const d = [lamp.at[0] - a[0], lamp.at[1] - a[1], lamp.at[2] - a[2]], r2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
      if (lamp.print && r2 > 14) continue;
      const r = Math.sqrt(r2), face = (d[0] * nor[o] + d[1] * nor[o + 1] + d[2] * nor[o + 2]) / r;
      if (face <= 0) continue;
      const out = Math.max(lamp.print ? 0.15 : 0, -(d[0] * lamp.to[0] + d[1] * lamp.to[1] + d[2] * lamp.to[2]) / r);
      if (!out || blocked(a, lamp.at)) continue;
      const k = (face * out) / (r2 + (lamp.print ? 0.15 : 1.6)), into = lamp.print ? lampLight : doorLight;
      into[o] += lamp.power[0] * k; into[o + 1] += lamp.power[1] * k; into[o + 2] += lamp.power[2] * k;
    }
  }
}
say("stone ready,", points, "points");

/* ---------- the letters ---------- */
/** How far every point of a letter is from its edge: a chisel goes deepest in the middle of a stroke. */
async function inscription(top, height, wide, centre) {
  const W = 1640;
  const ink = await sharp(join(HERE, "mountain-letters.png")).extract({ left: 0, top, width: W, height }).greyscale().raw().toBuffer();
  const d = new Float64Array(W * height);
  for (let i = 0; i < d.length; i += 1) d[i] = ink[i] > 127 ? 1e9 : 0;
  const line = (f, n) => {
    const v = new Int32Array(n), z = new Float64Array(n + 1), out = new Float64Array(n);
    let k = 0;
    z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q += 1) {
      let s;
      while ((s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k])) <= z[k]) k -= 1;
      v[(k += 1)] = q; z[k] = s; z[k + 1] = Infinity;
    }
    for (let q = 0, j = 0; q < n; q += 1) { while (z[j + 1] < q) j += 1; out[q] = (q - v[j]) ** 2 + f[v[j]]; }
    return out;
  };
  for (let x = 0; x < W; x += 1) { const f = new Float64Array(height); for (let y = 0; y < height; y += 1) f[y] = d[y * W + x]; const o = line(f, height); for (let y = 0; y < height; y += 1) d[y * W + x] = o[y]; }
  for (let y = 0; y < height; y += 1) d.set(line(d.slice(y * W, (y + 1) * W), W), y * W);
  let most = 0;
  for (let i = 0; i < d.length; i += 1) { d[i] = Math.sqrt(d[i]); most = Math.max(most, d[i]); }
  return { d: Float32Array.from(d), W, H: height, most: Math.min(most, 46), scale: W / wide, centre, cut: 0 };
}
const latin = await inscription(0, 640, 7.5, [0, (PANEL.low + PANEL.high) / 2, FACE]);
const local = await inscription(640, 240, 3.4, [0, 4.19, FACE + 0.3]);

/* ---------- the grain of the stone, tiling ---------- */
const N = 512;
const grain = new Float32Array(N * N);
for (const [f, a, seed] of [[9, 0.2, 1], [23, 0.22, 2], [61, 0.26, 3], [151, 0.32, 4]]) {
  const grid = Float32Array.from({ length: f * f }, (_, i) => hash(i, seed, 11));
  const g = (i, j) => grid[(j % f) * f + (i % f)];
  for (let y = 0, i = 0; y < N; y += 1) for (let x = 0; x < N; x += 1, i += 1) {
    const u = (x / N) * f, v = (y / N) * f, X = Math.floor(u), Y = Math.floor(v), p = u - X, q = v - Y, s = p * p * (3 - 2 * p), t = q * q * (3 - 2 * q);
    grain[i] += a * mix(mix(g(X, Y), g(X + 1, Y), s), mix(g(X, Y + 1), g(X + 1, Y + 1), s), t);
  }
}
const grit = (u, v) => {
  const x = (((u * N) % N) + N) % N, y = (((v * N) % N) + N) % N, X = Math.floor(x) % N, Y = Math.floor(y) % N, p = x - Math.floor(x), q = y - Math.floor(y), X1 = (X + 1) % N, Y1 = (Y + 1) % N;
  return mix(mix(grain[Y * N + X], grain[Y * N + X1], p), mix(grain[Y1 * N + X], grain[Y1 * N + X1], p), q);
};

/* ---------- a frame ---------- */
const PATH = [
  [0, -11, 7.5, 46, 0.5, 8.2, 0],
  [0.25, -7, 3.2, 27, 0, 5.0, -1],
  [0.6, -4.4, 2.0, 21, 0, 4.75, -1],
  [0.8, -1.4, 2.2, 18.6, 0, 5.15, -1],
  [0.87, -0.1, 1.55, 7.8, 0, 2.0, -3],
  [0.92, 0, 1.45, 0.4, 0, 1.75, -9],
  [1, 0, 1.6, -13.9, 0, 1.6, -24],
];
const track = (at, n) => {
  let i = 0;
  while (i < PATH.length - 2 && at > PATH[i + 1][0]) i += 1;
  const a = PATH[i], b = PATH[i + 1], before = PATH[Math.max(0, i - 1)], after = PATH[Math.min(PATH.length - 1, i + 2)];
  const h = b[0] - a[0], t = clamp((at - a[0]) / h), t2 = t * t, t3 = t2 * t;
  const ma = i ? (b[n] - before[n]) / (b[0] - before[0]) : 0, mb = i < PATH.length - 2 ? (after[n] - a[n]) / (after[0] - a[0]) : (b[n] - a[n]) / h;
  return (2 * t3 - 3 * t2 + 1) * a[n] + (t3 - 2 * t2 + t) * h * ma + (-2 * t3 + 3 * t2) * b[n] + (t3 - t2) * h * mb;
};
/** The colour that comes out of the tone curve as the rag paper of the page. */
const AIR = [0xe4, 0xe0, 0xd6].map((v) => {
  const l = ((v / 255 + 0.055) / 1.055) ** 2.4, a = 2.51 - 2.43 * l, b = 0.03 - 0.59 * l;
  return (-b + Math.sqrt(b * b + 4 * a * 0.14 * l)) / (2 * a);
});
const film = (x) => {
  const k = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
  return 255 * (k > 0.0031308 ? 1.055 * k ** (1 / 2.4) - 0.055 : k * 12.92);
};

let built = null;
function shape(at) {
  const state = clamp(at, CARVE[0] - 0.02, CARVE[1] + 0.14);
  if (state === built) return;
  built = state;
  for (let i = 0, o = 0; i < SHEET; i += 1, o += 3) {
    const m = when[i] > 8 ? 0 : soft(when[i] - 0.004, when[i] + 0.012, state);
    for (let n = 0; n < 3; n += 1) { pos[o + n] = rough[o + n] + (done[o + n] - rough[o + n]) * m; alb[o + n] = old[o + n] + (cut[o + n] - old[o + n]) * m; }
  }
  const through = state > moment(0, 0.4) + 0.012;
  sheet.index = through ? INDEX.open : INDEX.whole;
  normals(INDEX.whole, 0, SHEET);
  for (const b of loose) b.parts.forEach((g, n) => {
    const t = (state - b.when - n * 0.012) / 0.075;
    g.on = t > -0.05 && t < 1.25;
    if (!g.on) return;
    const fall = Math.max(0, t), size = clamp((1.25 - t) * 6), s = [1, 0.46, 0.3][n];
    const x = b.x + (b.r - 0.5) * (0.3 + 1.6 * fall) + (n - 1) * 0.34, y = Math.max(-0.86 + 0.34 * s, b.y + (n ? 0.2 * (n - 1.5) : 0) - 15 * fall * fall), z = 0.35 + (1.1 + 1.6 * b.q + n * 0.5) * fall;
    const p = fall * (2 + b.r * 3), q = fall * (b.q - 0.5) * 4 + n, cp = Math.cos(p), sp = Math.sin(p), cq = Math.cos(q), sq = Math.sin(q);
    for (let i = 0; i < g.shape.length; i += 3) {
      const u = g.shape[i] * size, v = g.shape[i + 1] * size, w = g.shape[i + 2] * size, v2 = v * cp - w * sp, w2 = v * sp + w * cp;
      pos[g.from * 3 + i] = x + u * cq + w2 * sq; pos[g.from * 3 + i + 1] = y + v2; pos[g.from * 3 + i + 2] = z - u * sq + w2 * cq;
    }
    normals(g.index, g.from, g.to);
  });
  const extra = loose.flatMap((b) => b.parts.filter((g) => g.on).map((g) => g.index));
  daylight([sheet.index, visitor.index, ...extra], [through ? INDEX.coarseOpen : INDEX.coarseWhole, ...extra], 0, visitor.to, 17, [0, 4.2, 0], 1408, !extra.length);
}
// Somebody stands in the valley and looks up.
for (let i = 0; i < visitor.shape.length; i += 3) { pos[visitor.from * 3 + i] = 2.3 + visitor.shape[i]; pos[visitor.from * 3 + i + 1] = -0.96 + visitor.shape[i + 1]; pos[visitor.from * 3 + i + 2] = 3.7 + visitor.shape[i + 2]; }
normals(visitor.index, visitor.from, visitor.to);

const WW = WIDE[0] * SS, HH = WIDE[1] * SS;
const sx = new Float32Array(MAX), sy = new Float32Array(MAX), iw = new Float32Array(MAX);
const deep = new Float32Array(WW * HH), which = new Int32Array(WW * HH), owner = new Uint16Array(WW * HH);
const picture = new Float32Array(WIDE[0] * WIDE[1] * 3), distance = new Float32Array(WIDE[0] * WIDE[1]);

function frame(at) {
  shape(at);
  const inside = soft(0.865, 0.915, at);
  // Nobody sees the hall before the door is there. Its far door opens when you are nearly through the first one.
  const gate = soft(0.872, 0.955, at);
  for (const leaf of leaves) for (let i = 0; i < leaf.shape.length; i += 3) pos[leaf.from * 3 + i] = leaf.shape[i] + leaf.side * gate * (GATE.half + 0.05);
  for (const g of hall) {
    g.on = at > 0.4;
    if (g.on) for (let o = g.from * 3; o < g.to * 3; o += 1) lit[o] = lampLight[o] + doorLight[o] * gate;
  }
  visitor.on = at < 0.87;
  latin.cut = clamp((at - LETTERS[0]) / (LETTERS[1] - LETTERS[0]));
  local.cut = clamp((at - 0.71) / 0.07);

  const eye = [1, 2, 3].map((n) => track(at, n)), aim = [4, 5, 6].map((n) => track(at, n));
  const f = unit(aim.map((v, n) => v - eye[n])), r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
  const zoom = HH / 2 / Math.tan((30 * Math.PI) / 360);
  deep.fill(0);
  groups.forEach((g, gi) => {
    if (!g.on) return;
    for (let i = g.from, o = g.from * 3; i < g.to; i += 1, o += 3) {
      const x = pos[o] - eye[0], y = pos[o + 1] - eye[1], z = pos[o + 2] - eye[2], w = x * f[0] + y * f[1] + z * f[2];
      iw[i] = w > 0.06 ? 1 / w : 0;
      sx[i] = WW / 2 + (x * r[0] + y * r[1] + z * r[2]) * zoom * iw[i];
      sy[i] = HH / 2 - (x * u[0] + y * u[1] + z * u[2]) * zoom * iw[i];
    }
    const list = g.index;
    for (let i = 0; i < list.length; i += 3) {
      const a = list[i], b = list[i + 1], c = list[i + 2];
      if (!iw[a] || !iw[b] || !iw[c]) continue;
      const ax = sx[a], ay = sy[a], bx = sx[b], by = sy[b], cx = sx[c], cy = sy[c];
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(WW - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(HH - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
      if (x0 > x1 || y0 > y1) continue;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (!area) continue;
      const inv = 1 / area, dx0 = -(cy - by) * inv, dx1 = -(ay - cy) * inv;
      for (let y = y0; y <= y1; y += 1) {
        const px = x0 + 0.5, py = y + 0.5;
        let w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        for (let x = x0, k = y * WW + x0; x <= x1; x += 1, k += 1, w0 += dx0, w1 += dx1) {
          const w2 = 1 - w0 - w1;
          if (w0 < -1e-5 || w1 < -1e-5 || w2 < -1e-5) continue;
          const d = w0 * iw[a] + w1 * iw[b] + w2 * iw[c];
          if (d > deep[k]) { deep[k] = d; which[k] = i; owner[k] = gi; }
        }
      }
    }
  });

  picture.fill(0);
  distance.fill(0);
  const share = 1 / (SS * SS), near = mix(25, 60, inside), far = mix(150, 160, inside);
  const cutters = [latin, local].filter((c) => c.cut);
  for (let y = 0, k = 0; y < HH; y += 1) for (let x = 0; x < WW; x += 1, k += 1) {
    const q = Math.floor(y / SS) * WIDE[0] + Math.floor(x / SS), p = q * 3;
    if (!deep[k]) {
      picture[p] += AIR[0] * share; picture[p + 1] += AIR[1] * share; picture[p + 2] += AIR[2] * share;
      distance[q] += 999 * share;
      continue;
    }
    const list = groups[owner[k]].index, i = which[k], a = list[i], b = list[i + 1], c = list[i + 2];
    const px = x + 0.5, py = y + 0.5, area = 1 / ((sx[b] - sx[a]) * (sy[c] - sy[a]) - (sy[b] - sy[a]) * (sx[c] - sx[a]));
    let w0 = ((sx[b] - px) * (sy[c] - py) - (sy[b] - py) * (sx[c] - px)) * area, w1 = ((sx[c] - px) * (sy[a] - py) - (sy[c] - py) * (sx[a] - px)) * area, w2 = 1 - w0 - w1;
    const w = 1 / deep[k];
    w0 *= iw[a] * w; w1 *= iw[b] * w; w2 *= iw[c] * w;
    const A = a * 3, B = b * 3, C = c * 3, what = kind[a];
    let R, G, Bl;
    if (what >= 10) {
      const img = pictures[what - 10], iu = clamp(Math.floor((w0 * uv[a * 2] + w1 * uv[b * 2] + w2 * uv[c * 2]) * img.w), 0, img.w - 1), iv = clamp(Math.floor((w0 * uv[a * 2 + 1] + w1 * uv[b * 2 + 1] + w2 * uv[c * 2 + 1]) * img.h), 0, img.h - 1);
      const n = (iv * img.w + iu) * 3;
      R = (img.data[n] / 255) ** 2.2 * 0.95; G = (img.data[n + 1] / 255) ** 2.2 * 0.86; Bl = (img.data[n + 2] / 255) ** 2.2 * 0.72;
    } else {
      let lr = w0 * lit[A] + w1 * lit[B] + w2 * lit[C], lg = w0 * lit[A + 1] + w1 * lit[B + 1] + w2 * lit[C + 1], lb = w0 * lit[A + 2] + w1 * lit[B + 2] + w2 * lit[C + 2];
      const tu = w0 * uv[a * 2] + w1 * uv[b * 2] + w2 * uv[c * 2], tv = w0 * uv[a * 2 + 1] + w1 * uv[b * 2 + 1] + w2 * uv[c * 2 + 1];
      const g0 = grit(tu, tv);
      let tone;
      if (what === 1) tone = 0.8 + 0.4 * g0;
      // The side of a grain that looks at the sun is brighter than the other one.
      else tone = (0.82 + 0.36 * g0) * (0.9 + 0.2 * grit(tu * 3.1 + 0.4, tv * 3.1)) * clamp(1 + (g0 - grit(tu - 0.0035, tv + 0.003)) * (when[a] < 9 && owner[k] === 0 && at > when[a] ? 0.7 : 1.7), 0.55, 1.5);
      if (owner[k] === 0 && cutters.length) {
        const wx = w0 * pos[A] + w1 * pos[B] + w2 * pos[C], wy = w0 * pos[A + 1] + w1 * pos[B + 1] + w2 * pos[C + 1], wz = w0 * pos[A + 2] + w1 * pos[B + 2] + w2 * pos[C + 2];
        for (const cutter of cutters) {
          if (Math.abs(wz - cutter.centre[2]) > 0.03) continue;
          const bx = Math.floor((wx - cutter.centre[0]) * cutter.scale + cutter.W / 2), by = Math.floor(cutter.H / 2 - (wy - cutter.centre[1]) * cutter.scale);
          if (bx < 2 || by < 2 || bx > cutter.W - 3 || by > cutter.H - 3) continue;
          const o = by * cutter.W + bx, d = cutter.d[o];
          const turn = clamp(cutter.cut * 1.9 - (bx / cutter.W) * 0.9), edge = (1 - turn) * cutter.most;
          if (!turn || d <= edge) continue;
          // A V-shaped cut: its left and upper sides look away from the sun, its right and lower sides at it.
          const dig = Math.min(cutter.most, d), flat = d >= cutter.most;
          const gx = flat ? 0 : (cutter.d[o + 2] - cutter.d[o - 2]) / 4, gy = flat ? 0 : -(cutter.d[o + 2 * cutter.W] - cutter.d[o - 2 * cutter.W]) / 4;
          const s = 1 / Math.hypot(gx * 1.3, gy * 1.3, 1), facing = Math.max(0, (gx * 1.3 * SUN[0] + gy * 1.3 * SUN[1] + SUN[2]) * s) / SUN[2];
          const shade = mix(1, clamp(0.16 + 0.84 * facing, 0.16, 1.5) * (1 - 0.34 * (dig / cutter.most)), clamp((d - edge) / 2));
          lr *= shade; lg *= mix(shade, 1, 0.03); lb *= mix(shade, 1, 0.08);
        }
      }
      R = (w0 * alb[A] + w1 * alb[B] + w2 * alb[C]) * lr * tone * 0.5; G = (w0 * alb[A + 1] + w1 * alb[B + 1] + w2 * alb[C + 1]) * lg * tone * 0.5; Bl = (w0 * alb[A + 2] + w1 * alb[B + 2] + w2 * alb[C + 2]) * lb * tone * 0.5;
    }
    // Air between the ridges, thicker in the valley than on the peaks.
    const wy = w0 * pos[A + 1] + w1 * pos[B + 1] + w2 * pos[C + 1];
    const fog = w > near ? clamp(((w - near) / (far - near)) ** 0.85 * (1 + 0.5 * soft(6, -1, wy) * (1 - inside))) : 0;
    picture[p] += mix(R, AIR[0], fog) * share; picture[p + 1] += mix(G, AIR[1], fog) * share; picture[p + 2] += mix(Bl, AIR[2], fog) * share;
    distance[q] += w * share;
  }

  // The dust the blocks leave.
  for (const b of loose) {
    const t = (at - b.when) / 0.12;
    if (t <= 0 || t >= 1) continue;
    const c = [b.x + (b.r - 0.5) * 1.5, Math.max(0.1, b.y - 6 * t * t), 1.1 + 1.6 * t], d = c.map((v, n) => v - eye[n]);
    const w = d[0] * f[0] + d[1] * f[1] + d[2] * f[2], z = zoom / SS / w;
    const mx = WIDE[0] / 2 + (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) * z, my = WIDE[1] / 2 - (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) * z, size = (0.7 + 2.1 * t) * z, strong = 0.42 * Math.sin(Math.PI * t) ** 0.8;
    for (let y = Math.max(0, Math.floor(my - size)); y < Math.min(WIDE[1], my + size); y += 1) for (let x = Math.max(0, Math.floor(mx - size)); x < Math.min(WIDE[0], mx + size); x += 1) {
      const e = Math.hypot(x - mx, y - my) / size;
      if (e >= 1) continue;
      const q = y * WIDE[0] + x, cloud = 0.55 + 0.9 * (0.5 + noise((x / size) * 1.7 + b.r * 30, (y / size) * 1.7 - t * 2, b.q * 20));
      const s = strong * (1 - e * e) ** 2 * clamp(cloud) * clamp((distance[q] - w + 1.2) / 2.4);
      picture[q * 3] = mix(picture[q * 3], 0.82, s); picture[q * 3 + 1] = mix(picture[q * 3 + 1], 0.71, s); picture[q * 3 + 2] = mix(picture[q * 3 + 2], 0.54, s);
    }
  }
  const out = Buffer.alloc(WIDE[0] * WIDE[1] * 3);
  for (let i = 0; i < out.length; i += 1) out[i] = clamp(Math.round(film(picture[i])), 0, 255);
  return out;
}

const raw = (data) => sharp(data, { raw: { width: WIDE[0], height: WIDE[1], channels: 3 } });
if (process.argv.includes("--write")) {
  const [k, of] = arg("part", "0/1").split("/").map(Number);
  const stage = join(ROOT, "public/portfolio/stage");
  mkdirSync(join(stage, "mountain"), { recursive: true });
  mkdirSync(join(stage, "mountain-tall"), { recursive: true });
  // Neighbours in time share their light, so every worker takes one stretch of the film.
  const cost = (i) => (i / (FRAMES - 1) > CARVE[0] - 0.02 && i / (FRAMES - 1) < CARVE[1] + 0.14 ? 2 : 1);
  const all = Array.from({ length: FRAMES }, (_, i) => i), total = all.reduce((sum, i) => sum + cost(i), 0);
  let sum = 0;
  for (const i of all) {
    const mine = Math.min(of - 1, Math.floor((sum / total) * of)) === k;
    sum += cost(i);
    if (!mine) continue;
    const data = frame(i / (FRAMES - 1)), name = `${String(i).padStart(2, "0")}.webp`;
    // Upright screens get the middle of the same picture.
    const w = Math.round((WIDE[1] * TALL[0]) / TALL[1]);
    await Promise.all([
      raw(data).webp({ quality: 58, effort: 5 }).toFile(join(stage, "mountain", name)),
      raw(data).extract({ left: Math.round((WIDE[0] - w) / 2), top: 0, width: w, height: WIDE[1] }).resize(...TALL).webp({ quality: 46, effort: 5 }).toFile(join(stage, "mountain-tall", name)),
    ]);
    say(name);
  }
  say("written");
} else {
  const list = arg("look", "0,10,20,31,35,37").split(",").map(Number), across = Number(arg("cols", 2));
  const layers = [];
  for (const [n, i] of list.entries()) {
    layers.push({ input: await raw(frame(i / (FRAMES - 1))).png().toBuffer(), left: (n % across) * WIDE[0], top: Math.floor(n / across) * WIDE[1] });
    say("frame", i);
  }
  await sharp({ create: { width: Math.min(across, list.length) * WIDE[0], height: Math.ceil(list.length / across) * WIDE[1], channels: 3, background: "#e4e0d6" } }).composite(layers).png().toFile(arg("out", join(ROOT, "tools/.cache/mountain.png")));
}
