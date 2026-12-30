/* Hearth: three boxes on a painted table, one match already struck. */
const SLEEVE = 0.7, WALL = 0.65, SLACK = 0.8;   // thickness of card, thickness of drawer board, play between them
const MATCH_TOP = 13.6;                        // matches lie 1.4 mm under the label…
const DROP = BOX.h - MATCH_TOP;                // …so they shift 1.4 mm sideways to stay in line with the stripes

const BOXES = [
  { x: 0, dir: -1, out: 40, art: labelSun, field: INK.vermilion, head: INK.mustard, seed: 4, missing: 7, scratches: [[30, 6.2, 22, 1.9, 1, 0.6]] },
  { x: 47.5, dir: 1, out: 20, art: labelArch, field: INK.green, head: INK.vermilion, seed: 9, scratches: [] },
  { x: 95, dir: -1, out: 28, art: labelVessel, field: INK.mustard, head: INK.green, seed: 15, scratches: [[9, 9.6, 15, -0.8, 0.5, 0.35], [31, 5.4, 12, 0.7, 0.35, 0.3]] },
];

/* ---------- table ---------- */
function table() {
  const x0 = -110, y0 = -150, w = 330, h = 360, q = 7;
  const c = canvas(w * q, h * q), g = c.getContext("2d");
  g.scale(q, q); g.translate(-x0, -y0);
  g.fillStyle = "#143374"; g.fillRect(x0, y0, w, h);
  const r = rng(501);
  const seams = [-150, -58, 31, 122, 211];
  for (let k = 0; k < 4; k += 1) {
    const a = seams[k], b = seams[k + 1], t = (r() - 0.5) * 0.1;
    g.fillStyle = t > 0 ? `rgba(70,120,220,${t})` : `rgba(4,10,40,${-t * 1.6})`;
    g.fillRect(x0, a, w, b - a);
    // brush marks run along the plank
    for (let i = 0; i < 1500; i += 1) {
      const y = a + r() * (b - a), x = x0 + r() * w, l = 20 + r() * 110;
      g.strokeStyle = r() < 0.52 ? `rgba(94,142,232,${0.02 + r() * 0.05})` : `rgba(3,8,38,${0.03 + r() * 0.07})`;
      g.lineWidth = 0.1 + r() * 0.35;
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 0.7, x + l * 0.7, y + (r() - 0.5) * 0.7, x + l, y); g.stroke();
    }
    // the grain that still shows through the paint
    for (let i = 0; i < 26; i += 1) {
      const y = a + r() * (b - a), amp = 0.5 + r() * 2;
      g.strokeStyle = `rgba(4,10,44,${0.1 + r() * 0.12})`; g.lineWidth = 0.18 + r() * 0.3;
      g.beginPath();
      for (let x = x0; x <= x0 + w; x += 6) { const yy = y + Math.sin(x / (30 + i) + i) * amp; if (x === x0) g.moveTo(x, yy); else g.lineTo(x, yy); }
      g.stroke();
    }
    // seam
    g.fillStyle = "rgba(2,5,24,.9)"; g.fillRect(x0, b - 0.35, w, 0.7);
    g.fillStyle = "rgba(120,165,245,.4)"; g.fillRect(x0, b + 0.35, w, 0.28);
    g.fillStyle = "rgba(2,5,24,.25)"; g.fillRect(x0, b - 1.3, w, 0.95);
  }
  // chips and old scorch marks: this table has met matches before
  for (let i = 0; i < 34; i += 1) {
    const s = seams[1 + Math.floor(r() * 3)], x = x0 + r() * w, y = s + (r() - 0.5) * 2.4;
    g.fillStyle = r() < 0.6 ? "rgba(176,150,112,.5)" : "rgba(110,150,226,.35)";
    g.beginPath(); g.ellipse(x, y, 0.3 + r() * 1.3, 0.15 + r() * 0.4, (r() - 0.5) * 0.5, 0, 7); g.fill();
  }
  face([x0, y0, 0], [1, 0, 0], [0, 1, 0], (k) => k.drawImage(c, x0 - x0, 0, w, h));
}

