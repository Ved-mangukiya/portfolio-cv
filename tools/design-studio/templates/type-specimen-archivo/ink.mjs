/**
 * Two tiles for the flat pages, 1024 px square, shown at half size:
 *   specks.png  bare paper showing through solid ink; invisible where there is no ink
 *   tooth.png   the paper's own fibre
 *   node tools/design-studio/templates/type-specimen-archivo/ink.mjs
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const HERE = dirname(fileURLToPath(import.meta.url)), N = 1024;
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function tile(seed, step) {
  let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), n = N / step, g = Float32Array.from({ length: n * n }, r), t = new Float32Array(N * N);
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) { const a = Math.floor(x / step), b = Math.floor(y / step), u = smooth(0, 1, x / step - a), v = smooth(0, 1, y / step - b), q = (i, j) => g[((b + j) % n) * n + ((a + i) % n)]; t[y * N + x] = (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v - 0.5; }
  return t;
}
const fine = tile(7, 2), mid = tile(31, 4), big = tile(5, 128), fibre = tile(77, 8);
const specks = Buffer.alloc(N * N * 4), tooth = Buffer.alloc(N * N * 4);
for (let i = 0; i < N * N; i += 1) {
  specks.set([245, 243, 238, Math.round(255 * 0.16 * smooth(0.36, 0.6, fine[i] * 0.85 + mid[i] * 0.25 + big[i] * 0.2))], i * 4);
  tooth.set([60, 40, 20, Math.round(255 * Math.max(0, 0.008 + fine[i] * 0.022 + fibre[i] * 0.01))], i * 4);
}
await sharp(specks, { raw: { width: N, height: N, channels: 4 } }).png({ compressionLevel: 9 }).toFile(join(HERE, "specks.png"));
await sharp(tooth, { raw: { width: N, height: N, channels: 4 } }).png({ compressionLevel: 9 }).toFile(join(HERE, "tooth.png"));
