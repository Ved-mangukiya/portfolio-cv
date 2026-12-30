/**
 * The course. One height field feeds everything on the board: the contour lines, the number,
 * the route and the profile on the hem. Nothing here is drawn by eye.
 *
 * All positions are board px (1600 x 1066). Heights are metres.
 */
(() => {
  const W = 1600, H = 1066, STEP = 3;
  // the centre of the 4, where the route crosses itself, lies on the upper left golden crossing
  const BIB = { cx: 620.3, cy: 428.4, w: 1000, h: 690, rot: (-5.5 * Math.PI) / 180 };
  const cos = Math.cos(BIB.rot), sin = Math.sin(BIB.rot);
  const toBoard = ([x, y]) => [BIB.cx + x * cos - y * sin, BIB.cy + x * sin + y * cos];

  // ── seeded value noise ──
  let seed = 47;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const G = 256, grid = Float32Array.from({ length: G * G }, () => rnd() * 2 - 1);
  const at = (i, j) => grid[(j & 255) * G + (i & 255)];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = fade(x - i), v = fade(y - j);
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => { let s = 0, a = 1, n = 0; for (let k = 0; k < 5; k += 1) { s += a * noise(x, y); n += a; a *= 0.47; const t = x; x = x * 1.62 + y * 1.18 + 5.2; y = y * 1.62 - t * 1.18 + 1.3; } return s / n; };

  // ── the route, in bib space: one line that rides 0, then 4, then 7 ──
  const ZERO = "M -318 138 C -276 138 -240 102 -240 60 L -240 -104 C -240 -146 -276 -182 -318 -182 C -360 -182 -396 -146 -396 -104 L -396 60 C -396 102 -360 138 -318 138";
  const FOUR = "M 38 138 L 38 -150 Q 38 -182 19 -154 L -98 27 Q -116 56 -82 56 L 102 56";
  const SEVEN = "M 236 -182 L 356 -182 Q 396 -182 384 -146 L 290 138";
  const tail = (d) => d.replace(/^M [-\d.]+ [-\d.]+/, "");
  const ROUTE =
    "M -612 306 C -556 312 -540 226 -474 208 C -408 190 -386 138 -318 138" + tail(ZERO) +
    " C -256 138 -222 190 -160 204 C -66 224 38 226 38 138" + tail(FOUR) +
    " C 154 56 178 8 178 -56 C 178 -122 180 -182 236 -182" + tail(SEVEN) +
    " C 274 190 306 222 372 212 C 440 202 528 170 562 232 C 592 288 548 330 544 388";

  const NS = "http://www.w3.org/2000/svg";
  const sample = (d, gap) => {
    const p = document.createElementNS(NS, "path"); p.setAttribute("d", d);
    const L = p.getTotalLength(), n = Math.round(L / gap), out = [];
    for (let i = 0; i <= n; i += 1) { const q = p.getPointAtLength((L * i) / n); out.push(toBoard([q.x, q.y])); }
    return { pts: out, length: L };
  };
  const ridges = [ZERO, FOUR, SEVEN].map((d) => sample(d, 5).pts);
  const all = ridges.flat();

  // ── height field ──
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const nx = Math.ceil(W / STEP) + 5, ny = Math.ceil(H / STEP) + 5, OFF = 2 * STEP;
  const raw = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
    const x = i * STEP - OFF, y = j * STEP - OFF;
    let d2 = 1e9;
    for (const [px, py] of all) { const q = (px - x) ** 2 + (py - y) ** 2; if (q < d2) d2 = q; }
    const d = Math.sqrt(d2);
    const wild = 16 + 300 * smooth(80, 320, d);
    const u = x + 640 - BIB.cx, v = y + 446 - BIB.cy; // the terrain moves with the bib
    const crest = smooth(80, 10, d) * (96 * noise(u * 0.0088 + 2.4, v * 0.0088 + 6.1) + 22 * noise(u * 0.027 + 9.3, v * 0.027 + 1.2));
    raw[j * nx + i] = 596 + wild * 1.5 * fbm(u * 0.0056 + 3.1, v * 0.0056 + 8.7) + crest + 580 * smooth(132, 2, d);
  }
  const look = (f, x, y) => {
    const u = (x + OFF) / STEP, v = (y + OFF) / STEP, i = Math.min(nx - 2, Math.max(0, Math.floor(u))), j = Math.min(ny - 2, Math.max(0, Math.floor(v)));
    const a = u - i, b = v - j, k = j * nx + i;
    return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + nx] * (1 - a) + f[k + nx + 1] * a) * b;
  };

  // ── 112 km, sampled every 100 m. Relief is scaled about 1,000 m until the climbing adds up to 1,840 m ──
  const KM = 112, CLIMB = 1840, SNOW = 1000;
  const route = sample(ROUTE, sample(ROUTE, 50).length / (KM * 10)).pts;
  const flat = route.map(([x, y]) => look(raw, x, y));
  let up = 0; for (let i = 1; i < flat.length; i += 1) up += Math.max(0, flat[i] - flat[i - 1]);
  const k = CLIMB / up;
  const field = raw.map((h) => SNOW + k * (h - SNOW));
  const profile = flat.map((h, i) => ({ km: (i * KM) / (flat.length - 1), m: SNOW + k * (h - SNOW) }));

  // ── marching squares, stitched into whole lines ──
  const contour = (level) => {
    const link = new Map(), pos = new Map();
    const V = (i, j) => field[j * nx + i] - level;
    const cross = (i1, j1, i2, j2, key) => {
      if (!pos.has(key)) { const a = V(i1, j1), b = V(i2, j2), t = a / (a - b); pos.set(key, [(i1 + (i2 - i1) * t) * STEP - OFF, (j1 + (j2 - j1) * t) * STEP - OFF]); }
      return key;
    };
    const join = (a, b) => { (link.get(a) || link.set(a, []).get(a)).push(b); (link.get(b) || link.set(b, []).get(b)).push(a); };
    for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
      const a = V(i, j) > 0, b = V(i + 1, j) > 0, c = V(i + 1, j + 1) > 0, d = V(i, j + 1) > 0;
      const code = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
      if (code === 0 || code === 15) continue;
      const id = j * nx + i;
      const T = () => cross(i, j, i + 1, j, id * 2), L = () => cross(i, j, i, j + 1, id * 2 + 1), B = () => cross(i, j + 1, i + 1, j + 1, (id + nx) * 2), R = () => cross(i + 1, j, i + 1, j + 1, (id + 1) * 2 + 1);
      const mid = V(i, j) + V(i + 1, j) + V(i + 1, j + 1) + V(i, j + 1) > 0;
      if (code === 5 || code === 10) { const s = (code === 5) === mid; if (s) { join(L(), T()); join(B(), R()); } else { join(L(), B()); join(T(), R()); } }
      else if (code === 1 || code === 14) join(L(), B());
      else if (code === 2 || code === 13) join(B(), R());
      else if (code === 4 || code === 11) join(T(), R());
      else if (code === 7 || code === 8) join(L(), T());
      else if (code === 3 || code === 12) join(L(), R());
      else join(T(), B());
    }
    const lines = [], used = new Set();
    const walk = (start) => {
      const line = [start]; used.add(start);
      let cur = start, next = link.get(cur).find((n) => !used.has(n));
      while (next !== undefined) { line.push(next); used.add(next); cur = next; next = link.get(cur).find((n) => !used.has(n)); }
      return { closed: line.length > 2 && link.get(cur).includes(start), pts: line.map((n) => pos.get(n)) };
    };
    for (const [n, l] of link) if (l.length === 1 && !used.has(n)) lines.push(walk(n));
    for (const n of link.keys()) if (!used.has(n)) lines.push(walk(n));
    return lines;
  };

  const heights = profile.map((p) => p.m);
  let steepest = 0; for (let i = 10; i < heights.length; i += 1) steepest = Math.max(steepest, (heights[i] - heights[i - 10]) / 10);
  window.COURSE = {
    W, H, BIB, toBoard, route, profile, contour, KM, SNOW, INTERVAL: 25,
    low: Math.min(...heights), high: Math.max(...heights), steepest, scale: k,
    min: field.reduce((a, b) => Math.min(a, b), 1e9), max: field.reduce((a, b) => Math.max(a, b), -1e9),
    climb: heights.reduce((s, h, i) => s + (i ? Math.max(0, h - heights[i - 1]) : 0), 0),
    kmAt: (km) => route[Math.round((km / KM) * (route.length - 1))], at: (x, y) => look(field, x, y),
  };
})();
