/**
 * Flat label artwork for the three Kaveri tins, drawn in millimetres.
 *
 * One list of punched holes per tin drives everything: the printed rings on the tin,
 * the holes in the metal, and the powder print the tin leaves when it is rolled.
 */
const R_MM = 36; // tin radius
const C_MM = 2 * Math.PI * R_MM; // one turn = 226.2 mm
const H_MM = 104; // label height
const TILE = C_MM / 6;

const INK = {
  yellow: "#FFC414",
  amber: "#F59A00",
  red: "#D9101A",
  maroon: "#4B0410",
  green: "#0A7D3C",
  lime: "#B4D83A",
  forest: "#032B17",
  indigo: "#232C9E",
  night: "#0A0D3A",
  white: "#FFF6DF",
  black: "#150709",
};

const SPICES = {
  chilli: {
    gu: "મરચું", en: "KASHMIRI CHILLI",
    ground: INK.red, deep: INK.maroon, word: INK.red, pop: INK.yellow, pop2: INK.white, third: INK.indigo,
    band: INK.indigo, bandText: INK.yellow, lid: INK.indigo, lidPop: INK.yellow, wordSize: 31, wordDy: 1.6,
    price: 120, batch: "KC-114", packed: "NOV 2026", best: "OCT 2027",
  },
  elchi: {
    gu: "એલચી", en: "GREEN CARDAMOM",
    ground: INK.green, deep: INK.forest, word: INK.green, pop: INK.yellow, pop2: INK.white, third: INK.red,
    band: INK.red, bandText: INK.white, lid: INK.red, lidPop: INK.yellow, wordSize: 22.5, wordDy: 0.4,
    price: 480, batch: "GC-062", packed: "NOV 2026", best: "OCT 2027",
  },
  haldi: {
    gu: "હળદર", en: "GROUND TURMERIC",
    ground: INK.indigo, deep: INK.night, word: INK.indigo, pop: INK.yellow, pop2: INK.white, third: INK.red,
    band: INK.green, bandText: INK.white, lid: INK.green, lidPop: INK.yellow, wordSize: 26, wordDy: -0.6,
    price: 70, batch: "HL-208", packed: "NOV 2026", best: "OCT 2027",
  },
};

const TAU = Math.PI * 2;
const polar = (r, a, cx = 0, cy = 0) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

/** Seeded random, so every render is the same render. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function resample(points, count) {
  const len = [0];
  for (let i = 1; i < points.length; i += 1) {
    len.push(len[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const total = len.at(-1);
  const out = [];
  let j = 0;
  for (let i = 0; i < count; i += 1) {
    const t = (i / count) * total;
    while (len[j + 1] < t) j += 1;
    const f = (t - len[j]) / (len[j + 1] - len[j] || 1);
    out.push([points[j][0] + (points[j + 1][0] - points[j][0]) * f, points[j][1] + (points[j + 1][1] - points[j][1]) * f]);
  }
  return out;
}

/** The scalloped name plate, like the paper edge of a mithai box. */
function plateOutline(cx, cy, w, h, grow = 0) {
  const pts = [];
  const n = 2.7;
  for (let i = 0; i <= 720; i += 1) {
    const a = (i / 720) * TAU;
    const c = Math.cos(a);
    const s = Math.sin(a);
    pts.push([
      cx + Math.sign(c) * Math.abs(c) ** (2 / n) * (w / 2 + grow),
      cy + Math.sign(s) * Math.abs(s) ** (2 / n) * (h / 2 + grow),
    ]);
  }
  return pts;
}

function scallopPath(ctx, cx, cy, w, h, count, grow) {
  const p = resample(plateOutline(cx, cy, w, h, grow * 0.5), count);
  ctx.beginPath();
  for (let i = 0; i < p.length; i += 1) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const r = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + grow * 0.5;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    ctx.arc(mx, my, r, ang + Math.PI, ang + TAU);
  }
  ctx.closePath();
}

