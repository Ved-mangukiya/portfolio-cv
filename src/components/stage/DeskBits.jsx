import { clamp, noiseField, seeded, sheet, smooth } from "./craft";
import "./DeskBits.css";

const baked = new Map();
const bake = (key, paint) => {
  if (!baked.has(key)) baked.set(key, `url(${paint().toDataURL()})`);
  return baked.get(key);
};

/** Runs over every pixel in CSS units. paint(x, y, lay) builds it up from the bottom with lay(r, g, b, alpha 0..1). */
function pixels(width, height, scale, paint) {
  const canvas = sheet(width * scale, height * scale);
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(canvas.width, canvas.height);
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 0;
  const lay = (r1, g1, b1, a1) => {
    const below = a * (1 - a1);
    a = a1 + below;
    if (!a) return;
    r = (r1 * a1 + r * below) / a;
    g = (g1 * a1 + g * below) / a;
    b = (b1 * a1 + b * below) / a;
  };
  for (let j = 0, i = 0; j < canvas.height; j += 1) {
    for (let k = 0; k < canvas.width; k += 1, i += 4) {
      a = 0;
      paint((k + 0.5) / scale, (j + 0.5) / scale, lay);
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = a * 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/* ---------- Masking tape: creped paper, torn by hand ---------- */

function paintTape(width, height, seed) {
  const M = 6;
  const rand = seeded(seed);
  const tear = noiseField(rand, 32, 4);
  const crepe = noiseField(rand, 512, 32);
  const cloud = noiseField(rand, 16, 8);
  const folds = [0.2 + rand() * 0.25, 0.6 + rand() * 0.28].map((f) => [f * width, (rand() - 0.5) * 0.5]);
  // Fine broken ripples across the strip, the way creped paper lies when it has been pulled off the roll.
  const ripple = (x, y) => crepe(x * 1.15 + y * 0.1, y * 0.42) * 0.55 + crepe(x * 0.52 + 90, y * 0.2 + 7) * 0.45;
  const rag = (y, side) => (tear(y * 0.2, side) - 0.3) * 4.6 + (tear(y * 0.75, side + 2) - 0.5) * 2 + (crepe(side * 60 + 3, y * 2.3) - 0.5) * 1.5;
  let row;
  let start;
  let stop;
  return pixels(width + M * 2, height + M * 2, 2, (px, py, lay) => {
    const x = px - M;
    const y = py - M;
    if (y !== row) {
      row = y;
      start = rag(y, 0);
      stop = width - rag(y + 9, 1);
    }
    // Tape lies flat, so its shadow is thin. It falls down and to the right like every other one.
    const sx = x - 0.9;
    const sy = y - 1.5;
    const shadow = 0.24 * smooth(-1.4, 1.6, sx) * smooth(-1.4, 1.6, width - sx) * smooth(-1.4, 1.6, sy) * smooth(-1.2, 1.4, height - sy);
    const torn = Math.min(x - start, stop - x);
    const cut = Math.min(y, height - y);
    const edge = smooth(-0.5, 0.6, torn) * smooth(-0.3, 0.4, cut);
    lay(20, 16, 10, edge ? shadow * 0.75 : shadow);
    if (!edge) return;
    let light = 1 + (ripple(x - 0.6, y - 0.4) - ripple(x + 0.6, y + 0.4)) * 0.11 + (cloud(x / 11, y / 11) - 0.5) * 0.05;
    for (const [at, lean] of folds) {
      const off = x - at - y * lean;
      if (Math.abs(off) < 5) light += 0.05 * Math.exp(-((off / 0.8) ** 2)) - 0.06 * Math.exp(-(((off - 1.4) / 0.9) ** 2));
    }
    light += 0.04 * smooth(1.6, 0, y) - 0.06 * smooth(1.8, 0, height - y);
    const thin = 0.36 + 0.3 * smooth(-0.2, 3, torn) + 0.05 * smooth(0, 2, cut) + (cloud(x / 6 + 3, y / 6) - 0.5) * 0.08 + (ripple(x, y) - 0.5) * 0.1;
    lay(Math.min(255, 233 * light), Math.min(255, 223 * light), Math.min(255, 197 * light), clamp(thin) * edge);
  });
}

/**
 * A strip of masking tape holding something up.
 *   angle  degrees      width  px (it is as tall as the roll is wide: 21px, or set style.height)
 * Sits centred on the top edge of a positioned parent unless className or style says otherwise.
 */
export function Tape({ angle = -3, width = 68, className = "", style }) {
  const height = Number.parseFloat(style?.height) || 21;
  const w = Math.round(width / 4) * 4;
  const tear = Math.abs(Math.round(angle * 7 + width)) % 6;
  const image = bake(`tape ${w} ${height} ${tear}`, () => paintTape(w, height, tear + 1));
  return <span aria-hidden="true" className={`dtape ${className}`} style={{ width, rotate: `${angle}deg`, backgroundImage: image, ...style }} />;
}

/* ---------- Brass pin: turned on a lathe, seen from the front, lit from the top left ---------- */

const BRASS = [
  [0, [38, 25, 8]],
  [0.3, [118, 86, 36]],
  [0.55, [186, 147, 80]],
  [0.8, [235, 208, 148]],
  [1, [255, 249, 226]],
];
/** Lightness 0..1 to the colour brass has at that lightness. */
export function brass(v) {
  const t = clamp(v);
  const i = BRASS.findIndex(([stop], k) => k > 0 && t <= stop);
  const [a, from] = BRASS[i - 1];
  const [b, to] = BRASS[i];
  const f = (t - a) / (b - a);
  return from.map((c, k) => c + (to[k] - c) * f);
}

function paintPin() {
  const M = 14;
  const grooves = noiseField(seeded(8), 64, 2);
  const LIGHT = -2.356;
  // Fine circular grooves scatter light into two wedges, one towards the lamp and a weaker one away from it.
  const face = (x, y) => {
    const turn = Math.atan2(y, x) - LIGHT;
    const wedge = Math.max(0, Math.cos(turn)) ** 5 * 0.42 + Math.max(0, -Math.cos(turn)) ** 6 * 0.24;
    return 0.4 + wedge * smooth(0, 1.6, Math.hypot(x, y)) + (grooves(Math.hypot(x, y) * 3.4, 0) - 0.5) * 0.12;
  };
  const slope = (x, y) => -(x + y) / (Math.hypot(x, y) * 1.414 || 1);
  return pixels(16 + M * 2, 16 + M * 2, 3, (px, py, lay) => {
    const x = px - M - 8;
    const y = py - M - 8;
    // The shadow leaves the foot of the pin and softens the further it falls.
    const along = clamp((x + y) / 1.414 / 11);
    const off = Math.hypot(x - along * 7.4, y - along * 7.4);
    lay(18, 12, 6, 0.5 * (1 - along * 0.55) * (1 - smooth(5.8 - along * 4.2, 7.9 + along * 1.8, off)));
    const r = Math.hypot(x, y);
    const flange = 1 - smooth(7.35, 7.75, r);
    if (!flange) return;
    const underHead = 0.36 * (1 - smooth(4.6, 7, Math.hypot(x - 1.2, y - 1.3)));
    lay(...brass(0.02 + (r > 6.5 ? 0.42 + slope(x, y) * 0.4 : face(x, y) * 0.86) - underHead), flange);
    const hx = x + 0.75;
    const hy = y + 0.85;
    const h = Math.hypot(hx, hy);
    const head = 1 - smooth(4.8, 5.15, h);
    if (!head) return;
    const rounded = smooth(3.4, 4.9, h);
    let v = (face(hx, hy) + 0.06) * (1 - rounded) + (0.5 + slope(hx, hy) * 0.46) * rounded;
    // The dimple the lathe leaves in the middle is lit on its far side.
    v -= slope(hx, hy) * 0.3 * smooth(1.25, 0.6, h);
    v += 0.42 * Math.exp(-((hx + 2.2) ** 2 + (hy + 2.3) ** 2) / 1.1);
    lay(...brass(v), head);
  });
}

/** A brass pin, 16px. Centred on the top edge of a positioned parent unless told otherwise. */
export function PushPin({ className = "", style }) {
  return <span aria-hidden="true" className={`dpin ${className}`} style={{ backgroundImage: bake("pin", paintPin), ...style }} />;
}
