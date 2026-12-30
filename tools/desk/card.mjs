// Cotton card, 88 × 52 mm. A V taller than the card, pressed in without ink, lit from two sides.
import { OUT, raster, field, blur, save, hex, mix, clamp, smooth, fbm, noise, reseed, rnd } from "./lib.mjs";
import { light } from "./paper.mjs";
const S = Number(process.argv[3] || 11), MW = 88, MH = 52, W = MW * S, H = MH * S;
const V = "M132.1 0L5 687.5H165.2L216.5 322.4Q219.4 303 222.5 276T229 221.7 234.3 173.6H242Q243.5 188 245.9 211.4T251.9 263.6 259.8 322.4L311.1 687.5H467.2L340.1 0Z";
const vh = 64, k = vh / 687.5, vw = 467.2 * k;
const v = await raster(W, H, `<g transform="translate(${MW - vw - 3.4} ${MH - 4.6}) scale(${k} ${-k})"><path d="${V}" fill="#fff"/></g>`, `0 0 ${MW} ${MH}`);
const soft = blur(v, 0.34 * S), wide = blur(v, 1.3 * S);
/* cotton: long soft fibres lying in every direction, under a felt mark */
const fib = field(W, H); reseed(23);
for (let n = 0; n < 5200; n++) {
  let x = rnd() * W, y = rnd() * H, a = rnd() * 6.283; const len = (0.7 + rnd() * 2.6) * S, bend = (rnd() - 0.5) * 0.12, up = 0.35 + rnd() * 0.65;
  for (let i = 0; i < len; i++) { x += Math.cos(a); y += Math.sin(a); a += bend; const X = Math.round(x), Y = Math.round(y); if (X >= 0 && Y >= 0 && X < W && Y < H) fib.d[Y * W + X] = Math.max(fib.d[Y * W + X], up * Math.sin((Math.PI * i) / len)); }
}
const strands = blur(fib, 0.75);
const tooth = field(W, H, (x, y) => 0.8 * fbm(x / S / 0.42, y / S / 0.42, 3) + 0.9 * fbm(x / S / 1.5 + 9, y / S / 1.5, 2) + 1.3 * strands.d[y * W + x]);
const build = (pressed) => field(W, H, (x, y) => {
  const i = y * W + x, e = Math.min(x, y, W - 1 - x, H - 1 - y) / S, p = pressed ? soft.d[i] : 0;
  const bulge = pressed ? 0.55 * Math.max(0, wide.d[i] - p) * (1 - p) : 0; // cotton pushed up around the plate
  return tooth.d[i] * 0.72 * (1 - 0.6 * p) - p * 0.62 * S + bulge * 0.5 * S * 0.4 - (e < 0.7 ? 1.4 * (1 - e / 0.7) ** 2 : 0);
});
const cotton = hex("#e9dabd");
const tone = (Z, L, gain) => { const l = light(Z, { L, shadow: 12, ao: 0.03, aoSigma: 5 }); return (x, y) => { const i = y * W + x, c = 1 + 0.02 * fbm(x / 160, y / 160, 3) + 0.012 * tooth.d[i] - (Z.pressed ? 0.085 * soft.d[i] : 0); return cotton.map((q, n) => q * l.d[i] * c * gain * [1.015, 0.99, 0.955][n]); }; };
const front = build(true), back = build(false); front.pressed = true;
await save(OUT + "card-a.webp", W, H, tone(front, [-0.72, -0.62, 1], 1), { quality: 70 });
await save(OUT + "card-b.webp", W, H, tone(front, [0.86, -0.3, 1], 1.02), { quality: 70 });
await save(OUT + "card-back.webp", W, H, tone(back, [-0.72, -0.62, 1], 1), { quality: 62 });
