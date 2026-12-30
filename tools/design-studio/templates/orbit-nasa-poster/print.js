/* print.js: black, gold foil and one halftone on bone paper. Canvas 2D, seeded, identical every time. */
(async () => {
  const W = 1400, H = 1980, S = window.devicePixelRatio || 1;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rng = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const noise2 = (seed) => { const r = rng(seed); const v = Float32Array.from({ length: 65536 }, () => r() * 2 - 1); const at = (x, y) => v[((y & 255) << 8) | (x & 255)];
    return (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy); return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), w); }; };
  const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  const PAPER = [240, 238, 231], INK = [11, 13, 16];
  const AXIS = 924.5, Y0 = 118, K = 0.004407;            // px per km, the same for path, Earth and Moon
  const WORD = { base: 1427, size: 350 };
  const SHOT = { size: 2480, earth: [0.5645, 0.516], at: [AXIS, 806] };

  const photo = new Image(); photo.src = "../../photos/orbit-nasa-poster/earthrise.jpg"; await photo.decode();
  await document.fonts.load('500 40px "Jost"', "APOL"); await document.fonts.load('400 40px "Jost"', "a"); await document.fonts.ready;

  const cv = document.getElementById("c"); cv.width = W * S; cv.height = H * S;
  const ctx = cv.getContext("2d");
  const px = SHOT.at[0] - SHOT.earth[0] * SHOT.size, py = SHOT.at[1] - SHOT.earth[1] * SHOT.size;

  /* ---- ground ---- */
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.fillStyle = `rgb(${INK})`; ctx.fillRect(0, 0, W, H);

  /* ---- the photographed Earth: the only colour on the sheet ---- */
  ctx.save(); ctx.globalCompositeOperation = "lighten"; ctx.filter = "contrast(1.06) saturate(1.08)";
  const ex = 0.47, ey = 0.44, ew = 0.19, eh = 0.15, N = photo.naturalWidth;
  ctx.drawImage(photo, ex * N, ey * N, ew * N, eh * N, px + ex * SHOT.size, py + ey * SHOT.size, ew * SHOT.size, eh * SHOT.size);
  ctx.restore();

  /* ---- route in sheet coordinates: way out on the left ---- */
  const P = (p) => ({ x: AXIS - p.y * K, y: Y0 + p.x * K, t: p.t });
  const thin = (a) => { const o = [a[0]]; for (const p of a) { const q = o[o.length - 1]; if (Math.hypot(p.x - q.x, p.y - q.y) > 1.2) o.push(p); } o.push(a[a.length - 1]); return o; };
  const out = thin(Route.out.map(P)), home = thin(Route.home.map(P)), park = Route.park.map(P);
  const loop = [...park, ...out, ...home];

  const foil = (x, y, ang) => {
    const g = 0.5 + 0.5 * Math.cos(2 * (ang - 1.05) + (x + y) * 0.0042);
    const t = 0.3 + 0.7 * g;
    const stops = [[126, 88, 32], [201, 154, 73], [236, 205, 139], [255, 243, 209]];
    const f = clamp(t) * 2.72, i = Math.min(2, Math.floor(f)), k = f - i;
    return stops[i].map((v, j) => Math.round(lerp(v, stops[i + 1][j], k)));
  };
  const gold = (pts, w, keep = () => true) => {
    ctx.lineCap = "round"; ctx.lineWidth = w;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i]; if (!keep(a) || !keep(b)) continue;
      ctx.strokeStyle = `rgb(${foil(b.x, b.y, Math.atan2(b.y - a.y, b.x - a.x))})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  };
  const LINE = 6;

  // Earth at the scale of the line
  ctx.fillStyle = `rgb(${PAPER})`; ctx.beginPath(); ctx.arc(AXIS, Y0, Route.R_EARTH * K, 0, 7); ctx.fill();
  gold(loop, LINE);

  /* ---- APOLLO: both O's centred on the line ---- */
  ctx.font = `500 ${WORD.size}px Jost`; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  const m = (c) => { const q = ctx.measureText(c); return { l: -q.actualBoundingBoxLeft, r: q.actualBoundingBoxRight, w: q.actualBoundingBoxRight + q.actualBoundingBoxLeft, up: q.actualBoundingBoxAscent, dn: q.actualBoundingBoxDescent }; };
  const O = m("O"), A = m("A"), Pp = m("P"), L = m("L");
  const oy = WORD.base - (O.up - O.dn) / 2;
  const at = (leg, y) => leg.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) && b.y > 400 ? b : a));
  const o1 = at(out, oy).x, o2 = at(home, oy).x;
  const letters = [];
  const put = (c, box, left) => letters.push([c, left - box.l, left, left + box.w]);
  put("O", O, o1 - O.w / 2); put("O", O, o2 - O.w / 2);
  const inner = (o2 - O.w / 2) - (o1 + O.w / 2), gapL = (inner - 2 * L.w) / 3;
  put("L", L, o1 + O.w / 2 + gapL + 3.5); put("L", L, o1 + O.w / 2 + 2 * gapL + L.w + 7);
  const left = 56, pLeft = o1 - O.w / 2 - 18 - Pp.w; put("P", Pp, pLeft); put("A", A, left);
  ctx.strokeStyle = `rgb(${INK})`; ctx.lineWidth = 10; ctx.lineJoin = "round";
  for (const [c, x] of letters) if (c === "O") ctx.strokeText(c, x, WORD.base);
  ctx.fillStyle = `rgb(${PAPER})`;
  for (const [c, x] of letters) ctx.fillText(c, x, WORD.base);

  // over the top of each O, then through it
  const above = (p) => p.y < oy && p.y > 1000;
  ctx.save(); ctx.lineCap = "butt"; ctx.strokeStyle = `rgb(${INK})`; ctx.lineWidth = LINE + 7.5;
  for (const leg of [out, home]) { const q = leg.filter(above); ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
  ctx.restore();
  gold(out, LINE, above); gold(home, LINE, above);

  /* ---- the Moon: a black halftone on bare paper, thinning out until only paper is left ---- */
  const dw = W * S, dh = H * S, top = Math.floor((py + 0.72 * SHOT.size) * S), mh = dh - top;
  const mc = make(dw, mh), mx = mc.getContext("2d", { willReadFrequently: true });
  mx.imageSmoothingQuality = "high";
  mx.drawImage(photo, px * S, py * S - top, SHOT.size * S, SHOT.size * S);
  const shot = mx.getImageData(0, 0, dw, mh), d = shot.data;
  const lum = new Float32Array(dw * mh);
  for (let i = 0; i < lum.length; i++) lum[i] = (0.3 * d[i * 4] + 0.55 * d[i * 4 + 1] + 0.15 * d[i * 4 + 2]) / 255;
  const edge = new Float32Array(dw);
  for (let x = 0; x < dw; x++) { let y = 0; while (y < mh && lum[y * dw + x] < 0.13) y++; edge[x] = y; }
  // local mean at quarter size, sky filled in so that the limb does not glow
  const q = 4 * S, bw = Math.ceil(dw / q), bh = Math.ceil(mh / q); let mean = new Float32Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const X = Math.min(dw - 1, x * q + 2), e = edge[X] + 6 * S; const Y = Math.min(mh - 1, Math.max(e, y * q + 2)) | 0; mean[y * bw + x] = lum[Y * dw + X]; }
  const box = (src, r) => { const o = new Float32Array(src.length), o2 = new Float32Array(src.length);
    for (let y = 0; y < bh; y++) { let s = 0; for (let k = -r; k <= r; k++) s += src[y * bw + clamp(k, 0, bw - 1)]; for (let x = 0; x < bw; x++) { o[y * bw + x] = s / (2 * r + 1); s += src[y * bw + Math.min(bw - 1, x + r + 1)] - src[y * bw + Math.max(0, x - r)]; } }
    for (let x = 0; x < bw; x++) { let s = 0; for (let k = -r; k <= r; k++) s += o[clamp(k, 0, bh - 1) * bw + x]; for (let y = 0; y < bh; y++) { o2[y * bw + x] = s / (2 * r + 1); s += o[Math.min(bh - 1, y + r + 1) * bw + x] - o[Math.max(0, y - r) * bw + x]; } }
    return o2; };
  mean = box(box(mean, 14), 14);
  const soft = (src, w, h, r) => { const o = new Float32Array(src.length), o2 = new Float32Array(src.length), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; for (let k = -r; k <= r; k++) s += src[y * w + clamp(k, 0, w - 1)]; for (let x = 0; x < w; x++) { o[y * w + x] = s / n; s += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let k = -r; k <= r; k++) s += o[clamp(k, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o2[y * w + x] = s / n; s += o[Math.min(h - 1, y + r + 1) * w + x] - o[Math.max(0, y - r) * w + x]; } }
    return o2; };
  const calm = soft(lum, dw, mh, Math.max(1, Math.round(1.1 * S)));
  const wide = box(box(mean, 26), 26);
  const grain = noise2(7), age = noise2(21), fibre = noise2(33);
  const PITCH = 5.4, c45 = Math.SQRT1_2 / PITCH, TAU = Math.PI * 2;
  const img = mx.createImageData(dw, mh), o = img.data;
  for (let y = 0; y < mh; y++) {
    const Y = (y + top) / S;
    for (let x = 0; x < dw; x++) {
      const i = y * dw + x, X = x / S; if (y < edge[x] - 2) continue;
      const depth = (y - edge[x]) / S;
      const mu = mean[Math.min(bh - 1, (y / q) | 0) * bw + Math.min(bw - 1, (x / q) | 0)];
      const low = smooth(1610, 1790, Y);
      const wi = wide[Math.min(bh - 1, (y / q) | 0) * bw + Math.min(bw - 1, (x / q) | 0)];
      const base = lerp(0.4, 0.66, smooth(20, 330, depth)) + 0.33 * low;
      const rel = ((depth > 3 ? calm[i] : lum[i]) - mu) * lerp(9, 4, low) + (mu - wi) * lerp(5, 2, low);
      const hold = Math.max(smooth(620, 470, X) * smooth(1815, 1845, Y) * smooth(1965, 1935, Y), smooth(990, 1040, X) * smooth(1815, 1845, Y) * smooth(1920, 1890, Y)); // held back under the small type
      const tone = clamp(base + (rel / (1 + 1.1 * Math.abs(rel))) * (1 - 0.8 * hold) + 0.12 * hold + 0.7 * Math.exp(-Math.max(0, depth) / 1.8));
      const u = (X + Y) * c45, v = (X - Y) * c45;
      const f = 0.5 + 0.25 * (Math.cos(TAU * u) + Math.cos(TAU * v));
      const cover = 1 - tone;
      const ink = clamp((cover - f) * (PITCH * S) * 0.55 + 0.5);
      const g = 1 + 0.018 * grain(X * 0.9, Y * 0.9) + 0.012 * fibre(X * 0.08, Y * 1.1) - 0.03 * smooth(0.1, 0.9, age(X * 0.006, Y * 0.006));
      const alpha = smooth(-1.5, 1.5, y - edge[x]);
      for (let k = 0; k < 3; k++) o[i * 4 + k] = lerp(PAPER[k] * g * (k === 2 ? 0.985 : 1), INK[k], ink);
      o[i * 4 + 3] = 255 * alpha;
    }
  }
  mx.putImageData(img, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(mc, 0, top); ctx.setTransform(S, 0, 0, S, 0, 0);

  /* ---- behind the Moon the line carries on as a hidden line: dashes, and no gold ---- */
  const limb = (x) => (edge[clamp(Math.round(x * S), 0, dw - 1)] + top) / S;
  const hidden = [...out, ...home].filter((p) => p.y > limb(p.x) + 6);
  const turn = hidden.reduce((b, p, i) => (p.y > hidden[b].y ? i : b), 0);
  let run = 0; for (let i = 1; i <= turn; i++) run += Math.hypot(hidden[i].x - hidden[i - 1].x, hidden[i].y - hidden[i - 1].y);
  ctx.lineCap = "butt"; ctx.setLineDash([15, 10]); ctx.lineDashOffset = 7.5 - (run % 25);
  for (const [w, col] of [[9.5, `rgb(${PAPER})`], [4.2, "#0d0e10"]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); hidden.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
  ctx.setLineDash([]);
  const moonY = Y0 + Route.D * K;
  ctx.fillStyle = `rgb(${PAPER})`; ctx.beginPath(); ctx.arc(AXIS, moonY, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#0d0e10"; ctx.beginPath(); ctx.arc(AXIS, moonY, Route.R_MOON * K, 0, 7); ctx.fill();

  /* ---- a mark for each day on the line ---- */
  const marks = document.getElementById("marks");
  const total = 2 * Route.coast;
  for (let h = 20; h < total; h += 20) {
    const leg = h < Route.coast ? out : home;
    const i = leg.reduce((b, p, j) => (Math.abs(p.t - h) < Math.abs(leg[b].t - h) ? j : b), 0);
    const p = leg[i], r = leg[Math.max(0, i - 3)], s = leg[Math.min(leg.length - 1, i + 3)];
    let nx = -(s.y - r.y), ny = s.x - r.x; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
    const side = p.x < AXIS ? -1 : 1; if (Math.sign(nx) !== side) { nx = -nx; ny = -ny; }
    if (p.y > limb(p.x) - 20) continue; // no marks while the signal is gone
    ctx.strokeStyle = "#d9b066"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x + nx * 7, p.y + ny * 7); ctx.lineTo(p.x + nx * 19, p.y + ny * 19); ctx.stroke();
    const e = document.createElement("div"); e.textContent = `${h} h`; e.className = "t"; e.style.cssText = `position:absolute;color:#f0efea;top:${p.y + ny * 26 - 7}px;` + (side < 0 ? `right:${W - (p.x + nx * 26)}px` : `left:${p.x + nx * 26}px`);
    marks.appendChild(e);
  }
  /* ---- fifty-odd years in a drawer: ink rubbed thin along the edges, paper a little yellow there ---- */
  const full = ctx.getImageData(0, 0, dw, dh), a = full.data, rub = noise2(51), rub2 = noise2(52);
  for (let y = 0; y < dh; y++) {
    const Y = y / S, ye = Math.min(Y, H - Y);
    for (let x = 0; x < dw; x++) {
      const X = x / S, e = Math.min(ye, X, W - X), i = (y * dw + x) * 4;
      if (e < 70) {
        const corner = Math.hypot(Math.min(X, W - X), Math.min(Y, H - Y));
        const wear = -0.9 + 1.7 * Math.max(0, rub(X * 0.02, Y * 0.02)) + 0.9 * rub2(X * 0.45, Y * 0.45) + 3.4 * smooth(16, 0, corner);
        const w = smooth(0.9, -0.9, e - wear);
        const yellow = 0.8 * smooth(62, 0, e + 16 * rub(X * 0.012, Y * 0.012)) ** 1.6;
        for (let k = 0; k < 3; k++) { const pp = PAPER[k] * [0.985, 0.965, 0.91][k]; const v = a[i + k] * (1 - yellow * [0.035, 0.05, 0.12][k]); a[i + k] = lerp(v, pp, w * 0.92); }
      }
      if (a[i] > 225 && a[i + 2] > 205 && Y < 1430) { const gr = 1 + 0.02 * grain(X * 0.9, Y * 0.9) + 0.012 * fibre(X * 0.08, Y * 1.1) - 0.012; a[i] *= gr; a[i + 1] *= gr; a[i + 2] *= gr; }
      if (a[i] < 40) { const mo = 1.3 * grain(X * 0.7, Y * 0.7) + 1.4 * age(X * 0.02, Y * 0.02); a[i] += mo; a[i + 1] += mo; a[i + 2] += mo; }
    }
  }
  ctx.putImageData(full, 0, 0);
  window.__ready = true;
})();
