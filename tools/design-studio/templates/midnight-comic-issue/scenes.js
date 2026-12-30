/** Sets and props shared by the two story pages. */

/** Outline of two joined circles: one bone of a finger. */
function bone(a, ra, b, rb, n = 12) {
  const d = dist(a, b);
  if (d <= abs(ra - rb) + 0.01) return ell(...(ra > rb ? a : b), max(ra, rb), max(ra, rb), 0, 28);
  const t = atan2(b[1] - a[1], b[0] - a[0]);
  const f = Math.acos(clamp((ra - rb) / d, -1, 1));
  const pts = [];
  for (let i = 0; i <= n; i += 1) {
    const q = lerp(t - f, t + f, i / n);
    pts.push([b[0] + cos(q) * rb, b[1] + sin(q) * rb]);
  }
  for (let i = 0; i <= n; i += 1) {
    const q = lerp(t + f, t + 2 * PI - f, i / n);
    pts.push([a[0] + cos(q) * ra, a[1] + sin(q) * ra]);
  }
  return pts;
}
const chain = (js) => js.slice(0, -1).map((j, i) => DZ(bone([j[0], j[1]], j[2], [js[i + 1][0], js[i + 1][1]], js[i + 1][2])));
function convex(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const h = [];
    list.forEach((q) => {
      while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop();
      h.push(q);
    });
    h.pop();
    return h;
  };
  return [...half(p), ...half(p.reverse())];
}
/** Three flat tones that slide off a body in one direction: light edge, dot band, solid black. */
function tones(ds, { light = PAPER, mid = COBL, dark = INK, v = [0, 14], k = 0.45, line = 9 } = {}) {
  const id = `t${(uid += 1)}`;
  const all = (c) => ds.map((d) => P(d, c)).join("");
  return (
    (line ? ds.map((d) => P(d, INK, `stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"`)).join("") : "") +
    `<clipPath id="${id}">${ds.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${all(light)}` +
    G(all(mid), `transform="translate(${v[0] * k} ${v[1] * k})"`) +
    G(all(dark), `transform="translate(${v[0]} ${v[1]})"`) +
    `</g>`
  );
}

/* ---------- the desk: one camera for the first and the last panel of the story ---------- */
const DESK = { eye: [7.6, 10.6, -7.4], look: [7.6, 1.6, 2.7], f: 790 };
const ROWS = [
  [0, [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25], ["", "", "", "", "", "", "", ""]],
  [1, [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75], ["", ..."ZXCVBNM", "<", ">", "?", ""]],
  [2, [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25], ["", ..."ASDFGHJKL", ";", "'", "ENTER"]],
  [3, [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5], ["", ..."QWERTYUIOP", "[", "]", ""]],
  [4, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2], ["", ..."1234567890", "-", "=", ""]],
  [5.3, [1, 1.33, 1, 1, 1, 1.33, 1, 1, 1, 1.33, 1, 1, 1], ["ESC", "", "", "", "", "", "", "", "", "", "", "", ""]],
];
/** Text laid flat on a plane of the scene: origin o, one unit right u, one unit down the page v. */
function planeText(cam, o, u, v, str, size, { fill = INK, font = "'Jersey 10'", weight = 400, anchor = "middle", extra = "" } = {}) {
  const a = cam(o);
  const e = 0.25;
  const b = cam(o.map((q, i) => q + u[i] * e));
  const c = cam(o.map((q, i) => q + v[i] * e));
  const m = [(b[0] - a[0]) / e, (b[1] - a[1]) / e, (c[0] - a[0]) / e, (c[1] - a[1]) / e].map((q) => q / 100);
  return `<text transform="matrix(${m.map((q) => q.toFixed(4)).join(" ")} ${f1(a[0])} ${f1(a[1])})" font-family="${font}" font-weight="${weight}" font-size="${size * 100}" text-anchor="${anchor}" fill="${fill}" data-overlap data-bleed ${extra}>${esc(str)}</text>`;
}
/**
 * The laptop seen from the chair.
 * box: panel bounds in page px, screen: [text, colour, size, x, height above the hinge, anchor] lines.
 */
