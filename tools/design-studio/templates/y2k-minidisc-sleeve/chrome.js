/**
 * Liquid chrome lettering.
 *
 * 1. Draw centre lines, blur and threshold them: joints run together like mercury.
 * 2. Inflate the shape: solve  lap(u) = -1  inside, u = 0 at the rim. sqrt(u) is the skin of a drop under tension.
 * 3. Take the normal at every pixel, reflect the eye off it, and look the result up in a painted sky:
 *    bright cloud, blue zenith, a dark horizon, wet ground, one window, and the lime disc standing above the word.
 */

/* Centre lines, 70 units tall from top of the x-height to the baseline. [advance, path] */
const GLYPH = {
  t: [62, "M22 -44V42A28 28 0 0 0 50 70M-6 0H52"],
  o: [82, "M35 0H47A35 35 0 0 1 47 70H35A35 35 0 0 1 35 0Z"],
  m: [96, "M0 70V0M0 25A24 25 0 0 1 48 25V70M48 25A24 25 0 0 1 96 25V70"],
  r: [46, "M0 70V0M0 30A30 30 0 0 1 30 0H46"],
  w: [96, "M0 0V45A24 25 0 0 0 48 45V0M48 45A24 25 0 0 0 96 45V0"],
  ",": [4, "M2 62V74A20 20 0 0 1 -12 92"],
  s: [72, "M72 0H22A17.5 17.5 0 0 0 22 35H50A17.5 17.5 0 0 1 50 70H0"],
  u: [70, "M0 0V40A30 30 0 0 0 30 70H40A30 30 0 0 0 70 40V0M70 0V70"],
  n: [70, "M0 70V0M0 30A30 30 0 0 1 30 0H40A30 30 0 0 1 70 30V70"],
  y: [70, "M0 0V40A30 30 0 0 0 30 70H70M70 0V84A28 28 0 0 1 42 112H4"],
};

/** Poisson solve on a mask, coarse to fine so the fat parts fill up as well as the thin ones. */
function inflate(mask, w, h, iterations = 70) {
  const levels = [{ m: mask, w, h }];
  while (levels[levels.length - 1].w > 90) {
    const a = levels[levels.length - 1];
    const nw = a.w >> 1;
    const nh = a.h >> 1;
    const m = new Float32Array(nw * nh);
    for (let y = 0; y < nh; y += 1)
      for (let x = 0; x < nw; x += 1) {
        const i = y * 2 * a.w + x * 2;
        m[y * nw + x] = (a.m[i] + a.m[i + 1] + a.m[i + a.w] + a.m[i + a.w + 1]) / 4;
      }
    levels.push({ m, w: nw, h: nh });
  }
  let u = null;
  let pw = 0;
  let ph = 0;
  for (let l = levels.length - 1; l >= 0; l -= 1) {
    const L = levels[l];
    const next = new Float32Array(L.w * L.h);
    if (u)
      for (let y = 0; y < L.h; y += 1)
        for (let x = 0; x < L.w; x += 1) {
          const fx = Math.min(pw - 1.001, Math.max(0, x / 2 - 0.25));
          const fy = Math.min(ph - 1.001, Math.max(0, y / 2 - 0.25));
          const ix = fx | 0;
          const iy = fy | 0;
          const ax = fx - ix;
          const ay = fy - iy;
          const i = iy * pw + ix;
          next[y * L.w + x] = 4 * ((u[i] * (1 - ax) + u[i + 1] * ax) * (1 - ay) + (u[i + pw] * (1 - ax) + u[i + pw + 1] * ax) * ay);
        }
    u = next;
    const om = 1.72;
    const n = l === 0 ? iterations : iterations * 2;
    for (let k = 0; k < n; k += 1)
      for (let c = 0; c < 2; c += 1)
        for (let y = 1; y < L.h - 1; y += 1)
          for (let x = 1 + ((y + c) & 1); x < L.w - 1; x += 2) {
            const i = y * L.w + x;
            const m = L.m[i];
            if (m < 0.02) {
              u[i] = 0;
              continue;
            }
            const s = (u[i - 1] + u[i + 1] + u[i - L.w] + u[i + L.w] + 1) * 0.25;
            u[i] = Math.max(0, u[i] + om * (s * Math.min(1, m * 1.4) - u[i]));
          }
    pw = L.w;
    ph = L.h;
  }
  return u;
}

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const ramp = (stops, t) => {
  let i = 0;
  while (i < stops.length - 2 && t > stops[i + 1][0]) i += 1;
  const [a, ca] = stops[i];
  const [b, cb] = stops[i + 1];
  const k = smoothstep(0, 1, (t - a) / (b - a));
  return [ca[0] + (cb[0] - ca[0]) * k, ca[1] + (cb[1] - ca[1]) * k, ca[2] + (cb[2] - ca[2]) * k];
};
/* What the chrome sees. t runs from the ground (-1) over the horizon (0) to the zenith (1). */
const WORLD = [
  [-1, [236, 250, 255]],
  [-0.72, [150, 200, 224]],
  [-0.4, [58, 112, 158]],
  [-0.12, [12, 40, 84]],
  [-0.015, [3, 14, 38]],
  [0.02, [250, 254, 255]],
  [0.16, [222, 245, 255]],
  [0.4, [128, 202, 246]],
  [0.68, [34, 118, 208]],
  [1, [8, 44, 118]],
];

