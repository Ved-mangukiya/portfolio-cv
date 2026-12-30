/**
 * Two sheets of card. The top one is scored with a blade; where a cut opens, its lips lift a little,
 * the light catches one of them, and the sheet underneath shows through.
 * All coordinates are px on the flat sheet, 1x.
 */
const TAU = Math.PI * 2;
/* drafts are drawn at 1x, finals at 2x */
const SS = Math.max(1, Math.min(2, Math.round(window.devicePixelRatio || 1)));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
function random(seed) {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Smooth value noise on a lattice, 0..1. */
function noiseField(seed) {
  const R = random(seed);
  const N = 256;
  const g = new Float32Array(N * N);
  for (let i = 0; i < N * N; i += 1) g[i] = R();
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = (iy & 255) * N;
    const b = ((iy + 1) & 255) * N;
    const c = ix & 255;
    const d = (ix + 1) & 255;
    return (g[a + c] * (1 - ux) + g[a + d] * ux) * (1 - uy) + (g[b + c] * (1 - ux) + g[b + d] * ux) * uy;
  };
}

/**
 * One stroke of the blade along a cubic curve, opened to a leaf shape.
 * open: widest opening, ear: share of the opening that lies above the stroke.
 */
function slit(p0, p1, p2, p3, open, { ear = 0.6, power = 1, skew = 0, n = 48 } = {}) {
  const at = (t) => {
    const u = 1 - t;
    return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
  };
  const up = [];
  const low = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const [x, y] = at(t);
    const [ax, ay] = at(Math.max(0, t - 0.01));
    const [bx, by] = at(Math.min(1, t + 0.01));
    const l = Math.hypot(bx - ax, by - ay) || 1;
    let nx = (by - ay) / l;
    let ny = -(bx - ax) / l;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const w = open * Math.sin(Math.PI * t ** (1 + skew)) ** power;
    up.push([x + nx * w * ear, y + ny * w * ear]);
    low.push([x - nx * w * (1 - ear), y - ny * w * (1 - ear)]);
  }
  return { pts: [...up, ...low.reverse()], open };
}
/** A straight stroke between two points, bowed sideways by `sag`. */
function slash(a, b, open, { sag = 0, ...rest } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [((b[1] - a[1]) / l) * sag * 1.33, (-(b[0] - a[0]) / l) * sag * 1.33];
  const m = (t) => [lerp(a[0], b[0], t) + n[0], lerp(a[1], b[1], t) + n[1]];
  return slit(a, m(0.33), m(0.67), b, open, { n: 22, ...rest });
}

const trace = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
function layer(w, h, ss) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * ss);
  c.height = Math.round(h * ss);
  const g = c.getContext("2d", { willReadFrequently: true });
  return [c, g];
}
function mapTones(c, stops, { black = 0, white = 1, gamma = 1 } = {}) {
  const g = c.getContext("2d", { willReadFrequently: true });
  const im = g.getImageData(0, 0, c.width, c.height);
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i += 1) {
    const t = clamp((i / 255 - black) / (white - black)) ** gamma;
    let k = 0;
    while (k < stops.length - 2 && t > stops[k + 1][0]) k += 1;
    const f = clamp((t - stops[k][0]) / (stops[k + 1][0] - stops[k][0]));
    for (let q = 0; q < 3; q += 1) lut[i * 3 + q] = lerp(stops[k][1][q], stops[k + 1][1][q], f);
  }
  const d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) | 0;
    d[i] = lut[l * 3];
    d[i + 1] = lut[l * 3 + 1];
    d[i + 2] = lut[l * 3 + 2];
  }
  g.putImageData(im, 0, 0);
  return c;
}