/* ---------- a match ---------- */
const WOOD = [247, 216, 156];
function prism(a, b, up, w, h, faces) {
  // a, b: ends of the lower centre line. Draws the three sides that face us.
  const d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(...d), t = [-d[1] / n, d[0] / n];
  const at = (p, s, z) => [p[0] + t[0] * s * w / 2, p[1] + t[1] * s * w / 2, p[2] + z];
  const side = t[0] + t[1] > 0 ? 1 : -1;
  quad([at(a, -1, h), at(b, -1, h), at(b, 1, h), at(a, 1, h)], faces.top);
  quad([at(a, side, h), at(b, side, h), at(b, side, 0), at(a, side, 0)], faces.side);
  return { t, side, at };
}
function head(c3, dir, a, b, ink, k = 1, seed = 1) {
  // an ellipsoid of revolution: half length a along dir, radius b. Exact outline in this projection.
  const n = dir;
  const cov = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? b * b : 0) + (a * a - b * b) * n[i] * n[j]));
  const m = [[C30, -C30, 0], [0.5, 0.5, -1]];
  const q = [0, 1].map((i) => [0, 1].map((j) => { let s = 0; for (let u = 0; u < 3; u += 1) for (let v = 0; v < 3; v += 1) s += m[i][u] * cov[u][v] * m[j][v]; return s; }));
  const tr = q[0][0] + q[1][1], det = q[0][0] * q[1][1] - q[0][1] ** 2;
  const l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - det));
  const ang = Math.atan2(l1 - q[0][0], q[0][1]);
  const [sx, sy] = P(...c3);
  const R1 = Math.sqrt(l1) * K, R2 = Math.sqrt(l2) * K;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.beginPath(); ctx.ellipse(0, 0, R1, R2, ang, 0, 7);
  const r = Math.max(R1, R2);
  const hx = 0.27 * R2, hy = -0.26 * R2;
  ctx.fillStyle = radial(ctx, hx * 1.35, hy * 1.35, 0, 0, 0, r * 1.12, [
    [0, css(scale(mix(ink, [255, 250, 235], 0.13), k))], [0.36, css(scale(ink, 0.98 * k))], [0.7, css(scale(ink, 0.66 * k))], [1, css(scale(ink, 0.32 * k))]]);
  ctx.fill();
  ctx.clip();
  const rr = rng(seed);
  for (let i = 0; i < 150; i += 1) {
    const x = (rr() * 2 - 1) * r, y = (rr() * 2 - 1) * r, s = 0.25 + rr() * 0.75;
    ctx.fillStyle = rr() < 0.55 ? `rgba(20,4,0,${0.15 * k})` : `rgba(255,240,214,${0.17 * k})`;
    ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = radial(ctx, hx * 1.6, hy * 1.6, 0, hx * 1.6, hy * 1.6, R2 * 0.5, [[0, `rgba(255,248,230,${0.3 * k})`], [0.5, `rgba(255,248,230,${0.12 * k})`], [1, "rgba(255,248,230,0)"]]);
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
}
/** dirY: where the head points along y. k darkens a match that lies deeper. */
function match(x, yHead, dirY, len, zTop, ink, seed, k = 1) { // len is what can be seen
  const r = rng(seed * 131 + 7);
  const skew = (r() - 0.5) * 0.5;
  const wood = scale(mix(WOOD, r() < 0.5 ? [226, 190, 134] : [250, 234, 200], r() * 0.45), k);
  const a = [x, yHead + -dirY * 1.6, zTop - STICK], b = [x + skew, yHead - dirY * len, zTop - STICK];
  const s0 = P(a[0], a[1], zTop), s1 = P(b[0], b[1], zTop);
  const { at, side } = prism(a, b, 1, STICK, STICK, {
    top: linear(ctx, ...s0, ...s1, [[0, css(scale(wood, 0.97))], [0.12, css(wood)], [1, css(scale(wood, 0.985))]]),
    side: css(scale(mix(wood, [120, 66, 24], 0.35), 0.46)),
  });
  // the side is brightest at its top edge and dark where it meets its neighbour
  quad([at(a, side, STICK), at(b, side, STICK), at(b, side, STICK - 0.4), at(a, side, STICK - 0.4)], css(scale(wood, 0.74)));
  quad([at(a, -side, STICK), at(b, -side, STICK), at(b, -side * 0.86, STICK), at(a, -side * 0.86, STICK)], css(scale([255, 240, 206], k), 0.55));
  // grain
  for (let i = 0; i < 5; i += 1) {
    const o = -0.8 + i * 0.4 + r() * 0.2, f0 = r() * 0.5, f1 = f0 + 0.2 + r() * 0.5;
    const L = (f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + STICK];
    const p0 = at(L(f0), o, 0), p1 = at(L(Math.min(1, f1)), o + (r() - 0.5) * 0.1, 0);
    ctx.strokeStyle = r() < 0.6 ? `rgba(150,104,52,${0.24 * k})` : `rgba(255,246,222,${0.4 * k})`;
    ctx.lineWidth = 0.5 + r() * 0.7;
    ctx.beginPath(); ctx.moveTo(...P(p0[0], p0[1], zTop)); ctx.lineTo(...P(p1[0], p1[1], zTop)); ctx.stroke();
  }
  head([x, yHead, zTop - STICK / 2 + 0.05], [0, dirY, 0], 2.6 + r() * 0.35, 1.42 + r() * 0.1, scale(ink, 0.96 + r() * 0.08), k, seed);
}

