// Lighting a sheet of paper from its height map. Heights and distances in pixels; y grows downwards.
import { field, blur, norm, clamp } from "./lib.mjs";

export function light(H, { L = [-0.55, -0.66, 0.95], shadow = 26, soft = 0.1, aoSigma = 7, ao = 0.05, bump = 1 } = {}) {
  const l = norm(L), { w, h, d } = H, B = blur(H, aoSigma);
  const lx = l[0] / Math.hypot(l[0], l[1]), ly = l[1] / Math.hypot(l[0], l[1]), rise = l[2] / Math.hypot(l[0], l[1]);
  const at = (x, y) => d[(y < 0 ? 0 : y >= h ? h - 1 : y) * w + (x < 0 ? 0 : x >= w ? w - 1 : x)];
  return field(w, h, (x, y) => {
    const nx = (at(x - 1, y) - at(x + 1, y)) * 0.5 * bump, ny = (at(x, y - 1) - at(x, y + 1)) * 0.5 * bump, k = 1 / Math.hypot(nx, ny, 1);
    const diff = Math.max(0, (nx * l[0] + ny * l[1] + l[2]) * k) / l[2];
    let occ = 0; const h0 = d[y * w + x];
    for (let t = 1.5; t < shadow; t *= 1.32) {
      const over = at(Math.round(x + lx * t), Math.round(y + ly * t)) - (h0 + t * rise * 0.62);
      if (over > 0) occ = Math.max(occ, clamp(over / (0.6 + t * soft)));
    }
    const a = clamp(1 - ao * Math.max(0, B.d[y * w + x] - h0), 0.35, 1);
    return (diff * (1 - 0.78 * occ) * 0.84 + 0.16) * a;
  });
}