function iron(a, W, H, r) {
  if (r < 1) return a;
  const n = 2 * r + 1;
  const t = new Float32Array(a.length);
  for (let y = 0; y < H; y += 1) {
    let s = 0;
    for (let x = -r; x <= r; x += 1) s += a[y * W + Math.min(W - 1, Math.max(0, x))];
    for (let x = 0; x < W; x += 1) {
      t[y * W + x] = s / n;
      s += a[y * W + Math.min(W - 1, x + r + 1)] - a[y * W + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < W; x += 1) {
    let s = 0;
    for (let y = -r; y <= r; y += 1) s += t[Math.min(H - 1, Math.max(0, y)) * W + x];
    for (let y = 0; y < H; y += 1) {
      a[y * W + x] = s / n;
      s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x];
    }
  }
  return a;
}

/**
 * w, h: sheet size. cuts: list from slit()/slash(). holes: [x, y, r] docker holes.
 * under: canvas of the lower sheet. tone(x, y, noise): colour of the upper sheet as [r, g, b].
 * lift: how strongly lips stand up. Light comes from the upper left.
 */
function scoredSheet({ w, h, ss = SS, cuts, holes = [], under, tone, toast = [122, 58, 18], lift = 1, bump = 1, folds = [], core = "#e9b06a", shadow = "44,10,0", glow = "#ffa31c", hi = 3.2, sheen = [255, 184, 108], heatBy = 1, crack = [176, 108, 52] }) {
  const [c, g] = layer(w, h, ss);
  const [mc, mg] = layer(w, h, ss);
  mg.fillStyle = "#000";
  mg.fillRect(0, 0, mc.width, mc.height);
  mg.fillStyle = "#fff";
  mg.scale(ss, ss);
  cuts.forEach((k) => {
    trace(mg, k.pts);
    mg.fill();
  });
  /* canvas blur only has 256 steps; a box blur in floats irons the steps out, or they show up as contour lines */
  const soft = (r) => {
    const [bc, bg] = layer(w, h, ss);
    bg.filter = `blur(${r * ss}px)`;
    bg.drawImage(mc, 0, 0);
    const raw = bg.getImageData(0, 0, bc.width, bc.height).data;
    const f = new Float32Array(bc.width * bc.height);
    for (let i = 0; i < f.length; i += 1) f[i] = raw[i * 4] / 255;
    return iron(f, bc.width, bc.height, Math.round(r * 0.45 * ss));
  };
  const W = c.width;
  const H = c.height;
  const a1 = soft(2.2);
  const a2 = soft(8);
  const a3 = soft(26);
  const fine = noiseField(11);
  const wide = noiseField(12);
  const R = random(5);
  const ht = new Float32Array(W * H);
  for (let y = 0; y < H; y += 1)
    for (let x = 0; x < W; x += 1) {
      const i = y * W + x;
      const px = x / ss;
      const py = y / ss;
      const blister = fine(px / 5.2, py / 5.2) * 0.5 + fine(px / 11 + 40, py / 11) * 0.9 + fine(px / 2.1, py / 2.1 + 90) * 0.22;
      ht[i] = (a1[i] * 2.6 + a2[i] * 9 + a3[i] * 21) * lift + blister * 1.15 * bump;
    }
  const im = g.createImageData(W, H);
  const d = im.data;
  for (let y = 1; y < H - 1; y += 1)
    for (let x = 1; x < W - 1; x += 1) {
      const i = y * W + x;
      const j = i * 4;
      const px = x / ss;
      const py = y / ss;
      const nx = -(ht[i + 1] - ht[i - 1]) * 0.5 * ss;
      const ny = -(ht[i + W] - ht[i - W]) * 0.5 * ss;
      const l = Math.hypot(nx, ny, 1);
      /* light from the upper left, fairly low */
      const lit = (-0.5 * nx - 0.62 * ny + 0.6) / l;
      const raw = clamp(lit / 0.6, 0.18, 3.2);
      const shade = Math.min(raw, hi);
      const heat = clamp((a2[i] * 0.85 + a3[i] * 0.42) * heatBy);
      let [r, gg, b] = tone(px, py, wide, R);
      r = lerp(r, toast[0], heat);
      gg = lerp(gg, toast[1], heat);
      b = lerp(b, toast[2], heat);
      const spec = clamp((raw - Math.min(hi, 1.3)) * 0.34, 0, 0.62);
      const grain = (R() - 0.5) * 7;
      let q = 0;
      for (const f of folds) {
        const off = Math.abs(px - f);
        if (off < 2.4) q = (off < 1.2 ? 0.62 : 0.28) * (fine(py / 3 + 9, px) > 0.46 ? 1 : 0.16);
      }
      d[j] = lerp(lerp(r * shade, sheen[0], spec), crack[0], q) + grain;
      d[j + 1] = lerp(lerp(gg * shade, sheen[1], spec), crack[1], q) + grain;
      d[j + 2] = lerp(lerp(b * shade, sheen[2], spec), crack[2], q) + grain;
      d[j + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  /* the openings, one by one, so a hairline cut keeps its glow and a wide one gets a real shadow */
  g.save();
  g.scale(ss, ss);
  const all = (pts) => {
    g.beginPath();
    g.rect(-400, -400, w + 800, h + 800);
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };
  cuts.forEach(({ pts, open }) => {
    const k = clamp(open / 120, 0.03, 1);
    const deep = sstep(6, 60, open);
    g.save();
    trace(g, pts);
    g.clip();
    g.drawImage(under, 0, 0, w, h);
    /* narrow cuts would only show a dark crumb or two: keep them the colour of the sheet below */
    g.globalAlpha = 0.86 * (1 - deep);
    g.fillStyle = glow;
    g.fillRect(-10, -10, w + 20, h + 20);
    g.globalAlpha = 1;
    const throwBy = (x, y, blur, alpha) => {
      g.shadowColor = `rgba(${shadow},${alpha})`;
      g.shadowBlur = blur * ss;
      g.shadowOffsetX = x * ss;
      g.shadowOffsetY = y * ss;
      g.fillStyle = "#000";
      all(pts);
      g.fill("evenodd");
    };
    throwBy(0, 0, 3 + 54 * k, lerp(0.2, 0.62, deep));
    throwBy(0.9 + 15 * k, 1.4 + 27 * k, 1.4 + 11 * k, lerp(0.5, 0.94, deep));
    throwBy(0.4 + 6 * k, 0.6 + 11 * k, 0.8 + 5 * k, lerp(0.55, 0.9, deep));
    g.shadowColor = "transparent";
    /* the cut face of the card, lit where it looks back at the window */
    const n = pts.length;
    g.lineWidth = 1.5 + 1.7 * k;
    g.strokeStyle = core;
    for (let i = 0; i < n; i += 1) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[(i + 1) % n];
      const L = Math.hypot(x1 - x0, y1 - y0) || 1;
      /* clockwise outline: the outward normal */
      const ox = (y1 - y0) / L;
      const oy = -(x1 - x0) / L;
      const v = ox * 0.45 + oy * 0.9;
      if (v < 0.12) continue;
      g.globalAlpha = clamp(v * 0.8);
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }
    g.restore();
  });
  holes.forEach(([x, y, r]) => {
    g.fillStyle = "rgba(255,196,110,.35)";
    g.beginPath();
    g.arc(x + 0.5, y + 0.7, r + 0.4, 0, TAU);
    g.fill();
    g.fillStyle = "#ff9d1c";
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.fillStyle = "rgba(70,16,0,.6)";
    g.beginPath();
    g.arc(x - 0.7, y - 1, r * 0.6, 0, TAU);
    g.fill();
  });
  g.restore();
  return c;
}
