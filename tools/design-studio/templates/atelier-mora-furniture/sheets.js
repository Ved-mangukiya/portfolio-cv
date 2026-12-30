/** The four catalogue pages, drawn from the same MM as the fold-out. Page size 1240 x 1754, which is A4 at 5.905 px a mm. */
const PAGE = { w: 1240, h: 1754, mm: 1240 / 210 };

/** Page 1. The corner cut through level, 52 mm below the seat, at three times life size. */
function coverSection() {
  const k = PAGE.mm * 3; const P = flat(k, 0, 0, 0, 1); const L = MM.leg; const E = [PAGE.w / k + 1, PAGE.h / k + 1]; const t = 52; const ink = INKS.print; const R = MM.pin / 2;
  const at = (axis, w) => { const f = (p) => w(p); f.pith = w.pith; return f; };
  const edge = { edge: "#F3EBDB", edgeW: 4 };
  const face = (o) => woodFace({ P, k, plane: [2, t], detail: 1.1, step: 0.7, ...o, tone: { ...o.tone, ...edge } });
  const legTone = { fill: "#8A5836", line: "#33190B", ray: "#B9855A" }; const sideTone = { fill: "#BE9065", line: "#4B2C17", ray: "#D9B58C" }; const frontTone = { fill: "#EADFC9", line: "#7A4B2A", ray: "#FFF9EA" };
  const leg = cut({ ...STOCK.leg, gap: 3.1, wild: 2.6, seed: 8 });
  const side = cut({ ...STOCK.side, pith: [70, 40], gap: 3.2, lean: [-0.10, 0], wild: 4, seed: 15 });
  const front = cut({ ...STOCK.front, pith: [64, 40], gap: 3.0, lean: [-0.07, 0], wild: 3.4, seed: 27 });
  void at;
  const shape = [
    face({ outline: box2(0, L, 0, L), holes: [box2(T0, T1, 0, T0), box2(T0, T1, T1, L), box2(0, L, T0, T1)], wood: leg, along: 2, tone: legTone }),
    face({ outline: box2(T0, T1, 0, T0), wood: side, along: 1, tone: sideTone }),
    face({ outline: [[T0, T1], [T1, T1], [T1, L], [L - IN, L], [L - IN, E[1]], [IN, E[1]], [IN, L], [T0, L]], wood: side, along: 1, tone: sideTone }),
    face({ outline: [[0, T0], [L, T0], [L, IN], [E[0], IN], [E[0], L - IN], [L, L - IN], [L, T1], [0, T1]], holes: [ring2(MID, MID, R + 0.12, 90)], wood: front, along: 0, tone: frontTone }),
  ].join("");
  const [cx, cy] = P([MID, MID, t]); const r = R * k;
  const pin = `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r + 2)}" fill="#1A0E07"/><circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r - 2)}" fill="${ink.red}"/>`;
  return { k, svg: shape + pin };
}

/**
 * Page 2. The same corner closed, walked round to the outside and seen through the leg.
 * Turning round means u = 60 - x and v = 60 - y, so the rails now run away behind the leg.
 */
