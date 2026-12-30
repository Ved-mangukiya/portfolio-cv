// The desk top, evenly lit from the top left, seen from the scene's camera.
import { rmSync } from "node:fs";
import { OUT, TEXTURES, sharp, load, sample, save, norm, dot, ggx, clamp, mix, fbm, hex, smooth } from "./lib.mjs";
const CAM = { tilt: 26, persp: 1.15, ox: 0.5, oy: 0.4, cx: 0.5, cy: 0.5, aspect: 9 / 16 };
// `off` and `view` choose the piece of the plank that is seen, in mm.
const cfg = { dir: "smoked_walnut_veneer", mm: 1000, off: [520, 168], view: 520, gain: 0.58, gamma: 1.8, tint: [0.98, 0.80, 0.62], sat: 0.72, bump: 2.6, rough: [0.42, 0.2], spec: 0.62 };
const QUALITY = 84;
const [diff, nor, rough] = await Promise.all([load(TEXTURES + cfg.dir + "/diff.jpg", { linear: true }), load(TEXTURES + cfg.dir + "/nor.jpg"), load(TEXTURES + cfg.dir + "/rough.jpg", { grey: true })]);
const W = 1800, H = Math.round(W * CAM.aspect), P = CAM.persp * W;
const th = (CAM.tilt * Math.PI) / 180, C = Math.cos(th), S = Math.sin(th);
const ex = CAM.ox * W, ey = CAM.oy * H, cx = CAM.cx * W, cy = CAM.cy * H;
const Eye = [ex - cx, (ey - cy) * C + P * S, -(ey - cy) * S + P * C];
const Lamp = [-0.62 * W, -0.74 * W, 1.15 * W];
const px2tex = (cfg.view / W) * (diff.w / cfg.mm);
const d = [0, 0, 0], n3 = [0, 0, 0], r1 = [0];
const SS = 2;
function shade(X, Y) {
  // ray through the pixel, met with the tilted plane
  const dx = X - ex, dy = Y - ey, dz = -P;
  const t = ((cy - ey) * -S + (0 - P) * C) / (dy * -S + dz * C);
  const px = ex + dx * t - cx, py0 = ey + dy * t - cy, pz = P + dz * t, py = py0 * C + pz * S;
  const u = px * px2tex + cfg.off[0] * (diff.w / cfg.mm), v = py * px2tex + cfg.off[1] * (diff.w / cfg.mm);
  sample(diff, u, v, d); sample(nor, u, v, n3); sample(rough, u, v, r1);
  let nx = (n3[0] * 2 - 1) * cfg.bump, ny = -(n3[1] * 2 - 1) * cfg.bump; const nz = n3[2] * 2 - 1;
  // fine waviness of a finished surface, so the sheen is not a perfect gradient
  nx += 0.010 * fbm(px / W * 9, py / W * 34, 3); ny += 0.014 * fbm(px / W * 7 + 40, py / W * 40, 3);
  const N = norm([nx, ny, nz]);
  const L = norm([Lamp[0] - px, Lamp[1] - py, Lamp[2]]), V = norm([Eye[0] - px, Eye[1] - py, Eye[2]]);
  const lum = 0.25 * d[0] + 0.65 * d[1] + 0.1 * d[2];
  const alb = d.map((c, i) => cfg.gain * Math.pow(mix(lum, c, cfg.sat), cfg.gamma) * cfg.tint[i]);
  const e = Math.max(dot(N, L), 0) * 1.35;
  const sp = ggx(N, L, V, clamp(cfg.rough[0] + cfg.rough[1] * r1[0], 0.12, 1), 0.045) * cfg.spec;
  return [alb[0] * e * 1.0 + sp * 1.0, alb[1] * e * 0.9 + sp * 0.86, alb[2] * e * 0.74 + sp * 0.66];
}
const rgb = (x, y) => {
  const o = [0, 0, 0];
  for (let i = 0; i < SS; i++) for (let j = 0; j < SS; j++) { const c = shade(x + (i + 0.5) / SS, y + (j + 0.5) / SS); o[0] += c[0]; o[1] += c[1]; o[2] += c[2]; }
  return o.map((v) => v / (SS * SS));
};
await save(OUT + "desk.png", W, H, rgb);
const webp = (img, name) => img.webp({ quality: QUALITY, effort: 6, smartSubsample: true }).toFile(OUT + name);
await webp(sharp(OUT + "desk.png"), "desk.webp");
// Phones get the part they can see.
const tw = Math.round(H * 0.8);
await webp(sharp(OUT + "desk.png").extract({ left: Math.round(W * 0.6 - tw / 2), top: 0, width: tw, height: H }), "desk-tall.webp");
rmSync(OUT + "desk.png");
