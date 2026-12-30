/* The printed parts: three labels, the striker, the drawer end. Drawn flat, in millimetres. */
const M = 26;                                  // px per mm of the flat artwork
const INK = {
  cream: rgb("#f3e4c0"), vermilion: rgb("#dc3a1c"), green: rgb("#0f4a37"), mustard: rgb("#e3a01a"),
  dark: rgb("#1d1613"), board: rgb("#d8ccb4"),
};
const flat = (w, h) => { const c = canvas(w * M, h * M); const g = c.getContext("2d"); g.scale(M, M); return [c, g]; };
const PITCH = 3, STICK = 2.1;
const lane = (i) => 19 + (i - 5) * PITCH;      // centre of stripe i, and of real match i

/** One ink: a full sheet of colour with holes cut in it. */
function plate(w, h, ink, holes) {
  const [c, g] = flat(w, h);
  g.fillStyle = css(ink);
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = "#000"; g.strokeStyle = "#000";
  holes(g);
  return c;
}
/** Cheap litho on cheap paper: mottled solids, pinholes, a little fibre. */
function age(c, seed) {
  const g = c.getContext("2d");
  const w = c.width, h = c.height;
  const img = g.getImageData(0, 0, w, h), d = img.data;
  const r = rng(seed), a = valueNoise(seed), b = valueNoise(seed + 1);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const n = (a(x / 46, y / 46) - 0.5) * 0.09 + (b(x / 5, y / 5) - 0.5) * 0.07 + (r() - 0.5) * 0.06;
      const hole = b(x / 3.1, y / 3.1) * 0.75 + a(x / 70, y / 70) * 0.25 > 0.915 ? 0.42 : 0;
      for (let k = 0; k < 3; k += 1) {
        let v = d[i + k] * (1 + n);
        v += (INK.cream[k] - v) * hole;
        d[i + k] = v;
      }
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
function wordmark(g, y, ink) {
  g.save();
  g.fillStyle = css(ink);
  g.textBaseline = "alphabetic"; g.textAlign = "center";
  g.font = '10px "Bowlby One"';
  const m = g.measureText("HEARTH");
  const sx = 32.6 / m.width, cap = m.actualBoundingBoxAscent;
  g.translate(19, y);
  g.scale(sx, 8.1 / cap);
  g.fillText("HEARTH", 0, 0);
  g.restore();
}
function smallPrint(g, text, x, y, size, ink, track = 0.18, font = '"Space Grotesk"', weight = 700) {
  g.save();
  g.fillStyle = css(ink);
  g.font = `${weight} 10px ${font}`;
  g.letterSpacing = `${track * 10}px`;
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.translate(x, y); g.scale(size / 10, size / 10);
  g.fillText(text, track * 5, 0);
  g.restore();
}
const stripe = (g, i, a, b) => g.fillRect(lane(i) - STICK / 2, a, STICK, b - a);
const circle = (g, x, y, r, a0 = 0, a1 = 7) => { g.beginPath(); g.arc(x, y, r, a0, a1); };

function labelSun() {
  const cy = 41.4, R = 15.7;
  const [c, g] = flat(38, 57);
  g.fillStyle = css(INK.cream); g.fillRect(0, 0, 38, 57);
  g.drawImage(plate(38, 57, INK.vermilion, (k) => {
    for (let i = 0; i < 11; i += 1) { const dx = lane(i) - 19; stripe(k, i, -1, cy - Math.sqrt((R + 1.7) ** 2 - dx * dx)); }
    circle(k, 19, cy, R, Math.PI, 0); k.fill();
    k.fillRect(1.5, cy, 35, 14.1);
  }), 0, 0, 38, 57);
  // sun: mustard, printed a touch low and to the right
  g.save(); g.translate(0.14, 0.12);
  g.beginPath(); g.rect(0, 0, 38, cy - 0.1); g.clip();
  g.fillStyle = css(INK.mustard); circle(g, 19, cy, R - 0.25, Math.PI, 0); g.fill();
  g.strokeStyle = css(INK.vermilion); g.lineWidth = 0.75; circle(g, 19, cy, R - 1.9, Math.PI, 0); g.stroke();
  // it is waking up: brows, half-open eyes, a tilak
  [-1, 1].forEach((s) => {
    const x = 19 + s * 6, y = cy - 4.1;
    g.beginPath(); g.moveTo(x - 4.4, y + 0.5); g.quadraticCurveTo(x, y - 4.9, x + 4.4, y + 0.5); g.quadraticCurveTo(x, y + 3.5, x - 4.4, y + 0.5); g.closePath();
    g.fillStyle = css(INK.cream); g.fill();
    g.save(); g.clip();
    g.fillStyle = css(INK.dark); circle(g, x + s * -0.5, y + 0.1, 2.15); g.fill();
    g.fillStyle = css(INK.cream); circle(g, x + s * -0.5 + 0.7, y - 0.7, 0.6); g.fill();
    g.restore();
    g.strokeStyle = css(INK.dark); g.lineWidth = 0.7; g.lineJoin = "round"; g.stroke();
    g.beginPath(); g.moveTo(x - 4.8, y - 3); g.quadraticCurveTo(x + s * 0.8, y - 7, x + 4.8, y - 3.3); g.lineWidth = 1.05; g.lineCap = "round"; g.stroke();
  });
  g.beginPath(); g.moveTo(19, cy - 12.2); g.bezierCurveTo(20.7, cy - 9.4, 20.2, cy - 7.6, 19, cy - 7.6); g.bezierCurveTo(17.8, cy - 7.6, 17.3, cy - 9.4, 19, cy - 12.2); g.fillStyle = css(INK.vermilion); g.fill();
  g.restore();
  wordmark(g, 51.5, INK.vermilion);
  smallPrint(g, "SAFETY MATCHES", 19, 54.6, 2.05, INK.dark, 0.2);
  g.fillStyle = css(INK.dark); g.fillRect(1.5, cy - 0.35, 35, 0.7);
  return age(c, 11);
}

function labelArch() {
  const cy = 34.4;
  const [c, g] = flat(38, 57);
  g.fillStyle = css(INK.cream); g.fillRect(0, 0, 38, 57);
  g.drawImage(plate(38, 57, INK.green, (k) => {
    k.lineWidth = STICK;
    for (let i = 0; i < 4; i += 1) {
      const r = 19 - lane(i);
      k.beginPath(); k.moveTo(19 - r, 58); k.lineTo(19 - r, cy); k.arc(19, cy, r, Math.PI, 0); k.lineTo(19 + r, 58); k.stroke();
    }
    stripe(k, 4, cy + 7.2, 58); stripe(k, 5, cy + 3.8, 58); stripe(k, 6, cy + 7.2, 58);
    k.fillRect(1.5, 1.5, 35, 14);
    [[5, 20.4], [33, 20.4]].forEach(([x, y]) => { circle(k, x, y, 2.7); k.fill(); });
    [[lane(4), cy + 6.6, 0.82], [19, cy + 3.2, 1], [lane(6), cy + 6.6, 0.82]].forEach(([x, y, s]) => flame(k, x, y, s * 1.12));
  }), 0, 0, 38, 57);
  g.save(); g.translate(0.13, -0.1);
  [[lane(4), cy + 6.6, 0.82], [19, cy + 3.2, 1], [lane(6), cy + 6.6, 0.82]].forEach(([x, y, s]) => {
    g.fillStyle = css(INK.vermilion); flame(g, x, y, s);
    g.fillStyle = css(INK.mustard); flame(g, x, y - 0.35 * s, s * 0.52);
  });
  [[5, 20.4], [33, 20.4]].forEach(([x, y]) => {
    g.fillStyle = css(INK.vermilion);
    for (let a = 0; a < 8; a += 1) { g.save(); g.translate(x, y); g.rotate((a * Math.PI) / 4); g.beginPath(); g.ellipse(0, -1.45, 0.52, 1.05, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = css(INK.mustard); circle(g, x, y, 0.72); g.fill();
  });
  g.restore();
  wordmark(g, 11.9, INK.green);
  smallPrint(g, "SAFETY MATCHES", 19, 14.85, 2.05, INK.dark, 0.2);
  return age(c, 23);
}
function flame(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -6.4); g.bezierCurveTo(1.9, -3.6, 1.75, -0.2, 0, 0.1); g.bezierCurveTo(-1.75, -0.2, -1.7, -2.6, -0.7, -4.2); g.quadraticCurveTo(-0.2, -5.1, 0, -6.4); g.fill();
  g.restore();
}

function labelVessel() {
  const [c, g] = flat(38, 57);
  g.fillStyle = css(INK.cream); g.fillRect(0, 0, 38, 57);
  const pot = (k, grow = 0) => {
    k.beginPath();
    k.moveTo(11 - grow, 11.6 - grow); k.lineTo(27 + grow, 11.6 - grow); k.lineTo(26.4 + grow, 14.4 + grow * 0.6);
    k.lineTo(24.2 + grow, 15.2 + grow * 0.4);
    k.bezierCurveTo(24.4 + grow, 17.2, 32 + grow, 18.6, 32 + grow, 28.4);
    k.bezierCurveTo(32 + grow, 35.4, 27.4 + grow, 39.4, 25 + grow, 40.4); k.lineTo(25 + grow, 41.6); k.lineTo(13 - grow, 41.6); k.lineTo(13 - grow, 40.4);
    k.bezierCurveTo(10.6 - grow, 39.4, 6 - grow, 35.4, 6 - grow, 28.4);
    k.bezierCurveTo(6 - grow, 18.6, 13.6 - grow, 17.2, 13.8 - grow, 15.2 + grow * 0.4);
    k.lineTo(11.6 - grow, 14.4 + grow * 0.6); k.closePath();
  };
  g.drawImage(plate(38, 57, INK.mustard, (k) => {
    for (let i = 0; i < 11; i += 1) stripe(k, i, -1, 41.4);
    k.globalCompositeOperation = "source-over"; k.fillStyle = css(INK.mustard); pot(k, 1.25); k.fill();
    k.globalCompositeOperation = "destination-out"; k.fillStyle = "#000";
    pot(k, -0.05); k.fill();
    k.fillRect(1.5, 41.4, 35, 14.1);
  }), 0, 0, 38, 57);
  g.save(); g.translate(0.15, -0.08);
  pot(g); g.fillStyle = css(INK.green); g.fill(); g.clip();
  // white-line painting, bent round the belly
  const bow = (y, sag, w, ink) => { g.strokeStyle = css(ink); g.lineWidth = w; g.beginPath(); g.moveTo(4, y - sag); g.quadraticCurveTo(19, y + sag, 34, y - sag); g.stroke(); };
  bow(16.2, 0.3, 0.6, INK.cream);
  bow(22.3, 1.2, 0.7, INK.cream);
  bow(33.2, 2.1, 0.7, INK.cream);
  const yAt = (x, y, sag) => { const t = (x - 4) / 30; return (1 - t) ** 2 * (y - sag) + 2 * t * (1 - t) * (y + sag) + t * t * (y - sag); };
  g.beginPath();
  for (let i = 0; i <= 14; i += 1) { const x = 5 + i * 2; const y = yAt(x, i % 2 ? 24.9 : 30.9, 1.7); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.strokeStyle = css(INK.cream); g.lineWidth = 1; g.lineJoin = "miter"; g.stroke();
  for (let i = 0; i < 14; i += 1) { const x = 6 + i * 2; if (i % 2 === 0) { g.fillStyle = css(INK.vermilion); circle(g, x + 0, yAt(x, 25.6, 1.5) + 0.1, 0.72); g.fill(); } }
  for (let i = 0; i < 13; i += 1) { const x = 7 + i * 2; if (i % 2 === 0) { g.fillStyle = css(INK.mustard); circle(g, x, yAt(x, 30.2, 1.8), 0.62); g.fill(); } }
  for (let i = 0; i < 9; i += 1) { const x = 11 + i * 2; g.fillStyle = css(INK.cream); circle(g, x, yAt(x, 36.2, 2.4), 0.4); g.fill(); }
  for (let i = 0; i < 7; i += 1) { const x = 13 + i * 2; g.fillStyle = css(INK.cream); circle(g, x, yAt(x, 19.4, 0.8), 0.4); g.fill(); }
  g.restore();
  g.fillStyle = css(INK.vermilion); g.fillRect(11.1, 11.7, 16, 0.85);
  wordmark(g, 51.5, INK.green);
  smallPrint(g, "SAFETY MATCHES", 19, 54.6, 2.05, INK.dark, 0.2);
  g.fillStyle = css(INK.dark); g.fillRect(1.5, 41.05, 35, 0.7);
  return age(c, 37);
}

/** Red phosphorus and ground glass, printed as a honeycomb so it lasts. 57 x 15 mm. */
function striker(field, seed, scratches) {
  const [c, g] = flat(57, 15);
  g.fillStyle = css(field); g.fillRect(0, 0, 57, 15);
  const x0 = 1.6, y0 = 3.5, w = 53.8, h = 8.9;
  smallPrint(g, "STRIKE AWAY FROM YOU  ·  KEEP DRY  ·  KEEP FROM CHILDREN", 28.5, 2.55, 1.5, field === INK.mustard ? INK.dark : INK.cream, 0.14);
  g.save();
  g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.fillStyle = "#2a120f"; g.fillRect(x0, y0, w, h);
  const r = rng(seed);
  const px = 0.98, py = px * 0.866;
  for (let j = -1; j * py < h + 1; j += 1) {
    for (let i = -1; i * px < w + 1; i += 1) {
      const x = x0 + i * px + (j % 2 ? px / 2 : 0) + (r() - 0.5) * 0.07, y = y0 + j * py + (r() - 0.5) * 0.07;
      const s = 0.4 + (r() - 0.5) * 0.09;
      const hex = (cx, cy, rr) => { g.beginPath(); for (let k = 0; k < 6; k += 1) { const a = (k * Math.PI) / 3 + Math.PI / 6; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
      g.fillStyle = "rgba(8,2,2,.75)"; hex(x - 0.09, y + 0.1, s);
      g.fillStyle = css(mix([112, 44, 34], [82, 30, 26], r())); hex(x, y, s);
      g.fillStyle = "rgba(205,128,100,.5)"; hex(x + 0.09, y - 0.1, s * 0.52);
    }
  }
  // glints of glass
  for (let i = 0; i < 2600; i += 1) {
    const x = x0 + r() * w, y = y0 + r() * h, q = r();
    g.fillStyle = q > 0.86 ? `rgba(255,226,200,${0.35 + r() * 0.55})` : q > 0.45 ? "rgba(20,6,5,.5)" : "rgba(176,92,72,.35)";
    const s = 0.05 + r() * 0.09;
    g.fillRect(x, y, s, s);
  }
  scratches.forEach(([sx, sy, len, rise, depth, wide]) => {
    // grit torn off in a run of fine parallel lines, deepest where the match landed
    for (let i = 0; i < 70; i += 1) {
      const o = (r() + r() - 1) * wide, a = r() * 0.25, b = 0.55 + r() * 0.45;
      const xa = sx + len * a, xb = sx + len * b;
      g.strokeStyle = linear(g, sx, 0, sx + len, 0, [[0, `rgba(214,170,140,${depth * 0.55})`], [0.35, `rgba(196,142,114,${depth * 0.34})`], [1, "rgba(170,110,88,0)"]]);
      g.lineWidth = 0.05 + r() * 0.13;
      g.beginPath(); g.moveTo(xa, sy + o + rise * a); g.lineTo(xb, sy + o * 0.8 + rise * b); g.stroke();
    }
    for (let i = 0; i < 26; i += 1) { g.strokeStyle = `rgba(16,4,3,${depth * 0.6})`; g.lineWidth = 0.05 + r() * 0.08; const o = (r() - 0.5) * wide * 1.7, a = r() * 0.5; g.beginPath(); g.moveTo(sx + len * a, sy + o + rise * a); g.lineTo(sx + len * (a + 0.2 + r() * 0.3), sy + o + rise * (a + 0.4)); g.stroke(); }
  });
  g.restore();
  g.strokeStyle = "rgba(20,8,6,.55)"; g.lineWidth = 0.16; g.strokeRect(x0, y0, w, h);
  return age2(c, seed);
}
function age2(c, seed) {
  const g = c.getContext("2d"), img = g.getImageData(0, 0, c.width, c.height), d = img.data, r = rng(seed + 5), a = valueNoise(seed + 9);
  for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) {
    const i = (y * c.width + x) * 4, n = 1 + (r() - 0.5) * 0.07 + (a(x / 60, y / 60) - 0.5) * 0.1;
    d[i] *= n; d[i + 1] *= n; d[i + 2] *= n;
  }
  g.putImageData(img, 0, 0);
  return c;
}
/** Grey board for the drawers, with fibres. */
function board(w, h, seed, draw) {
  const [c, g] = flat(w, h);
  g.fillStyle = css(INK.board); g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < w * h * 0.55; i += 1) {
    const x = r() * w, y = r() * h, a = r() * 6.3, l = 0.3 + r() * 1.1;
    g.strokeStyle = r() < 0.5 ? "rgba(120,104,80,.22)" : "rgba(255,250,236,.3)";
    g.lineWidth = 0.05 + r() * 0.05;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  if (draw) draw(g);
  return age2(c, seed);
}