const PLATE = { cx: C_MM / 2, cy: 50, w: 76, h: 47, count: 36 };
const PANEL = { x: C_MM - 47, y: 19.5, w: 40, h: 62 };
const FIELD = { top: 11.5, bottom: H_MM - 15.5 };
const SEAL = { x: PLATE.cx + 33.5, y: PLATE.cy + 26.6, r: 9 };

function insidePlate(x, y, pad) {
  const n = 2.7;
  const dx = Math.abs(x - PLATE.cx) / (PLATE.w / 2 + 2.6 + pad);
  const dy = Math.abs(y - PLATE.cy) / (PLATE.h / 2 + 2.6 + pad);
  return dx ** n + dy ** n < 1;
}
const insideSeal = (x, y, pad) => Math.hypot(x - SEAL.x, y - SEAL.y) < SEAL.r + pad;
function insidePanel(x, y, pad) {
  return x > PANEL.x - pad && x < PANEL.x + PANEL.w + pad && y > PANEL.y - pad && y < PANEL.y + PANEL.h + pad;
}

const TILES = [];
for (let row = 0; row < 2; row += 1) {
  for (let col = 0; col < 6; col += 1) {
    TILES.push([(col + 0.5) * TILE, FIELD.top + 38.5 * row + 19.25, col, row]);
  }
}
const TH = 38.5; // tile height, a hair taller than wide so two rows fill the field

/** Every punched hole of a tin: x, y in mm, r of the printed ring, c = ink. */
function holes(name) {
  const s = SPICES[name];
  const out = [];
  const put = (x, y, r, c) => {
    const X = ((x % C_MM) + C_MM) % C_MM;
    if (y < FIELD.top + 1.4 || y > FIELD.bottom - 1.4) return;
    if (insidePlate(X, y, r + 0.7) || insidePanel(X, y, r + 0.9)) return;
    if (out.some((d) => Math.hypot(d.x - X, d.y - y) < (d.r + r) * 0.92)) return;
    out.push({ x: X, y, r, c });
  };
  for (const [cx, cy] of TILES) {
    if (name === "chilli") {
      // Rasmandal: eight chillies spin like a chakri, drawn as shrinking dots.
      put(cx, cy, 1.9, s.pop);
      for (let i = 0; i < 8; i += 1) {
        const a0 = (i / 8) * TAU + TAU / 16;
        for (let k = 0; k < 5; k += 1) {
          const [x, y] = polar(5.1 + k * 2.75, a0 + k * k * 0.052, cx, cy);
          put(x, y, 1.62 - k * 0.2, s.pop2);
        }
      }
      for (let i = 0; i < 28; i += 1) put(...polar(18.1, (i / 28) * TAU, cx, cy), 0.98, s.pop);
    } else if (name === "haldi") {
      // Ajrakh star: a disc, an eight-point star and the ring that locks it to its neighbours.
      put(cx, cy, 1.9, s.pop);
      for (let i = 0; i < 8; i += 1) put(...polar(4.9, (i / 8) * TAU, cx, cy), 1.35, s.pop2);
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * TAU;
        put(...polar(i % 2 ? 9.1 : 13.2, a, cx, cy), i % 2 ? 1.15 : 1.5, i % 2 ? s.pop2 : s.pop);
      }
      for (let i = 0; i < 32; i += 1) put(...polar(17.6, (i / 32) * TAU + TAU / 64, cx, cy), 0.98, s.pop2);
    } else {
      // Trellis: six pods round a seed, held in a diamond net.
      put(cx, cy, 1.7, s.pop2);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * TAU + TAU / 12;
        put(...polar(6.2, a, cx, cy), 1.35, s.pop);
        put(...polar(9.6, a, cx, cy), 1.6, s.pop);
        put(...polar(13.0, a, cx, cy), 1.2, s.pop);
      }
      const steps = 8;
      for (let i = 0; i < steps * 4; i += 1) {
        const side = Math.floor(i / steps);
        const t = (i % steps) / steps;
        const P = [[0, -TH / 2], [TILE / 2, 0], [0, TH / 2], [-TILE / 2, 0], [0, -TH / 2]];
        put(cx + P[side][0] + (P[side + 1][0] - P[side][0]) * t, cy + P[side][1] + (P[side + 1][1] - P[side][1]) * t, 0.98, s.pop2);
      }
    }
  }
  // Hems: holes along the river and one in every temple triangle.
  for (let i = 0; i < 72; i += 1) {
    const x = ((i + 0.5) / 72) * C_MM;
    out.push({ x, y: 6.0 + Math.sin((x / C_MM) * TAU * 36) * 0.95, r: 0.95, c: s.pop2, hem: true });
  }
  for (let i = 0; i < 48; i += 1) out.push({ x: ((i + 0.5) / 48) * C_MM, y: FIELD.bottom + 4.4, r: 1.05, c: s.pop2, hem: true });
  // Plate: a hole in the middle of every scallop.
  const rim = resample(plateOutline(PLATE.cx, PLATE.cy, PLATE.w, PLATE.h, 0.2), PLATE.count);
  rim.forEach((a, i) => { const b = rim[(i + 1) % rim.length]; out.push({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, r: 1.0, c: s.pop2, rim: true }); });
  // Corner quincunx shared by four tiles.
  for (let col = 0; col < 6; col += 1) {
    for (let row = 0; row <= 2; row += 1) {
      const x = col * TILE;
      const y = FIELD.top + row * TH;
      if (name !== "elchi") {
        put(x, y, 1.7, s.pop);
        for (let i = 0; i < 4; i += 1) put(...polar(4, (i / 4) * TAU + (name === "haldi" ? TAU / 8 : 0), x, y), 1.05, s.pop2);
      } else {
        put(x, y, 1.6, s.pop);
        for (let i = 0; i < 6; i += 1) put(...polar(4.1, (i / 6) * TAU, x, y), 1.0, s.pop2);
      }
    }
  }
  return out.filter((d) => !insideSeal(d.x, d.y, d.r * 0.4)); // nothing is punched through the sticker
}

