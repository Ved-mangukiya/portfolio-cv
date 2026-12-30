/**
 * The corner of the chair, drawn in isometric at any distance apart.
 * apart: how far each piece stands off the leg, in mm: { side, front, pin }.
 */
const INKS = {
  print: {
    top: { fill: "#EADFC9", line: "#7A4B2A", ray: "#FFF9EA", edge: "#F3EBDB", shade: "#2A1A10" },
    left: { fill: "#B98B60", line: "#4B2C17", ray: "#D9B58C", edge: "#F3EBDB", shade: "#1F120A" },
    right: { fill: "#7B4E30", line: "#33190B", ray: "#9A6A45", edge: "#F3EBDB", shade: "#170C06" },
    ground: "#402B1D", chalk: "#EDE9E1", red: "#C4452C", redDark: "#7E2516", redLight: "#E06A4B",
  },
};

function corner({ k, ox, oy, apart = { side: 74, front: 74, pin: 70 }, reach = { side: 300, front: 330, leg: 260 }, ink = INKS.print, edgeW = 2, detail = 1, hollow = true, grown = STOCK, pinLen = MM.pinShort, fade = "" }) {
  const P = iso(k, ox, oy); const L = MM.leg; const [A0, A1] = MM.a; const [B0, B1] = MM.b; const R = MM.pin / 2;
  const wood = { leg: cut(grown.leg), side: cut(grown.side), front: cut(grown.front) };
  // Rails keep their own grain wherever they are moved to.
  const slid = (w, axis, by) => { const f = (p) => { const q = [...p]; q[axis] -= by; return w(q); }; f.pith = w.pith; return f; };
  const tone = (t) => ({ ...ink[t], edgeW });
  const face = (o) => woodFace({ P, k, detail, ...o, tone: tone(o.side) });
  const out = [];

  /* leg */
  const inA = apart.side < L - 1; const inB = apart.front < L - 1;
  const legTop = face({ plane: [2, 0], side: "top", outline: box2(0, L, 0, L), holes: [ring2(MID, MID, R + 0.4)], wood: wood.leg, along: 2, step: 0.9 });
  const legL = face({ plane: [1, L], side: "left", outline: [[0, 0], [L, 0], [L, reach.leg], [0, reach.leg]], holes: [box2(T0, T1, A0, A1)], wood: wood.leg, along: 2, veil: fade && ` mask="url(#${fade}leg)"` });
  const legR = face({ plane: [0, L], side: "right", outline: [[0, 0], [L, 0], [L, reach.leg], [0, reach.leg]], holes: [box2(T0, T1, B0, B1)], wood: wood.leg, along: 2, veil: fade && ` mask="url(#${fade}leg)"` });
  const wall = (o) => face({ ...o, edge: false, detail: detail * 0.6 });
  const cave = (id, plane, open, walls) => {
    const [ax, val] = plane; const poly = open.map(([a, b]) => P(ax === 0 ? [val, a, b] : [a, val, b]));
    return `<clipPath id="${id}"><path d="${line(poly, true)}"/></clipPath><g clip-path="url(#${id})"><path d="${line(poly, true)}" fill="#120904"/>${walls}</g><path d="${line(poly, true)}" fill="none" stroke="${ink.left.edge}" stroke-width="${edgeW}" stroke-linejoin="round"/>`;
  };
  const far = [
    wall({ plane: [1, T0], side: "left", outline: box2(0, T0, B0, B1), wood: wood.leg, along: 2, dark: 0.72 }),
    wall({ plane: [2, B1], side: "top", outline: box2(0, T0, T0, T1), wood: wood.leg, along: 2, dark: 0.78 }),
  ].join("");
  const caveA = cave(`ca${(ids += 1)}`, [1, L], box2(T0, T1, A0, A1), far
    + wall({ plane: [0, T0], side: "right", outline: box2(0, L, A0, A1), holes: [box2(T0, T1, B0, B1)], wood: wood.leg, along: 2, dark: 0.42 })
    + wall({ plane: [2, A1], side: "top", outline: box2(T0, T1, 0, L), holes: [ring2(MID, MID, R)], wood: wood.leg, along: 2, dark: 0.5 }));
  const caveB = cave(`cb${(ids += 1)}`, [0, L], box2(T0, T1, B0, B1),
    wall({ plane: [0, T0], side: "right", outline: box2(0, L, A0, A1), holes: [box2(T0, T1, B0, B1)], wood: wood.leg, along: 2, dark: 0.75 })
    + wall({ plane: [2, A1], side: "top", outline: box2(T0, T1, 0, L), wood: wood.leg, along: 2, dark: 0.8 })
    + wall({ plane: [1, T0], side: "left", outline: box2(T1, L, B0, B1), wood: wood.leg, along: 2, dark: 0.35 })
    + wall({ plane: [2, B1], side: "top", outline: box2(T1, L, T0, T1), wood: wood.leg, along: 2, dark: 0.45 }));
  out.push(legL, legR, inA ? "" : caveA, inB ? "" : caveB, legTop);
  // Pin hole in the end grain.
  const hole = ring2(MID, MID, R + 0.4).map(([a, b]) => P([a, b, 0])); const hid = `ph${(ids += 1)}`;
  out.push(`<clipPath id="${hid}"><path d="${line(hole, true)}"/></clipPath><g clip-path="url(#${hid})"><path d="${line(hole, true)}" fill="#140A05"/><path d="${line(ring2(MID, MID, R + 0.4).map(([a, b]) => P([a, b, 5])), true)}" fill="#0b0502"/></g><path d="${line(hole, true)}" fill="none" stroke="${ink.right.fill}" stroke-width="${edgeW * 0.7}"/>`);

  /* side rail: runs along y, slotted tenon */
  const y0 = apart.side; const ys = y0 + L; const yEnd = reach.side;
  const ws = slid(wood.side, 1, y0); const sv = fade && ` mask="url(#${fade}side)"`;
  const side = [];
  if (!inA || y0 > 0.5) {
    side.push(face({ plane: [2, A0], side: "top", outline: box2(T0, T1, y0, ys), holes: [ring2(MID, y0 + MID, R)], wood: ws, along: 1 }));
    const slot = box2(y0 + T0, y0 + T1, B0, B1);
    side.push(face({ plane: [0, T1], side: "right", outline: box2(y0, ys, A0, A1), holes: hollow ? [slot] : [], wood: ws, along: 1 }));
    if (hollow) side.push(cave(`cs${(ids += 1)}`, [0, T1], slot,
      wall({ plane: [1, y0 + T0], side: "left", outline: box2(T0, T1, B0, B1), wood: ws, along: 1, dark: 0.25 })
      + wall({ plane: [2, B1], side: "top", outline: box2(T0, T1, y0 + T0, y0 + T1), holes: [ring2(MID, y0 + MID, R)], wood: ws, along: 1, dark: 0.32 })));
    side.push(`<path d="${line(ring2(MID, y0 + MID, R).map(([a, b]) => P([a, b, A0])), true)}" fill="#1a0e07" stroke="${ink.right.fill}" stroke-width="${edgeW * 0.6}"/>`);
  }
  side.push(face({ plane: [2, MM.seat], side: "top", outline: box2(IN, L - IN, ys, yEnd), wood: ws, along: 1, veil: sv }));
  side.push(face({ plane: [0, L - IN], side: "right", outline: box2(ys, yEnd, MM.seat, MM.seat + MM.railH), wood: ws, along: 1, veil: sv }));

  /* front rail: runs along x, solid tenon */
  const x0 = apart.front; const xs = x0 + L; const xEnd = reach.front;
  const wf = slid(wood.front, 0, x0); const fv = fade && ` mask="url(#${fade}front)"`;
  const front = [];
  if (!inB || x0 > 0.5) {
    front.push(face({ plane: [2, B0], side: "top", outline: box2(x0, xs, T0, T1), holes: [ring2(x0 + MID, MID, R)], wood: wf, along: 0 }));
    front.push(face({ plane: [1, T1], side: "left", outline: box2(x0, xs, B0, B1), wood: wf, along: 0 }));
    front.push(`<path d="${line(ring2(x0 + MID, MID, R).map(([a, b]) => P([a, b, B0])), true)}" fill="#1a0e07" stroke="${ink.right.fill}" stroke-width="${edgeW * 0.6}"/>`);
  }
  front.push(face({ plane: [2, MM.seat], side: "top", outline: box2(xs, xEnd, IN, L - IN), wood: wf, along: 0, veil: fv }));
  front.push(face({ plane: [1, L - IN], side: "left", outline: box2(xs, xEnd, MM.seat, MM.seat + MM.railH), wood: wf, along: 0, veil: fv }));

  /* pin */
  const pin = pinSvg({ P, k, x: MID, y: MID, from: -apart.pin, to: Math.min(0, -apart.pin + pinLen), ink, edgeW });
  return { P, leg: out.join(""), side: side.join(""), front: front.join(""), pin };
}

