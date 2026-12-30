// The linen envelope, back side up: pocket, flap, inside with its liner, and the flap's shadow.
import { OUT, TEXTURES, load, raster, field, blur, sample, save, hex, mix, clamp, smooth, fbm, noise } from "./lib.mjs";
import { light } from "./paper.mjs";
const LIP = 1.5; // mm of the near side, seen because the desk is seen at an angle
const S = Number(process.argv[3] || 9.4), MW = 112, MH = 81, W = Math.round(MW * S), H = Math.round(MH * S);
const FL = 53, HF = Math.round((FL + 2) * S); // flap depth in mm, and its canvas
const weave = await load(TEXTURES + "rough_linen/disp.jpg", { grey: true });
const box = (h) => `0 0 ${MW} ${h}`;
const shape = (d) => `<path d="${d}" fill="#fff"/>`;
const LEFT = "M0 0.6 Q0.4 0 1.1 0.55 L53 40.4 Q57.4 43.6 53 46.9 L0 82 Z", RIGHT = "M112 0.6 Q111.6 0 110.9 0.55 L59 40.4 Q54.6 43.6 59 46.9 L112 82 Z";
const BOTTOM = "M0 82 L50.4 38.6 Q56 34.2 61.6 38.6 L112 82 Z";
const FLAP = `M0 0 L112 0 Q111.9 1.4 110.8 2.4 L61.2 49.4 Q56 54.2 50.8 49.4 L1.2 2.4 Q0.1 1.4 0 0 Z`;
const LINER = `M5.2 0 L106.8 0 L59.4 44.9 Q56 48 52.6 44.9 Z`;
const px = [0];
// Paper pressed between real linen: the cloth's own height map, softened a little.
const cloth = (h, dx, dy, k = 1.24) => blur(field(W, h, (x, y) => sample(weave, (x + dx) / k, (y + dy) / k, px)[0] - 0.5), 0.55);
const linenCol = hex("#d8c7a6"), linenLow = hex("#bfab87"), liner = hex("#8d2f25"), inner = hex("#ddd2bb");
const paper = (lit, H0, cloth, lo = linenLow, hi = linenCol, warm = 1) => (x, y) => {
  const i = y * lit.w + x, c = clamp(0.62 + cloth.d[i] * 1.5), cloud = 1 + 0.035 * fbm(x / 130, y / 130, 3);
  return [0, 1, 2].map((k) => mix(lo[k], hi[k], c) * lit.d[i] * cloud * [1.03, 0.985, 0.93][k] * warm);
};
const crop = (f, x, y) => f.d[y * f.w + x];

