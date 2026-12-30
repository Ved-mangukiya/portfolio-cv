/**
 * The bowl is a photograph, relit from the left and printed in soot, ember and bone.
 * The steam is drawn: every pixel is traced backwards through a slow turbulent updraught, and
 * collects density wherever its path crosses one of six very tall letters standing in the broth.
 */
(async () => {
  const W = 1400;
  const H = 1980;
  const S = Math.min(1.3, window.devicePixelRatio || 1);
  const w = Math.round(W * S);
  const h = Math.round(H * S);

  /* the rim of the photographed bowl, fitted to 56 edge points (in a 1400 px wide copy) */
  const RIM = { x: 704.5, y: 504.7, a: 637, b: 409.3, tilt: (2.163 * Math.PI) / 180 };
  const K = 1.17;
  const BOWL = { x: 700, y: 1383, a: RIM.a * K, b: RIM.b * K };

  const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rnd = seeded(404);
  const cells = new Float32Array(512 * 512).map(() => rnd());
  const noise = (x, y) => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    let fx = x - xf;
    let fy = y - yf;
    fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const x0 = xf & 511;
    const x1 = (x0 + 1) & 511;
    const y0 = (yf & 511) << 9;
    const y1 = ((yf + 1) & 511) << 9;
    return (cells[y0 + x0] * (1 - fx) + cells[y0 + x1] * fx) * (1 - fy) + (cells[y1 + x0] * (1 - fx) + cells[y1 + x1] * fx) * fy;
  };
  const step = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  /* ---------- six letters, drawn upright, then spread as they rise ---------- */
  const TOP = 214;
  const FOOT = 1062;
  const LH = FOOT - TOP;
  const STEM = 62;
  const WIDTHS = { C: 194, I: 64, N: 226, D: 196, E: 160, R: 198 };
  const GAP = 48;
  const WORD = "CINDER";
  const wide = [...WORD].reduce((t, c) => t + WIDTHS[c], 0) + GAP * (WORD.length - 1);
  const PAD = 30;
  const plate = (paint, soften = 0) => {
    const c = document.createElement("canvas");
    c.width = wide + PAD * 2;
    c.height = LH + PAD * 2;
    const k = c.getContext("2d", { willReadFrequently: true });
    if (soften) k.filter = `blur(${soften}px)`;
    k.translate(PAD, PAD);
    k.fillStyle = k.strokeStyle = "#fff";
    k.lineWidth = STEM;
    paint(k);
    const d = k.getImageData(0, 0, c.width, c.height).data;
    const out = new Float32Array(c.width * c.height);
    for (let i = 0; i < out.length; i += 1) out[i] = d[i * 4 + 3] / 255;
    return { out, cw: c.width, ch: c.height };
  };
  const s2 = STEM / 2;
  const drawLetter = {
    C: (f, wd) => {
      const r = wd / 2 - s2;
      f.beginPath();
      f.moveTo(wd - s2, LH * 0.3);
      f.lineTo(wd - s2, wd / 2);
      f.arc(wd / 2, wd / 2, r, 0, Math.PI, true);
      f.lineTo(s2, LH - wd / 2);
      f.arc(wd / 2, LH - wd / 2, r, Math.PI, 0, true);
      f.lineTo(wd - s2, LH * 0.7);
      f.stroke();
    },
    I: (f, wd) => f.fillRect(0, 0, wd, LH),
    N: (f, wd) => {
      const t = 52;
      f.fillRect(0, 0, t, LH);
      f.fillRect(wd - t, 0, t, LH);
      f.beginPath();
      f.moveTo(0, 0);
      f.lineTo(t + 6, 0);
      f.lineTo(wd, LH);
      f.lineTo(wd - t - 6, LH);
      f.fill();
    },
    D: (f, wd) => {
      const r = 70;
      f.beginPath();
      f.moveTo(s2, s2);
      f.lineTo(wd - s2 - r, s2);
      f.arc(wd - s2 - r, s2 + r, r, -Math.PI / 2, 0);
      f.lineTo(wd - s2, LH - s2 - r);
      f.arc(wd - s2 - r, LH - s2 - r, r, 0, Math.PI / 2);
      f.lineTo(s2, LH - s2);
      f.closePath();
      f.stroke();
    },
    E: (f, wd) => {
      f.fillRect(0, 0, STEM, LH);
      f.fillRect(0, 0, wd, 66);
      f.fillRect(0, LH * 0.47, wd - 14, 66);
      f.fillRect(0, LH - 66, wd, 66);
    },
    R: (f, wd) => {
      const r = 70;
      const mid = LH * 0.5;
      f.fillRect(0, 0, STEM, LH);
      f.beginPath();
      f.moveTo(s2, s2);
      f.lineTo(wd - s2 - r, s2);
      f.arc(wd - s2 - r, s2 + r, r, -Math.PI / 2, 0);
      f.lineTo(wd - s2, mid - r);
      f.arc(wd - s2 - r, mid - r, r, 0, Math.PI / 2);
      f.lineTo(s2, mid);
      f.moveTo(wd - s2 - r, mid);
      f.arc(wd - s2 - r, mid + r, r, -Math.PI / 2, 0);
      f.lineTo(wd - s2, LH);
      f.stroke();
    },
  };
  const word = (f) => {
    for (const c of WORD) {
      drawLetter[c](f, WIDTHS[c]);
      f.translate(WIDTHS[c] + GAP, 0);
    }
  };
  const type = plate(word, 2.2);
  /** Poster position to letter position: the word is narrower at the broth and spreads as it climbs. */
  const letterAt = (x, y) => {
    const v = (y - TOP) / LH;
    const spread = 0.72 + 0.29 * step(1.1, -0.05, v);
    const u = Math.round((x - W / 2) / spread + wide / 2 + PAD);
    const t = Math.round(y - TOP + PAD);
    if (u < 0 || t < 0 || u >= type.cw || t >= type.ch) return 0;
    // the feet thin out strand by strand instead of ending on a line
    const loose = v > 0.9 ? 1 - step(LH - 58, LH + 6, y - TOP + (noise(x / 11, y / 160) - 0.5) * 74 + (noise(x / 4.5, y / 90 + 7) - 0.5) * 34) : 1;
    return type.out[t * type.cw + u] * loose;
  };

  /* ---------- three slow, divergence-free wind fields ---------- */
  const GW = 1000;
  const g = GW / W;
  const GH = Math.round(H * g);
  const VW = GW >> 1;
  const VH = GH >> 1;
  const wind = [0, 1, 2].map((n) => {
    const psi = new Float32Array((VW + 1) * (VH + 1));
    for (let j = 0; j <= VH; j += 1)
      for (let i = 0; i <= VW; i += 1) {
        const x = i * 2;
        const y = j * 2;
        const lift = 0.45 + 1.1 * step(GH * 0.66, GH * 0.06, y);
        let p = 0;
        for (const [L, a, seed] of [[190, 0.9, 3], [84, 1.05, 17], [36, 0.75, 41], [15, 0.34, 77]])
          p += a * L * (noise(x / L + seed + n * 0.31, y / (L * 1.45) + seed * 2 - n * 0.5) - 0.5);
        psi[j * (VW + 1) + i] = p * lift;
      }
    const u = new Float32Array(VW * VH);
    const v = new Float32Array(VW * VH);
    for (let j = 0; j < VH; j += 1)
      for (let i = 0; i < VW; i += 1) {
        const k = j * (VW + 1) + i;
        u[j * VW + i] = (psi[k + VW + 1] - psi[k]) / 2 + 0.45;
        v[j * VW + i] = -(psi[k + 1] - psi[k]) / 2 - 3.1;
      }
    return { u, v };
  });

  /* ---------- where steam is given off ---------- */
  const LEG = TOP + LH * 0.88; // the strands feeding a letter are as wide as its legs
  const source = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j += 1)
    for (let i = 0; i < GW; i += 1) {
      const x = i / g;
      const y = j / g;
      let d = 0;
      const strands = step(0.32, 0.78, noise(x / 19, y / 190) * 0.55 + noise(x / 8 + 60, y / 110) * 0.45);
      const m = letterAt(x, y);
      if (m) d = m * (0.3 + 1.35 * strands);
      // below the letters the same steam is still on its way up, thinner the closer it is to the soup
      if (y > FOOT - 50 && y < FOOT + 250) d = Math.max(d, letterAt(x, LEG) * step(-50, 0, y - FOOT) * (1 - step(20, 240, y - FOOT)) * (0.05 + 0.62 * strands));
      // the broth breathes too: loose strands between the noodles and the feet of the letters
      const ex = (x - 672) / 440;
      const ey = (y - 1215) / 200;
      const pool = 1 - step(0.3, 1, ex * ex + ey * ey);
      if (pool > 0) d += pool * 0.75 * step(0.5, 0.82, noise(x / 40 + 31, y / 260 + 5) * 0.62 + noise(x / 12, y / 160 + 9) * 0.38);
      source[j * GW + i] = d;
    }

  /* ---------- trace back and gather ---------- */
  const STEPS = 46;
  const MARK = 9; // how far back the smoke's own texture is read
  const weight = Array.from({ length: STEPS }, (_, k) => 0.62 * Math.exp(-k / 5) + 0.38 * Math.exp(-k / 17));
  const total = weight.reduce((a, c) => a + c, 0);
  const rho = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j += 1)
    for (let i = 0; i < GW; i += 1) {
      let x = i;
      let y = j;
      let sum = 0;
      let tx = i;
      let ty = j;
      for (let k = 0; k < STEPS; k += 1) {
        const xi = x | 0;
        const yi = y | 0;
        if (xi < 0 || yi < 0 || xi >= GW - 1 || yi >= GH - 1) break;
        sum += source[yi * GW + xi] * weight[k];
        const c = (yi >> 1) * VW + (xi >> 1);
        const field = wind[k < 12 ? 0 : k < 26 ? 1 : 2];
        x -= field.u[c];
        y -= field.v[c];
        if (k === MARK) {
          tx = x;
          ty = y;
        }
      }
      const px0 = i / g;
      const py0 = j / g;
      const high = step(FOOT, TOP, py0);
      // fibres carried along by the draught
      const fibre = noise(tx / 7, ty / 130) * 0.38 + noise(tx / 17 + 9, ty / 210) * 0.36 + noise(tx / 40, ty / 150 + 50) * 0.26;
      const silk = 0.42 + 1.1 * step(0.28, 0.74, fibre);
      // a ghost of the letter itself keeps it readable; the rest is only what the draught carries
      const bend = 5 + 13 * high;
      const lx = px0 + (noise(px0 / 88, py0 / 120) - 0.5) * 2 * bend + (noise(px0 / 21 + 5, py0 / 34) - 0.5) * 8;
      const ly = py0 + (noise(px0 / 70 + 40, py0 / 90) - 0.5) * bend;
      const eaten = noise(tx / 52 + 3, ty / 130) * 0.6 + noise(tx / 19, ty / 60 + 21) * 0.4;
      const ghost = (letterAt(lx, ly) + letterAt(lx + 2, ly + 14) + letterAt(lx - 2, ly + 30)) / 3;
      const foot = step(FOOT - 230, FOOT - 90, py0);
      const body = ghost * (1 - (0.74 - 0.5 * foot) * step(0.47 - 0.05 * high, 0.7, eaten)) * (1 + 0.8 * foot);
      const wisp = Math.pow(sum / total, 1.15);
      rho[j * GW + i] = (body * 0.46 + wisp * 0.84) * silk * step(6, 130, py0);
    }

  /* ---------- light it like cloth: bone from the left, ember from the right ---------- */
  const blurred = (R) => {
    const tmp = new Float32Array(GW * GH);
    const out = new Float32Array(GW * GH);
    const span = R * 2 + 1;
    for (let j = 0; j < GH; j += 1) {
      let t = 0;
      for (let i = 0; i < span; i += 1) t += rho[j * GW + i];
      for (let i = R; i < GW - R - 1; i += 1) {
        tmp[j * GW + i] = t / span;
        t += rho[j * GW + i + R + 1] - rho[j * GW + i - R];
      }
    }
    for (let i = 0; i < GW; i += 1) {
      let t = 0;
      for (let j = 0; j < span; j += 1) t += tmp[j * GW + i];
      for (let j = R; j < GH - R - 1; j += 1) {
        out[j * GW + i] = t / span;
        t += tmp[(j + R + 1) * GW + i] - tmp[(j - R) * GW + i];
      }
    }
    return out;
  };
  const fine = blurred(2);
  const broad = blurred(9);
  const steam = document.createElement("canvas");
  steam.width = GW;
  steam.height = GH;
  const sctx = steam.getContext("2d");
  const simg = sctx.createImageData(GW, GH);
  for (let j = 12; j < GH - 12; j += 1) {
    const row = j * GW;
    const y = j / g;
    const low = step(420, 1180, y);
    let shade = 0;
    for (let i = 12; i < GW - 12; i += 1) {
      const d = rho[row + i];
      shade = shade * 0.975 + d;
      const gx = (broad[row + i + 3] - broad[row + i - 3]) * 5.2 + (fine[row + i + 2] - fine[row + i - 2]) * 0.85;
      const gy = (broad[row + i + GW * 3] - broad[row + i - GW * 3]) * 4 + (fine[row + i + GW * 2] - fine[row + i - GW * 2]) * 0.6;
      const n = 1 / Math.sqrt(1 + gx * gx + gy * gy);
      const key = Math.max(0, (gx * 0.86 + gy * 0.14 + 0.62) * n) * Math.exp(-0.008 * shade) * (1.16 - 0.3 * (i / GW));
      const fire = Math.max(0, (-gx * 0.95 - gy * 0.2 + 0.12) * n) * (0.6 + 0.7 * low) * (0.7 + 0.45 * (i / GW));
      const o = (row + i) * 4;
      simg.data[o] = Math.min(255, 262 * key + 236 * fire + 20);
      simg.data[o + 1] = Math.min(255, 250 * key + 78 * fire + 14);
      simg.data[o + 2] = Math.min(255, 232 * key + 34 * fire + 11);
      simg.data[o + 3] = 255 * (1 - Math.exp(-1.75 * d));
    }
  }
  sctx.putImageData(simg, 0, 0);

  /* ---------- the bowl ---------- */
  const photo = new Image();
  photo.src = "../../photos/cinder-ramen-poster/bowl.jpg";
  await photo.decode();
  const stage = document.createElement("canvas");
  stage.width = w;
  stage.height = h;
  const b = stage.getContext("2d", { willReadFrequently: true });
  b.imageSmoothingQuality = "high";
  b.scale(S, S);
  b.translate(BOWL.x, BOWL.y);
  b.rotate(-RIM.tilt);
  b.scale(K, K);
  b.drawImage(photo, -RIM.x, -RIM.y, 1400, (1400 * photo.naturalHeight) / photo.naturalWidth);
  b.setTransform(1, 0, 0, 1, 0, 0);
  const shot = b.getImageData(0, 0, w, h);
  const px = shot.data;

  const lut = (stops) => {
    const t = new Float32Array(256 * 3);
    for (let i = 0; i < 256; i += 1) {
      const v = i / 255;
      let k = 0;
      while (k < stops.length - 2 && v > stops[k + 1][0]) k += 1;
      const q = Math.min(1, Math.max(0, (v - stops[k][0]) / (stops[k + 1][0] - stops[k][0])));
      for (let c = 0; c < 3; c += 1) t[i * 3 + c] = stops[k][1][c] + (stops[k + 1][1][c] - stops[k][1][c]) * q;
    }
    return t;
  };
  const bone = lut([[0, [17, 14, 12]], [0.22, [44, 31, 25]], [0.5, [128, 88, 62]], [0.78, [214, 178, 140]], [1, [248, 239, 226]]]);
  const ember = lut([[0, [20, 11, 9]], [0.2, [78, 22, 12]], [0.45, [176, 52, 26]], [0.7, [232, 98, 48]], [1, [255, 206, 142]]]);

  for (let j = 0; j < h; j += 1) {
    const y = j / S;
    for (let i = 0; i < w; i += 1) {
      const x = i / S;
      const o = (j * w + i) * 4;
      const ex = (x - BOWL.x) / BOWL.a;
      const ey = (y - BOWL.y) / BOWL.b;
      const q = Math.sqrt(ex * ex + ey * ey);
      if (q > 1.012) {
        px[o] = 18; px[o + 1] = 15; px[o + 2] = 13; px[o + 3] = 255;
        continue;
      }
      const r = px[o];
      const gg = px[o + 1];
      const bb = px[o + 2];
      const lum = (0.32 * r + 0.56 * gg + 0.12 * bb) / 255;
      const hot = step(0.2, 0.42, (r - gg) / (r + 1)) * step(0.35, 0.65, (r - bb) / (r + 1));
      const green = step(0.0, 0.18, (gg - r) / (gg + 1));
      // one lamp, low on the left; the far side of the bowl only gets the kitchen fire
      const lamp = 0.1 + 1.02 * Math.exp(-(((x - 330) / 560) ** 2)) * (0.72 + 0.28 * step(1000, 1450, y));
      let v = (1.75 * lum - 0.62 * lum * lum) * lamp * (1 - 0.4 * green);
      v = v / (1 + 0.32 * v * v); // roll the highlights off, the egg white keeps its shape
      const heat = Math.min(1, hot + 0.35 * step(850, 1300, x));
      // yolk and pumpkin glow, the broth under them stays a deep red
      v = Math.min(1, v + (1.95 * Math.pow(lum, 1.55) * lamp - v) * hot);
      const n = Math.min(255, (v * 255) | 0) * 3;
      let R = bone[n] + (ember[n] - bone[n]) * heat;
      let G = bone[n + 1] + (ember[n + 1] - bone[n + 1]) * heat;
      let B = bone[n + 2] + (ember[n + 2] - bone[n + 2]) * heat;
      // light catching the lip of the bowl
      const inset = (1 - q) * BOWL.b;
      const ang = Math.atan2(ey, ex);
      const grit = 0.8 + 0.4 * noise(x / 3, y / 3);
      const key = Math.exp(-(((ang - 2.62) / 0.62) ** 2)) + 0.5 * Math.exp(-(((ang + 2.7) / 0.5) ** 2));
      const lip = Math.exp(-(((inset - 9) / 5) ** 2)) * 0.75 + Math.exp(-(((inset - 22) / 15) ** 2)) * 0.22;
      R += 236 * lip * key * grit * 0.7;
      G += 206 * lip * key * grit * 0.7;
      B += 172 * lip * key * grit * 0.7;
      const kick = Math.exp(-(((ang - 0.42) / 0.5) ** 2)) * Math.exp(-(((inset - 7) / 4.5) ** 2));
      R += 214 * kick * grit * 0.85;
      G += 60 * kick * grit * 0.85;
      B += 26 * kick * grit * 0.85;
      const edge = 1 - step(0.994, 1.008, q);
      px[o] = 18 + (R - 18) * edge;
      px[o + 1] = 15 + (G - 15) * edge;
      px[o + 2] = 13 + (B - 13) * edge;
      px[o + 3] = 255;
    }
  }
  b.putImageData(shot, 0, 0);

  /* ---------- put together, then matte grain ---------- */
  const canvas = document.getElementById("plate");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(stage, 0, 0);
  ctx.drawImage(steam, 0, 0, w, h);
  const last = ctx.getImageData(0, 0, w, h);
  const z = last.data;
  for (let i = 0; i < z.length; i += 4) {
    const l = (z[i] + z[i + 1] + z[i + 2]) / 765;
    const n = (rnd() + rnd() - 1) * (9 + 17 * l * (1 - l) * 2);
    z[i] += n;
    z[i + 1] += n * 0.96;
    z[i + 2] += n * 0.9;
  }
  ctx.putImageData(last, 0, 0);
  window.__ready = true;
})();