/** A steel rod in red oxide paint, shaded in flat bands like the wood. from is the top end, to is where it enters. */
function pinSvg({ P, k, x, y, from, to, ink, edgeW = 2, r = MM.pin / 2 }) {
  const rx = r * 1.22474 * k; const ry = r * 0.70711 * k; const [cx, y1] = P([x, y, from]); const [, y2] = P([x, y, to]); const c = Math.min(1.2 * k, ry * 0.5);
  const top = y1 + c; const arc = (u) => Math.sqrt(Math.max(0, 1 - u * u)) * ry;
  const band = (a, b, fill) => { // a strip of the cylinder between two fractions of its half-width
    const n = Math.max(4, Math.ceil((b - a) * 24)); const lower = Array.from({ length: n + 1 }, (_, i) => { const u = a + ((b - a) * i) / n; return [cx + u * rx, y2 + arc(u)]; });
    return `<path d="${line([[cx + a * rx, top], ...lower, [cx + b * rx, top]], true)}" fill="${fill}"/>`;
  };
  const el = (q, yy, fill) => `<ellipse cx="${n1(cx)}" cy="${n1(yy)}" rx="${n1(rx * q)}" ry="${n1(ry * q)}" fill="${fill}"/>`;
  return band(-1, 1, ink.red) + band(-1, -0.86, ink.redDark) + band(-0.62, -0.42, ink.redLight) + band(-0.36, -0.31, ink.redLight) + band(0.34, 1, "#9C3420") + band(0.78, 1, ink.redDark)
    + el(1, top, "#A53822") + el(0.86, y1, ink.redLight) + `<ellipse cx="${n1(cx)}" cy="${n1(y1)}" rx="${n1(rx * 0.86)}" ry="${n1(ry * 0.86)}" fill="none" stroke="#F6C9B4" stroke-width="${n1(edgeW * 0.6)}"/>`;
}