/* ---- pocket ---- */
{
  const [l, r, b] = await Promise.all([LEFT, RIGHT, BOTTOM].map((p) => raster(W, H, shape(p), box(MH))));
  const C = cloth(H, 90, 260), [lb, rb, bb] = [l, r, b].map((f) => blur(f, 2.6 * S)), under = blur(field(W, H, (x, y) => Math.max(l.d[y * W + x], r.d[y * W + x])), 1.1 * S);
  const Z = field(W, H, (x, y) => {
    const i = y * W + x, X = x / S, Y = y / S;
    const side = Math.max(l.d[i], r.d[i]), curl = (m, s) => m.d[i] * (1 - s.d[i]) * 2.2;
    const dome = 17 * (1 - ((X - 56) / 57) ** 4) * (1 - ((Y - 40) / 43) ** 4);
    const edge = Math.min(X, MW - X, MH - Y), round = edge < 1.5 ? -3.4 * (1 - edge / 1.5) ** 2 : 0;
    return mix(side, under.d[i], b.d[i]) * 1.7 + b.d[i] * 1.9 + curl(l, lb) * (1 - b.d[i]) + curl(r, rb) * (1 - b.d[i]) + curl(b, bb) * 1.5 + dome + round + C.d[i] * 1.55;
  });
  const lit = light(Z, { ao: 0.085, aoSigma: 6 }), mask = field(W, H, (x, y) => clamp(l.d[y * W + x] + r.d[y * W + x] + b.d[y * W + x]));
  const HL = H + Math.round(LIP * S), top = paper(lit, Z, C);
  const lip = (y) => mix(0.62, 0.3, smooth(0, LIP * S, y - H));
  await save(OUT + "pocket.webp", W, HL, (x, y) => (y < H ? top(x, y) : top(x, H - 1 - (y - H)).map((c, k) => c * lip(y) * [1.02, 0.98, 0.92][k])), { alpha: (x, y) => (y < H - 2 ? crop(mask, x, y) : smooth(0, 1.6, Math.min(x + 0.4, W - x)) * smooth(HL, HL - 1.6, y + 0.4)), quality: 62 });
}
/* ---- flap, outside and inside ---- */
{
  const m = await raster(W, HF, shape(FLAP), box(FL + 2)), mb = blur(m, 2.4 * S), C = cloth(HF, 700, 40);
  const Z = field(W, HF, (x, y) => {
    const i = y * W + x, Y = y / S, X = x / S;
    const roll = Y < 2.2 ? -4.6 * (1 - Y / 2.2) ** 2 : 0, bow = 9 * Math.sin(Math.PI * clamp(Y / 60)) * (1 - ((X - 56) / 60) ** 2);
    return m.d[i] * 2 + m.d[i] * (1 - mb.d[i]) * 3.2 + roll + bow + C.d[i] * 1.55;
  });
  const lit = light(Z, { ao: 0.08, aoSigma: 6 });
  await save(OUT + "flap.webp", W, HF, paper(lit, Z, C), { alpha: (x, y) => crop(m, x, y), quality: 62 });

  // Inside of the flap, drawn as it lies when open: tip up, lit from the top left like everything else.
  const up = (p) => `<g transform="translate(0 ${FL + 2}) scale(1 -1)">${shape(p)}</g>`;
  const o = await raster(W, HF, up(FLAP), box(FL + 2)), t = await raster(W, HF, up(LINER), box(FL + 2)), ob = blur(o, 2 * S);
  const crepe = field(W, HF, (x, y) => 0.55 * noise(x / 3.1, y / 21) + 0.8 * fbm(x / 38, y / 90 + 7, 3));
  const Zi = field(W, HF, (x, y) => { const i = y * W + x, fold = (FL + 2) - y / S; return o.d[i] * 1.6 + o.d[i] * (1 - ob.d[i]) * 2.4 + t.d[i] * (1.1 + crepe.d[i] * 0.8) + (1 - t.d[i]) * C.d[i] * 0.45 - (fold < 3 ? 3 * (1 - fold / 3) ** 2 : 0); });
  const li = light(Zi, { ao: 0.09, aoSigma: 5 });
  await save(OUT + "flap-inside.webp", W, HF, (x, y) => { const i = y * W + x, a = t.d[i]; return [0, 1, 2].map((k) => mix(inner[k] * (1 + 0.03 * C.d[i]), liner[k] * (1 + 0.1 * crepe.d[i]), a) * li.d[i] * [1.03, 0.985, 0.93][k]); }, { alpha: (x, y) => crop(o, x, y), quality: 60 });

  // What shows in the throat of the pocket once the flap is up.
  const HB = Math.round(47 * S);
  const Zb = field(W, HB, (x, y) => (y / S < 3 ? 3 * (1 - (1 - y / S / 3) ** 2) : 3) + 0.8 * (0.55 * noise(x / 3.1, y / 21 + 60) + 0.8 * fbm(x / 38, y / 90 + 30, 3)));
  const lb = light(Zb, { ao: 0.05 });
  await save(OUT + "inside.webp", W, HB, (x, y) => { const Y = y / S, X = Math.abs(x / S - 56) / 56, throat = (1 - X) * 41, dark = mix(0.42, 1, smooth(-1, 15, throat - Y)); return liner.map((c, k) => c * lb.d[y * W + x] * dark * [1.03, 0.97, 0.9][k]); }, { quality: 55 });
}
/* ---- the flap's shadow on the pocket ---- */
{
  const w = Math.round(W / 4), h = Math.round((FL + 8) * S / 4);
  const m = blur(await raster(w, h, `<g transform="translate(1.1 2.1)">${shape(FLAP)}</g>`, box(FL + 8)), 0.85 * S / 4);
  await save(OUT + "flap-shadow.webp", w, h, () => hex("#1c120a"), { alpha: (x, y) => 0.62 * crop(m, x, y), quality: 40, alphaQuality: 80 });
}