/* ---------- drawer ---------- */
function drawer(b) {
  const x0 = b.x + SLACK, x1 = b.x + BOX.w - SLACK, zt = BOX.h - SLACK, zb = 0.4;
  const up = b.dir < 0;
  const far = up ? -b.out : BOX.l, near = up ? 0 : BOX.l + b.out;
  const r = rng(b.seed * 17);
  const ix0 = x0 + WALL, ix1 = x1 - WALL;
  const endY = up ? far + WALL : near - WALL;
  // inside: bottom layers seen as darkness
  quad([[ix0, far, zt], [ix1, far, zt], [ix1, near, zt], [ix0, near, zt]], css(scale(INK.board, 0.2)));
  if (up) {
    face([ix0, far + WALL, zt], [1, 0, 0], [0, 0, -1], (g) => {
      g.fillStyle = linear(g, 0, 0, 0, 5, [[0, css(scale(INK.board, 0.62))], [1, css(scale(INK.board, 0.24))]]);
      g.fillRect(0, 0, ix1 - ix0, 7);
    });
  }
  face([ix0, near, zt], [0, -1, 0], [0, 0, -1], (g) => { g.fillStyle = css(scale(INK.board, 0.6)); g.fillRect(0, 0, near - far, 3); });
  const clip = () => {
    ctx.beginPath();
    [[ix0, far, zt], [ix1, far, zt], [ix1, near, zt], [ix0, near, zt]].forEach((q, i) => { const s = P(...q); if (i) ctx.lineTo(...s); else ctx.moveTo(...s); });
    ctx.closePath();
  };
  const dirY = up ? -1 : 1;
  const len = (tip) => (up ? 47 : b.out - WALL - tip);
  const layer = (z, off, k, skip) => {
    for (let i = 0; i < 11; i += 1) {
      const x = b.x + lane(i) - DROP + off;
      if (i === skip || x > ix1 - 1 || x < ix0 + 0.9) continue;
      const tip = 3.5 + r() * 1.1 + (k < 1 ? 1.2 : 0);
      match(x, endY - dirY * tip, dirY, len(tip), z + (r() - 0.5) * 0.18, b.head, b.seed * 40 + i + (k < 1 ? 700 : 0), k);
    }
  };
  ctx.save();
  if (!up) { clip(); ctx.clip(); }
  layer(MATCH_TOP - 2.2, 1.45, 0.42);
  ctx.restore();
  layer(MATCH_TOP, 0, 1, b.missing);
  // soft dark where the drawer goes under the sleeve
  if (!up) {
    ctx.save(); clip(); ctx.clip();
    face([ix0, far, MATCH_TOP], [1, 0, 0], [0, 1, 0], (g) => { g.fillStyle = linear(g, 0, 0, 0, 5, [[0, "rgba(20,10,4,.5)"], [0.4, "rgba(20,10,4,.14)"], [1, "rgba(20,10,4,0)"]]); g.fillRect(-3, 0, 42, 5); });
    ctx.restore();
  }
  // walls: top edges, then the outsides
  const edge = css(scale(mix(INK.board, [255, 250, 236], 0.35), 1));
  quad([[x0, far, zt], [ix0, far, zt], [ix0, near, zt], [x0, near, zt]], edge);
  quad([[ix1, far, zt], [x1, far, zt], [x1, near, zt], [ix1, near, zt]], edge);
  if (up) quad([[x0, far, zt], [x1, far, zt], [x1, far + WALL, zt], [x0, far + WALL, zt]], edge);
  else quad([[x0, near - WALL, zt], [x1, near - WALL, zt], [x1, near, zt], [x0, near, zt]], edge);
  const L = near - far, hh = zt - zb;
  const side = board(L, hh, b.seed + 60);
  face([x1, near, zt], [0, -1, 0], [0, 0, -1], (g) => {
    g.drawImage(side, 0, 0, L, hh);
    multiply(g, LR, 0, 0, L, hh);
    multiply(g, linear(g, 0, hh * 0.35, 0, hh, [[0, "#fff"], [1, "#8d8478"]]), 0, 0, L, hh);
    if (up) multiply(g, linear(g, 0, 0, 5, 0, [[0, "#6d655c"], [1, "#fff"]]), 0, 0, 5, hh);
    else multiply(g, linear(g, L - 5, 0, L, 0, [[0, "#fff"], [1, "#6d655c"]]), L - 5, 0, 5, hh);
    g.fillStyle = "rgba(255,250,236,.5)"; g.fillRect(0, 0, L, 0.16);
  });
  if (!up) {
    const end = board(x1 - x0, hh, b.seed + 61, (g) => {
      g.save(); g.fillStyle = css(b.field); g.textAlign = "center"; g.textBaseline = "alphabetic";
      g.font = '800 10px "Baloo Bhai 2"'; g.translate((x1 - x0) / 2, 9.1); g.scale(0.86, 0.86); g.fillText("દીવાસળી", 0, 0); g.restore();
    });
    face([x0, near, zt], [1, 0, 0], [0, 0, -1], (g) => {
      g.drawImage(end, 0, 0, x1 - x0, hh);
      multiply(g, LL * 1.12, 0, 0, x1 - x0, hh);
      multiply(g, linear(g, 0, hh * 0.3, 0, hh, [[0, "#fff"], [1, "#857d74"]]), 0, 0, x1 - x0, hh);
      g.fillStyle = "rgba(255,250,236,.35)"; g.fillRect(0, 0, x1 - x0, 0.16);
    });
  }
}

