/**
 * Five slides, one curve. A slide is 1080 x 1350 and covers exactly ten years, because money growing
 * at 7.2% a year doubles in ten. So every swipe is one doubling.
 *
 * Every figure on the slides and on the main board comes from worth(age). Nothing is typed in by hand.
 */
(() => {
  const RATE = 0.072, START = 10000, AGE = 17, SPAN = 10, N = 5;
  const W = 1080, H = 1350, DATUM = 1180, PEAK = 1085, M = 70;
  const PINK = "#f8c9ad", INK = "#14191f", GREEN = "#1e5a3e";

  const worth = (age) => Math.round(START * (1 + RATE) ** (age - AGE));
  const simple = (age) => Math.round(START * (1 + RATE * (age - AGE)));
  const END = AGE + SPAN * N, K = PEAK / worth(END);
  const X = (age) => (age - AGE) * (W / SPAN), Y = (money) => DATUM - money * K;
  const exact = (age) => START * (1 + RATE) ** (age - AGE);
  const num = (n) => Math.round(n).toLocaleString("en-IN"), rs = (n) => `₹${num(n)}`;
  const gains = Array.from({ length: N }, (_, i) => worth(AGE + SPAN * (i + 1)) - worth(AGE + SPAN * i));
  const doubling = (rate) => Math.log(2) / Math.log(1 + rate / 100);

  const serif = "Newsreader, serif", sans = "Inter, sans-serif", mono = "'IBM Plex Mono', monospace";
  const t = (x, y, str, { f = sans, s = 36, w = 500, c = INK, a = "start", ls = 0 } = {}) =>
    `<text x="${x}" y="${y}" font-family="${f}" font-size="${s}" font-weight="${w}" fill="${c}" text-anchor="${a}" letter-spacing="${ls}">${str}</text>`;
  const head = (lines, s, y, pitch, c = INK) => lines.map((l, i) => t(M - s * 0.03, y + i * pitch, l, { f: serif, s, w: 650, c, ls: -s * 0.026 })).join("");
  /** Newsreader draws its maths signs as hairlines; thickened, they match the bold letters beside them. */
  const sign = (c) => `<tspan stroke="${INK}" stroke-width="7">${c}</tspan>`;
  /** Bar with a square foot and a 4px rounded end. */
  const bar = (x, y, w, h, c) => `<path d="M${x} ${y}h${w - 4}q4 0 4 4v${h - 8}q0 4 -4 4h${4 - w}z" fill="${c}"/>`;

  // ── what runs through all five slides without a break ──
  const strip = () => {
    const pts = []; for (let a = 0; a <= SPAN * N * 20; a += 1) { const age = AGE + a / 20; pts.push(`${X(age).toFixed(1)} ${Y(exact(age)).toFixed(2)}`); }
    const L = X(END), years = Array.from({ length: SPAN * N + 1 }, (_, i) => i);
    return `
      <path d="M0 40H${L}" stroke="${INK}" stroke-width="7"/><path d="M0 50.5H${L}" stroke="${INK}" stroke-width="2"/>
      <path d="M0 ${DATUM}L${pts.join("L")}L${L} ${DATUM}Z" fill="${GREEN}"/>
      <path d="M${pts.join("L")}" fill="none" stroke="${GREEN}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M0 ${Y(simple(AGE))}L${X(47)} ${Y(simple(47))}" stroke="${PINK}" stroke-width="3" stroke-dasharray="14 11"/>
      <rect x="0" y="${DATUM}" width="${L}" height="12" fill="${INK}"/>
      ${years.map((i) => `<rect x="${X(AGE + i) - 1.5}" y="${DATUM + 12}" width="3" height="${i % SPAN ? 11 : 26}" fill="${INK}"/>`).join("")}
      ${years.filter((i) => i % SPAN === 0).map((i) => `<circle cx="${X(AGE + i)}" cy="${Y(exact(AGE + i))}" r="17" fill="${PINK}" stroke="${GREEN}" stroke-width="10"/>`).join("")}`;
  };

  /**
   * The teenager. Same pose on every slide: on their back, hands behind the head, one foot on the other knee.
   * The ground tilts under them and the hair grows, 2 px a year. They never move.
   */
  const LIES_AT = [24.4, 35.4, 40.2, 49.6, 59.35];
  const idler = (i) => {
    const age = LIES_AT[i], tilt = (Math.atan((exact(age) * Math.log(1 + RATE) * K) / (W / SPAN)) * 180) / Math.PI, hair = 8 + (age - AGE) * 2.3;
    const limb = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const lock = (y, k, w) => limb(`M-70 ${y}q${-hair * k * 0.25} ${-6} ${-hair * k * 0.5} ${(-3 - y) * 0.45}t${-hair * k * 0.5} ${(-3 - y) * 0.55}`, w);
    return `<g transform="translate(${X(age) - i * W} ${Y(exact(age)) - 6}) rotate(${-tilt}) scale(1.28)">
      ${lock(-27, 0.72, 5)}${lock(-20, 0.9, 6)}${lock(-12, 1, 6)}
      <circle cx="-67" cy="-19.5" r="16.5" fill="${INK}"/>
      <path d="M-63 -34Q-58 -52 -42 -63" fill="none" stroke="${GREEN}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-39" cy="-65.5" rx="7.5" ry="3" transform="rotate(-36 -39 -65.5)" fill="${GREEN}"/>
      ${limb("M-40 -13L4 -11", 23)}${limb("M-44 -18L-66 -46L-84 -30", 9)}
      ${limb("M8 -11L38 -47L56 -7", 12)}${limb("M57 -5.5L69 -5.5", 9)}
      ${limb("M8 -13L24 -56L66 -47", 12)}${limb("M67 -48L71 -61", 9)}
    </g>`;
  };

  // ── what each slide says ──
  const body = [
    () => head(["Every swipe", "doubles", "your money."], 166, 250, 160) +
      ["Put ₹10,000 away at 17. Add nothing. Touch nothing.", "At 7.2% a year it doubles every ten years,", "and every slide here is ten years long."].map((l, i) => t(M, 674 + i * 55, l, { s: 37.5 })).join("") +
      `<text x="${M}" y="912" font-family="${mono}" font-size="47" font-weight="600" fill="${INK}">${num(START)} × 1.072<tspan dy="-19" font-size="30">10</tspan><tspan dy="19" dx="14">= ${num(worth(27))}</tspan></text>` +
      t(M, 966, "7.2% is an assumption, not a promise.", { s: 29 }) +
      t(M, 1096, "The green line is the money. Watch it.", { s: 32, w: 650, c: GREEN }),

    () => {
      const rows = [3, 6, 7.2, 12, 36], x0 = 208, px = 634 / 24, y0 = 628, step = 69;
      return head([`72 ${sign("÷")} rate`, `${sign("=")} years`, "to double."], 158, 242, 144) +
        rows.map((r, i) => {
          const years = 72 / r, y = y0 + i * step, on = Math.abs(r - RATE * 100) < 1e-6, c = on ? GREEN : INK;
          return t(x0 - 20, y + 32, `${r}%`, { f: mono, s: 35, w: 600, a: "end" }) + bar(x0, y, years * px, 42, c) +
            t(x0 + years * px + 18, y + 33, r === 36 ? "2 years, and that is unpaid card debt" : `${years} years${on ? ", one slide" : ""}`, { s: 34, w: on ? 700 : 500 });
        }).join("") +
        `<rect x="${x0 - 1.5}" y="${y0 - 14}" width="3" height="${step * 5 - 1}" fill="${INK}"/>` +
        t(M, 1026, `A shortcut. Exactly: ${rows.map((r) => doubling(r).toFixed(1)).join(", ").replace(/, ([^,]*)$/, " and $1")} years.`, { s: 27 });
    },

    () => {
      const total = worth(47), base = START, first = simple(47) - START, second = total - simple(47), px = 940 / total, y = 640, h = 46;
      const a = base * px, b = first * px, c = second * px;
      return head(["Then the", "interest earns", "interest."], 152, 238, 140) +
        t(M, 604, `At 47 there is ${rs(total)}. It came from:`, { s: 38, w: 650 }) +
        bar(M, y, a, h, INK) + t(M + a + 18, y + 35, `${rs(base)} you put in`, { s: 35 }) +
        bar(M + a, y + 68, b, h, INK) + t(M + a + b + 18, y + 103, `${rs(first)} interest on that`, { s: 35 }) +
        bar(M + a + b, y + 136, c, h, GREEN) + t(M + a + b, y + 226, `${rs(second)} interest on interest`, { s: 35, w: 700, c: GREEN }) +
        [[M + a, y + h], [M + a + b, y + 68 + h]].map(([x, yy]) => `<path d="M${x} ${yy}v${68 - h}" stroke="${INK}" stroke-width="2"/>`).join("") +
        t(1026, Y(simple(46.5)) - 16, `Take the interest out: ${rs(simple(47))}`, { s: 27, w: 600, c: PINK, a: "end" });
    },

    () => {
      const past = gains.slice(0, 4), sum = past.reduce((s, g) => s + g, 0), next = gains[4], px = 690 / next, y = 524; let x = M;
      const seg = past.map((g, i) => { const w = g * px, r = i === 3 ? bar(x, y, w, 50, INK) : `<rect x="${x}" y="${y}" width="${w - 2.5}" height="50" fill="${INK}"/>`; x += w; return r; }).join("");
      return head(["The next slide", "pays more than", "all four so far."], 134, 218, 128) +
        seg + t(M + sum * px - 16, y + 37, rs(sum), { f: mono, s: 33, w: 600, c: PINK, a: "end" }) + t(M, y + 92, "Four slides, added together", { s: 33 }) +
        bar(M, y + 122, next * px, 50, GREEN) + t(M + next * px - 16, y + 159, rs(next), { f: mono, s: 33, w: 600, c: PINK, a: "end" }) + t(M, y + 214, "The next one", { s: 33, w: 700, c: GREEN });
    },

    () => {
      const list = ["Find your rate. Divide 72 by it.", "Start this month, with any amount.", "Leave the interest where it is.", "Owe a card 36%? Pay that first."];
      return head(["Start late", "and you lose", "this slide."], 102, 200, 97) +
        t(1012, 552, rs(worth(END)), { f: serif, s: 108, w: 650, c: PINK, a: "end", ls: -2.6 }) + t(1010, 621, `at ${END}`, { s: 40, w: 650, c: PINK, a: "end" }) +
        t(M, 716, `Begin at 27 and you stop at ${rs(worth(57))}. Half.`, { s: 38, w: 650, c: PINK }) +
        list.map((l, i) => `<rect x="${M}" y="${752 + i * 84}" width="${W - 2 * M}" height="2" fill="${PINK}"/>` + t(M, 816 + i * 84, i + 1, { f: serif, s: 62, w: 650, c: PINK }) + t(M + 70, 811 + i * 84, l, { s: 41, w: 500, c: PINK })).join("") +
        t(M, 1142, "One deposit, 7.2% every year, no tax. Prices rise too. A lesson, not advice.", { s: 26, c: PINK });
    },
  ];

  const slide = (i) => {
    const age = AGE + SPAN * i;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${i * W} 0 ${W} ${H}" preserveAspectRatio="none">
      <rect x="${i * W}" width="${W}" height="${H}" fill="${PINK}"/>${strip()}
      <g transform="translate(${i * W} 0)">
        ${t(M, 88, "ClearLedger", { f: serif, s: 33, w: 650 })}${t(W - M, 88, `${i + 1} of ${N}`, { f: serif, s: 33, w: 500, a: "end" })}
        ${idler(i)}${body[i]()}
        ${t(M, 1250, `Age ${age}`, { s: 34 })}${t(M, 1312, rs(worth(age)), { f: mono, s: 55, w: 600 })}
        ${t(W - M, 1250, "These ten years", { s: 34, a: "end" })}${t(W - M, 1312, `+${rs(gains[i])}`, { f: mono, s: 55, w: 600, c: GREEN, a: "end" })}
      </g></svg>`;
  };

  /** Newsprint: short grey fibres and a little tooth, seeded so every render is the same. */
  const newsprint = (canvas, w, h, amount = 1) => {
    const s = Math.min(2, window.devicePixelRatio || 1); canvas.width = w * s; canvas.height = h * s; const x = canvas.getContext("2d"); x.scale(s, s);
    let seed = 72; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let q = Math.imul(seed ^ (seed >>> 15), 1 | seed); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
    const tile = document.createElement("canvas"); tile.width = tile.height = 256; const c = tile.getContext("2d"), im = c.createImageData(256, 256);
    for (let i = 0; i < 65536; i += 1) { const v = rnd(); im.data[i * 4] = 90; im.data[i * 4 + 1] = 50; im.data[i * 4 + 2] = 30; im.data[i * 4 + 3] = v * v * 26 * amount; } c.putImageData(im, 0, 0);
    x.fillStyle = x.createPattern(tile, "repeat"); x.fillRect(0, 0, w, h);
    for (let i = 0; i < (w * h) / 620; i += 1) { const a = rnd() * 6.283, l = 2 + rnd() * 9, px = rnd() * w, py = rnd() * h; x.strokeStyle = rnd() < 0.55 ? `rgba(110,62,38,${0.05 + rnd() * 0.11 * amount})` : `rgba(255,244,234,${0.06 + rnd() * 0.16 * amount})`; x.lineWidth = 0.5 + rnd() * 0.6; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.5 + rnd() * 2, py + Math.sin(a) * l * 0.5 + rnd() * 2, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  };

  window.LEDGER = { RATE, START, AGE, SPAN, N, END, W, H, PINK, INK, GREEN, worth, simple, gains, num, rs, slide, newsprint };
})();
