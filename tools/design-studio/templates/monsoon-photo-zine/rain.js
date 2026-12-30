/* What the cover and the four spreads share: silver prints, words made of rain, falling lines, the grease pencil and the film edge.
   Lean is measured from the vertical, in degrees, the way the streaks lie in each photo: + falls to the left, - to the right. */
const DPR = window.devicePixelRatio || 1;
const PAPER = "#ece9e2", INK = "#131313", RED = "#c9372a";
const rad = (d) => (d * Math.PI) / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ramp = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rng = (seed) => { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return c; };
const load = async (name) => { const i = new Image(); i.src = `../../photos/monsoon-photo-zine/${name}.jpg`; await i.decode(); return i; };

/* ---------- the print ---------- */
// film grain: soft clumps, not pixels. One tile, always the same.
const GRAIN = (() => {
  const n = 1024, r = rng(77), a = new Float32Array(n * n), b = new Float32Array(n * n);
  for (let i = 0; i < a.length; i += 1) a[i] = r() + r() + r() - 1.5;
  for (let y = 0; y < n; y += 1) {
    const m = y * n, u = ((y + n - 1) % n) * n, l = ((y + 1) % n) * n;
    for (let x = 0; x < n; x += 1) { const w = (x + n - 1) % n, e = (x + 1) % n; b[m + x] = a[m + x] * 0.42 + (a[m + e] + a[m + w] + a[l + x] + a[u + x]) * 0.26 + (a[l + e] + a[u + w] + a[u + e] + a[l + w]) * 0.12; }
  }
  return { n, b };
})();
const TONE = (() => {
  const stops = [[0, 15, 15, 16], [0.18, 34, 33, 33], [0.5, 112, 107, 100], [0.8, 190, 186, 178], [1, 236, 233, 226]], t = new Uint8Array(1025 * 3);
  for (let i = 0; i <= 1024; i += 1) { const v = i / 1024; let k = 0; while (k < stops.length - 2 && v > stops[k + 1][0]) k += 1; const [a, b] = [stops[k], stops[k + 1]], f = (v - a[0]) / (b[0] - a[0]); for (let c = 0; c < 3; c += 1) t[i * 3 + c] = Math.round(mix(a[c + 1], b[c + 1], f)); }
  return t;
})();
/** crop = [x, y, w, h] in parts of the photo; burn(x, y) returns the light left at that spot, x and y in parts of the print. */
function silver(img, crop, w, h, { black = 0.03, white = 0.97, gamma = 1, light = 1, burn = null, grain = 0.05, scale = DPR } = {}) {
  const c = sheet(w * scale, h * scale), g = c.getContext("2d", { willReadFrequently: true }), W = c.width, H = c.height;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, crop[0] * img.naturalWidth, crop[1] * img.naturalHeight, crop[2] * img.naturalWidth, crop[3] * img.naturalHeight, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H), p = d.data, step = 2 / scale, curve = new Float32Array(1021);
  for (let i = 0; i <= 1020; i += 1) curve[i] = clamp((i / 1020 - black) / (white - black)) ** gamma * light;
  // dodging and burning is slow and soft, so a coarse map is enough
  const cell = 10, gw = Math.ceil(W / cell) + 2, gh = Math.ceil(H / cell) + 2, map = new Float32Array(gw * gh).fill(1);
  if (burn) for (let y = 0; y < gh; y += 1) for (let x = 0; x < gw; x += 1) map[y * gw + x] = burn((x * cell) / W, (y * cell) / H);
  for (let y = 0, i = 0; y < H; y += 1) {
    const my = (y / cell) | 0, fy = y / cell - my, row = my * gw, seed = (((y * step) | 0) % GRAIN.n) * GRAIN.n;
    for (let x = 0; x < W; x += 1, i += 4) {
      const mx = (x / cell) | 0, fx = x / cell - mx, k = row + mx, m = (map[k] * (1 - fx) + map[k + 1] * fx) * (1 - fy) + (map[k + gw] * (1 - fx) + map[k + gw + 1] * fx) * fy;
      let L = curve[(p[i] * 1.2 + p[i + 1] * 2.36 + p[i + 2] * 0.44) | 0] * m;
      if (L > 0.75) L = 0.75 + 0.25 * (1 - Math.exp(-(L - 0.75) * 4));
      L += GRAIN.b[seed + (((x * step) | 0) % GRAIN.n)] * grain * (0.45 + 2.2 * L * (1 - L));
      const t = (L <= 0 ? 0 : L >= 1 ? 1024 : (L * 1024) | 0) * 3; p[i] = TONE[t]; p[i + 1] = TONE[t + 1]; p[i + 2] = TONE[t + 2];
    }
  }
  g.putImageData(d, 0, 0); return c;
}

