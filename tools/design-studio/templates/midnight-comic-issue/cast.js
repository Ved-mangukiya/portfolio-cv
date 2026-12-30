/** The two characters of the story, drawn with comic.js. */

/** The bug, seen from the front. Origin between the eyes, about 900 units tall. */
function bugHead({ rim = COBL, seed = 1, fangs = true, half = false, skin = INK, edge = COB } = {}) {
  const night = skin !== INK;
  const R = rnd(seed * 101);
  const both = (fn) => fn(1) + (half ? '' : G(fn(-1), 'transform="scale(-1 1)"'));
  const skull = [[0, -318], [-92, -322], [-190, -286], [-272, -206], [-322, -96], [-336, 26], [-306, 124], [-244, 196], [-166, 240], [-84, 262], [0, 270]];
  const full = blob([...skull, ...skull.slice(1, -1).reverse().map(([x, y]) => [-x, y])]);
  let s = "";
  /* crown of bristles, behind everything */
  let br = "";
  for (let i = 0; i < 46; i += 1) {
    const a = -PI * (0.06 + 0.88 * (i / 45));
    const p = [cos(a) * 322, -10 + sin(a) * 300];
    const L = 46 + R() * 92;
    const b = a + (R() - 0.5) * 0.35;
    br += flick([p, [p[0] + cos(b) * L * 0.55, p[1] + sin(b) * L * 0.55 + 4], [p[0] + cos(b + 0.12) * L, p[1] + sin(b + 0.12) * L + 12]], 13 + R() * 6);
  }
  s += P(br, skin);
  /* feelers */
  s += both(
    (k) =>
      leg([[-206, 150], [-398, 214], [-436, 408], [-344, 566]], [66, 52, 38, 9], { seed: 4 + k, hair: 1.2, light: 1, hl: rim, bend: 0.08, fill: skin, rim: night ? INK : null })
  );
  s += P(full, skin, `stroke="${INK}" stroke-width="${night ? 14 : 10}"`);
  if (night) s += clip(full, P(dots([-350, -330, 350, 290], (x, y) => clamp((y + 210) / 420 + abs(x) / 1500 - 0.05, 0, 0.9), { p: 15 }), INK) + P(DZ(ell(-118, 2, 138, 132)) + DZ(ell(118, 2, 138, 132)), INK));
  /* plates of the shell, cut out of the black with light */
  s += both(
    () =>
      P(
        line([[-60, -296], [-176, -262], [-262, -180], [-304, -78], [-312, 10]], 15) +
          line([[-306, 40], [-284, 108], [-232, 168]], 9) +
          line([[-34, -262], [-96, -258], [-136, -244]], 7) +
          feather([[-250, -190], [-292, -96], [-300, 0]], { n: 15, len: 44, w: 6.5, dir: (t) => 0.55 - t * 0.5, seed: 9 }) +
          feather([[-150, -262], [-60, -290]], { n: 6, len: 34, w: 5, dir: 1.35, seed: 12 }),
        rim
      ) +
      P(line([[-198, 204], [-128, 226], [-60, 236]], 8) + feather([[-190, 196], [-70, 232]], { n: 8, len: 30, w: 5, dir: -1.7, seed: 2 }), COB)
  );
  if (fangs) {
    s += both((k) => {
      const jaw = [[-10, 92], [-96, 96], [-170, 160], [-186, 256], [-156, 344], [-98, 384], [-44, 352], [-16, 268]];
      const fang = [[-112, 352], [-166, 430], [-158, 530], [-72, 604, 1], [-92, 520], [-88, 446], [-54, 380]];
      return (
        P(blob(fang), INK, `stroke="${edge}" stroke-width="5"`) +
        P(line([[-140, 420], [-138, 500], [-92, 580]], 12), PAPER) +
        P(flick([[-118, 402], [-118, 470], [-100, 520]], 7), rim) +
        P(blob(jaw), night ? skin : INK, `stroke="${night ? INK : edge}" stroke-width="${night ? 11 : 6}"`) + (night ? clip(blob(jaw), P(dots([-200, 90, 0, 390], (x, y) => clamp((x + 170) / 150, 0, 0.92), { p: 13 }), INK)) : "") +
        P(
          line([[-104, 112], [-158, 180], [-166, 262], [-142, 328]], 13) +
            feather([[-160, 180], [-164, 270], [-138, 330]], { n: 12, len: 40, w: 6, dir: (t) => 0.3 - t * 0.6, seed: 5 + k }),
          rim
        ) +
        P(feather([[-150, 350], [-96, 380], [-40, 350]], { n: 13, len: 46, w: 7, dir: (t) => 2.1 - t * 0.9, seed: 15 + k }), INK) +
        P(feather([[-22, 250], [-30, 300], [-44, 346]], { n: 5, len: 26, w: 9, dir: 0.5, seed: 8 }), INK)
      );
    });
  }
  /* eyes: one enormous pair, then a scatter of smaller ones */
  s += both(
    () =>
      bugEye(-244, 92, 30) +
      bugEye(-262, -34, 44) +
      bugEye(-196, -158, 36) +
      bugEye(-86, -192, 26) +
      bugEye(-118, 2, 104) +
      /* brow */
      P(blob([[-236, -84, 1], [-150, -136], [-40, -118], [-6, -62, 1], [-70, -92], [-150, -92]]), INK) +
      P(line([[-222, -90], [-146, -130], [-46, -112]], 8), rim)
  );
  s += P(line([[0, -300], [2, -200], [0, -120]], 7), COB);
  return s;
}