function chilliShape(ctx, cx, cy, a, inner, len, fat, bend) {
  // A pod that starts at its cap and curls to a point.
  const L = [];
  const Rr = [];
  for (let k = 0; k <= 16; k += 1) {
    const t = k / 16;
    const [x, y] = polar(inner + t * len, a + t * t * bend, cx, cy);
    const [x2, y2] = polar(inner + (t + 0.01) * len, a + (t + 0.01) ** 2 * bend, cx, cy);
    const n = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
    const w = fat * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.8 * (1 - t * 0.35);
    L.push([x + Math.cos(n) * w, y + Math.sin(n) * w]);
    Rr.push([x - Math.cos(n) * w, y - Math.sin(n) * w]);
  }
  ctx.beginPath();
  [...L, ...Rr.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

function podShape(ctx, cx, cy, a, inner, len, fat) {
  const [x0, y0] = polar(inner, a, cx, cy);
  const [x1, y1] = polar(inner + len, a, cx, cy);
  const n = a + Math.PI / 2;
  const m = inner + len * 0.46;
  const c = (side, f) => {
    const [mx, my] = polar(m, a, cx, cy);
    return [mx + Math.cos(n) * fat * side * f, my + Math.sin(n) * fat * side * f];
  };
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(...c(1, 2), x1, y1);
  ctx.quadraticCurveTo(...c(-1, 2), x0, y0);
  ctx.closePath();
}

function drawPattern(ctx, name) {
  const s = SPICES[name];
  ctx.save();
  ctx.beginPath();
  ctx.rect(-5, FIELD.top, C_MM + 10, FIELD.bottom - FIELD.top);
  ctx.clip();
  // Second-colour blocks are printed a touch off register, as a hand-stamped cloth is.
  const off = [0.38, -0.3];
  const each = (fn) => {
    for (const [cx, cy] of TILES) for (const wrap of [-C_MM, 0, C_MM]) if (Math.abs(cx + wrap - C_MM / 2) < C_MM / 2 + TILE) fn(cx + wrap, cy);
  };

  if (name === "chilli") {
    each((cx, cy) => {
      ctx.fillStyle = s.deep;
      ctx.beginPath(); ctx.arc(cx, cy, 18.6, 0, TAU); ctx.fill();
      ctx.fillStyle = s.ground;
      ctx.beginPath(); ctx.arc(cx, cy, 16.6, 0, TAU); ctx.fill();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * TAU + TAU / 16;
        chilliShape(ctx, cx, cy, a, 3.2, 14.2, 2.95, 1.16); ctx.fillStyle = s.deep; ctx.fill();
        chilliShape(ctx, cx + off[0], cy + off[1], a, 3.5, 13.2, 2.35, 1.16); ctx.fillStyle = "#FF5A1F"; ctx.fill();
      }
      ctx.fillStyle = s.third; ctx.beginPath(); ctx.arc(cx, cy, 3.3, 0, TAU); ctx.fill();
    });
    for (let col = 0; col <= 6; col += 1) for (let row = 0; row <= 2; row += 1) {
      const x = col * TILE; const y = FIELD.top + row * TH;
      ctx.fillStyle = s.third;
      ctx.beginPath(); ctx.moveTo(x, y - 7.2); ctx.lineTo(x + 7.2, y); ctx.lineTo(x, y + 7.2); ctx.lineTo(x - 7.2, y); ctx.closePath(); ctx.fill();
    }
  } else if (name === "haldi") {
    ctx.fillStyle = s.deep; ctx.fillRect(-5, FIELD.top, C_MM + 10, FIELD.bottom - FIELD.top);
    each((cx, cy) => {
      ctx.fillStyle = s.ground; ctx.beginPath(); ctx.arc(cx, cy, 19.1, 0, TAU); ctx.fill();
    });
    each((cx, cy) => {
      ctx.lineWidth = 0.85; ctx.strokeStyle = s.pop2;
      ctx.beginPath(); ctx.arc(cx, cy, 15.7, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 19.25, 0, TAU); ctx.stroke();
      const star = (r1, r2, n, turn, dx = 0, dy = 0) => {
        ctx.beginPath();
        for (let i = 0; i < n * 2; i += 1) {
          const [x, y] = polar(i % 2 ? r2 : r1, (i / (n * 2)) * TAU + turn, cx + dx, cy + dy);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.closePath();
      };
      star(15.6, 7.4, 8, 0); ctx.fillStyle = s.pop2; ctx.fill();
      star(14.4, 7.0, 8, 0, ...off); ctx.fillStyle = s.third; ctx.fill();
      ctx.fillStyle = s.deep; ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = s.pop; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(cx, cy, 7.1, 0, TAU); ctx.stroke();
    });
    for (let col = 0; col <= 6; col += 1) for (let row = 0; row <= 2; row += 1) {
      const x = col * TILE; const y = FIELD.top + row * TH;
      ctx.fillStyle = s.pop2; ctx.beginPath(); ctx.arc(x, y, 6.6, 0, TAU); ctx.fill();
      ctx.fillStyle = s.third; ctx.beginPath(); ctx.arc(x + off[0], y + off[1], 5.7, 0, TAU); ctx.fill();
    }
  } else {
    each((cx, cy) => {
      ctx.fillStyle = s.deep;
      ctx.beginPath(); ctx.moveTo(cx, cy - TH / 2); ctx.lineTo(cx + TILE / 2, cy); ctx.lineTo(cx, cy + TH / 2); ctx.lineTo(cx - TILE / 2, cy); ctx.closePath(); ctx.fill();
    });
    each((cx, cy) => {
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * TAU + TAU / 12;
        podShape(ctx, cx, cy, a, 2.4, 15.2, 4.6); ctx.fillStyle = s.pop2; ctx.fill();
        podShape(ctx, cx + off[0], cy + off[1], a, 3.2, 13.4, 3.7); ctx.fillStyle = INK.lime; ctx.fill();
        ctx.strokeStyle = s.ground; ctx.lineWidth = 0.55;
        for (const k of [-0.45, 0.45]) {
          const [x0, y0] = polar(4.4, a, cx, cy); const [x1, y1] = polar(15.6, a, cx, cy); const [mx, my] = polar(9.6, a, cx, cy);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx + Math.cos(a + Math.PI / 2) * 6.4 * k, my + Math.sin(a + Math.PI / 2) * 6.4 * k, x1, y1); ctx.stroke();
        }
        podShape(ctx, cx, cy, a + TAU / 12, 3.4, 5.6, 1.5); ctx.fillStyle = s.third; ctx.fill();
      }
      ctx.fillStyle = s.third; ctx.beginPath(); ctx.arc(cx, cy, 3.1, 0, TAU); ctx.fill();
    });
    for (let col = 0; col <= 6; col += 1) for (let row = 0; row <= 2; row += 1) {
      const x = col * TILE; const y = FIELD.top + row * TH;
      ctx.fillStyle = s.third; ctx.beginPath(); ctx.arc(x, y, 6.3, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBorders(ctx, name) {
  const s = SPICES[name];
  // Top: the river. Three waves for the Kaveri.
  ctx.fillStyle = s.band; ctx.fillRect(0, 0, C_MM, FIELD.top);
  const wave = (y, amp, w, c) => {
    ctx.beginPath();
    for (let x = 0; x <= C_MM + 0.5; x += 0.5) {
      const yy = y + Math.sin((x / C_MM) * TAU * 36) * amp;
      if (x) ctx.lineTo(x, yy); else ctx.moveTo(x, yy);
    }
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
  };
  wave(3.3, 0.95, 1.15, s.pop); wave(6.0, 0.95, 1.15, s.pop2); wave(8.7, 0.95, 1.15, s.pop);
  // Bottom: temple triangles standing on the words.
  const y0 = FIELD.bottom;
  ctx.fillStyle = s.pop; ctx.fillRect(0, y0, C_MM, 6.4);
  const n = 48;
  ctx.fillStyle = s.deep;
  for (let i = 0; i < n; i += 1) {
    const x = (i / n) * C_MM; const w = C_MM / n;
    ctx.beginPath(); ctx.moveTo(x, y0 + 6.4); ctx.lineTo(x + w / 2, y0 + 1.0); ctx.lineTo(x + w, y0 + 6.4); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = s.band; ctx.fillRect(0, y0 + 6.4, C_MM, H_MM - y0 - 6.4);
  ctx.fillStyle = s.pop2; ctx.fillRect(0, FIELD.top - 0.55, C_MM, 1.1); ctx.fillRect(0, y0 - 0.55, C_MM, 1.1);
}

function drawBand(ctx, name) {
  const s = SPICES[name];
  const y = H_MM - 4.45;
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = s.bandText;
  const gu = "મસાલો પૂરો? રંગોળી પૂરો!";
  const en = "MASALA OVER? ROLL A RANGOLI!";
  const say = (t, x, guj) => {
    ctx.font = guj ? `400 5.9px "Shrikhand"` : `800 4.3px "Anek Gujarati"`;
    if (!guj) ctx.letterSpacing = "0.25px";
    ctx.fillText(t, x, y + (guj ? 0.2 : 0.4));
    ctx.letterSpacing = "0px";
  };
  const front = name === "elchi" ? [en, false, gu, true] : [gu, true, en, false];
  say(front[0], C_MM / 2, front[1]);
  say(front[2], C_MM / 2 + C_MM / 3, front[3]);
  say(front[2], C_MM / 2 - C_MM / 3, front[3]);
  for (const x of [C_MM / 3, (2 * C_MM) / 3, 0, C_MM]) {
    ctx.beginPath(); ctx.arc(x, y, 1.1, 0, TAU); ctx.fill();
  }
}

function drawPlate(ctx, name) {
  const s = SPICES[name];
  const { cx, cy, w, h, count } = PLATE;
  scallopPath(ctx, cx, cy, w, h, count, 4.2); ctx.fillStyle = s.deep; ctx.fill();
  scallopPath(ctx, cx, cy, w, h, count, 2.6); ctx.fillStyle = s.pop2; ctx.fill();
  scallopPath(ctx, cx, cy, w, h, count, 0.6); ctx.fillStyle = s.third; ctx.fill();
  scallopPath(ctx, cx, cy, w - 3.4, h - 3.4, count, 0); ctx.fillStyle = INK.yellow; ctx.fill();

  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  // Brand line, with the river either side of it.
  ctx.fillStyle = s.deep; ctx.font = `400 8px "Shrikhand"`; ctx.fillText("કાવેરી", cx, cy - 14.6);
  ctx.strokeStyle = s.deep; ctx.lineWidth = 0.8; ctx.lineCap = "round";
  for (const side of [-1, 1]) for (const k of [0, 1]) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i += 1) {
      const x = cx + side * (12.2 + i * 0.52 * (k ? 0.8 : 1)); const yy = cy - 17.6 + k * 1.9 + Math.sin(i * 0.78) * 0.62;
      if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy);
    }
    ctx.stroke();
  }
  // The word: shouted, with a cut shadow like a painted shop shutter.
  ctx.font = `400 ${s.wordSize}px "Shrikhand"`; ctx.lineJoin = "round";
  const wy = cy + 6.2 + s.wordDy;
  for (let i = 14; i >= 1; i -= 1) {
    ctx.fillStyle = s.deep; ctx.strokeStyle = s.deep; ctx.lineWidth = 2.3;
    ctx.strokeText(s.gu, cx + i * 0.13, wy + i * 0.13);
  }
  ctx.strokeStyle = s.pop2; ctx.lineWidth = 1.7; ctx.strokeText(s.gu, cx, wy);
  ctx.fillStyle = s.word; ctx.fillText(s.gu, cx, wy);

  ctx.fillStyle = s.deep; ctx.font = `800 ${name === "haldi" ? 5.05 : 5.5}px "Anek Gujarati"`; ctx.letterSpacing = "0.42px";
  ctx.fillText(s.en, cx + 0.2 + ({ chilli: -5.4, haldi: -1.9 }[name] || 0), cy + 19.2);
  ctx.letterSpacing = "0px";
}

function drawSeal(ctx, name) {
  // 100 g, stuck on like a shop sticker, overlapping the plate.
  const s = SPICES[name];
  const { x, y, r } = SEAL;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.2);
  ctx.beginPath();
  for (let i = 0; i < 40; i += 1) { const [px, py] = polar(i % 2 ? r : r * 0.88, (i / 40) * TAU); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fillStyle = s.pop2; ctx.fill(); ctx.lineWidth = 0.7; ctx.strokeStyle = s.deep; ctx.stroke();
  ctx.fillStyle = s.deep; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = `800 5.1px "Anek Gujarati"`; ctx.fillText("100 g", 0, -0.5);
  ctx.font = `700 2.5px "Anek Gujarati"`; ctx.fillText("ચોખ્ખું વજન", 0, 3.4);
  ctx.restore();
}

function wrapText(ctx, text, x, y, w, lh) {
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > w && line) { ctx.fillText(line, x, y); y += lh; line = word; } else line = next;
  }
  ctx.fillText(line, x, y);
  return y + lh;
}

