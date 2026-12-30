/* What is painted on the track. Sheets are measured in metres: [left, first edge, width, height]. */
function stencil(box, M, draw) {
  const c = document.createElement("canvas"); c.width = Math.round(box[2] * M); c.height = Math.round(box[3] * M);
  const g = c.getContext("2d"); g.scale(M, M); g.fillStyle = "#fff"; draw(g); return { sheet: c, box };
}
/** Letters by their real size on the ground: cap height and total length in metres. */
function letters(g, s, x, y, cap, length, weight = 800, align = "left", gap = 0) {
  g.save(); g.font = `${weight} 100px "Plus Jakarta Sans"`; g.textBaseline = "alphabetic"; g.letterSpacing = "1px"; g.wordSpacing = `${gap}px`;
  const w = g.measureText(s).width - 1, k = length ? length / w : cap / 71;
  g.translate(x - (align === "right" ? w * k : 0), y); g.scale(k, cap / 71); g.fillText(s, 0, 0); g.restore();
  return w * k;
}
const floorPaint = () => stencil([-5, 0.36, 6.4, 2.4], 740, (g) => {
  g.translate(5, -0.36);
  // painted tall, like the letters on a road, so they read right from where you stand
  const run = (s, from, to, b, cap) => { const a = along(from, b); letters(g, s, a, b, cap, along(to, b) - a, 800, "left", 26); };
  run("ONE NUMBER UNTIL YOU STOP.", 66, 1512, 1.16, 0.53);
  run("TADKO", 66, 372, 2.02, 0.28);
});
const wallPaint = () => stencil([-5.6, 1.75, 4.6, 1.1], 700, (g) => {
  g.translate(5.6, 0);
  const left = along(80, -BANK.d), up = (z) => 2.85 - z, cap = 0.066, r = (v) => `${v < 10 ? v.toFixed(1) : Math.round(v)}:1`;
  const shade = left + 1.3, sun = left + 1.95, rows = [2.244, 2.137, 2.03];
  letters(g, "SHADE", shade, up(rows[0]), cap * 0.72, 0, 800, "right"); letters(g, "FULL SUN", sun, up(rows[0]), cap * 0.72, 0, 800, "right");
  [["BLACK ON WHITE", RATIO.white], ["BLACK ON ORANGE", RATIO.orange]].forEach(([name, v], i) => {
    const y = up(rows[i + 1]);
    letters(g, name, left, y, cap); letters(g, r(v[0]), shade, y, cap, 0, 800, "right"); letters(g, r(v[1]), sun, y, cap, 0, 800, "right");
  });
});
