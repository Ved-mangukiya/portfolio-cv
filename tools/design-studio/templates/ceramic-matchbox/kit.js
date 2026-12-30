/* Isometric kit: projection, seeded noise, light. World units are millimetres. */
const W = 1600, H = 1066, S = window.devicePixelRatio || 1;
const cv = document.getElementById("c");
cv.width = W * S; cv.height = H * S;
const ctx = cv.getContext("2d");
ctx.scale(S, S);
ctx.imageSmoothingQuality = "high";

const COLS = 14;                              // the site's 30° lattice for this piece
const CELL = (1.1547005384 * W) / COLS;       // one lattice cell along an axis = 19 mm = half a box
const K = CELL / 19;                          // px per mm along any axis
const C30 = Math.cos(Math.PI / 6);
const BOX = { w: 38, l: 57, h: 15 };
const ORIGIN = [(5 * W) / COLS, 1.5 * CELL];  // a lattice node; carries the top faces of the boxes
const P = (x, y, z = 0) => [ORIGIN[0] + (x - y) * C30 * K, ORIGIN[1] + ((x + y) / 2 - (z - BOX.h)) * K];

const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(",")},${a})`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scale = (c, k) => c.map((v) => v * k);

/** Smooth value noise, 0..1 */
function valueNoise(seed, n = 256) {
  const r = rng(seed);
  const g = Float32Array.from({ length: n * n }, r);
  const at = (x, y) => g[(((y % n) + n) % n) * n + (((x % n) + n) % n)];
  return (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    let fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    return (at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx) * (1 - fy) + (at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx) * fy;
  };
}

/* Light: a window high up behind the boxes, to the right. Shadows fall towards us. */
const DL = (() => { const v = [-0.44, 0.5, -0.76]; const n = Math.hypot(...v); return v.map((a) => a / n); })();
const SKY = 0.6;
const TOP = -DL[2] + SKY;
/** sRGB multiplier for a flat face with this normal, 1 = a face that looks straight up */
const lit = (n) => ((Math.max(0, -(DL[0] * n[0] + DL[1] * n[1] + DL[2] * n[2])) + SKY * (0.5 + 0.5 * n[2]) + 0.05 * (1 - n[2])) / TOP) ** (1 / 2.2);
const LT = 1, LR = lit([1, 0, 0]), LL = lit([0, 1, 0]);

/** Draw in millimetres on a plane: origin, and the world directions of u and v. */
function face(o, u, v, draw, clip) {
  const p = P(...o);
  const a = P(o[0] + u[0], o[1] + u[1], o[2] + u[2]);
  const b = P(o[0] + v[0], o[1] + v[1], o[2] + v[2]);
  ctx.save();
  ctx.transform(a[0] - p[0], a[1] - p[1], b[0] - p[0], b[1] - p[1], p[0], p[1]);
  if (clip) { ctx.beginPath(); ctx.rect(...clip); ctx.clip(); }
  draw(ctx);
  ctx.restore();
}
function quad(pts, fill, c = ctx) {
  c.beginPath();
  pts.forEach((q, i) => { const s = P(...q); if (i) c.lineTo(...s); else c.moveTo(...s); });
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
const multiply = (g, k, x, y, w, h) => { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = typeof k === "number" ? css([255 * k, 255 * k, 255 * k]) : k; g.fillRect(x, y, w, h); g.restore(); };
const linear = (g, x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
const radial = (g, x0, y0, r0, x1, y1, r1, stops) => { const q = g.createRadialGradient(x0, y0, r0, x1, y1, r1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; };

/** Convex hull, for the shadow of a box */
function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; list.forEach((q) => { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); }); h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
}
const corners = ([x0, y0, z0, x1, y1, z1]) => [x0, x1].flatMap((x) => [y0, y1].flatMap((y) => [z0, z1].map((z) => [x, y, z])));

/**
 * Light that really reaches the table: hard shadows from many points of the window and of the
 * sky dome, averaged. Sharp where a box touches the table, soft further away.
 */
function tableLight(solids) {
  const q = 1;
  const c = canvas(W * q, H * q);
  const g = c.getContext("2d", { willReadFrequently: true });
  const n = c.width * c.height;
  const key = new Float32Array(n), sky = new Float32Array(n);
  const r = rng(77);
  const cast = (d, into) => {
    g.setTransform(q, 0, 0, q, 0, 0);
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#000";
    solids.forEach((pts) => {
      const h = hull(pts.map(([x, y, z]) => P(x - (d[0] / d[2]) * z, y - (d[1] / d[2]) * z, 0)));
      g.beginPath(); h.forEach((s, i) => (i ? g.lineTo(...s) : g.moveTo(...s))); g.closePath(); g.fill();
    });
    const data = g.getImageData(0, 0, c.width, c.height).data;
    for (let i = 0, j = 3; i < n; i += 1, j += 4) into[i] += data[j];
  };
  const NK = 56, NS = 110;
  for (let i = 0; i < NK; i += 1) {
    const a = i * 2.39996, rr = Math.sqrt((i + 0.5) / NK) * 0.13;
    const d = [DL[0] + Math.cos(a) * rr, DL[1] + Math.sin(a) * rr * 1.2, DL[2]];
    cast(d, key);
  }
  for (let i = 0; i < NS; i += 1) {
    const u = (i + r()) / NS, a = i * 2.39996 + r();
    const s = Math.sqrt(u) * 0.985;
    cast([Math.cos(a) * s, Math.sin(a) * s, -Math.sqrt(1 - s * s)], sky);
  }
  const out = canvas(W * q, H * q);
  const og = out.getContext("2d");
  const img = og.createImageData(c.width, c.height);
  for (let i = 0; i < n; i += 1) {
    const k = 1 - key[i] / (255 * NK), s = 1 - sky[i] / (255 * NS);
    const light = (-DL[2] * k + SKY * s ** 1.15 + 0.012) / TOP;
    const m = light ** 0.95;
    img.data[i * 4] = 2; img.data[i * 4 + 1] = 5; img.data[i * 4 + 2] = 26;
    img.data[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, 1 - m)) + (r() - 0.5) * 1.4);
  }
  og.putImageData(img, 0, 0);
  return out;
}