const LID = [0, 0.955, 0.3];
function deskScene(c, box, { screen = [], chai = true, enter = RED, bg = PAPER } = {}) {
  const cam = camera({ ...DESK, c });
  const [x0, y0, x1, y1] = box;
  const onLid = (x, h) => [x, 0.3 + LID[1] * h, 7.35 + LID[2] * h];
  let s = P(`M${x0} ${y0}H${x1}V${y1}H${x0}Z`, COB);
  s += P(dots([x0, y0, x1, y1], (x, y) => clamp(abs(x - c[0]) / 560 - 0.62 + (y - c[1]) / 1500), { p: 14 }), INK);
  /* light spilled on the desk by the screen, and the shadow of the machine */
  s += P(quad3(cam, [[-3.4, 0, -4.4], [18.6, 0, -4.4], [18, 0, 7.6], [-2.8, 0, 7.6]]), INK);
  /* lid */
  s += P(quad3(cam, [onLid(-1.3, 0), onLid(16.5, 0), onLid(16.5, 11), onLid(-1.3, 11)]), INK, `stroke="${INK}" stroke-width="8" stroke-linejoin="round"`);
  s += P(quad3(cam, [onLid(-0.75, 0.62), onLid(15.95, 0.62), onLid(15.95, 11), onLid(-0.75, 11)]), bg);
  screen.forEach(([str, fill, size, x, h, anchor = "start"]) => {
    s += planeText(cam, onLid(x, h), [1, 0, 0], [0, -LID[1], -LID[2]], str, size, { fill, anchor });
  });
  /* body */
  s += drawBox(cam, [-1.3, 0, -4.2], [16.5, 0.24, 7.25], { any: COB, front: INK }, 7);
  s += P(quad3(cam, [[-1.2, 0.25, 6.7], [16.4, 0.25, 6.7], [16.4, 0.25, 7.2], [-1.2, 0.25, 7.2]]), COBL);
  s += P(quad3(cam, [[4.7, 0.25, -3.9], [9.9, 0.25, -3.9], [9.9, 0.25, -0.75], [4.7, 0.25, -0.75]]), COB, `stroke="${INK}" stroke-width="4"`);
  s += P(quad3(cam, [[-0.25, 0.25, -0.2], [15.3, 0.25, -0.2], [15.3, 0.25, 6.4], [-0.25, 0.25, 6.4]]), INK);
  let tops = "";
  let caps = "";
  [...ROWS].reverse().forEach(([z, ws, names]) => {
    let x = 0;
    ws.map((w, i) => {
      const k = [x, w, names[i]];
      x += w;
      return k;
    })
      .sort((a, b) => abs(b[0] + b[1] / 2 - 7.6) - abs(a[0] + a[1] / 2 - 7.6))
      .forEach(([kx, w, name]) => {
        const red = name === "ENTER" && enter;
        const d = z > 5 ? 0.74 : 0.9;
        s += drawBox(cam, [kx + 0.05, 0.2, z + 0.05], [kx + w - 0.05, 0.42, z + d + 0.05], { any: INK }, 0);
        const t = quad3(cam, [[kx + 0.1, 0.43, z + 0.12], [kx + w - 0.1, 0.43, z + 0.12], [kx + w - 0.1, 0.43, z + d], [kx + 0.1, 0.43, z + d]]);
        s += P(t, red || PAPER);
        if (!red) tops += t;
        if (name) caps += planeText(cam, [kx + (name.length > 1 ? w / 2 : 0.44), 0.43, z + 0.3], [1, 0, 0], [0, 0, -1], name, name.length > 3 ? 0.56 : name.length > 1 ? 0.46 : 0.56, { fill: red ? PAPER : INK, font: FONT, weight: 800 });
      });
  });
  s += clip(tops, P(dots([x0, y0, x1, y1], (x, y) => clamp((y - cam([8, 0, 5])[1]) / 300 + abs(x - c[0]) / 1500 - 0.05, 0, 0.72), { p: 11, a: 0.5 }), COB)) + caps;
  if (chai) {
    const g = cam([18.9, 0, 1.6]);
    s += chaiGlass(g[0], g[1], 1.35);
  }
  return { art: s, cam };
}
/** Cutting chai: a small ribbed glass, always yellow. Origin at the bottom centre. */
function chaiGlass(x, y, s = 1, { steam = true } = {}) {
  const g = [[-34, -104, 1], [34, -104, 1], [27, -10], [22, 0, 1], [-22, 0, 1], [-27, -10]];
  return at(
    x,
    y,
    P(DZ(ell(8, 0, 44, 9)), INK) +
      (steam ? S("M-12 -120q-16 -18 0 -38t0 -40", PAPER, 6) + S("M14 -122q-13 -16 0 -32t0 -30", PAPER, 5) : "") +
      P(blob(g), YEL, `stroke="${INK}" stroke-width="7" stroke-linejoin="round"`) +
      P(DZ([[-31, -101], [31, -101], [30, -86], [-30, -86]]), PAPER) +
      P(DZ(ell(0, -86, 30, 6)), "#c98a10") +
      S("M-14 -74L-11 -8M0 -74V-6M14 -74L11 -8", INK, 3) +
      P(DZ([[-26, -78], [-19, -78], [-16, -10], [-21, -10]]), PAPER),
    s
  );
}
/** A hand built from bones in space, so it always sits right on the keys. side: +1 right hand, -1 left hand. */
function typingHand(cam, side, { lift = [0, 0, 0, 0], v = [side * -5, 17] } = {}) {
  const X = (x) => (side > 0 ? x : 13.5 - x);
  const pr = ([x, y, z, r]) => {
    const q = cam([X(x), y, z]);
    return [q[0], q[1], (r * DESK.f) / q[2]];
  };
  /* knuckle, middle joint, last joint, tip; each [x, height, depth, radius] */
  const F = [
    [8.25, 2.35, 0.41, 0],
    [9.25, 2.75, 0.43, 0.1],
    [10.25, 2.6, 0.41, 0.06],
    [11.2, 2.15, 0.35, -0.2],
  ].map(([x, tz, r, up0], i) => {
    const up = lift[i];
    const kx = 8.62 + i * 0.93;
    const kz = [-1.75, -1.55, -1.7, -2.1][i];
    return [
      [kx, 1.62, kz, r * 1.22],
      [lerp(kx, x, 0.5), 1.98 + up0 + up * 0.6, lerp(kz, tz, 0.47), r * 1.1],
      [lerp(kx, x, 0.9), 1.42 + up0 * 0.6 + up, lerp(kz, tz, 0.8), r * 0.98],
      [x, 0.82 + up * 1.15, tz, r * 0.84],
    ];
  });
  const thumb = [
    [9.35, 1.15, -4.6, 0.7],
    [8.0, 1.2, -2.9, 0.54],
    [7.35, 1.02, -1.35, 0.46],
    [7.15, 0.8, 0.05, 0.37],
  ];
  const wrist = [
    [9.9, 1.2, -6.4, 0.8],
    [11.3, 1.15, -6.4, 0.8],
  ];
  const mound = [
    [9.35, 1.25, -4.4, 0.8],
    [11.7, 1.2, -4.0, 0.62],
  ];
  const hullOf = (js) =>
    DZ(
      smooth(
        convex(
          js.flatMap((j) => {
            const [x, y, r] = pr(j);
            return ell(x, y, r, r, 0, 26);
          })
        ),
        true,
        2
      )
    );
  const back = hullOf([...F.map((f) => f[0]), ...mound, ...wrist]);
  const sleeve = hullOf([[9.7, 1.1, -6.2, 1.05], [11.6, 1.1, -6.2, 1.05], [10.6, 0.8, -8.6, 1.5], [12.6, 0.8, -8.6, 1.5]]);
  let s = "";
  /* contact shadows on the keys */
  [...F, thumb].forEach((f) => {
    const q = cam([X(f[3][0]) + side * 0.12, 0.44, f[3][2] - 0.25]);
    s += P(DZ(ell(q[0], q[1], 34, 19)), INK);
  });
  const nail = (f) => {
    const a = pr(f[2]);
    const b = pr(f[3]);
    const t = atan2(b[1] - a[1], b[0] - a[0]);
    const n = [-sin(t), cos(t)];
    const g = (k, w) => [lerp(a[0], b[0], k) + n[0] * b[2] * w, lerp(a[1], b[1], k) + n[1] * b[2] * w];
    return P(blob([g(0.62, -0.42), g(0.55, 0), g(0.62, 0.42), g(1.22, 0.5), g(1.42, 0), g(1.22, -0.5)]), PAPER, `stroke="${INK}" stroke-width="3"`);
  };
  const crease = (j, w = 3.2, up = 0) =>
    S(D(smooth([[j[0] - j[2] * 0.55, j[1] + j[2] * (0.1 - up)], [j[0], j[1] - j[2] * (0.14 + up)], [j[0] + j[2] * 0.55, j[1] + j[2] * (0.1 - up)]], false, 6)), COBL, w);
  s += tones(chain(thumb.map(pr)), { v }) + nail(thumb) + crease(pr(thumb[2]));
  [3, 0, 2, 1].forEach((i) => {
    s += tones(chain(F[i].map(pr)), { v }) + nail(F[i]);
    s += crease(pr(F[i][1]), 3.4) + crease(pr(F[i][1]), 3, 0.32) + crease(pr(F[i][2]), 2.8);
  });
  s += tones([back], { v: [side * -6, 22], k: 0.42, line: 5 });
  s += F.map((f, i) => {
    const a = pr(f[0]);
    const w = pr([lerp(10, 11.2, i / 3), 1.7, -6, 0.3]);
    return P(line([[a[0], a[1] + a[2] * 0.75], mixp(a, w, 0.5), mixp(a, w, 0.86)], 6), COB);
  }).join("");
  s += tones([sleeve], { v: [side * -6, 18], light: COBL, mid: COB, k: 0.5, line: 7 });
  return s;
}