/**
 * lines: [{ text, x, y, scale }], or raw svg paths as { path, x, y, scale }.
 * Returns a canvas of w × h css px, drawn at `ss` times that size.
 */
function liquidChrome({ w, h, ss = 2, lines, weight = 29, goo = 7, puff = 1, sun = [0.5, -0.4], extra = null, wobble = 0.1 }) {
  const W = Math.round(w * ss);
  const H = Math.round(h * ss);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  const ink = document.createElement("canvas");
  ink.width = W;
  ink.height = H;
  const k = ink.getContext("2d");
  k.fillStyle = "#000";
  k.fillRect(0, 0, W, H);
  k.strokeStyle = "#fff";
  k.fillStyle = "#fff";
  k.lineCap = "round";
  k.lineJoin = "round";
  lines.forEach(({ text, path, x, y, scale = 1, gap = 44, kern = {}, weight: own }) => {
    k.save();
    k.scale(ss, ss);
    k.translate(x, y);
    k.scale(scale, scale);
    k.lineWidth = own || weight;
    if (path) k.stroke(new Path2D(path));
    else
      [...text].forEach((ch, i) => {
        k.stroke(new Path2D(GLYPH[ch][1]));
        k.translate(GLYPH[ch][0] + gap + (kern[i] || 0), 0);
      });
    k.restore();
  });
  if (extra) {
    k.save();
    k.scale(ss, ss);
    extra(k);
    k.restore();
  }
  g.filter = `blur(${goo * ss * 0.5}px)`;
  g.drawImage(ink, 0, 0);
  g.filter = "none";
  const src = g.getImageData(0, 0, W, H).data;
  const mask = new Float32Array(W * H);
  const cut = 0.47;
  const soft = 0.5 / (goo * ss * 0.5 * 2.2);
  for (let i = 0; i < W * H; i += 1) mask[i] = smoothstep(cut - soft, cut + soft, src[i * 4] / 255);
  const u = inflate(mask, W, H);
  const ht = new Float32Array(W * H);
  for (let i = 0; i < W * H; i += 1) ht[i] = Math.sqrt(u[i] * 2) * puff;
  /* one light smoothing pass keeps the reflections calm */
  const hs = new Float32Array(ht);
  for (let p = 0; p < 2; p += 1) {
    for (let y = 1; y < H - 1; y += 1)
      for (let x = 1; x < W - 1; x += 1) {
        const i = y * W + x;
        if (mask[i] < 0.02) continue;
        hs[i] = (ht[i] * 4 + (ht[i - 1] + ht[i + 1] + ht[i - W] + ht[i + W]) * 2 + ht[i - W - 1] + ht[i - W + 1] + ht[i + W - 1] + ht[i + W + 1]) / 16;
      }
    ht.set(hs);
  }
  const out = g.createImageData(W, H);
  const d = out.data;
  for (let y = 1; y < H - 1; y += 1)
    for (let x = 1; x < W - 1; x += 1) {
      const i = y * W + x;
      if (mask[i] < 0.004) continue;
      let nx = -(hs[i + 1] - hs[i - 1]) * 0.5;
      let ny = -(hs[i + W] - hs[i - W]) * 0.5;
      const px = x / ss;
      const py = y / ss;
      nx += wobble * 0.5 * Math.sin(py * 0.031 + px * 0.012) + wobble * 0.35 * Math.sin(px * 0.047 - py * 0.02 + 1.3);
      ny += wobble * 0.6 * Math.sin(px * 0.026 + 0.6) + wobble * 0.3 * Math.cos(px * 0.061 + py * 0.05);
      const len = Math.hypot(nx, ny, 1);
      nx /= len;
      ny /= len;
      const nz = 1 / len;
      const rx = 2 * nz * nx;
      const ry = 2 * nz * ny;
      const rz = 2 * nz * nz - 1;
      /* the horizon sits a little below eye level and bends with the surface */
      const t = Math.max(-1, Math.min(1, -ry + 0.05 + 0.1 * Math.sin(rx * 2.6 + 0.4) + 0.05 * rz));
      let [r, gg, b] = ramp(WORLD, t);
      /* cloud streaks in the sky part */
      if (t > 0.05) {
        const cl = smoothstep(0.52, 0.86, 0.5 + 0.5 * Math.sin(t * 17 + rx * 5 + 1.2 * Math.sin(rx * 7)));
        const q = cl * smoothstep(0.05, 0.25, t) * (1 - smoothstep(0.6, 0.95, t)) * 0.75;
        r += (255 - r) * q;
        gg += (255 - gg) * q;
        b += (255 - b) * q;
      }
      /* a window with one bar, high on the left */
      const wx = rx + 0.44;
      const wy = -ry - 0.52;
      const pane = smoothstep(0.17, 0.155, Math.abs(wx)) * smoothstep(0.15, 0.135, Math.abs(wy)) * smoothstep(0.008, 0.016, Math.abs(wx - 0.01));
      r += (255 - r) * pane;
      gg += (255 - gg) * pane;
      b += (255 - b) * pane;
      /* the disc: a lime sun somewhere above the lettering */
      const dx = rx - (sun[0] - px / w) * 1.5;
      const dy = -ry - (sun[1] === null ? 9 : 0.3);
      const lime = smoothstep(0.34, 0.2, Math.hypot(dx * 0.8, dy * 1.5));
      r += (196 - r) * lime * 0.92;
      gg += (255 - gg) * lime * 0.92;
      b += (28 - b) * lime * 0.92;
      /* lime light in the wet ground */
      const bounce = smoothstep(-0.7, -0.35, t) * smoothstep(-0.05, -0.3, t) * smoothstep(-0.2, 0.7, rx) * 0.42;
      r += (170 - r) * bounce;
      gg += (232 - gg) * bounce;
      b += (30 - b) * bounce;
      /* the rim turns away from everything */
      const edge = smoothstep(0.34, 0.02, nz);
      r *= 1 - edge * 0.62;
      gg *= 1 - edge * 0.52;
      b *= 1 - edge * 0.36;
      const j = i * 4;
      d[j] = r;
      d[j + 1] = gg;
      d[j + 2] = b;
      d[j + 3] = mask[i] * 255;
    }
  g.clearRect(0, 0, W, H);
  g.putImageData(out, 0, 0);
  c.style.width = `${w}px`;
  c.style.height = `${h}px`;
  return c;
}