function drawPanel(ctx, name) {
  const s = SPICES[name];
  const { x, y, w, h } = PANEL;
  ctx.fillStyle = s.deep; ctx.fillRect(x - 1.7, y - 1.7, w + 3.4, h + 3.4);
  ctx.fillStyle = INK.white; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = s.word; ctx.fillRect(x, y, w, 8.2);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = INK.white;
  ctx.font = `800 4.5px "Anek Gujarati"`; ctx.fillText("ડબ્બાથી રંગોળી", x + 2, y + 5.6);
  ctx.fillStyle = INK.black;
  ctx.font = `600 2.75px "Anek Gujarati"`;
  let ty = y + 12;
  const step = (n, gu, en) => {
    ctx.fillStyle = s.word; ctx.beginPath(); ctx.arc(x + 4, ty - 0.4, 2, 0, TAU); ctx.fill();
    ctx.fillStyle = INK.white; ctx.textAlign = "center"; ctx.font = `800 3.1px "Anek Gujarati"`; ctx.fillText(n, x + 4, ty + 0.7);
    ctx.textAlign = "left"; ctx.fillStyle = INK.black; ctx.font = `700 2.75px "Anek Gujarati"`;
    let yy = wrapText(ctx, gu, x + 7.4, ty, w - 9, 3.2);
    ctx.font = `500 2.35px "Anek Gujarati"`;
    yy = wrapText(ctx, en, x + 7.4, yy - 0.2, w - 9, 2.75);
    ty = yy + 1.1;
  };
  step("1", "ઢાંકણ ખોલો, અંદરની થેલી કાઢી લો.", "Lid off. Lift out the inner pouch.");
  step("2", "રંગોળીનો રંગ ભરો, ઢાંકણ પાછું બંધ.", "Fill with rangoli powder. Lid back on.");
  step("3", "ઉંબરે ગબડાવો. એક આંટો = 22.6 સેમી.", "Roll it at the doorstep. One turn prints 22.6 cm.");
  // Perforated batch slip.
  ctx.setLineDash([0.9, 0.9]); ctx.strokeStyle = s.deep; ctx.lineWidth = 0.35;
  ctx.beginPath(); ctx.moveTo(x, y + h - 16.5); ctx.lineTo(x + w, y + h - 16.5); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = `700 2.7px "Anek Gujarati"`;
  const row = (k, v, yy) => { ctx.textAlign = "left"; ctx.fillStyle = INK.black; ctx.fillText(k, x + 2, yy); ctx.textAlign = "right"; ctx.fillText(v, x + w - 2, yy); };
  row("Batch", s.batch, y + h - 12.6); row("Packed", s.packed, y + h - 9.2); row("Best before", s.best, y + h - 5.8);
  row("MRP, all taxes included", `₹${s.price}`, y + h - 2.4);
}