/** Fist round a torch, seen from the fingertip side. The torch runs along +x, lens at x = 176, button under the thumb. */
function fistTorch({ v = [-8, 13], light = YEL, mid = RED, on = true, press = 0 } = {}) {
  const barrel = [[-196, -32, 1], [74, -34, 1], [112, -58, 1], [172, -62, 1], [172, 62, 1], [112, 58, 1], [74, 34, 1], [-196, 32, 1], [-206, 0]];
  let s = "";
  /* palm and wrist behind the barrel */
  const palm = [DZ(bone([-20, 44], 62, [-150, 116], 64)), DZ(bone([-150, 116], 64, [-300, 262], 60)), DZ(bone([54, 52], 34, [-60, 70], 60))];
  s += tones(palm, { light, mid, v, line: 11 });
  s += tones([DZ(bone([-262, 226], 84, [-420, 400], 104))], { light: COBL, mid: COB, v, line: 11 });
  s += P(blob(barrel), INK, `stroke="${INK}" stroke-width="8"`);
  s += P(DZ([[-186, -22], [70, -24], [70, -14], [-186, -12]]), COBL) + P(DZ([[118, -46], [164, -50], [164, -34], [118, -31]]), COBL) + P(DZ([[86, -30], [106, -44], [106, 44], [86, 30]]), COB);
  s += [-170, -158, -146].map((x) => S(`M${x} -24V24`, COB, 4)).join("");
  s += P(DZ(ell(173, 0, 13, 62)), on ? PAPER : COB, `stroke="${INK}" stroke-width="7"`);
  /* button */
  s += P(blob([[26, -44 + press, 1], [62, -44 + press, 1], [66, -30, 1], [22, -30, 1]]), RED, `stroke="${INK}" stroke-width="6"`);
  /* four fingers over the near side */
  [[-92, 0], [-42, 5], [8, 4], [56, -4]].forEach(([x, k], i) => {
    const r = [25, 27, 27, 25][i];
    const f = [[x - 6, 74, r + 3], [x - 2, 30, r + 1], [x + 5, -8 + k, r - 3]];
    s += tones(chain(f), { light, mid, v, line: 9 });
    s += P(blob([[x - 11, -4 + k], [x - 9, -19 + k], [x + 6, -25 + k], [x + 20, -18 + k], [x + 20, -2 + k], [x + 5, 5 + k]]), PAPER, `stroke="${INK}" stroke-width="3.5"`);
    s += P(line([[x - 18, 32], [x - 2, 27], [x + 15, 31]], 5), light);
  });
  /* thumb along the top */
  const th = [[-140, 26, 46], [-88, -48, 34], [-20, -62 + press, 28], [36, -62 + press, 22]];
  s += tones(chain(th), { light, mid, v, line: 10 });
  s += P(blob([[22, -80 + press], [44, -82 + press], [58, -68 + press], [50, -56 + press], [26, -62 + press]]), PAPER, `stroke="${INK}" stroke-width="3.5"`);
  s += P(line([[-36, -84], [-24, -72], [-20, -54]], 5), light);
  return s;
}