/* ---------- drafting: everything chalk ---------- */
const PLANE = { // text and ticks lie in the plane they measure
  x: [C30, 0.5, 0, 1], y: [C30, -0.5, 0, 1], floorX: [C30, 0.5, -C30, 0.5], floorY: [C30, -0.5, C30, 0.5],
};
function lettering(P, at, text, size, plane, { fill = "#EDE9E1", anchor = "middle", font = "Space Mono", weight = 400, extra = "" } = {}) {
  const [a, b, c, d] = PLANE[plane]; const [x, y] = P(at);
  return `<text transform="matrix(${[a, b, c, d].map((v) => Math.round(v * 1e4) / 1e4)} ${n1(x)} ${n1(y)})" font-family="${font}" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${extra}>${text}</text>`;
}
/** A dimension between two points, drawn `off` away from them, with its real length written on it. `hidden` is how much of the far extension line the wood covers. */
function measure(P, p, q, off, plane, { size = 22, chalk = "#EDE9E1", label, gap = 1.5, hidden = gap, lift = -7, w = 1.5, bg } = {}) {
  const add = (a, b, t = 1) => a.map((v, i) => v + b[i] * t); const len = Math.hypot(off[0], off[1], off[2]) || 1; const unit = off.map((v) => v / len);
  const a = add(p, off); const b = add(q, off); const mm = Math.round(Math.hypot(...p.map((v, i) => v - q[i])));
  const A = P(a); const B = P(b); const s = (u, v) => line([u, v]); const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; const dir = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  const tick = ([x, y]) => { const t = size * 0.28; return `M${n1(x - (dir[0] + dir[1] * 0.9) * t)} ${n1(y - (dir[1] - dir[0] * 0.9) * t)}L${n1(x + (dir[0] + dir[1] * 0.9) * t)} ${n1(y + (dir[1] - dir[0] * 0.9) * t)}`; };
  const ext = s(P(add(p, unit, gap)), P(add(p, unit, len + 3))) + s(P(add(q, unit, hidden)), P(add(q, unit, len + 3)));
  const mid = a.map((v, i) => (v + b[i]) / 2); const [ma, mb, mc, md] = PLANE[plane]; const [x, y] = P(mid);
  const text = label || String(mm);
  return `<path d="${ext}" stroke="${chalk}" stroke-width="${w * 0.7}" stroke-opacity=".75" fill="none"/><path d="${s(A, B)}" stroke="${chalk}" stroke-width="${w}" fill="none"/><path d="${tick(A)}${tick(B)}" stroke="${chalk}" stroke-width="${w * 1.9}" fill="none"/>`
    + `<g transform="matrix(${[ma, mb, mc, md].map((v) => Math.round(v * 1e4) / 1e4)} ${n1(x)} ${n1(y)})">${bg ? `<rect x="${-text.length * size * 0.31 - 4}" y="${-size * 0.5 - 2}" width="${text.length * size * 0.62 + 8}" height="${size + 4}" fill="${bg}"/>` : ""}<text x="0" y="${bg ? size * 0.34 : lift}" font-family="Space Mono" font-size="${size}" fill="${chalk}" text-anchor="middle">${text}</text></g>`;
}