/* ---------- sleeve ---------- */
function sleeve(b) {
  const { w, l, h } = BOX, x0 = b.x, x1 = b.x + w;
  const label = b.art(), strip = striker(b.field, b.seed, b.scratches);
  // long side: striker
  face([x1, l, h], [0, -1, 0], [0, 0, -1], (g) => {
    g.drawImage(strip, 0, 0, l, h);
    multiply(g, LR, 0, 0, l, h);
    multiply(g, linear(g, 0, h * 0.45, 0, h, [[0, "#fff"], [1, "#6f6a78"]]), 0, 0, l, h);
    multiply(g, linear(g, 0, 0, l, 0, [[0, "#d9d4d6"], [0.6, "#fff"], [1, "#fff"]]), 0, 0, l, h);
  });
  // short side
  const rim = scale(mix(INK.board, [255, 250, 236], 0.2), LL * 1.15);
  if (b.dir < 0) {
    quad([[x0, l, h], [x1, l, h], [x1, l, 0], [x0, l, 0]], css(rim));
    ctx.save();
    ctx.beginPath();
    [[x0 + SLEEVE, l, h - SLEEVE], [x1 - SLEEVE, l, h - SLEEVE], [x1 - SLEEVE, l, SLEEVE], [x0 + SLEEVE, l, SLEEVE]].forEach((q, i) => { const s = P(...q); if (i) ctx.lineTo(...s); else ctx.moveTo(...s); });
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = "#0c0705"; ctx.fillRect(0, 0, W, H);
    // floor and left wall of the empty sleeve, fading into the dark
    face([x0 + SLEEVE, l, SLEEVE], [1, 0, 0], [0, -1, 0], (g) => {
      g.fillStyle = linear(g, 0, 0, 0, 14.5, [[0, css(scale(INK.board, 0.5))], [0.35, css(scale(INK.board, 0.27))], [1, css(scale(INK.board, 0.07))]]);
      g.fillRect(0, 0, w, 16);
    });
    face([x0 + SLEEVE, l, h - SLEEVE], [0, -1, 0], [0, 0, -1], (g) => {
      g.fillStyle = linear(g, 0, 0, 14, 0, [[0, css(scale(INK.board, 0.58))], [0.4, css(scale(INK.board, 0.3))], [1, css(scale(INK.board, 0.08))]]);
      g.fillRect(0, 0, 16, h);
      multiply(g, linear(g, 0, 0, 0, h, [[0, "#6a6a6a"], [0.5, "#fff"], [1, "#fff"]]), 0, 0, 16, h);
    });
    ctx.restore();
  } else {
    quad([[x0, l, h], [x1, l, h], [x1, l, 0], [x0, l, 0]], css(rim));
    quad([[x0 + SLEEVE, l, h - SLEEVE], [x1 - SLEEVE, l, h - SLEEVE], [x1 - SLEEVE, l, SLEEVE], [x0 + SLEEVE, l, SLEEVE]], "#120b08");
  }
  // label
  face([x0, 0, h], [1, 0, 0], [0, 1, 0], (g) => {
    g.drawImage(label, 0, 0, w, l);
    multiply(g, linear(g, w, 0, 0, l, [[0, "#ffffff"], [0.55, "#f4f1ee"], [1, "#d9d2cf"]]), 0, 0, w, l);
    // the card is a touch round at its folds, and worn there
    g.fillStyle = linear(g, w - 0.55, 0, w, 0, [[0, "rgba(255,248,230,0)"], [1, "rgba(255,248,230,.55)"]]); g.fillRect(w - 0.55, 0, 0.55, l);
    g.fillStyle = linear(g, 0, 0, 0.7, 0, [[0, "rgba(20,8,4,.35)"], [1, "rgba(20,8,4,0)"]]); g.fillRect(0, 0, 0.7, l);
    const r = rng(b.seed + 90);
    for (let i = 0; i < 60; i += 1) { const y = r() * l, q = 0.2 + r() * 1.4; g.fillStyle = `rgba(243,228,192,${0.25 + r() * 0.5})`; g.fillRect(w - 0.12 - r() * 0.12, y, 0.24, q); }
    for (let i = 0; i < 22; i += 1) { const x = r() * w; g.fillStyle = `rgba(243,228,192,${0.2 + r() * 0.4})`; g.fillRect(x, l - 0.18, 0.2 + r() * 1.2, 0.18); }
  });
  // cut edge of the card at the open end
  if (b.dir > 0) { const [ax, ay] = P(x0, l, h), [bx, by] = P(x1, l, h); ctx.strokeStyle = "rgba(255,250,234,.75)"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
}

/* ---------- the struck match ---------- */
const SEG = 240;
const BURNT = (() => {
  const pts = [];
  const a = [76, 101.5], b = [31, 96];
  for (let i = 0; i <= SEG; i += 1) {
    const t = i / SEG, c = Math.max(0, (t - 0.68) / 0.32);
    pts.push([a[0] + (b[0] - a[0]) * t + c * c * 1.2, a[1] + (b[1] - a[1]) * t - c * c * 3, 0.05 + c * c * 3.6, t]);
  }
  return pts;
})();
function struck() {
  const r = rng(88), uneven = valueNoise(504);
  // the scorch creeps further along one face than the other, and never in a straight line
  const scorch = (t, lag) => Math.max(0, Math.min(1, (t - 0.6 - lag + (uneven(t * 70, lag * 90) - 0.5) * 0.035) / 0.17));
  const burn = (c) => mix(mix(WOOD, [150, 92, 38], Math.min(1, c * 1.9)), [24, 20, 20], Math.max(0, c * 1.55 - 0.55) ** 0.8);
  BURNT.slice(0, -1).forEach((p, i) => {
    const q = BURNT[i + 1], c = scorch(p[3], 0), j = (uneven(p[3] * 190, 7) - 0.5) * 0.34 * c;
    const w = STICK * (1 - 0.28 * c) + j, h = STICK * (1 - 0.25 * c) + j;
    prism(p, [q[0] + (q[0] - p[0]) * 0.7, q[1] + (q[1] - p[1]) * 0.7, q[2]], 1, w, h, { top: css(burn(c)), side: css(scale(burn(scorch(p[3], 0.03)), LR * 0.92)) });
    if (c > 0.75 && r() < 0.1) { const s = P(p[0], p[1], p[2] + h); ctx.fillStyle = `rgba(190,186,184,${0.25 + r() * 0.4})`; ctx.fillRect(s[0] - 2 + r() * 4, s[1] - 3 + r() * 6, 0.8 + r() * 2, 0.7); }
  });
  { const p = BURNT[0], q = BURNT[1], n0 = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [-(q[1] - p[1]) / n0, (q[0] - p[0]) / n0];
    const c = (s, z) => [p[0] + t[0] * s * STICK / 2, p[1] + t[1] * s * STICK / 2, p[2] + z];
    quad([c(-1, STICK), c(1, STICK), c(1, 0), c(-1, 0)], css(scale(WOOD, LR * 0.86))); }
  const e = BURNT[SEG], f = BURNT[SEG - 24], d = [e[0] - f[0], e[1] - f[1], e[2] - f[2]], n = Math.hypot(...d);
  const c3 = [e[0] + d[0] / n * 0.9, e[1] + d[1] / n * 0.9, e[2] + 1 + d[2] / n * 0.9];
  head(c3, d.map((v) => v / n), 2.5, 1.55, [44, 38, 38], 1, 5);
  const [sx, sy] = P(...c3);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = radial(ctx, sx - 6, sy - 2, 0, sx - 6, sy - 2, 15, [[0, "rgba(255,150,50,.95)"], [0.25, "rgba(255,84,14,.75)"], [0.6, "rgba(200,30,0,.22)"], [1, "rgba(200,30,0,0)"]]);
  ctx.fillRect(sx - 30, sy - 24, 50, 50); ctx.restore();
  return [sx - 5, sy - 9];
}

/* ---------- smoke: one thin sheet of air that folds as it rises ---------- */
function smoke([sx, sy]) {
  const c = canvas(W * S, H * S), g = c.getContext("2d");
  g.scale(S, S); g.globalCompositeOperation = "lighter";
  const na = valueNoise(41), nb = valueNoise(302), nc = valueNoise(77);
  const LINES = 900, STEPS = 300;
  const ease = (t) => t * t * (3 - 2 * t);
  for (let i = 0; i < LINES; i += 1) {
    const u = (i / (LINES - 1) - 0.5) * 2;                    // place across the sheet, -1..1
    let x = sx + u * 2.4, y = sy;
    const pts = [[x, y]];
    for (let s = 0; s < STEPS; s += 1) {
      const rise = (sy - y) / 760;
      const free = ease(Math.min(1, Math.max(0, (rise - 0.16) / 0.5)));
      // big slow bends, then smaller ones; neighbours in the sheet feel slightly different air
      const f1 = (na(x * 0.0042 + 3 + u * 0.13 * free, y * 0.0052) - 0.5) * 5.2;
      const f2 = (nb(x * 0.012 + u * 0.42 * free, y * 0.0125 + 20) - 0.5) * 4.6;
      const f3 = (nc(x * 0.027 + u * 0.7 * free, y * 0.026) - 0.5) * 2.6;
      x += (f1 * 0.75 + f2 * free + f3 * free * free) * (0.12 + free) + u * free * 0.42;
      y -= 2.75 - free * 0.55 + (nb(x * 0.02 + 90, y * 0.02) - 0.5) * 1.6 * free;
      pts.push([x, y]);
      if (y < -30) break;
    }
    const a = 0.016 + 0.02 * (0.5 + 0.5 * Math.cos(u * 21 + 1)) + 0.02 * Math.exp(-(((Math.abs(u) - 0.96) / 0.05) ** 2));
    g.strokeStyle = linear(g, 0, sy, 0, sy - 800, [[0, `rgba(214,226,255,${a * 0.03})`], [0.05, `rgba(210,224,255,${a * 0.075})`], [0.16, `rgba(204,220,255,${a * 0.11})`], [0.3, `rgba(196,214,252,${a * 0.3})`], [0.5, `rgba(190,210,252,${a * 0.9})`], [0.75, `rgba(176,200,248,${a * 0.66})`], [1, `rgba(170,194,244,${a * 0.25})`]]);
    g.lineWidth = 1;
    g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
  }
  ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.filter = `blur(${0.7 * S}px)`; ctx.drawImage(c, 0, 0, W, H); ctx.restore();
}

/* ---------- finish ---------- */
function grade() {
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = radial(ctx, 1180, 120, 100, 900, 480, 1250, [[0, "rgba(255,240,214,.42)"], [0.45, "rgba(255,240,214,.06)"], [1, "rgba(0,4,30,.62)"]]);
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  const img = ctx.getImageData(0, 0, W * S, H * S), d = img.data, r = rng(9);
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  ctx.putImageData(img, 0, 0);
}

(async () => {
  await Promise.all(['10px "Bowlby One"', '700 10px "Space Grotesk"'].map((f) => document.fonts.load(f, "HEARTH SAFETY")));
  await document.fonts.load('800 10px "Baloo Bhai 2"', "દીવાસળી");
  table();
  const solids = [];
  BOXES.forEach((b) => {
    solids.push(corners([b.x, 0, 0, b.x + BOX.w, BOX.l, BOX.h]));
    const y0 = b.dir < 0 ? -b.out : BOX.l, y1 = b.dir < 0 ? 0 : BOX.l + b.out;
    solids.push(corners([b.x + SLACK, y0, 0.4, b.x + BOX.w - SLACK, y1, BOX.h - SLACK]));
  });
  for (let i = 0; i < SEG; i += 24) { const p = BURNT[i], q = BURNT[i + 24]; solids.push([p, q].flatMap((v) => [-1, 1].flatMap((s) => [[v[0], v[1] + s, v[2]], [v[0], v[1] + s, v[2] + 2]]))); }
  ctx.drawImage(tableLight(solids), 0, 0, W, H);
  const tip = struck();
  BOXES.forEach((b) => { if (b.dir < 0) { drawer(b); sleeve(b); } else { sleeve(b); drawer(b); } });
  smoke(tip);
  grade();
  window.__ready = true;
})();