/** Swivel chair: five feet, exactly. cam units are metres; the column stands at [x, 0, z]. */
function officeChair(cam, x, z, { turn = 0.3, fill = INK, hi = COB, lit = PAPER } = {}) {
  let s = "";
  const pt = (r, a, h) => cam([x + cos(a) * r, h, z + sin(a) * r]);
  const arms = Array.from({ length: 5 }, (_, i) => turn + (i * 2 * PI) / 5).sort((a, b) => sin(b) - sin(a));
  arms.forEach((a) => {
    const p = pt(0.05, a, 0.17);
    const q = pt(0.33, a, 0.09);
    const w = pt(0.33, a, 0.035);
    s += P(brush([p, q], [18, 10], { sharp: true }), fill);
    s += P(DZ(ell(w[0], w[1], 12, 13)), fill) + P(DZ(ell(w[0], w[1], 4, 4)), lit);
  });
  const c0 = cam([x, 0.15, z]);
  const c1 = cam([x, 0.47, z]);
  s += P(DZ([[c0[0] - 9, c0[1]], [c0[0] + 9, c0[1]], [c1[0] + 9, c1[1]], [c1[0] - 9, c1[1]]]), fill) + S(D([[c0[0] - 3, c0[1] - 6], [c1[0] - 3, c1[1] + 10]]), lit, 3);
  s += drawBox(cam, [x - 0.24, 0.46, z - 0.22], [x + 0.24, 0.54, z + 0.22], { any: fill, top: hi }, 6, INK);
  const b = (u, h) => cam([x + u, h, z + 0.24]);
  s += P(brush([b(0, 0.5), b(0, 0.72)], 20, { sharp: true }), fill);
  const back = [b(-0.2, 0.64), b(0, 0.62), b(0.2, 0.64), b(0.225, 0.85), b(0.18, 1.12), b(0, 1.15), b(-0.18, 1.12), b(-0.225, 0.85)];
  s += P(blob(back), hi, `stroke="${INK}" stroke-width="9"`);
  s += clip(blob(back), P(dots([back[7][0], back[5][1], back[3][0], back[1][1]], (px, py) => clamp((px - back[7][0]) / (back[3][0] - back[7][0])), { p: 9 }), INK));
  s += P(line([b(-0.17, 0.72), b(-0.185, 0.9), b(-0.14, 1.07)], 8), lit);
  return s;
}
/** Head and shoulders of the tester, close, from behind. Origin at the base of the neck. */
function testerNear({ rim = YEL, dx = 9, dy = 7 } = {}) {
  const parts = [
    blob([[-250, 240, 1], [-222, 90], [-120, 14], [0, -6], [122, 14], [226, 92], [256, 240, 1]]),
    blob([[-104, 30], [-122, -24], [-70, -66], [60, -68], [118, -26], [102, 32], [0, 74]]),
    DZ(ell(2, -112, 84, 100)),
    DZ(ell(26, -224, 52, 44, -0.25)),
  ];
  return (
    P(DZ([[-86, -246], [-78, -268], [128, -206], [120, -186]]), YEL, `stroke="${INK}" stroke-width="8" stroke-linejoin="round"`) +
    P(DZ([[-86, -246], [-78, -268], [-112, -268]]), PAPER, `stroke="${INK}" stroke-width="7" stroke-linejoin="round"`) +
    P(flick([[-10, -256], [-34, -284], [-60, -284]], 12) + flick([[62, -250], [92, -278], [116, -268]], 12) + flick([[-70, -60], [-104, -44], [-116, -8]], 12) + flick([[70, -60], [104, -46], [112, -4]], 12), INK) +
    parts.map((d) => P(d, INK, `stroke="${INK}" stroke-width="8"`)).join("") +
    rimlit(parts, { rim, dx, dy }) +
    P(line([[-90, 6], [0, 48], [92, 8]], 8) + line([[-16, -250], [20, -262], [58, -244]], 7) + line([[-40, -190], [-56, -130], [-40, -70]], 7) + line([[20, -186], [30, -130], [16, -66]], 6), COB)
  );
}