function glassCorner({ k, ox, oy, ink, reach = 260, legLen = 170 }) {
  const P = iso(k, ox, oy); const L = MM.leg; const [A0, A1] = MM.a; const [B0, B1] = MM.b; const R = MM.pin / 2; const S = MM.seat; const B = S + MM.railH;
  const turned = (spec) => { const w = cut(spec); const f = ([x, y, t]) => w([L - x, L - y, t]); f.pith = [spec.along === 0 ? L - spec.pith[0] : L - spec.pith[0], spec.pith[1]]; return f; };
  const side = turned(STOCK.side); const front = turned(STOCK.front); const edgeW = 2.2;
  const face = (o) => woodFace({ P, k, detail: 1, ...o, tone: { ...ink[o.side], edge: ink.edge, edgeW } });
  const G = (runs, o = "") => `<path d="${runs.map((q) => line(q.map(P))).join("")}" fill="none" stroke="${ink.edge}" ${o}/>`;
  const drop = (x, y) => [[x, y, 0], [x, y, legLen]]; const o = [];
  // Rails, far to near: their shoulders stop at the back of the leg.
  o.push(face({ plane: [2, S], side: "top", outline: box2(IN, L - IN, -reach, 0), wood: side, along: 1 }), face({ plane: [0, L - IN], side: "right", outline: box2(-reach, 0, S, B), wood: side, along: 1 }));
  o.push(face({ plane: [2, S], side: "top", outline: box2(-reach, 0, IN, L - IN), wood: front, along: 0 }), face({ plane: [1, L - IN], side: "left", outline: box2(-reach, 0, S, B), wood: front, along: 0 }));
  o.push(face({ plane: [1, 0], side: "left", outline: box2(IN, L - IN, S, B), wood: side, along: 1, step: 0.9 }), face({ plane: [0, 0], side: "right", outline: box2(IN, L - IN, S, B), wood: front, along: 0, step: 0.9 }));
  // Inside the leg.
  o.push(pinSvg({ P, k, x: MID, y: MID, from: A1, to: MM.pinShort, ink }));
  o.push(face({ plane: [2, B0], side: "top", outline: box2(0, T0, T0, T1), wood: front, along: 0 }), face({ plane: [1, T1], side: "left", outline: box2(0, T0, B0, B1), wood: front, along: 0 }));
  o.push(face({ plane: [2, A0], side: "top", outline: box2(T0, T1, 0, L), holes: [ring2(MID, MID, R)], wood: side, along: 1 }), face({ plane: [0, T1], side: "right", outline: box2(0, L, A0, A1), wood: side, along: 1 }));
  o.push(face({ plane: [1, L], side: "left", outline: box2(T0, T1, A0, A1), wood: side, along: 1, step: 0.8 }));
  o.push(face({ plane: [2, B0], side: "top", outline: box2(T1, L, T0, T1), wood: front, along: 0 }), face({ plane: [1, T1], side: "left", outline: box2(T1, L, B0, B1), wood: front, along: 0 }), face({ plane: [0, L], side: "right", outline: box2(T0, T1, B0, B1), wood: front, along: 0, step: 0.8 }));
  o.push(pinSvg({ P, k, x: MID, y: MID, from: 0, to: A0, ink }));
  // The leg itself, only its edges and a breath of colour.
  const pane = (pts, v) => `<path d="${line(pts.map(P), true)}" fill="${ink.glass}" fill-opacity="${v}"/>`;
  o.push(pane([[0, L, 0], [L, L, 0], [L, L, legLen], [0, L, legLen]], 0.13), pane([[L, 0, 0], [L, L, 0], [L, L, legLen], [L, 0, legLen]], 0.22));
  o.push(G([[[0, 0, 0], [L, 0, 0], [L, L, 0], [0, L, 0], [0, 0, 0]], drop(L, 0), drop(0, L), drop(L, L)], 'stroke-width="3.2" stroke-linejoin="round"'));
  return { P, svg: o.join("") };
}

