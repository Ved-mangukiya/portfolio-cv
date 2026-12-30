/**
 * Wet ink for the 3. The outline and the fill are shapes on the page; this is only what the light does to
 * the ink that has not dried yet: a dark skin with a row of window panes in it.
 *
 *   node tools/numerals/three.mjs      writes three-wet.webp
 *
 * The 3 and the paper the ink has not reached come from src/components/acts/process/shapes.js.
 */
import { THREE, THREE_DRY } from "../../src/components/acts/process/shapes.js";
import { blur, clamp, distance, mix, noise, polygon, sampler, smooth, write } from "./lib.mjs";

const VIEW = { x0: 30, y0: 480, w: 440, h: 246 };
const K = 2;
const W = VIEW.w * K;
const H = VIEW.h * K;
const box = { x0: VIEW.x0, y0: VIEW.y0, W, H, K };

/* ---------- Where there is ink: inside the 3, outside the island and its crumb ---------- */
const [island, crumb] = THREE_DRY.match(/M[^M]+/g);
const three = distance(polygon(THREE, 70), box);
const dry = [distance(polygon(island, 28), box), distance(polygon(crumb, 20), box)];
const inside = three.map((d, i) => -Math.max(d, -dry[0][i], -dry[1][i]));

/* ---------- How high it stands, and how far it is still wet ---------- */
const [slow, quick] = [noise(3), noise(9)];
const height = new Float32Array(W * H);
const wet = new Float32Array(W * H);
for (let j = 0; j < H; j += 1) {
  for (let i = 0; i < W; i += 1) {
    const [x, y, o] = [VIEW.x0 + i / K, VIEW.y0 + j / K, j * W + i];
    const away = Math.hypot((x - 120) * 0.92, (y - 560) * 1.05) + (slow(x * 0.009, y * 0.009) - 0.5) * 170 + (quick(x * 0.04, y * 0.04) - 0.5) * 26;
    wet[o] = 1 - smooth(262, 300, away);
    if (inside[o] <= 0) continue;
    const e = Math.min(1, inside[o] / 26);
    const rise = 1 - (1 - e) * (1 - e);
    const swell = (slow(x * 0.0125 + 9, y * 0.017) - 0.5) * 13 + (quick(x * 0.03, y * 0.034 + 5) - 0.5) * 2.2;
    height[o] = mix(rise, Math.sqrt(Math.max(0, rise)), 0.35) * 11 + swell * smooth(0, 1, e);
  }
}
// A liquid has no sharp ridges.
const at = sampler(blur(blur(blur(height, W, H, 2), W, H, 2), W, H, 1), W, H);

/* ---------- What it reflects: a row of window panes, up and to the left ---------- */
const panes = (rx, ry) => {
  const along = (rx + 0.86) / 1.3;
  if (along < 0 || along > 1) return 0;
  return smooth(1.15, 0.7, Math.abs((ry + 0.56) / 0.17)) * smooth(0, 0.08, along) * smooth(1, 0.7, along) * mix(1, 0.62, along);
};

const rgba = Buffer.alloc(W * H * 4);
for (let j = 1; j < H - 1; j += 1) {
  for (let i = 1; i < W - 1; i += 1) {
    const o = j * W + i;
    const d = inside[o] * K;
    if (d < -0.8) continue;
    const gx = (at(i + 1.5, j + 0.5) - at(i - 0.5, j + 0.5)) * 0.5 * K;
    const gy = (at(i + 0.5, j + 1.5) - at(i + 0.5, j - 0.5)) * 0.5 * K;
    const l = Math.hypot(gx, gy, 1);
    const [nx, ny, nz] = [-gx / l, -gy / l, 1 / l];
    const [rx, ry] = [2 * nx * nz, 2 * ny * nz];
    const toLamp = -(rx * 0.6 + ry * 0.8);
    const shine =
      panes(rx, ry) * 0.95 +
      0.2 * smooth(0.04, 0.5, toLamp) * smooth(0, 9, d / K) +
      0.16 * smooth(0.3, 0.95, -toLamp) * (1 - smooth(1, 7, d / K));
    const drying = wet[o] * (1 - wet[o]) * 4;
    const light = clamp(clamp(shine) * wet[o] * smooth(0.6, 3.2, d) + drying * 0.035);
    // Light over darkness, in one pixel: the skin darkens the ink under it by up to 0.8.
    const alpha = clamp(light + wet[o] * 0.8 * (1 - light));
    const c = alpha > 0 ? light / alpha : 0;
    rgba.set([255 * c, 249 * c, 238 * c, alpha * clamp(d + 0.5) * 255], o * 4);
  }
}
await write("three-wet", rgba, W, H, { quality: 74, alphaQuality: 72 });