/** The dropped torch, big. Origin near the lens, pointing along +x, glass gone. */
function droppedTorch() {
  const jag = [[36, -112, 1], [54, -70, 1], [22, -38, 1], [58, -8, 1], [26, 30, 1], [52, 66, 1], [36, 112, 1]];
  const d = blob([[-520, -58, 1], [-168, -60, 1], [-84, -108, 1], ...jag, [-84, 108, 1], [-168, 60, 1], [-520, 58, 1]]);
  let t = P(d, COB, `stroke="${INK}" stroke-width="13" stroke-linejoin="round"`);
  t += clip(
    d,
    P(blob([[-540, 6, 1], [-166, 6, 1], [-84, 12, 1], [70, 12, 1], [70, 130, 1], [-540, 130, 1]]), INK) +
      P(feather([[-540, 6], [-166, 6]], { n: 20, len: 24, w: 9, dir: -1.2, seed: 3 }) + feather([[-84, 10], [40, 10]], { n: 7, len: 30, w: 10, dir: -1.2, seed: 6 }), INK) +
      P(DZ([[-520, -44], [-172, -46], [-172, -32], [-520, -30]]) + DZ([[-78, -92], [30, -96], [30, -78], [-78, -74]]), PAPER) +
      P(DZ([[-176, -80], [-158, -80], [-158, 80], [-176, 80]]) + DZ([[-92, -120], [-78, -120], [-78, 120], [-92, 120]]), INK)
  );
  return t + P(blob([[-330, -84, 1], [-256, -84, 1], [-248, -58, 1], [-338, -58, 1]]), RED, `stroke="${INK}" stroke-width="9" stroke-linejoin="round"`);
}
/** Splinters of glass thrown from a point. */
function splinters(cx, cy, { n = 24, r0 = 120, r1 = 370, a0 = -0.5, a1 = 3.7, seed = 23, sy = 1 } = {}) {
  const R = rnd(seed);
  let s = "";
  for (let i = 0; i < n; i += 1) {
    const a = lerp(a0, a1, R());
    const r = lerp(r0, r1, R());
    const x = cx + cos(a) * r;
    const y = cy + sin(a) * r * sy;
    const q = 12 + R() * 34;
    const k0 = R() * 6;
    s += P(DZ([0, 1, 2].map((k) => [x + cos(k0 + k * 2.2) * q * (k ? 0.55 : 1.3), y + sin(k0 + k * 2.2) * q * (k ? 0.55 : 1.3) * (0.4 + 0.6 * sy)])), i % 3 ? PAPER : COBL, `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`);
  }
  return s;
}
/** TAK TAK TAK: one word per key press. list: [x, y, size, turn]. */
const taps = (list, fill = PAPER) => list.map(([x, y, k, r]) => at(x, y, sfx(letters("TAK", envelope([0, 0], [150, -8], [146, 62], [4, 66])), { fill, ext: [5, 6], stroke: 6 }), k, r)).join("");