/** Page 3. Front, side and plan at 1 : 6, first-angle, straight from MM. */
function views({ ink, at }) {
  const k = PAGE.mm / 6; const W = MM.wide; const L = MM.leg; const H = MM.legLen; const S = MM.seat; const top = -(MM.open + MM.backH); const o = [];
  const box = (ox, oy) => (x0, x1, y0, y1, a = "") => o.push(`<rect x="${n1(ox + x0 * k)}" y="${n1(oy + y0 * k)}" width="${n1((x1 - x0) * k)}" height="${n1((y1 - y0) * k)}" ${a || `fill="${ink.wash}" stroke="${ink.chalk}" stroke-width="2.2"`}/>`);
  const solid = `fill="${ink.red}"`; const hid = `fill="none" stroke="${ink.red}" stroke-width="1.8" stroke-dasharray="6 4"`; const end = `fill="${ink.end}" stroke="${ink.chalk}" stroke-width="1.6"`; const thin = `fill="${ink.wash}" stroke="${ink.chalk}" stroke-width="1.6"`;
  const R = MM.pin / 2; const c = [MID, W - MID];
  // Front.
  { const [x, y] = at.front; const b = box(x, y); // y is the seat line
    c.forEach((m) => { b(m - R, m + R, -MM.open, 0, solid); });
    b(0, W, top, -MM.open); c.forEach((m) => b(m - R, m + R, -MM.open - MM.bite, -MM.open, hid));
    b(L, W - L, 0, S, thin); b(L, W - L, S, S + MM.railH); b(0, L, 0, H); b(W - L, W, 0, H);
    [0, W - L].forEach((x0) => b(x0 + T0, x0 + T1, MM.a[0], MM.a[1], end)); c.forEach((m) => b(m - R, m + R, 0, MM.pinShort, hid)); }
  // Side: the back of the chair is on the left.
  { const [x, y] = at.side; const b = box(x, y);
    b(MID - R, MID + R, -MM.open, 0, solid); b(IN, L - IN, top, -MM.open); b(MID - R, MID + R, -MM.open - MM.bite, -MM.open, hid);
    b(L, W - L, 0, S, thin); b(L, W - L, S, S + MM.railH); b(0, L, 0, H); b(W - L, W, 0, H);
    [0, W - L].forEach((x0) => b(x0 + T0, x0 + T1, MM.b[0], MM.b[1], end)); c.forEach((m) => b(m - R, m + R, 0, MM.pinShort, hid)); }
  // Plan, back of the chair at the top.
  { const [x, y] = at.plan; const b = box(x, y); const P = flat(k, x, y, 0, 1);
    const seat = cut({ along: 1, pith: [W * 0.62, -210], gap: 8, lean: [0.05, 0], wild: 9, seed: 37 });
    const n = MM.notch + IN; const m = W - n; const q = W - IN;
    const poly = [[n, IN], [m, IN], [m, n], [q, n], [q, m], [m, m], [m, q], [n, q], [n, m], [IN, m], [IN, n], [n, n]];
    o.push(woodFace({ P, k, plane: [2, 0], outline: poly, wood: seat, along: 1, step: 3, detail: 0, tone: { fill: ink.wash, line: ink.chalk, edge: ink.chalk, edgeW: 2.2 } }));
    [[0, 0], [W - L, 0], [0, W - L], [W - L, W - L]].forEach(([a, d]) => b(a, a + L, d, d + L, end));
    c.forEach((a) => o.push(`<circle cx="${n1(x + a * k)}" cy="${n1(y + (W - MID) * k)}" r="${n1(R * k)}" fill="${ink.red}"/>`));
    b(0, W, IN, L - IN, `fill="${ink.back}" stroke="${ink.chalk}" stroke-width="2.2"`);
    c.forEach((a) => o.push(`<circle cx="${n1(x + a * k)}" cy="${n1(y + MID * k)}" r="${n1(R * k)}" ${hid}/>`)); }
  return { k, svg: o.join("") };
}
/** Straight dimension with arrows. dir: "h" or "v"; pos is the fixed coordinate of the line; base is where the extension lines start. */
function arrow(k, dir, a, b, pos, base, { chalk, size = 19, label, side = -1 } = {}) {
  const mm = label || String(Math.round((b - a) / k)); const h = dir === "h"; const g = size * 0.55; const s = Math.sign(pos - base) || 1; const tight = Math.abs(b - a) < mm.length * size * 0.62 + 34;
  const pt = (u, v) => (h ? `${n1(u)} ${n1(v)}` : `${n1(v)} ${n1(u)}`); const d = tight ? -1 : 1;
  const head = (u, q) => `M${pt(u, pos)}L${pt(u + q * 13, pos - 3.6)}L${pt(u + q * 13, pos + 3.6)}Z`;
  const ext = `M${pt(a, base + s * 7)}L${pt(a, pos + s * 8)}M${pt(b, base + s * 7)}L${pt(b, pos + s * 8)}`; const run = tight ? `M${pt(a - 26, pos)}L${pt(b + 26, pos)}` : `M${pt(a, pos)}L${pt(b, pos)}`;
  const mid = (a + b) / 2; const [x, y] = h ? [mid, pos + side * g] : [pos + side * g, mid];
  const text = h ? `<text x="${n1(x)}" y="${n1(y + (side > 0 ? size * 0.62 : 0))}" text-anchor="middle"` : `<text transform="translate(${n1(x + (side > 0 ? size * 0.62 : 0))} ${n1(y)}) rotate(-90)" text-anchor="middle"`;
  return `<path d="${ext}" stroke="${chalk}" stroke-opacity=".55" stroke-width="1.1" fill="none"/><path d="${run}" stroke="${chalk}" stroke-width="1.4" fill="none"/><path d="${head(a, d)}${head(b, -d)}" fill="${chalk}"/>${text} font-family="Space Mono" font-size="${size}" fill="${chalk}">${mm}</text>`;
}

