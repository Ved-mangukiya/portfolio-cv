/*
 * boards.js: five surfboards leaning on a sunlit wall. Canvas 2D, seeded.
 * Their lengths are one tide: 7'5" minus 23 inches times the cosine of the hour, low water to high.
 * One wave photograph is bent so that its crest runs parallel to that curve, then cut by the outlines.
 */
(async () => {
  const W = 1600, H = 1066, S = window.devicePixelRatio || 1, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rng = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const noise2 = (seed) => { const r = rng(seed); const v = Float32Array.from({ length: 65536 }, () => r() * 2 - 1); const at = (x, y) => v[((y & 255) << 8) | (x & 255)];
    return (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy); return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), w); }; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const ramp = (stops) => { const lut = new Uint8ClampedArray(256 * 3); for (let i = 0; i < 256; i++) { const t = i / 255; let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++; const [a, ca] = stops[k], [b, cb] = stops[k + 1]; const f = clamp((t - a) / (b - a)); for (let c = 0; c < 3; c++) lut[i * 3 + c] = lerp(ca[c], cb[c], f); } return lut; };
  const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  const BONE = "#f3f1e9", TEAL = "#17303c", CORAL = "#d66840";
  const IN = 8.35, FLOOR = 1030, JOIN = 986;              // px per inch, where the tails stand, wall meets floor
  const STAFF = { x: 60, w: 58, top: 1030 - 8.35 * 121 };  // a painted plank, ten feet and an inch
  const tide = (x) => FLOOR - IN * (89 - 23 * Math.cos((Math.PI * (x - 330)) / 1080));

  const boards = [
    { x: 330, L: 66, w: 21, wide: 31, n12: 16.4, bn: 0.58, t12: 16.2, end: 9, bt: 0.62, swallow: 5, side: "bottom", ch: "T", spec: "5′6″ × 21″ × 2½″, keel twin", when: "low water" },
    { x: 600, L: 73, w: 19.75, wide: 35, n12: 11.9, bn: 0.74, t12: 14.6, end: 6, bt: 0.6, side: "deck", ch: "I", spec: "6′1″ × 19¾″ × 2½″, thruster", when: "1 h 33" },
    { x: 870, L: 89, w: 21.5, wide: 41, n12: 16.2, bn: 0.55, t12: 14.6, end: 0, bt: 0.56, side: "bottom", ch: "D", spec: "7′5″ × 21½″ × 2¾″, two plus one", when: "3 h 06" },
    { x: 1140, L: 105, w: 22.5, wide: 50, n12: 17.4, bn: 0.5, t12: 14.4, end: 6.5, bt: 0.58, side: "deck", ch: "E", spec: "8′9″ × 22½″ × 2¾″, two plus one", when: "4 h 39" },
    { x: 1410, L: 112, w: 23, wide: 53, n12: 18.3, bn: 0.48, t12: 14.8, end: 0, bt: 0.52, side: "bottom", ch: "23", spec: "9′4″ × 23″ × 3″, single fin", when: "high water, 6 h 13" },
  ];
  const solve = (t, b, target) => { let lo = 1.02, hi = 9; for (let i = 0; i < 50; i++) { const a = (lo + hi) / 2; (1 - (1 - t) ** a) ** b < target ? (lo = a) : (hi = a); } return (lo + hi) / 2; };
  for (const b of boards) {
    const an = solve(12 / b.wide, b.bn, b.n12 / b.w), e = b.end / b.w, lt = b.L - b.wide;
    const at = solve(12 / lt, b.bt, clamp((b.t12 / b.w - e) / (1 - e), 0.05, 0.98));
    b.top = FLOOR - b.L * IN; b.len = b.L * IN;
    b.half = (s) => { // half width in px, s in px from the nose
      const q = s / IN; if (q <= 0 || q >= b.L) return q >= b.L ? (b.end / 2) * IN : 0;
      return (q < b.wide ? (1 - (1 - q / b.wide) ** an) ** b.bn : e + (1 - e) * (1 - (1 - (b.L - q) / lt) ** at) ** b.bt) * (b.w / 2) * IN;
    };
    b.notch = (dx) => (b.swallow ? b.swallow * IN * Math.max(0, 1 - Math.abs(dx) / ((b.end / 2) * IN * 0.93)) ** 0.8 : 0); // how far the tail is cut in at dx
  }
  const outline = (b, inset = 0, warp = (x, y) => [x, y]) => {
    const p = new Path2D(), n = 260, pts = [];
    const from = inset ? b.top + inset * 1.5 : b.top, to = FLOOR - inset;
    for (let i = 0; i <= n; i++) { const f = i / n, y = lerp(from, to, f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2); pts.push([Math.max(0, b.half(y - b.top) - inset), y]); }
    const right = pts.map(([w, y]) => [b.x + w, y]), left = pts.map(([w, y]) => [b.x - w, y]).reverse(), base = [];
    if (b.swallow) for (let i = 0; i <= 40; i++) { const dx = lerp(1, -1, i / 40) * (b.end / 2) * IN; base.push([b.x + dx, FLOOR - inset - b.notch(dx)]); }
    [...right, ...base, ...left].forEach(([x, y], i) => { const [X, Y] = warp(x, y); i ? p.lineTo(X, Y) : p.moveTo(X, Y); });
    p.closePath(); return p;
  };

  const photo = new Image(); photo.src = "../../photos/coastal-surf-board/wave.jpg"; await photo.decode();
  await Promise.all(['900 40px Anybody', '800 40px Anybody', '500 20px "DM Sans"'].map((f) => document.fonts.load(f, "TIDE235′″¾½")));
  await document.fonts.ready;

  const cv = document.getElementById("c"); cv.width = W * S; cv.height = H * S;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  const dw = W * S, dh = H * S;

  /* ---- limewashed coral wall and a concrete floor, raked by late sun from the upper left ---- */
  {
    const n1 = noise2(3), n2 = noise2(4), n3 = noise2(5), n4 = noise2(6);
    const im = ctx.createImageData(dw, dh), d = im.data;
    const deep = hex("#cf6541"), mid = hex("#dd8361"), pale = hex("#f0bba2"), con = hex("#e6dccb"), con2 = hex("#cdbfab");
    const hgt = (x, y) => { const a = x * 0.92 + y * 0.39, b = y * 0.92 - x * 0.39; return 1.9 * n1(a * 0.008, b * 0.013) + 0.7 * n2(a * 0.026, b * 0.05) + 0.16 * n3(a * 0.11, b * 0.16) + 0.1 * n4(x * 0.6, y * 0.6); };
    for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
      const X = x / S, Y = y / S, i = (y * dw + x) * 4;
      if (Y < JOIN) {
        const h = hgt(X, Y), sl = h - hgt(X + 1.4, Y + 1.8);
        const fade = clamp(0.53 + 0.4 * n1(X * 0.0035 + 9, Y * 0.0028) + 0.22 * n2(X * 0.011, Y * 0.006 + 4) + 0.1 * n3(X * 0.045, Y * 0.008) + 0.12 * smooth(500, 0, Y) - 0.1 * smooth(700, 980, Y) - 0.26 * smooth(960, 640, X) * smooth(420, 240, Y));
        const lit = 1 + 0.26 * sl + 0.012 * n4(X * 1.7, Y * 1.7);
        for (let k = 0; k < 3; k++) d[i + k] = (fade < 0.5 ? lerp(deep[k], mid[k], fade * 2) : lerp(mid[k], pale[k], fade * 2 - 1)) * lit * (1 - 0.18 * smooth(JOIN - 26, JOIN, Y));
      } else {
        const g = 0.5 + 0.5 * n1(X * 0.012, Y * 0.06), sp = n4(X * 1.3, Y * 1.9);
        const lit = 1 + 0.03 * n3(X * 0.3, Y * 0.5) + (sp > 0.72 ? -0.13 : sp < -0.8 ? 0.06 : 0) - 0.3 * smooth(JOIN + 9, JOIN, Y) + 0.03 * smooth(JOIN, H, Y);
        for (let k = 0; k < 3; k++) d[i + k] = lerp(con2[k], con[k], 0.45 + 0.55 * g) * lit;
      }
      d[i + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  ctx.setTransform(S, 0, 0, S, 0, 0);

  /* ---- painted on the wall: the tide staff and the curve ---- */
  const paint = (draw) => { // paint that lets a little plaster through
    const c = make(dw, dh), g = c.getContext("2d"); g.setTransform(S, 0, 0, S, 0, 0); draw(g);
    g.setTransform(1, 0, 0, 1, 0, 0); const n = noise2(61), n2 = noise2(62), im = g.getImageData(0, 0, dw, Math.round(JOIN * S)), d = im.data;
    for (let i = 3, p = 0; i < d.length; i += 4, p++) if (d[i]) { const X = (p % dw) / S, Y = ((p / dw) | 0) / S; d[i] *= 0.93 - 0.55 * smooth(0.45, 0.8, n(X * 0.33, Y * 0.42) + 0.5 * n2(X * 0.04, Y * 0.05)); }
    g.putImageData(im, 0, 0); ctx.drawImage(c, 0, 0, W, H);
  };
  paint((g) => {
    g.strokeStyle = BONE; g.lineWidth = 6.5; g.lineJoin = "round"; g.beginPath();
    for (let x = -6; x <= W + 6; x += 4) x < -4 ? g.moveTo(x, tide(x)) : g.lineTo(x, tide(x)); g.stroke();
  });

  /* ---- shadows on the wall: the noses touch, the tails stand off ---- */
  const off = (y, top) => 5 + 0.074 * (y - top);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, JOIN); ctx.clip(); ctx.globalCompositeOperation = "multiply";
  for (const [blur, col] of [[7, "rgba(120,40,26,.38)"], [2.2, "rgba(120,40,30,.52)"]]) { ctx.filter = `blur(${blur * S}px)`; ctx.fillStyle = col; for (const b of boards) ctx.fill(outline(b, 0, (x, y) => [x + off(y, b.top) * 0.95, y + off(y, b.top) * 0.42]));
    const t = STAFF.top, k = off(FLOOR, t); ctx.beginPath(); ctx.moveTo(STAFF.x + 4, t + 2); ctx.lineTo(STAFF.x + STAFF.w + 5, t + 2); ctx.lineTo(STAFF.x + STAFF.w + k * 0.95, FLOOR + k * 0.42); ctx.lineTo(STAFF.x + k * 0.95, FLOOR + k * 0.42); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, JOIN, W, H - JOIN); ctx.clip(); ctx.globalCompositeOperation = "multiply";
  for (const b of boards) { const k = off(FLOOR, b.top), t = Math.max(26, b.half(b.len - 30)); ctx.filter = `blur(${2.4 * S}px)`; ctx.fillStyle = "rgba(96,78,70,.62)"; ctx.beginPath(); ctx.moveTo(b.x - t * 0.8, FLOOR - 4); ctx.lineTo(b.x + k * 0.95 - t, JOIN - 4); ctx.lineTo(b.x + k * 0.95 + t * 1.1, JOIN - 4); ctx.lineTo(b.x + t * 0.9, FLOOR + 2); ctx.fill();
    ctx.filter = `blur(${3 * S}px)`; ctx.fillStyle = "rgba(50,40,40,.6)"; ctx.beginPath(); ctx.ellipse(b.x + 4, FLOOR + 1, t * 0.8, 4.5, 0, 0, TAU); ctx.fill(); }
  ctx.restore();

  { // the staff: feet and inches, brushed on by hand
    const { x, w, top } = STAFF, ft = 12 * IN, c = make(dw, dh), g = c.getContext("2d"); g.setTransform(S, 0, 0, S, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.filter = `blur(${2.4 * S}px)`; ctx.fillStyle = "rgba(96,78,70,.6)"; ctx.beginPath(); ctx.moveTo(x + 2, FLOOR); ctx.lineTo(x + 72, JOIN); ctx.lineTo(x + w + 74, JOIN); ctx.lineTo(x + w + 3, FLOOR + 2); ctx.fill(); ctx.restore();
    g.fillStyle = BONE; g.fillRect(x, top, w, FLOOR - top); g.fillStyle = TEAL;
    for (let f = 0; f < 10; f++) { const y0 = FLOOR - f * ft; for (let q = 0; q < 12; q += 2) g.fillRect(x + w - 25, y0 - (q + 1) * IN, 25, IN); g.fillRect(x + w - 8, y0 - 5 * IN, 8, 5 * IN); g.fillRect(x + w - 25, y0 - 11 * IN, 8, 5 * IN); }
    g.font = "900 34px Anybody"; g.fontStretch = "condensed"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    for (let f = 1; f < 10; f++) g.fillText(String(f), x + 17, FLOOR - f * ft + 12);
    const im = g.getImageData(0, 0, Math.ceil((x + w + 2) * S), dh), d = im.data, iw = im.width, wood = hex("#a98a66"), n = noise2(81), m = noise2(82);
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const X = ((i / 4) % iw) / S, Y = (((i / 4) / iw) | 0) / S, e = Math.min(X - x, x + w - X);
      const chip = smooth(0.42, 0.62, 0.6 * n(X * 0.12, Y * 0.02) + 0.55 * m(X * 0.5, Y * 0.11) + 0.35 * smooth(5, 0, e)), l = (1 + 0.035 * n(X * 0.9, Y * 0.015)) * (e < 1.6 ? (X - x < 2 ? 1.05 : 0.72) : 1);
      for (let k = 0; k < 3; k++) d[i + k] = lerp(d[i + k], wood[k] * (0.9 + 0.2 * m(X * 0.7, Y * 0.02)), chip) * l; }
    g.putImageData(im, 0, 0); ctx.drawImage(c, 0, 0, W, H);
  }

  /* ---- the wave: bent to the tide, sky bleached, water toned teal ---- */
  const wave = make(dw, dh);
  {
    const crestPts = [[0, 605], [60, 580], [120, 548], [180, 520], [240, 495], [300, 470], [340, 455], [370, 415], [420, 392], [500, 376], [560, 330], [620, 305], [680, 285], [740, 265], [800, 235], [830, 200], [870, 175], [920, 140], [1000, 115], [1080, 88], [1150, 60], [1200, 42], [1260, 18], [1310, 2], [1380, -15], [1500, -40]].map(([x, y]) => [x / 1500, y / 1000]);
    const poly = (u) => { let k = 0; while (k < crestPts.length - 2 && u > crestPts[k + 1][0]) k++; const [a, ya] = crestPts[k], [b, yb] = crestPts[k + 1]; return lerp(ya, yb, clamp((u - a) / (b - a), -1, 2)); };
    const crestSoft = (u) => { let s = 0; for (let i = -10; i <= 10; i++) s += poly(clamp(u + i * 0.011, 0, 1)); return s / 21; };
    const pw = photo.naturalWidth, ph = photo.naturalHeight, src = make(pw, ph), sg = src.getContext("2d", { willReadFrequently: true });
    sg.drawImage(photo, 0, 0); const sd = sg.getImageData(0, 0, pw, ph).data;
    const IW = 1675, IH = (IW * ph) / pw, X0 = 230 - 0.03 * IW, DROP = 114;
    const water = ramp([[0, hex("#0b222c")], [0.16, hex("#0f3a45")], [0.34, hex("#1c6469")], [0.54, hex("#5fa9a0")], [0.76, hex("#bfe0d5")], [1, hex("#f7f6ef")]]);
    const sky = ramp([[0, hex("#4d8f90")], [0.4, hex("#8fc3bb")], [0.7, hex("#cfe5dc")], [1, hex("#f6f5ee")]]);
    const cloud = noise2(41), g = wave.getContext("2d"), im = g.createImageData(dw, dh), d = im.data;
    const lumAt = (u, v) => { const fx = clamp(u * pw, 0, pw - 1.01), fy = clamp(v * ph, 0, ph - 1.01), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j; const L = (p) => 0.26 * sd[p] + 0.6 * sd[p + 1] + 0.14 * sd[p + 2]; const o = (j * pw + i) * 4; return (lerp(lerp(L(o), L(o + 4), a), lerp(L(o + pw * 4), L(o + pw * 4 + 4), a), b)) / 255; };
    for (let x = 0; x < dw; x++) {
      const X = x / S, u = (X - X0) / IW; if (u < 0 || u > 0.99) continue;
      const base = crestSoft(u), jag = poly(u), c = tide(X) + DROP;
      for (let y = 0; y < dh; y++) {
        const Y = y / S, v = base + (Y - c) / IH, i = (y * dw + x) * 4;
        let L = lumAt(u, v); const wet = smooth(-0.012, 0.012, v - jag), under = 1 - 0.24 * Math.exp(-Math.max(0, v - jag) / 0.05);
        const dry = lerp(0.8 + 0.16 * cloud(X * 0.006, Y * 0.012) + 0.06 * cloud(X * 0.03, Y * 0.04), L, smooth(-0.005, 0.07, v));
        const lw = clamp(1.28 * L ** 0.84 * under), ls = clamp(0.2 + 0.86 * dry);
        const a = Math.round(lw * 255) * 3, b = Math.round(ls * 255) * 3;
        for (let k = 0; k < 3; k++) d[i + k] = lerp(sky[b + k], water[a + k], wet);
        d[i + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  }

  /* ---- artwork under the glass ---- */
  const art = make(dw, dh), ag = art.getContext("2d", { willReadFrequently: true }); ag.setTransform(S, 0, 0, S, 0, 0);
  ag.fillStyle = "#eef0e8"; ag.fillRect(0, 0, W, H); // rail colour everywhere, so no edge pixel is ever empty
  const glyph = (ch, cx, cy, w, h, stretch, col) => { // fit a glyph to a box
    ag.save(); ag.font = "900 300px Anybody"; ag.fontStretch = stretch; ag.textAlign = "left"; ag.textBaseline = "alphabetic"; const m = ag.measureText(ch); const gw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    ag.translate(cx, cy); ag.scale(w / gw, h / gh); ag.fillStyle = col; ag.fillText(ch, -gw / 2 + m.actualBoundingBoxLeft, gh / 2 - m.actualBoundingBoxDescent); ag.restore();
  };
  const CAP = [604, 866];
  const rr = (g, x, y, w, h, r) => g.roundRect(x, y, w, h, r);
  const letter = (ch, cx) => {
    const [t, b] = CAP, h = b - t; ag.fillStyle = BONE; ag.beginPath();
    if (ch === "T") { rr(ag, cx - 57, t, 114, 54, 3); rr(ag, cx - 27, t + 40, 54, h - 40, 3); }
    if (ch === "I") rr(ag, cx - 27, t, 54, h, 3);
    if (ch === "D") { rr(ag, cx - 57, t, 114, h, [3, 46, 46, 3]); ag.fill(); ag.save(); ag.beginPath(); rr(ag, cx - 10, t + 50, 22, h - 100, [2, 11, 11, 2]); ag.clip(); ag.drawImage(wave, 0, 0, W, H); ag.restore(); ag.fillStyle = "rgba(244,226,196,.82)"; ag.fillRect(cx - 1.6, t + 50, 3.2, h - 100); return; }
    if (ch === "E") { rr(ag, cx - 53, t, 50, h, 3); rr(ag, cx - 53, t, 106, 52, 3); rr(ag, cx - 53, t + h / 2 - 24, 95, 48, 3); rr(ag, cx - 53, b - 52, 106, 52, 3); }
    ag.fill();
  };
  // the mark: the same curve as the wall, low water to just past high
  const mark = (x, y, w, col, lw) => { ag.save(); ag.strokeStyle = col; ag.lineWidth = lw; ag.lineCap = "round"; ag.beginPath(); for (let i = 0; i <= 40; i++) { const t = lerp(-0.3, 1.3, i / 40), X = x + (i / 40 - 0.5) * w, Y = y + 0.2 * w * Math.cos(Math.PI * t); i ? ag.lineTo(X, Y) : ag.moveTo(X, Y); } ag.stroke(); ag.restore(); };
  for (const b of boards) {
    const tail = b.swallow ? b.swallow * IN : 0;
    ag.save(); ag.fillStyle = "#eef0e8"; ag.fill(outline(b));
    ag.save(); ag.clip(outline(b, 9)); ag.drawImage(wave, 0, 0, W, H); ag.restore();
    ag.strokeStyle = b.side === "bottom" ? CORAL : TEAL; ag.lineWidth = 2.6; ag.stroke(outline(b, 9.5));
    ag.fillStyle = "rgba(244,226,196,.82)"; ag.fillRect(b.x - 1.6, b.top + 14, 3.2, b.len - 24 - tail);
    ag.fillStyle = "rgba(20,40,48,.35)"; ag.fillRect(b.x + 1.6, b.top + 14, 1, b.len - 24 - tail);
    if (b.ch === "23") { const h = CAP[1] - CAP[0], e = (h - 10) / 2; glyph("2", b.x, CAP[0] + e / 2, 118, e, "normal", CORAL); glyph("3", b.x, CAP[1] - e / 2, 118, e, "normal", CORAL); } else letter(b.ch, b.x);
    let dy = 66; while (b.half(dy) < 57) dy++;
    ag.fillStyle = "#eef3ec"; ag.beginPath(); ag.ellipse(b.x, b.top + dy, 34, 22, 0, 0, TAU); ag.fill(); ag.strokeStyle = CORAL; ag.lineWidth = 1.6; ag.stroke();
    mark(b.x, b.top + dy - 6, 44, CORAL, 4.4); ag.font = "800 9.5px Anybody"; ag.fontStretch = "normal"; ag.fillStyle = TEAL; ag.textAlign = "center"; ag.textBaseline = "alphabetic"; ag.fillText("TIDE 23", b.x, b.top + dy + 16);
    ag.restore();
  }

  /* ---- wax: rubbed on in circles, thin where the feet go, all small beads close up ---- */
  const rub = make(W, H), rg = rub.getContext("2d", { willReadFrequently: true });
  const waxFrom = (b) => (b.ch === "I" ? 0.37 : 0.2);
  for (const b of boards) if (b.side === "deck") {
    const r = rng(b.x), from = waxFrom(b); rg.save(); rg.clip(outline(b, 15)); rg.filter = "blur(1.2px)";
    for (let i = 0; i < b.L * 5.2; i++) { const f = lerp(from + 0.02, 0.945, r()), hw = b.half(f * b.len) - 20, x = b.x + lerp(-1, 1, r()) * hw * 0.86, y = b.top + f * b.len, q = 9 + 14 * r();
      rg.strokeStyle = `rgba(255,255,255,${(0.1 + 0.14 * r()).toFixed(3)})`; rg.lineWidth = 5 + 6 * r(); rg.beginPath(); const a0 = r() * TAU; rg.ellipse(x, y, q, q * 1.25, 0, a0, a0 + TAU * (0.6 + 0.4 * r())); rg.stroke(); }
    rg.globalCompositeOperation = "destination-out"; rg.filter = "blur(9px)";
    for (const [f, side, tilt] of b.ch === "I" ? [[0.9, 2, -0.2], [0.6, -6, 0.35]] : [[0.9, -2, 0.15], [0.62, 6, -0.3], [0.38, -5, 0.3]]) { rg.fillStyle = "rgba(0,0,0,.62)"; rg.beginPath(); rg.ellipse(b.x + side, b.top + f * b.len, 42, 15, tilt, 0, TAU); rg.fill(); }
    rg.restore();
  }
  const rubbed = rg.getImageData(0, 0, W, H).data, waxAt = (X, Y) => { const i = X | 0, j = Y | 0, a = X - i, b = Y - j, q = (x, y) => rubbed[(Math.min(H - 1, y) * W + Math.min(W - 1, x)) * 4 + 3]; return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b) / 255; };
  const CELL = 2.75, NC = 96, TILE = Math.round(CELL * NC * S), bead = new Float32Array(TILE * TILE), beadId = new Float32Array(TILE * TILE), slope = new Float32Array(TILE * TILE);
  {
    const r = rng(907), c = Array.from({ length: NC * NC }, () => [r(), r(), 0.75 + 1.25 * r() * r() + 0.35 * r(), r()]);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const X = x / S / CELL, Y = y / S / CELL, i = X | 0, j = Y | 0; let best = 0, id = 1;
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const k = c[((j + v + NC) % NC) * NC + ((i + u + NC) % NC)], e = Math.hypot(X - i - u - k[0], Y - j - v - k[1]) * CELL / k[2]; const h = e < 1 ? Math.sqrt(1 - e * e) : 0; if (h > best) { best = h; id = k[3]; } }
      bead[y * TILE + x] = best; beadId[y * TILE + x] = id; }
    const d = Math.max(1, Math.round(0.55 * S)); for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) slope[y * TILE + x] = bead[((y + d) % TILE) * TILE + ((x + d) % TILE)] - bead[((y - d + TILE) % TILE) * TILE + ((x - d + TILE) % TILE)];
  }

  /* ---- light: dome, rails, gloss, wax. One pass per board, following each outline ---- */
  const A = ag.getImageData(0, 0, dw, dh).data, out = ctx.getImageData(0, 0, dw, dh), o = out.data;
  const w1 = noise2(71);
  boards.forEach((b, bi) => {
    const x0 = Math.floor((b.x - b.w * IN * 0.52) * S), x1 = Math.ceil((b.x + b.w * IN * 0.52) * S);
    for (let y = Math.floor(b.top * S); y <= FLOOR * S; y++) {
      const Y = y / S, s = Y - b.top, f = s / b.len, hw = Math.max(0.01, b.half(s));
      const ne = -0.61 + 0.03 * Math.sin(s * 0.0062 + bi * 1.7) + 0.02 * w1(s * 0.012, bi * 9.1);
      const run = smooth(0.035, 0.1, f) * smooth(0.93, 0.7, f), sheen = lerp(0.24, 0.07, smooth(0, 0.7, f));
      for (let x = x0; x <= x1; x++) {
        const X = x / S, dx = X - b.x, ad = Math.abs(dx); if (ad > hw + 1) continue;
        const p = (y * dw + x) * 4; let cov = clamp((hw - ad) * S * 0.7 + 0.5);
        if (b.swallow) { const nt = b.notch(dx); if (nt) cov *= clamp((FLOOR - nt - Y) * S * 0.7 + 0.5); }
        if (!cov) continue;
        const n = dx / hw, ed = Math.min(hw - ad, (FLOOR - Y) * 1.2 + 2, s * 0.8 + 1.5);
        const r = A[p], g = A[p + 1], bl = A[p + 2];
        const wax = b.side === "deck" ? smooth(0.04, 0.66, waxAt(X, Y)) : 0;
        // form
        let lit = 1 + 0.05 * smooth(0.2, 0.9, -n) - 0.2 * smooth(0.45, 1, n) + 0.05 * smooth(0.35, 0, f) - 0.05 * smooth(0.7, 1, f);
        const rail = clamp(1 - ed / 9.5); const away = smooth(-0.5, 0.5, n); lit += lerp(0.1, -0.34, away) * rail ** 1.6 - 0.28 * (1 - away) * clamp(1 - ed / 2.4);
        // gloss
        const band = smooth(0.062, 0.042, Math.abs(n - ne)) * run, hair = smooth(0.014, 0.006, Math.abs(n - ne - 0.115)) * run, rim = smooth(0.022, 0.008, Math.abs(n - 0.885)) * run * 0.5;
        const pane = smooth(-0.98, -0.94, n) * smooth(0.16 - 0.5 * f, 0.1 - 0.5 * f, n) * sheen;
        const gl = clamp((0.74 * band + 0.42 * hair + 0.4 * rim) * (0.82 + 0.3 * w1(s * 0.03, bi * 5 + n * 3)) + pane) * (1 - 0.72 * wax);
        const ggl = clamp(gl), c = [r, g, bl], hot = [255, 252, 244];
        const ti = (y % TILE) * TILE + (x % TILE), on = wax > 0 && beadId[ti] < 0.12 + wax, wa = wax ? clamp(0.36 * wax + (on ? 0.4 * bead[ti] * smooth(0, 0.4, wax) : 0)) : 0, wl = 0.965 + (on ? 0.24 * slope[ti] : 0), wc = [247, 240, 226];
        for (let k = 0; k < 3; k++) { let v = clamp(c[k] * lit, 0, 255); v = lerp(v, wc[k] * wl * (0.55 + 0.45 * lit), wa); v = v + (hot[k] - v) * ggl; o[p + k] = lerp(o[p + k], v, cov); }
      }
    }
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.putImageData(out, 0, 0); ctx.setTransform(S, 0, 0, S, 0, 0);

  /* ---- hardware ---- */
  const slot = (x, y, len, w, ang = 0, col = "#1a2529") => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.shadowColor = "rgba(10,20,24,.5)"; ctx.shadowBlur = 3 * S; ctx.shadowOffsetX = S; ctx.shadowOffsetY = 1.5 * S; ctx.fillStyle = "#f0eee5"; ctx.beginPath(); ctx.roundRect(-w / 2, -len / 2, w, len, w / 2); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w * 0.22, -len / 2 + 5, w * 0.44, len - 10, w * 0.2); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(w * 0.22, -len / 2 + 6, 0.9, len - 12); ctx.restore(); };
  // a fin points at you, so the sun has to draw its shape: the shadow is the profile
  const fin = (b, x, y, base, tall, rake, cant, ang) => {
    const edge = []; for (let i = 0; i <= 24; i++) { const t = i / 24; edge.push([t, -base / 2 + base * rake * t ** 1.35]); }
    const back = []; for (let i = 24; i >= 0; i--) { const t = i / 24; back.push([t, base / 2 + base * (rake - 0.74) * t ** 0.62]); }
    const q = [...edge, ...back].map(([t, v]) => [Math.sin((t * Math.PI) / 2) ** 0.92 * tall, v]);
    ctx.save(); ctx.clip(outline(b, 1)); ctx.translate(x, y); ctx.rotate(ang); ctx.globalCompositeOperation = "multiply"; ctx.filter = `blur(${1.2 * S}px)`; ctx.fillStyle = "rgba(18,40,50,.66)"; ctx.beginPath(); q.forEach(([h, v], i) => (i ? ctx.lineTo(h * 0.95, v + h * 0.42) : ctx.moveTo(h * 0.95, v + h * 0.42))); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const wide = Math.abs(cant) * tall, dir = Math.sign(cant) || 1;
    const gr = ctx.createLinearGradient(dir * -3, 0, dir * (wide + 3), 0); gr.addColorStop(0, dir > 0 ? "#f4a98b" : "#b24d2b"); gr.addColorStop(0.55, CORAL); gr.addColorStop(1, dir > 0 ? "#b04a29" : "#f6b49a");
    ctx.fillStyle = gr; ctx.beginPath(); q.forEach(([h, v], i) => { const X = cant * h + (i <= 24 ? -1 : 1) * dir * 2.4 * (1 - 0.55 * (h / tall)); i ? ctx.lineTo(X, v) : ctx.moveTo(X, v); }); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  const [bT, bI, bD, bE, b23] = boards;
  fin(bT, bT.x - 43, 944, 72, 40, 0.42, -0.34, 0.04); fin(bT, bT.x + 43, 944, 72, 40, 0.42, 0.34, -0.04);
  slot(bD.x, 962, 74, 11); fin(bD, bD.x - 37, 926, 38, 27, 0.5, -0.36, 0.06); fin(bD, bD.x + 37, 926, 38, 27, 0.5, 0.36, -0.06);
  slot(b23.x, 956, 92, 12); fin(b23, b23.x, 958, 64, 78, 0.66, 0.09, 0);
  for (const b of [bI, bE]) { ctx.save(); ctx.translate(b.x + 13, FLOOR - 42); ctx.fillStyle = "#e9e6da"; ctx.shadowColor = "rgba(10,20,24,.5)"; ctx.shadowBlur = 3 * S; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, TAU); ctx.fill(); ctx.shadowColor = "transparent"; ctx.fillStyle = "#1a2529"; ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, TAU); ctx.fill(); ctx.strokeStyle = "#cfd3cf"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.stroke(); ctx.restore(); }

  /* ---- labels ---- */
  const box = document.getElementById("labels");
  for (const b of boards) {
    const ft = Math.floor(b.L / 12), e = document.createElement("div"); e.className = "len";
    e.innerHTML = `<span>${b.when}</span><b>${ft}′${b.L - ft * 12}″</b>`; box.appendChild(e); const wide = e.offsetWidth, L = b.x - 22 - wide; e.style.cssText = `left:${L}px;top:${Math.min(tide(b.x - 18), tide(L - 6)) - e.offsetHeight - 9}px`;
    const q = document.createElement("div"); q.className = "spec"; q.textContent = b.spec; q.style.left = `${b.x - 130}px`; box.appendChild(q);
  }
  window.__ready = true;
})();