/* ---------- words made of rain ---------- */
const CAP = {};
function fit(g, text, w, cap, { family = "Archivo", weight = 900, stretch = "normal", gap = 0 }) {
  g.font = `${weight} 1000px "${family}"`; g.fontStretch = stretch; g.letterSpacing = `${gap}px`;
  const m = g.measureText(text), k = CAP[family] || (CAP[family] = g.measureText("H").actualBoundingBoxAscent);
  return { sy: cap / k, sx: w / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft), left: m.actualBoundingBoxLeft };
}
/** The word is only a place where the rain is heavier: a few thousand streaks, each starting and stopping at the edge of a letter. */
function rainWord(g, text, { x, y, w, cap, lean = 0, weight = 900, stretch = "expanded", gap = 20, seed = 1, tail = 160, drip = 0.5, pitch = 1.5, alpha = 1, until = null, body = 0.34, scale = DPR }) {
  const W = g.canvas.width, H = g.canvas.height, m = sheet(W, H), mg = m.getContext("2d", { willReadFrequently: true });
  mg.scale(scale, scale); const f = fit(mg, text, w, cap, { weight, stretch, gap });
  mg.translate(x + f.left * f.sx, y + cap); mg.scale(f.sx, f.sy); mg.fillStyle = "#fff"; mg.fillText(text, 0, 0);
  const a = mg.getImageData(0, 0, W, H).data, on = (px, py) => { const X = Math.round(px), Y = Math.round(py); return X >= 0 && Y >= 0 && X < W && Y < H && a[(Y * W + X) * 4 + 3] > 120; };
  const r = rng(seed), D = [-Math.sin(rad(lean)), Math.cos(rad(lean))], Q = [D[1], -D[0]];
  const box = [[x - 9, y - 9], [x + w + 9, y - 9], [x - 9, y + cap + 9], [x + w + 9, y + cap + 9]].map(([p, q]) => [p * scale, q * scale]);
  const S = box.map((p) => p[0] * Q[0] + p[1] * Q[1]), T = box.map((p) => p[0] * D[0] + p[1] * D[1]);
  const t0 = Math.min(...T), t1 = Math.max(...T);
  // the letters hold together from far away because the air inside them is a little lighter
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = body * alpha; g.filter = `blur(${1.2 * scale}px)`; g.drawImage(tinted(m), 0, 0); g.filter = "none";
  g.lineCap = "round";
  const streak = (s, from, to, wide, strong, head) => {
    const p = [Q[0] * s + D[0] * from, Q[1] * s + D[1] * from], q = [Q[0] * s + D[0] * to, Q[1] * s + D[1] * to], k = g.createLinearGradient(p[0], p[1], q[0], q[1]);
    k.addColorStop(0, `rgba(240,238,232,${strong * head})`); k.addColorStop(0.3, `rgba(240,238,232,${strong})`); k.addColorStop(0.82, `rgba(244,242,236,${strong})`); k.addColorStop(1, `rgba(240,238,232,${head > 0.5 ? strong * 0.7 : 0})`);
    g.strokeStyle = k; g.lineWidth = wide; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
  };
  g.globalAlpha = alpha;
  for (let s = Math.min(...S); s < Math.max(...S); s += pitch * scale * (0.55 + 0.9 * r())) {
    let from = null;
    for (let t = t0; t <= t1 + 1; t += 1) {
      const inside = t <= t1 && on(Q[0] * s + D[0] * t, Q[1] * s + D[1] * t);
      if (inside && from === null) from = t;
      if (!inside && from !== null) {
        let at = from; const last = t;
        while (at < last) {
          const len = (16 + 120 * r() * r()) * scale, to = Math.min(last, at + len), wide = (0.7 + 1.25 * r() * r()) * scale;
          streak(s, at, to, wide, 0.55 + 0.45 * r(), at === from ? 0.95 : 0.55); at = to + (1 + 5 * r() * r()) * scale;
        }
        if (r() < drip) {
          let len = tail * scale * (0.12 + -Math.log(1 - r() * 0.95) * 0.55); const e = [Q[0] * s + D[0] * last, Q[1] * s + D[1] * last];
          if (until) { const room = (until(e[0] / scale, e[1] / scale) - e[1] / scale) * scale / D[1]; len = Math.min(len, Math.max(0, room)); }
          if (len > 3) { const k = g.createLinearGradient(e[0], e[1], e[0] + D[0] * len, e[1] + D[1] * len), v = 0.25 + 0.6 * r(); k.addColorStop(0, `rgba(240,238,232,${v})`); k.addColorStop(0.6, `rgba(240,238,232,${v * 0.55})`); k.addColorStop(1, "rgba(240,238,232,0)"); g.strokeStyle = k; g.lineWidth = (0.6 + 0.8 * r()) * scale; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[0] + D[0] * len, e[1] + D[1] * len); g.stroke(); }
        }
        from = null;
      }
    }
  }
  g.restore();
}
function tinted(m) { const c = sheet(m.width, m.height), g = c.getContext("2d"); g.drawImage(m, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#f0eee8"; g.fillRect(0, 0, c.width, c.height); return c; }

/* ---------- falling lines ---------- */
/** One line of text falling along the rain. The letters start close together and spread as they pick up speed:
    the same extra gap for every letter, wide or narrow, a little more each time. */
function fall(g, text, { x, y, lean = 0, size = 22, weight = 500, stretch = "normal", family = "Archivo", ink = PAPER, alpha = 1, speed = 0.12, track = 0.3, end = null }) {
  g.save(); g.font = `${weight} ${size}px "${family}"`; g.fontStretch = stretch; g.letterSpacing = `${track}px`; g.wordSpacing = speed ? `${size * 0.09}px` : "0px"; g.textRendering = "geometricPrecision"; g.textBaseline = "alphabetic"; g.fillStyle = ink; g.globalAlpha = alpha;
  const chars = Array.from(text), n = chars.length, last = speed * size, long = g.measureText(text).width + (last * (n - 1)) / 2;
  g.translate(x, y); g.rotate(rad(90 + lean)); if (end !== null) g.translate(-long, 0);
  let before = ""; chars.forEach((c, i) => { g.fillText(c, g.measureText(before).width + (last * i * i) / (2 * n), size * 0.34); before += c; });
  g.restore(); return long;
}

/* ---------- grease pencil ---------- */
const spline = (pts, step = 2) => {
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i += 1) { const [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < n; j += 1) { const t = j / n, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); out.push([f(0), f(1)]); } }
  out.push(pts[pts.length - 1]); return out;
};
const TOOTH = (() => { const n = 512, c = sheet(n, n), g = c.getContext("2d"), d = g.createImageData(n, n); for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) d.data[(y * n + x) * 4 + 3] = 255 * clamp((GRAIN.b[y * GRAIN.n + x] - 0.34) * 1.5); g.putImageData(d, 0, 0); return c; })();
/** A blunt wax stick: a bundle of bristles, each one catching or skipping as the hand presses and lifts. */
function wax(g, pts, width, { seed = 1, press = 1 } = {}) {
  const r = rng(seed), P = spline(pts, 1.5), n = P.length, bristles = Math.max(12, Math.round(width * 2.4)), pad = width * 1.5, k = g.getTransform().a;
  const x0 = Math.min(...P.map((p) => p[0])) - pad, y0 = Math.min(...P.map((p) => p[1])) - pad, x1 = Math.max(...P.map((p) => p[0])) + pad, y1 = Math.max(...P.map((p) => p[1])) + pad;
  const l = sheet((x1 - x0) * k, (y1 - y0) * k), q = l.getContext("2d"); q.scale(k, k); q.translate(-x0, -y0); q.lineJoin = "round"; q.lineCap = "round";
  const knots = Array.from({ length: Math.ceil(n / 50) + 4 }, () => r()), slow = (i) => { const f = i / 50, a = Math.floor(f), t = f - a; return mix(knots[a], knots[a + 1], t * t * (3 - 2 * t)); };
  const N = P.map((_, i) => { const a = P[Math.max(0, i - 3)], b = P[Math.min(n - 1, i + 3)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  for (let b = 0; b < bristles; b += 1) {
    const o = ((b + 0.5) / bristles) * 2 - 1, edge = Math.abs(o) ** 2.6, tint = (r() - 0.5) * 26; let v = r(), open = false;
    q.strokeStyle = `rgb(${201 + tint},${55 + tint * 0.8},${42 + tint * 0.7})`; q.lineWidth = (width / bristles) * 1.7;
    const at = (i) => { const w = (width / 2) * (0.84 + 0.22 * slow(i + 23)); return [P[i][0] + N[i][0] * o * w, P[i][1] + N[i][1] * o * w]; };
    for (let i = 0; i < n; i += 3) {
      v = clamp(v + (r() - 0.5) * 0.3); const on = press * (0.78 + 0.36 * slow(i)) * ramp(-2, Math.min(8, n * 0.12), i) * ramp(-2, Math.min(24, n * 0.25), n - i) - edge * 0.5 - v * 0.44 > 0.14;
      if (on && !open) { q.beginPath(); q.moveTo(...at(i)); open = true; } else if (on) q.lineTo(...at(i)); else if (open) { q.stroke(); open = false; }
    }
    if (open) q.stroke();
  }
  // the tooth of the paper: wax sits on the high spots
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "destination-out"; q.fillStyle = q.createPattern(TOOTH, "repeat"); q.fillRect(0, 0, l.width, l.height);
  g.save(); g.globalAlpha = 0.95; g.drawImage(l, x0, y0, x1 - x0, y1 - y0); g.restore();
}
/** A ring drawn in one go: it overshoots its own start, like every ring drawn by hand. */
function ring(g, cx, cy, rx, ry, width, { seed = 1, from = -2.2, turn = 6.9, tilt = 0 } = {}) {
  const r = rng(seed), pts = [], n = 26, w = [r(), r(), r()].map((v) => v * 6.28);
  for (let i = 0; i <= n; i += 1) { const t = i / n, a = from + turn * t, k = 1 + 0.018 * Math.sin(a * 2 + w[0]) + 0.012 * Math.sin(a * 3 + w[1]) + mix(-0.035, 0.045, t), X = Math.cos(a) * rx * k, Y = Math.sin(a) * ry * k; pts.push([cx + X * Math.cos(tilt) - Y * Math.sin(tilt), cy + X * Math.sin(tilt) + Y * Math.cos(tilt)]); }
  wax(g, pts, width, { seed });
}
const HAND = {
  "2": { w: 0.62, s: [[[0.05, 0.27], [0.14, 0.08], [0.34, 0], [0.53, 0.09], [0.56, 0.3], [0.42, 0.56], [0.2, 0.82], [0.03, 1.0]], [[0.03, 0.985], [0.3, 0.96], [0.64, 0.97]]] },
  "1": { w: 0.32, s: [[[0.02, 0.24], [0.2, 0.02], [0.2, 0.4], [0.17, 1.02]]] },
  "°": { w: 0.32, s: [[[0.13, 0], [0.03, 0.09], [0.07, 0.21], [0.19, 0.2], [0.24, 0.08], [0.14, -0.01]]] },
  N: { w: 0.7, s: [[[0.06, 1.0], [0.08, 0.5], [0.1, 0.02]], [[0.1, 0.0], [0.34, 0.5], [0.6, 1.0]], [[0.6, 1.02], [0.62, 0.5], [0.66, -0.04]]] },
  A: { w: 0.72, s: [[[0.0, 1.02], [0.18, 0.5], [0.34, 0.0]], [[0.34, 0.0], [0.48, 0.5], [0.64, 1.0]], [[0.12, 0.66], [0.32, 0.63], [0.56, 0.62]]] },
  "?": { w: 0.6, s: [[[0.04, 0.2], [0.16, 0.03], [0.4, 0.0], [0.54, 0.16], [0.44, 0.38], [0.27, 0.53], [0.27, 0.74]], [[0.25, 0.95], [0.3, 0.98], [0.3, 1.03], [0.25, 1.03], [0.25, 0.97]]] },
};
function hand(g, text, x, y, h, width, seed = 5) { let at = x; const r = rng(seed); for (const c of text) { const d = HAND[c]; const j = (r() - 0.5) * 0.05; d.s.forEach((s, i) => wax(g, s.map(([a, b]) => [at + a * h, y + (b + j) * h]), width, { seed: seed * 7 + i + c.charCodeAt(0), press: 1.05 })); at += d.w * h * 1.12; } return at; }

/* ---------- the film edge ---------- */
const EDGE = 60, northing = (lat) => 1000 - (lat / 30) * 1000;
/** Right-hand edge of every spread: 35 mm film as a ruler. One hole is one degree of latitude, the equator at the foot of the page. */
function filmEdge(g, here = []) {
  const x = 1600 - EDGE; g.save(); g.fillStyle = "#1c1b1a"; g.fillRect(x, 0, EDGE, 1000); g.fillStyle = "rgba(236,233,226,.13)"; g.fillRect(x, 0, 1, 1000);
  for (let d = 1; d < 30; d += 1) {
    const y = northing(d + 0.5), lit = here.includes(d) || d === 21;
    g.fillStyle = "#070707"; g.beginPath(); g.roundRect(x + 33, y - 7, 18, 14, 3.4); g.fill(); g.strokeStyle = "rgba(236,233,226,.2)"; g.lineWidth = 0.8; g.stroke();
    g.save(); g.translate(x + 17, y); g.rotate(-Math.PI / 2); g.font = `${lit ? 600 : 400} 13px "IBM Plex Mono"`; g.fillStyle = lit ? PAPER : "rgba(236,233,226,.42)"; g.textAlign = "center"; g.fillText(`${d}A`, 0, 4.4); g.restore();
  }
  g.restore();
}
/** The page number is the latitude of the picture, set at that height, with where and when falling from it. */
function folio(g, frame, lat, place, x, { ink = PAPER, side = "right" } = {}) {
  const y = northing(lat); g.save(); g.fillStyle = ink; g.font = `800 40px "Archivo"`; g.fontStretch = "condensed"; g.textAlign = side; g.fillText(frame, side === "right" ? x + 13 : x - 13, y + 14); g.restore();
  fall(g, place, { x, y: y + 34, size: 13.5, weight: 500, family: "IBM Plex Mono", ink, speed: 0, track: 0 });
}

/* ---------- the paper ---------- */
/** A printed spread lying open: the fold takes the light, the pages roll into it. */
function fold(g, { staples = false, white = false } = {}) {
  g.save(); const m = 800, k = g.createLinearGradient(m - 90, 0, m + 90, 0), d = white ? 0.42 : 0.7;
  [[0, 0], [0.3, 0.05], [0.44, 0.2], [0.49, 0.55], [0.5, 1], [0.51, 0.62], [0.55, 0.22], [0.68, 0.05], [1, 0]].forEach(([s, v]) => k.addColorStop(s, `rgba(8,8,8,${v * d})`)); g.fillStyle = k; g.fillRect(m - 90, 0, 180, 1000);
  const l = g.createLinearGradient(m - 130, 0, m + 150, 0); [[0, 0], [0.22, 0.03], [0.42, 0], [0.55, 0], [0.7, 0.042], [1, 0]].forEach(([s, v]) => l.addColorStop(s, `rgba(255,253,247,${v})`)); g.fillStyle = l; g.fillRect(m - 130, 0, 280, 1000);
  if (staples) [250, 750].forEach((y, i) => [[-29, -2.4, 0.5], [2.4, 29, -0.7]].forEach(([a, b, t], j) => {
    const X = m + (i ? 0.4 : -0.3), tip = [m + t * (j ? 1.6 : 2.2), y + (j ? a : b)], root = [X, y + (j ? b : a)];
    g.lineCap = "round"; g.strokeStyle = "rgba(0,0,0,.5)"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(root[0] + 1.6, root[1] + 1.2); g.lineTo(tip[0] + 1.8, tip[1] + 1.4); g.stroke();
    g.strokeStyle = "#8d8b86"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(...root); g.lineTo(...tip); g.stroke(); g.strokeStyle = "#f4f2ec"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(root[0] - 0.6, root[1]); g.lineTo(tip[0] - 0.6, tip[1]); g.stroke();
  }));
  g.restore();
}
async function page(draw) {
  window.__ready = false;
  const faces = ['900 expanded 40px "Archivo"', '900 40px "Archivo"', '500 40px "Archivo"', '600 40px "Archivo"', '800 condensed 40px "Archivo"', '400 20px "IBM Plex Mono"', '500 20px "IBM Plex Mono"', '600 20px "IBM Plex Mono"'];
  await Promise.all([...faces.map((f) => document.fonts.load(f, "MONSOON 21°N")), ...["400", "600", "800"].map((w) => document.fonts.load(`${w} 40px "Anek Gujarati"`, "આવ રે વરસાદ"))]);
  const c = document.querySelector("canvas"), g = c.getContext("2d"); c.width = 1600 * DPR; c.height = 1000 * DPR; g.scale(DPR, DPR);
  await draw(g, c); window.__ready = true;
}