/** The whole chair as plain blocks: fourteen pieces, far ones first. */
function chair({ P, ink = INKS.print, edgeW = 1, grain = false, k = 1 }) {
  const W = MM.wide; const L = MM.leg; const S = MM.seat; const RB = S + MM.railH; const H = MM.legLen; const out = [];
  const poly = (pts, tone) => out.push(`<path d="${line(pts.map(P), true)}" fill="${ink[tone].fill}" stroke="${ink[tone].edge}" stroke-width="${edgeW}" stroke-linejoin="round"/>`);
  const block = (x0, x1, y0, y1, t0, t1, top = true) => {
    if (top) poly([[x0, y0, t0], [x1, y0, t0], [x1, y1, t0], [x0, y1, t0]], "top");
    poly([[x0, y1, t0], [x1, y1, t0], [x1, y1, t1], [x0, y1, t1]], "left");
    poly([[x1, y0, t0], [x1, y1, t0], [x1, y1, t1], [x1, y0, t1]], "right");
  };
  const far = W - L; const o = W - IN;
  block(0, L, 0, L, 0, H); block(IN, L - IN, L, far, S, RB); block(L, far, IN, L - IN, S, RB);
  block(0, L, far, W, 0, H); block(far, W, 0, L, 0, H);
  block(L, far, far + IN, o, S, RB); block(far + IN, o, L, far, S, RB); block(far, W, far, W, 0, H);
  // Seat, notched round the legs, flush with their tops.
  const n = MM.notch + IN; const m = o - MM.notch; const e = IN;
  poly([[n, e, 0], [m, e, 0], [m, n, 0], [o, n, 0], [o, m, 0], [m, m, 0], [m, o, 0], [n, o, 0], [n, m, 0], [e, m, 0], [e, n, 0], [n, n, 0]], "top");
  poly([[n, o, 0], [m, o, 0], [m, o, S], [n, o, S]], "left"); poly([[o, n, 0], [o, m, 0], [o, m, S], [o, n, S]], "right");
  const c = W - MID; const R = MM.pin / 2;
  for (const [x, y] of [[c, MID], [c, c]]) out.push(`<path d="${line(ring2(x, y, R, 20).map(([a, b]) => P([a, b, 0])), true)}" fill="${ink.red}"/>`);
  for (const y of [MID, c]) out.push(pinSvg({ P, k, x: MID, y, from: -MM.open - 10, to: 0, ink, edgeW: 0 }));
  block(IN, L - IN, 0, W, -MM.open - MM.backH, -MM.open);
  return out.join("");
}

