/* The workout behind all three screens: six times 90 s fast, 60 s easy. Every figure on screen is worked out from this. */
const FAST = [372, 375, 378, 381, 384, 390];   // metres covered in each 90 s
const EASY = [150, 148, 147, 147, 144, 144];   // metres covered in each 60 s
const T_FAST = 90, T_EASY = 60;
const clock = (s) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
const pace = (metres, seconds) => clock(seconds / (metres / 1000));
const TOTAL_M = [...FAST, ...EASY].reduce((a, b) => a + b, 0), TOTAL_S = 6 * (T_FAST + T_EASY);

/* Contrast. WCAG formula for the shade; for the sun, light bounced off the glass is added to both colours. */
const ORANGE = "#ff6220";
const lin = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const lum = (hex) => { const [r, g, b] = lin(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const wcag = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const NITS = 2000, LUX = 100000, REFLECT = 0.045;
const VEIL = (LUX * REFLECT) / Math.PI;
const inSun = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (NITS * x + VEIL) / (NITS * y + VEIL); };
const RATIO = {
  white: [wcag("#ffffff", "#000000"), inSun("#ffffff", "#000000")],
  orange: [wcag(ORANGE, "#000000"), inSun(ORANGE, "#000000")],
};

/* Screens are drawn in points, 393 x 852. */
const PW = 393, PH = 852, Q = 3;
function sheet(paint) {
  const c = document.createElement("canvas"); c.width = PW * Q; c.height = PH * Q;
  const g = c.getContext("2d"); g.scale(Q, Q); paint(g); return c;
}
function text(g, s, x, y, size, weight, align, ink, track = 0) {
  g.font = `${weight} ${size}px "Plus Jakarta Sans"`; g.textAlign = align; g.textBaseline = "alphabetic"; g.letterSpacing = `${track * size}px`; g.fillStyle = ink; g.fillText(s, x, y);
}
function statusBar(g, time, ink, battery) {
  g.fillStyle = "#000"; g.beginPath(); g.roundRect(PW / 2 - 62.5, 11, 125, 36, 18); g.fill();
  text(g, time, 66, 35, 17, 700, "center", ink);
  g.fillStyle = ink;
  [5, 7.5, 10, 12.5].forEach((h, i) => { g.beginPath(); g.roundRect(292 + i * 5, 35 - h, 3.4, h, 1); g.fill(); });
  g.strokeStyle = ink; g.globalAlpha = 0.45; g.lineWidth = 1.2; g.beginPath(); g.roundRect(320, 22.4, 25, 12.6, 4); g.stroke(); g.globalAlpha = 1;
  g.beginPath(); g.roundRect(322, 24.4, 21 * battery, 8.6, 2.4); g.fill();
  g.globalAlpha = 0.45; g.fillRect(346.6, 26.8, 1.6, 4); g.globalAlpha = 1;
}
const homeBar = (g, ink) => { g.fillStyle = ink; g.beginPath(); g.roundRect(PW / 2 - 67, 838, 134, 5, 2.5); g.fill(); };
const BOX = { x: 17, y: 64, w: PW - 34, h: 716 };

/** One number, one level. Everything above the level is `over` ink on `ground`; below it, the colours the level brings. */
function counting(value, level, ground, ink, fill, inkOnFill, time, left, right, strokes) {
  return sheet((g) => {
    const y = PH * (1 - level);
    const layer = (bg, fg) => {
      g.fillStyle = bg; g.fillRect(0, 0, PW, PH);
      number(g, value, BOX.x, BOX.y, BOX.w, BOX.h, strokes[0], strokes[1], 17, fg);
      statusBar(g, time, fg, 0.71);
      text(g, left, 24, 816, 21, 800, "left", fg, -0.01); text(g, right, PW - 24, 816, 21, 800, "right", fg, -0.01);
      homeBar(g, fg);
    };
    layer(ground, ink);
    g.save(); g.beginPath(); g.rect(0, y, PW, PH - y); g.clip(); layer(fill, inkOnFill); g.restore();
  });
}
const REP = 4, LEFT_FAST = 38, LEFT_EASY = 7;
const screenFast = () => counting(String(LEFT_FAST), 1 - LEFT_FAST / T_FAST, "#ffffff", "#000000", ORANGE, "#000000", "7:48", `Fast ${REP} of 6`, `${pace(FAST[REP - 1], T_FAST)} /km`, [58, 54]);
const screenEasy = () => counting(String(LEFT_EASY), LEFT_EASY / T_EASY, "#000000", "#ffffff", "#ffffff", "#000000", "7:49", `Easy ${REP} of 6`, `${pace(EASY[REP - 1], T_EASY)} /km`, [112, 98]);
const screenDone = () => sheet((g) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, PW, PH);
  number(g, clock(TOTAL_S), 24, 66, PW - 48, 124, 27, 26, 13, "#000");
  text(g, `${(TOTAL_M / 1000).toFixed(2)} km`, 24, 226, 25, 800, "left", "#000", -0.02);
  text(g, `${pace(TOTAL_M, TOTAL_S)} /km`, PW - 24, 226, 25, 800, "right", "#000", -0.02);
  const top = 246, k = (PH - top) / TOTAL_M; let y = PH;
  for (let i = 0; i < 6; i += 1) {
    const a = FAST[i] * k, b = EASY[i] * k;
    g.fillStyle = ORANGE; g.fillRect(0, y - a, PW, a + 0.4);
    const mid = y - a / 2 - (i === 0 ? 7 : 0);
    text(g, pace(FAST[i], T_FAST), 23, mid + 18.5, 52, 800, "left", "#000", -0.045);
    text(g, `${FAST[i]} m`, PW - 24, mid + 9, 25, 800, "right", "#000", -0.02);
    y -= a;
    g.fillStyle = "#000"; g.fillRect(0, y - b, PW, b + 0.4);
    text(g, `${EASY[i]} m`, PW - 24, y - b / 2 + 5.6, 16, 700, "right", "#fff", -0.01);
    y -= b;
  }
  statusBar(g, "7:55", "#000", 0.7); homeBar(g, "#000");
});
