/**
 * A photograph as a television shows it.
 * The picture is first sampled down to a few hundred points per line, then every line is drawn as a beam:
 * bright lines are fat, dark lines are thin, and red and blue land a hair to either side of green.
 */
const PIX = {
  rain: [".....###.....", "...#######...", "..#########..", ".###########.", "#############", ".###########.", ".............", "..#...#...#..", ".#...#...#...", ".............", "...#...#...#.", "..#...#...#.."],
  cloud: [".....###.....", "...#######...", "..#########..", ".###########.", "#############", "#############", ".###########."],
  sun: ["......#......", ".#....#....#.", "..#.......#..", "....#####....", "...#######...", "...#######...", "##.#######.##", "...#######...", "...#######...", "....#####....", "..#.......#..", ".#....#....#.", "......#......"],
};
const TUBE = [
  [0, [2, 30, 86]],
  [0.3, [8, 82, 178]],
  [0.58, [72, 164, 236]],
  [0.8, [178, 230, 253]],
  [1, [246, 254, 255]],
];

/** w, h in board px. crop: [x, y, w, h] of the photo in fractions. icons: [name, x, y, cell, colour] in board px. */
function crt(img, { w, h, crop, pitch = 4, dot = 2.4, ss = 2, icons = [], shade = () => 1, tear = [] }) {
  const cols = Math.round(w / dot);
  const rows = Math.round(h / pitch);
  const low = document.createElement("canvas");
  low.width = cols;
  low.height = rows;
  const l = low.getContext("2d", { willReadFrequently: true });
  l.imageSmoothingQuality = "high";
  const [cx, cy, cw, ch] = crop;
  l.drawImage(img, cx * img.naturalWidth, cy * img.naturalHeight, cw * img.naturalWidth, ch * img.naturalHeight, 0, 0, cols, rows);
  const px = l.getImageData(0, 0, cols, rows);
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < cols * rows; i += 1) {
    const j = i * 4;
    let t = (px.data[j] * 0.45 + px.data[j + 1] * 0.4 + px.data[j + 2] * 0.15) / 255;
    t = Math.min(1, Math.max(0, (t - 0.2) * 1.42)) ** 1.08;
    t = t * shade(((i % cols) / cols) * w, Math.floor(i / cols) * pitch) + (rand() - 0.5) * 0.05;
    t = Math.min(1, Math.max(0, t));
    let k = 0;
    while (k < TUBE.length - 2 && t > TUBE[k + 1][0]) k += 1;
    const f = (t - TUBE[k][0]) / (TUBE[k + 1][0] - TUBE[k][0]);
    for (let c = 0; c < 3; c += 1) px.data[j + c] = TUBE[k][1][c] + (TUBE[k + 1][1][c] - TUBE[k][1][c]) * f;
  }
  l.putImageData(px, 0, 0);
  icons.forEach(([name, x, y, cell, fill]) => {
    PIX[name].forEach((row, r) =>
      [...row].forEach((on, q) => {
        if (on !== "#") return;
        const X0 = Math.round((x + q * cell) / dot);
        const X1 = Math.round((x + (q + 1) * cell) / dot);
        const Y0 = Math.round((y + r * cell) / pitch);
        const Y1 = Math.round((y + (r + 1) * cell) / pitch);
        l.fillStyle = "rgba(4,24,92,.55)";
        l.fillRect(X0 + 2, Y0 + 1, X1 - X0, Y1 - Y0);
      })
    );
    PIX[name].forEach((row, r) =>
      [...row].forEach((on, q) => {
        if (on !== "#") return;
        const X0 = Math.round((x + q * cell) / dot);
        const X1 = Math.round((x + (q + 1) * cell) / dot);
        const Y0 = Math.round((y + r * cell) / pitch);
        const Y1 = Math.round((y + (r + 1) * cell) / pitch);
        l.fillStyle = fill;
        l.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      })
    );
  });
  const S = l.getImageData(0, 0, cols, rows).data;
  const W = Math.round(w * ss);
  const H = Math.round(h * ss);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const out = g.createImageData(W, H);
  const O = out.data;
  const at = (row, u, ch2) => {
    const x = Math.min(cols - 1.001, Math.max(0, u));
    const a = x | 0;
    const f = x - a;
    const r = Math.min(rows - 1, Math.max(0, row)) * cols;
    return S[(r + a) * 4 + ch2] * (1 - f) + S[(r + a + 1) * 4 + ch2] * f;
  };
  const off = [0.55, 0, -0.55];
  const gap = [4, 52, 124];
  for (let Y = 0; Y < H; Y += 1) {
    const v = Y / (ss * pitch) - 0.5;
    const r0 = Math.floor(v);
    const f = v - r0;
    const slip = tear.reduce((s, [a, b, d]) => (Y / ss > a && Y / ss < b ? s + d * Math.sin(((Y / ss - a) / (b - a)) * Math.PI) : s), 0) / dot;
    for (let X = 0; X < W; X += 1) {
      const u = X / (ss * dot) - 0.5 + slip;
      const j = (Y * W + X) * 4;
      const phos = 1 + 0.07 * Math.cos((X / (ss * 1.5)) * Math.PI);
      for (let ch2 = 0; ch2 < 3; ch2 += 1) {
        const a = at(r0, u + off[ch2], ch2);
        const b = at(r0 + 1, u + off[ch2], ch2);
        const sa = 0.24 + 0.2 * (a / 255);
        const sb = 0.24 + 0.2 * (b / 255);
        const ga = Math.exp((-f * f) / (2 * sa * sa));
        const gb = Math.exp((-(1 - f) * (1 - f)) / (2 * sb * sb));
        const lit = a * ga + b * gb;
        O[j + ch2] = Math.min(255, (lit + gap[ch2] * Math.max(0, 1 - ga - gb) * 0.9) * 1.06 * phos);
      }
      O[j + 3] = 255;
    }
  }
  g.putImageData(out, 0, 0);
  return c;
}