/* ---------- test bench ---------- */
/** The big drawing. Its 30 mm module is one cell of the drafting grid: the leg is two cells wide, each tenon two cells long. */
function mainDrawing({ W = 1600, H = 1066, cells = 15, i = 6, j = 6, lift = 60, ink = INKS.print } = {}) {
  const step = W / cells; const k = step / (30 * C30); const dy = (step / Math.sqrt(3)) * 2; const ox = i * step; const oy = dy * (j + (i - cells) / 2);
  let grid = ""; const rise = W / Math.sqrt(3);
  for (let y = -rise; y <= H + rise; y += dy) grid += `M0 ${n1(y)}L${W} ${n1(y + rise)}M0 ${n1(y + rise)}L${W} ${n1(y)}`;
  for (let x = 0; x <= W; x += step) grid += `M${n1(x)} 0V${H}`;
  const c = corner({ k, ox, oy, apart: { side: 90, front: 90, pin: lift }, reach: { side: 330, front: 330, leg: 260 }, ink }); const { P } = c;
  const D = (...a) => measure(P, ...a); const L = MM.leg; const A0 = MM.a[0]; const B0 = MM.b[0]; const dark = "#2A180D"; const S = MM.seat;
  const axis = (p, q) => `<path d="${line([P(p), P(q)])}" stroke="${ink.chalk}" stroke-width="1.6" stroke-dasharray="16 5 3 5" fill="none"/>`;
  const behind = D([0, 0, 0], [L, 0, 0], [0, -9, 0], "floorX", { lift: -8, label: "60 × 60" });
  const dims = [
    D([T0, 90, A0], [T0, 150, A0], [0, 0, -13], "y", { lift: -8, hidden: A0 - S }), D([90, T0, B0], [150, T0, B0], [0, 0, -25], "x", { lift: -8, hidden: B0 - S }),
    D([159, IN, S], [159, L - IN, S], [0, 0, 0], "floorY", { chalk: dark, bg: ink.top.fill }),
    D([160, L - IN, S], [160, L - IN, S + MM.railH], [0, 0, 0], "x", { chalk: dark, lift: -8, bg: ink.left.fill }),
  ].join("");
  // The pin throws a short shadow across the end grain.
  const R = MM.pin / 2; const cast = `<path d="${line([[MID, MID - R], [L, MID - R - 5], [L, MID + R - 5], [MID, MID + R]].map(([x, y]) => P([x, y, 0])), true)}" fill="${dark}" fill-opacity=".38"/>`;
  // The chair itself, one sixteenth size, standing on its own front rail.
  const s = 1 / 16; const at = [240 - MM.wide * s * 0.5, MID - MM.wide * s * 0.5]; const Q = ([x, y, t]) => P([at[0] + x * s, at[1] + y * s, S + (t - MM.legLen) * s]);
  const shade = `<path d="${line([[0, 0], [MM.wide + 190, -40], [MM.wide + 190, MM.wide - 70], [MM.wide, MM.wide], [0, MM.wide]].map(([x, y]) => Q([x, y, MM.legLen])), true)}" fill="${dark}" fill-opacity=".42"/>`;
  const say = (at2, text, size, plane, fill, anchor, weight) => lettering(P, at2, text, size, plane, { fill, anchor, weight, font: "Archivo", extra: 'letter-spacing="-.01em"' });
  const words = `<g data-overlap>${[
    say([52, 160, 47], "1", 108, "y", ink.chalk, "end", 700), say([52, 160, 59], "The side rail", 29, "y", ink.chalk, "end", 600), say([52, 160, 67], "goes in first.", 29, "y", ink.chalk, "end", 600),
    say([176, 52, 43], "2", 108, "x", dark, "start", 700), say([176, 52, 55], "The front rail", 29, "x", dark, "start", 600), say([176, 52, 63], "passes through it.", 29, "x", dark, "start", 600),
    say([MID, 46, -58], "3", 108, "y", ink.chalk, "end", 700), say([MID, 46, -46], "The pin locks both.", 29, "y", ink.chalk, "end", 600),
  ].join("")}</g>`;
  return { k, P, ox, oy, step, svg: `<path d="${grid}" stroke="${ink.chalk}" stroke-opacity=".10" stroke-width="1" fill="none"/>${behind}${c.leg}${cast}${c.pin}${c.side}${c.front}${dims}${words}${shade}${chair({ P: Q, ink, edgeW: 1, k: k * s })}${axis([MID, L + 1, 52], [MID, 88, 52])}${axis([L + 1, MID, 52], [88, MID, 52])}` };
}

function draw(which) {
  const W = 1600; const H = 1066; const wrap = (inner, w = W, h = H, bg = INKS.print.ground) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}</svg>`;
  if (which === "main") return wrap(mainDrawing().svg);
  if (which === "chair") return wrap(chair({ P: iso(1.15, 800, 420), k: 1.15, edgeW: 2 }));
  return "";
}