/** Fill several overlapping shapes as one body, with light caught along one side. */
function rimlit(ds, { fill = INK, rim = YEL, dx = -7, dy = 5, under = "" } = {}) {
  const id = `r${(uid += 1)}`;
  const all = (col, extra = "") => ds.map((d) => P(d, col, extra)).join("");
  return `<clipPath id="${id}">${ds.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${all(rim)}${under}${G(all(fill), `transform="translate(${dx} ${dy})"`)}</g>`;
}

/** Torch, drawn along +x. The lens is at x = 50. */
const torch = ({ glow = true, lit = true } = {}) =>
  P(blob([[-46, -9, 1], [16, -10, 1], [30, -18, 1], [48, -19, 1], [48, 19, 1], [30, 18, 1], [16, 10, 1], [-46, 9, 1], [-50, 0]]), INK) +
  P(DZ([[-38, -5], [12, -6], [12, -3], [-38, -2]]), COBL) +
  P(DZ([[30, -14], [44, -15], [44, -9], [30, -8]]), COBL) +
  (lit ? P(DZ(ell(49, 0, 5, 19)), glow ? PAPER : COB, `stroke="${INK}" stroke-width="2.5"`) : "");

/** The tester from behind: bun with a pencil in it, torch in one hand, chai in the other. Feet at 0,0, about 480 tall. */
function testerBack({ rim = YEL, rim2 = COBL, aim = -51, w = 9 } = {}) {
  const legL = blob([[-58, -214], [-70, -130], [-66, -60], [-72, -34, 1], [-20, -30, 1], [-14, -90], [2, -168, 1], [16, -214]]);
  const legR = blob([[-6, -214], [2, -168, 1], [30, -104], [46, -36, 1], [98, -44, 1], [84, -110], [66, -170], [56, -214]]);
  const ankL = blob([[-60, -40], [-58, -12], [-32, -12], [-32, -40]]);
  const ankR = blob([[60, -46], [66, -12], [90, -14], [86, -46]]);
  const footL = blob([[-66, -18], [-82, -4], [-72, 8, 1], [-26, 8, 1], [-20, -6], [-30, -18]]);
  const footR = blob([[58, -18], [56, 8, 1], [100, 9, 1], [120, 0], [94, -20]]);
  const body = blob([[-26, -374], [-60, -360], [-82, -318], [-80, -256], [-84, -204], [-76, -180, 1], [66, -176, 1], [74, -202], [70, -262], [74, -316], [62, -358], [26, -374]]);
  const hood = blob([[-46, -352], [-58, -376], [-36, -396], [14, -400], [50, -382], [46, -354], [0, -332]]);
  const head = DZ(ell(10, -424, 36, 43, 0.16));
  const bun = DZ(ell(-10, -470, 25, 21, -0.3));
  const armL = brush([[-58, -346], [-112, -268], [-146, -316]], [48, 38, 23], { k: 14 });
  const handL = DZ(ell(-149, -326, 16, 19));
  const armR = brush([[52, -346], [112, -326], [148, -368]], [50, 40, 25], { k: 14 });
  const handR = DZ(ell(151, -374, 18, 17));
  const wisps =
    flick([[-28, -480], [-46, -494], [-62, -490]], 6) + flick([[6, -486], [22, -498], [36, -494]], 6) + flick([[-22, -396], [-44, -388], [-50, -370]], 7) + flick([[34, -396], [52, -390], [56, -374]], 6);
  const parts = [ankL, ankR, footL, footR, legL, legR, body, hood, head, bun, armL, handL, armR, handR];
  const steam = S("M-158 -396q-11 -15 0 -30t0 -32", PAPER, 4.5) + S("M-140 -400q-9 -13 0 -26t0 -26", PAPER, 3.5);
  const glass =
    P(DZ([[-170, -380], [-128, -380], [-134, -322], [-163, -322]]), YEL, `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) +
    P(DZ([[-168, -378], [-130, -378], [-131, -366], [-167, -366]]), PAPER);
  return (
    glass +
    steam +
    /* pencil through the bun */
    P(DZ([[-64, -486], [-59, -495], [46, -462], [42, -453]]), YEL, `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`) +
    P(DZ([[46, -462], [42, -453], [58, -453]]), PAPER, `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`) +
    P(wisps, INK) +
    at(151, -374, torch(), 1.06, aim) +
    parts.map((d) => P(d, INK, `stroke="${INK}" stroke-width="6"`)).join("") +
    rimlit(parts, { rim, dx: -w, dy: w * 0.45 }) +
    P(
      line([[-70, -338], [-74, -290], [-68, -236]], 6) +
        line([[-66, -196], [-10, -190], [40, -192]], 5) +
        line([[-40, -366], [-4, -346], [34, -364]], 6) +
        line([[-58, -166], [-60, -110], [-58, -60]], 5) +
        line([[-22, -452], [-26, -424], [-18, -402]], 5) +
        line([[-96, -300], [-114, -278], [-132, -298]], 5) +
        line([[10, -160], [30, -112], [48, -62]], 4) +
        line([[-26, -478], [-12, -486], [6, -482]], 4),
      rim2
    )
  );
}

/** Ceiling fan hanging in front of a camera, seen from below. */
function ceilingFan(cam, [x, y, z], { R = 0.62, turn = 0.4, ceil = 4, fill = INK, light = PAPER } = {}) {
  const ring = (r, h, n = 40) => Array.from({ length: n }, (_, i) => cam([x + cos((i / n) * 2 * PI) * r, h, z + sin((i / n) * 2 * PI) * r]));
  const top = cam([x, ceil, z]);
  const hub = cam([x, y, z]);
  let s = "";
  const w = (0.028 * 1000) / hub[2];
  s += P(DZ([[top[0] - w, top[1]], [top[0] + w, top[1]], [hub[0] + w, hub[1]], [hub[0] - w, hub[1]]]), fill);
  s += P(DZ([...ring(0.1, ceil).slice(0, 21), ...ring(0.04, ceil - 0.16).slice(0, 21).reverse()]), fill, `stroke="${fill}" stroke-width="4"`);
  for (let b = 0; b < 3; b += 1) {
    const a = turn + (b * 2 * PI) / 3;
    const u = [cos(a), sin(a)];
    const n = [-sin(a), cos(a)];
    const pt = (r, k, h = 0) => cam([x + u[0] * r + n[0] * k, y + h, z + u[1] * r + n[1] * k]);
    const blade = [pt(0.19, -0.05, 0.02), pt(0.3, -0.085, 0.03), pt(R * 0.97, -0.095, 0.03), pt(R, -0.06, 0.02), pt(R, 0.06, -0.02), pt(R * 0.97, 0.085, -0.03), pt(0.3, 0.075, -0.03), pt(0.19, 0.045, -0.02)];
    s += P(DZ([pt(0.08, -0.022), pt(0.24, -0.022), pt(0.24, 0.022), pt(0.08, 0.022)]), fill, `stroke="${fill}" stroke-width="3"`);
    s += P(DZ(blade), fill, `stroke="${fill}" stroke-width="5" stroke-linejoin="round"`);
    s += P(line([pt(0.29, -0.055, 0.02), pt(0.42, -0.068, 0.02), pt(R * 0.93, -0.07, 0.02)], 7), light);
  }
  s += P(DZ(ring(0.135, y + 0.07)), fill, `stroke="${fill}" stroke-width="4"`) + P(DZ(ring(0.135, y - 0.03)), fill, `stroke="${fill}" stroke-width="4"`);
  s += P(DZ(ring(0.135, y - 0.03)), fill) + P(DZ(ring(0.085, y - 0.05)), light) + P(DZ(ring(0.066, y - 0.055)), fill);
  return s;
}

/** The tester from the front, not looking. Origin at the base of the neck; head about 150 tall. */
function testerShy({ skin = PAPER, shade = COB, coat = INK, rim = PAPER } = {}) {
  let s = "";
  /* hoodie */
  const coatD = blob([[-60, 8], [-140, 40], [-196, 110], [-214, 250, 1], [214, 250, 1], [196, 110], [140, 40], [60, 8], [0, 22]]);
  s += P(coatD, coat, `stroke="${INK}" stroke-width="10"`) + rimlit([coatD], { fill: coat, rim, dx: 0, dy: 11 });
  s += P(blob([[-30, -34, 1], [30, -34, 1], [36, 20], [0, 40], [-36, 20]]), skin, `stroke="${INK}" stroke-width="6"`) + P(blob([[-30, -30, 1], [30, -30, 1], [34, 4], [0, 16], [-32, 4]]), INK);
  s += P(blob([[-74, -2], [-92, 24], [-50, 62], [0, 80], [50, 62], [92, 24], [74, -2], [36, 28], [0, 44], [-36, 28]]), coat, `stroke="${rim}" stroke-width="4"`);
  s += S("M-18 60q-8 50 -2 92M18 60q8 46 0 84", rim, 5);
  /* hair behind, bun, pencil */
  s += P(DZ([[-72, -214], [-66, -230], [74, -190], [68, -175]]), YEL, `stroke="${INK}" stroke-width="6" stroke-linejoin="round"`) + P(DZ([[74, -190], [68, -175], [92, -174]]), PAPER, `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`);
  s += P(DZ(ell(-4, -196, 40, 33, -0.2)), INK, `stroke="${rim}" stroke-width="5"`) + P(line([[-34, -200], [-10, -220], [22, -212]], 6), rim);
  s += P(flick([[26, -210], [50, -232], [74, -230]], 9) + flick([[-30, -216], [-52, -236], [-76, -232]], 9), INK);
  /* face */
  s += P(DZ(ell(-68, -88, 13, 19)) + DZ(ell(68, -88, 13, 19).reverse()), skin, `stroke="${INK}" stroke-width="6"`);
  const face = blob([[-64, -110], [-60, -56], [-36, -20], [0, -8], [36, -20], [60, -56], [64, -110], [44, -160], [0, -172], [-44, -160]]);
  s += P(face, skin, `stroke="${INK}" stroke-width="7"`) + clip(face, P(dots([-70, -180, 70, 0], (x, y) => clamp((abs(x) - 30) / 60 + (y + 40) / 160, 0, 0.7), { p: 9 }), shade));
  s += P(blob([[-68, -84, 1], [-78, -130], [-56, -176], [0, -190], [56, -176], [78, -130], [68, -84, 1], [58, -128], [30, -150], [-6, -146], [-44, -138], [-60, -118]]), INK, `stroke="${rim}" stroke-width="4" stroke-linejoin="round"`);
  s += P(flick([[-64, -100], [-72, -66], [-64, -38]], 9) + flick([[64, -100], [72, -66], [62, -40]], 9), INK);
  /* the smile of somebody with a plan */
  s += P(brush([[-24, -44], [-6, -34], [16, -36], [34, -52]], [3, 7, 7, 4]), INK) + P(flick([[33, -52], [40, -57], [42, -64]], 5, { sharp: true }) + line([[-8, -24], [2, -21], [12, -24]], 4), INK) + P(line([[-6, -64], [2, -58], [10, -64]], 4), INK);
  /* forearms */
  const arm = (k) => [DZ(bone([k * 196, 78], 37, [k * 96, -58], 25))];
  [-1, 1].forEach((k) => {
    const a = arm(k);
    s += a.map((d) => P(d, coat, `stroke="${INK}" stroke-width="9"`)).join("") + rimlit(a, { fill: coat, rim, dx: k * 7, dy: 9 });
    s += P(line([[k * 118, -62], [k * 104, -40], [k * 84, -32]], 5), rim);
  });
  /* hands flat over the eyes, fingers spread just enough to be suspicious */
  [-1, 1].forEach((k) => {
    s += tones([DZ(bone([k * 92, -72], 22, [k * 62, -96], 27))], { light: skin, mid: COBL, dark: shade, v: [k * -4, 26], k: 0.6, line: 8 });
    s += tones([DZ(bone([k * 66, -74], 12, [k * 40, -58], 9))], { light: skin, mid: COBL, dark: shade, v: [0, 14], k: 0.6, line: 7 });
    [0, 1, 2, 3].forEach((i) => {
      const y = -130 + i * 17.5;
      const f = [DZ(bone([k * 62, y + 4], 11.5, [k * (5 + (i === 0 ? 7 : i === 3 ? 5 : 0)), y - 3 + i], 8.6))];
      s += tones(f, { light: skin, mid: COBL, dark: shade, v: [0, 17], k: 0.72, line: 6.5 });
      s += S(D([[k * 36, y - 7], [k * 37, y + 3]]), INK, 2.6);
    });
  });
  return s;
}