/** Page 4. One leg in each timber. */
const TIMBERS = {
  teak: { top: { fill: "#D9A867", line: "#6B3F1A", ray: "#E9C68F" }, left: { fill: "#B27C44", line: "#54300F", ray: "#CF9A5C" }, right: { fill: "#895829", line: "#3C2008", ray: "#A97238" }, wood: { along: 2, pith: [-60, -34], gap: 3.7, lean: [0.03, 0.02], wild: 3.6, seed: 41 } },
  oak: { top: { fill: "#80634C", line: "#2A190E", ray: "#B79A80" }, left: { fill: "#5C4230", line: "#1F1209", ray: "#7E6350" }, right: { fill: "#3F2B1D", line: "#140A04", ray: "#5E4634" }, wood: { along: 2, pith: [-46, -30], gap: 3.3, lean: [0.012, 0.008], wild: 2.2, seed: 4 } },
  ash: { top: { fill: "#F3E8CF", line: "#A98754", ray: "#FFFBEF" }, left: { fill: "#E6D3AC", line: "#9C7743", ray: "#F3E6C9" }, right: { fill: "#CDB284", line: "#7E5D30", ray: "#E0CAA2" }, wood: { along: 2, pith: [-30, -58], gap: 4.4, lean: [-0.03, 0.035], wild: 4.5, seed: 63 } },
};
function legOf(name, { k, ox, oy, len, edge }) {
  const P = iso(k, ox, oy); const fall = `<path d="${line([[0, MM.leg, len], [MM.leg, MM.leg, len], [MM.leg + 62, MM.leg - 22, len], [MM.leg + 62, -22, len], [MM.leg, 0, len]].map(P), true)}" fill="#2A180D" fill-opacity=".20"/>`; const T = TIMBERS[name]; const w = cut(T.wood); const L = MM.leg; const R = MM.pin / 2; const e = { edge, edgeW: 2 };
  const f = (plane, tone, outline, holes = [], step = 1.6) => woodFace({ P, k, plane, outline, holes, wood: w, along: 2, step, tone: { ...T[tone], ...e }, detail: 1.1, seed: T.wood.seed });
  return { P, svg: fall + f([1, L], "left", box2(0, L, 0, len)) + f([0, L], "right", box2(0, L, 0, len)) + f([2, 0], "top", box2(0, L, 0, L), [ring2(MID, MID, R)], 0.8)
    + `<path d="${line(ring2(MID, MID, R, 60).map(([a, b]) => P([a, b, 0])), true)}" fill="${INKS.print.red}" stroke="#7E2516" stroke-width="1.5"/>` };
}