/** Paint a complete label. `k` is pixels per millimetre. */
function paintLabel(ctx, name, k) {
  const s = SPICES[name];
  ctx.save(); ctx.scale(k, k);
  ctx.beginPath(); ctx.rect(0, 0, C_MM, H_MM); ctx.clip();
  ctx.fillStyle = s.ground; ctx.fillRect(0, 0, C_MM, H_MM);
  drawPattern(ctx, name);
  drawBorders(ctx, name);
  const dots = holes(name);
  const ink = (d) => { ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, TAU); ctx.fill(); };
  dots.filter((d) => !d.rim).forEach(ink);
  drawPlate(ctx, name); dots.filter((d) => d.rim).forEach(ink); drawSeal(ctx, name); drawPanel(ctx, name); drawBand(ctx, name);
  ctx.restore();
}

/** Lid artwork, unit radius 100. */
function paintLid(ctx, name, size) {
  const s = SPICES[name];
  ctx.save(); ctx.translate(size / 2, size / 2); ctx.scale(size / 200, size / 200);
  ctx.fillStyle = s.lid; ctx.fillRect(-100, -100, 200, 200);
  const ring = (r, n, rr, c, turn = 0) => { ctx.fillStyle = c; for (let i = 0; i < n; i += 1) { ctx.beginPath(); ctx.arc(...polar(r, (i / n) * TAU + turn), rr, 0, TAU); ctx.fill(); } };
  ctx.fillStyle = s.lidPop;
  for (let i = 0; i < 32; i += 1) {
    const a = (i / 32) * TAU; const b = a + TAU / 64;
    ctx.beginPath(); ctx.moveTo(...polar(85, a - TAU / 64)); ctx.lineTo(...polar(66, a)); ctx.lineTo(...polar(85, b)); ctx.closePath(); ctx.fill();
  }
  ring(91.5, 40, 2.9, INK.white); ring(60.5, 32, 2.4, INK.white, TAU / 64);
  ctx.beginPath(); ctx.arc(0, 0, 54, 0, TAU); ctx.fillStyle = s.lidPop; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.fillStyle = s.ground; ctx.fill();
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `400 36px "Shrikhand"`; ctx.fillStyle = INK.white; ctx.fillText("કાવેરી", 0, 2);
  ctx.restore();
}

async function labelFonts() {
  const probe = "મરચું હળદર એલચી કાવેરી મસાલો પૂરો? રંગોળી! ચોખ્ખું વજન ઢાંકણ ₹120 KASHMIRI g";
  await Promise.all([
    document.fonts.load(`400 40px "Shrikhand"`, probe),
    ...[500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Anek Gujarati"`, probe)),
  ]);
}
