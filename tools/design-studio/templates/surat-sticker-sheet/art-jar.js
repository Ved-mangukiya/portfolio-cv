/* 03. Natural-history engraving: swelling lines, three flat tints. 430 x 590 */
(() => {
  const I = "#10211d", LQ = "#d3ee35", LQ2 = "#a9cf12", GL = "#eafaf4", M = "#ee2f88", M2 = "#ff93c4", M3 = "#b10f5d", CR = "#fff6da", CK = "#e0a35c", CK2 = "#f6cf98";
  const X = 200, RX = 118;
  const p = (d, f, w = 3.4, x = "") => `<path d="${d}" fill="${f}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
  const u = (x) => (x - X) / RX;

  const jar = `M${X - 86} 104C${X - 86} 126 ${X - RX} 126 ${X - RX} 168V492C${X - RX} 526 ${X - 70} 536 ${X} 536C${X + 70} 536 ${X + RX} 526 ${X + RX} 492V168C${X + RX} 126 ${X + 86} 126 ${X + 86} 104Z`;
  const cork = `M${X - 82} 34C${X - 82} 12 ${X + 82} 12 ${X + 82} 34L${X + 75} 100C${X + 60} 112 ${X - 60} 112 ${X - 75} 100Z`;
  const liquid = `M${X - 110} 158C${X - 110} 178 ${X + 110} 178 ${X + 110} 158V488C${X + 110} 516 ${X + 66} 526 ${X} 526C${X - 66} 526 ${X - 110} 516 ${X - 110} 488Z`;

  /* cork: arcs that follow the cylinder, then pits */
  const corkLines = engrave({
    count: 17, gap: 4.6, seed: 5, jitter: 1.2, min: 0.1,
    line: (i, t) => { const x = lerp(X - 84, X + 84, t); return [x, 38 + i * 4.3 + 9 * Math.sqrt(Math.max(0, 1 - ((x - X) / 86) ** 2))]; },
    dark: (x, y) => { const v = (x - X) / 82; return 0.62 * smooth(0.1, 1, v) + 0.5 * smooth(-0.6, -1, v) + 0.1 + 0.16 * smooth(84, 106, y); },
  });
  const r = rng(9);
  let pits = "";
  for (let i = 0; i < 34; i += 1) {
    const v = (r() * 2 - 1) * 0.92, x = X + v * 76, y = 42 + r() * 58, a = 2 + r() * 4.5;
    pits += `<ellipse cx="${n2(x)}" cy="${n2(y + 8 * Math.sqrt(1 - v * v) - 4)}" rx="${n2(a * Math.sqrt(1 - v * v * 0.8))}" ry="${n2(1.1 + r() * 1.7)}" fill="${I}"/>`;
  }
  /* glass and liquid */
  const glassLines = engrave({
    count: 62, gap: 6.4, seed: 21, steps: 120, min: 0.09,
    line: (i, t) => { const x = lerp(X - RX, X + RX, t); return [x, 122 + i * 6.4 + 17 * Math.sqrt(Math.max(0, 1 - u(x) ** 2))]; },
    dark: (x, y) => {
      const v = u(x);
      if (v > -0.72 && v < -0.46 && y > 150 && y < 420) return 0;
      const wet = y > 172 ? 0.1 : 0;
      return 0.82 * smooth(0.5, 1.02, v) + 0.7 * smooth(-0.78, -1.02, v) + (v > 0.2 ? wet * 1.3 * smooth(0.2, 0.6, v) : 0) + 0.2 * smooth(470, 530, y);
    },
  });

  /* ---- the specimen: draw one half, mirror it ---- */
  const wing = curve([[0, -30], [22, -38], [48, -30], [63, 0], [66, 40], [56, 84], [32, 118], [0, 130]]) + "L0 -30Z";
  const pron = "M0 -92C18 -94 36 -88 48 -72C56 -58 56 -44 50 -30C34 -22 16 -22 0 -24";
  const head = "M0 -120C10 -122 20 -120 26 -110C32 -104 32 -94 26 -88C16 -84 8 -86 0 -86";
  const horn = brush([[14, -116, 13], [34, -130, 15], [46, -154, 12], [36, -182, 8], [16, -196, 2]]) + brush([[45, -152, 9], [32, -158, 7], [22, -154, 1.5]]) + brush([[41, -172, 7], [30, -172, 5], [24, -168, 1.5]]);
  const legs = brush([[44, -56, 15], [72, -72, 15], [90, -92, 9], [98, -112, 8], [104, -132, 5], [114, -142, 2]])
    + brush([[56, 2, 15], [88, -6, 16], [112, 10, 9], [122, 32, 8], [130, 50, 5], [140, 56, 2]])
    + brush([[52, 56, 15], [82, 72, 17], [100, 98, 9], [104, 126, 8], [110, 146, 5], [120, 154, 2]]);
  const spurs = brush([[90, -92, 5], [100, -90, 1]]) + brush([[112, 10, 5], [120, 6, 1]]) + brush([[100, 98, 5], [108, 94, 1]]) + brush([[97, -108, 4], [106, -108, 1]]) + brush([[121, 30, 4], [130, 27, 1]]) + brush([[104, 122, 4], [112, 118, 1]]);
  const feel = brush([[24, -108, 5], [44, -114, 4], [58, -106, 4], [70, -108, 4]]) + [0, 1, 2].map((i) => `M${72 + i * 7} -114a4 7 0 1 0 .1 0Z`).join("");
  const wingInk = engrave({
    count: 40, gap: 4.6, seed: 31, steps: 40, min: 0.1,
    line: (i, t) => [t * 70, -46 + i * 4.6 + 16 * Math.sin(t * 1.5)],
    dark: (x, y) => { const e = x / (66 * Math.pow(Math.max(0.05, Math.sin(Math.PI * clamp((y + 44) / 176, 0.12, 0.98))), 0.5)); return 0.95 * smooth(0.62, 1.04, e) + 0.46 * smooth(0.16, 0, e) + 0.3 * smooth(70, 128, y); },
  });
  const pronInk = engrave({
    count: 18, gap: 4.4, seed: 33, steps: 30, min: 0.1,
    line: (i, t) => [t * 58, -98 + i * 4.4 + 8 * t * t],
    dark: (x, y) => 0.9 * smooth(24, 54, x) + 0.35 * smooth(8, 0, x) + 0.5 * smooth(-40, -24, y),
  });
  const half = (id) => `
    <path d="${legs}${spurs}${feel}" fill="${I}"/><path d="${horn}" fill="${I}"/>
    <path d="${brush([[24, -124, 1], [36, -136, 4], [42, -154, 3], [36, -174, 1]])}" fill="${M2}"/>
    ${p(head, M3)}<circle cx="27" cy="-104" r="7.5" fill="${LQ}" stroke="${I}" stroke-width="3"/>
    ${p(pron, M)}<path d="M8 -86C22 -88 34 -80 40 -68C28 -72 16 -72 8 -70Z" fill="${M2}"/><path d="${pronInk}" fill="${I}" clip-path="url(#jr-p)"/>
    ${p(wing, M)}<path d="${curve([[16, -20], [34, -18], [44, 6], [44, 40], [34, 74], [28, 40], [22, 8]], true)}" fill="${M2}"/><path d="${wingInk}" fill="${I}" clip-path="url(#jr-w)"/>`;
  const semi = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><circle cy="-13" r="8" fill="${I}"/><path d="M-8 9C-8 0 8 0 8 9C8 19 0 26 -8 29C-3 23 -1 19 -2 16C-6 16 -8 13 -8 9Z" fill="${I}"/></g>`;
  const beetle = `<g transform="translate(${X + 1} 322) rotate(-11) scale(.78)">
      <g transform="scale(-1 1)">${half()}</g>${half()}
      <path d="M0 -26V128" stroke="${I}" stroke-width="4"/>
      ${p("M-11 -28C-6 -34 6 -34 11 -28C9 -16 4 -10 0 -4C-4 -10 -9 -16 -11 -28Z", I, 1)}
      ${semi(-31, 36, 1.12, 0)}${semi(31, 36, 1.12, 0)}
    </g>`;
  const bub = (x, y, s) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#f4ffb8" stroke="${I}" stroke-width="2.4"/><path d="M${x - s * 0.5} ${y}A${s * 0.5} ${s * 0.5} 0 0 1 ${x} ${y - s * 0.5}" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

  /* ---- the scroll label ---- */
  const yb = (x) => 424 + 30 * Math.sin((Math.PI * (x - 8)) / 384);
  const H = 96, xs = Array.from({ length: 41 }, (_, i) => 8 + i * 9.6);
  const face = poly([...xs.map((x) => [x, yb(x)]), ...[...xs].reverse().map((x) => [x, yb(x) + H])]);
  const tail = (s) => `M${X + s * 192} 446L${X + s * 224} 414L${X + s * 214} 462L${X + s * 232} 506L${X + s * 160} 534L${X + s * 150} 470Z`;
  const fold = (s) => `M${X + s * 192} 520L${X + s * 160} 538L${X + s * 158} ${n2(yb(X + s * 158) + H - 4)}Z`;
  const hatch = (s) => Array.from({ length: 9 }, (_, i) => { const y = 434 + i * 9.4; return brush([[X + s * 190, y, 3.6], [X + s * (180 - (i % 3) * 4), y + 3, 2], [X + s * (168 - (i % 3) * 7), y + 6, 0.6]]); }).join("");
  const setIn = (word, x0, x1, base) => { const k = (x1 - x0) / (word.x1 - word.x0); return warp(word, (x, y) => { const px = x0 + (x - word.x0) * k; return [px, yb(px) + base + y * k]; }); };
  const inline = (d) => `<path d="${d}" fill="${I}"/>`;
  const rule = (o) => `M${xs.slice(1, -1).map((x) => `${n2(x)} ${n2(yb(x) + o)}`).join("L")}`;
  const orn = (s) => brush([[X + s * 78, yb(X + s * 78) + 22, 0.8], [X + s * 104, yb(X + s * 104) + 22, 4], [X + s * 146, yb(X + s * 146) + 22, 0.8]]) + `M${X + s * 70 - 4} ${yb(X + s * 70) + 22}l4 -4l4 4l-4 4Z`;

  const tag = `<g transform="translate(352 190) rotate(14)">`;
  const tagShape = "M-36 -36L78 -36L78 40L-64 40L-64 -10Z";

  ART.jar = {
    w: 430, h: 590,
    sil: `<path d="${jar}"/><path d="${cork}"/><path d="${face}"/><path d="${tail(1)}${tail(-1)}"/>${tag}<path d="${tagShape}"/></g><path d="M282 108L330 150L300 200Z"/>`,
    art: `<defs><clipPath id="jr-w"><path d="${wing}"/></clipPath><clipPath id="jr-p"><path d="${pron}"/></clipPath><clipPath id="jr-c"><path d="${cork}"/></clipPath><clipPath id="jr-i"><path d="${liquid}"/></clipPath><clipPath id="jr-j"><path d="${jar}"/></clipPath></defs>
      ${p(cork, CK, 4)}<g clip-path="url(#jr-c)"><path d="M${X - 60} 40H${X - 28}V120H${X - 60}Z" fill="${CK2}"/><path d="${corkLines}" fill="${I}"/>${pits}</g>
      <ellipse cx="${X}" cy="31" rx="81" ry="14" fill="${CK2}" stroke="${I}" stroke-width="3.4"/>
      ${Array.from({ length: 12 }, () => { const a = r() * 6.28, q = Math.sqrt(r()) * 0.85; return `<ellipse cx="${n2(X + Math.cos(a) * q * 78)}" cy="${n2(31 + Math.sin(a) * q * 12)}" rx="${n2(2 + r() * 4)}" ry="1.2" fill="${I}"/>`; }).join("")}
      ${p(jar, GL, 5)}
      <path d="${liquid}" fill="${LQ}"/><path d="M${X + 46} 176C${X + 80} 172 ${X + 110} 166 ${X + 110} 158V488C${X + 110} 510 ${X + 80} 520 ${X + 40} 524C${X + 64} 420 ${X + 66} 280 ${X + 46} 176Z" fill="${LQ2}"/>
      <ellipse cx="${X}" cy="158" rx="110" ry="15" fill="#efff9a" stroke="${I}" stroke-width="3"/>
      <g clip-path="url(#jr-j)"><path d="${glassLines}" fill="${I}"/></g>
      <path d="M${X - 92} 184C${X - 84} 190 ${X - 74} 194 ${X - 64} 196V400C${X - 76} 397 ${X - 86} 392 ${X - 92} 387Z" fill="#fbffe0"/><path d="M${X - 95} 276L${X - 60} 288M${X - 78} 186V400" stroke="${LQ}" stroke-width="5"/><path d="M${X - 56} 199V402L${X - 48} 404V201Z" fill="#fbffe0"/>
      ${bub(116, 360, 9)}${bub(128, 334, 5)}${bub(110, 306, 4)}${bub(284, 206, 6)}${bub(270, 190, 3.6)}
      <g clip-path="url(#jr-i)">${beetle}</g>
      <rect x="${X - 94}" y="96" width="188" height="19" rx="9.5" fill="${GL}" stroke="${I}" stroke-width="4"/><path d="M${X - 78} 105H${X - 20}" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="${brush([[X + 10, 109, 1], [X + 60, 108, 5], [X + 88, 105, 2]])}" fill="${I}"/>
      ${p(tail(1), "#efd79a", 4)}${p(tail(-1), "#efd79a", 4)}${p(fold(1), I, 3)}${p(fold(-1), I, 3)}
      ${p(face, CR, 4.4)}<path d="${hatch(1)}${hatch(-1)}" fill="${I}"/>
      <path d="${rule(8)}${rule(H - 8)}" fill="none" stroke="${I}" stroke-width="1.8"/>
      ${inline(setIn(TYPE.cannot, 137, 263, 33))}<path d="${orn(1)}${orn(-1)}" fill="${I}"/>
      ${inline(setIn(TYPE.reproduce, 50, 350, 78))}
      <path d="M${X + 88} 108C${X + 104} 112 ${X + 112} 128 ${X + 104} 150M${X + 90} 104C${X + 118} 108 ${X + 124} 134 ${X + 106} 152" fill="none" stroke="${I}" stroke-width="3"/>
      ${tag}${p(tagShape, "#ffd98f", 4)}<path d="M69 -36L78 -36L78 40L-64 40L-64 32L69 32Z" fill="#eeb75a"/>${p(tagShape, "none", 4)}<circle cx="-30" cy="-16" r="6.5" fill="#fff" stroke="${I}" stroke-width="3"/>
        <g font-family="Reenie Beanie" fill="${I}" stroke="${I}" stroke-width=".7" font-size="31"><text x="-14" y="-7" textLength="78" lengthAdjust="spacingAndGlyphs" data-overlap>seen once.</text><text x="-52" y="23" textLength="114" lengthAdjust="spacingAndGlyphs" data-overlap>Fri, 6:58 pm</text></g></g>`,
  };
})();
