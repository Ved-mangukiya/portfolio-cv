/**
 * The 5 as a parcel: board cut to the numeral, wrapped in kraft paper, tied with cotton string, with an empty
 * label. Seen straight from above with one lamp up on the left; its right and lower sides show a little.
 *
 *   node tools/numerals/five.mjs          writes five.webp (takes about 20 seconds)
 *   node tools/numerals/five.mjs --open   writes the same parcel in parts, for the scene where it is opened:
 *                                         five-top.webp, the paper without string and label,
 *                                         five-back.webp, the inner side of that paper, and
 *                                         five-tray.webp, the box under it with its sides, its shadow and its inside
 *
 * The 5 comes from src/components/acts/process/shapes.js. Paper, creases and string are a height field that is
 * lit pixel by pixel; the words on the label belong to the page, not to the picture.
 */
import { FIVE } from "../../src/components/acts/process/shapes.js";
import { blur, clamp, distance, mix, noise, polygon, rng, sampler, segments, smooth, spline, write } from "./lib.mjs";

const VIEW = { x0: -60, y0: -75, w: 790, h: 900 };
const K = 1.7;
const W = Math.round(VIEW.w * K);
const H = Math.round(VIEW.h * K);
const DEPTH = [13, 30]; // how far the sides show, to the right and down
const OPEN = process.argv.includes("--open");

const px = (x) => (x - VIEW.x0) * K;
const py = (y) => (y - VIEW.y0) * K;
const [n1, n2, n3, n4] = [noise(5), noise(15), noise(25), noise(35)];
const r = rng(77);

/* ---------- The board. Paper cannot follow a sharp corner: grow a little, then soften. ---------- */
const edgeOf5 = polygon(FIVE, 40);
const exact = distance(edgeOf5, { x0: VIEW.x0, y0: VIEW.y0, W, H, K });
const round = blur(blur(exact, W, H, Math.round(5 * K)), W, H, Math.round(4 * K));
const outside = round.map((v, i) => mix(exact[i], v, 0.8) - 5);
const far = sampler(outside, W, H);
/** How deep a point lies inside the parcel's top. Negative outside. */
const inTop = (x, y) => -far(px(x), py(y));

/* ---------- Creases: straight and sharp, and most of them at corners and edges ---------- */
const folds = [];
const fold = (x, y, angle, height, length, fall) => {
  const a = (angle * Math.PI) / 180;
  folds.push({ x, y, ux: Math.cos(a), uy: Math.sin(a), height, length, fall });
};
for (const [x, y] of [[98, 12], [574, 12], [574, 182], [247, 182], [239, 286], [69, 397], [227, 419], [39, 478], [215, 478]]) {
  for (let i = 0; i < 4; i += 1) fold(x, y, r() * 360, r.range(1.6, 4.2) * r.sign(), r.range(60, 190), r.range(9, 26));
}
const somewhere = () => edgeOf5[(r() * edgeOf5.length) | 0];
for (let i = 0; i < 54; i += 1) {
  const [x, y] = somewhere();
  fold(x + r.gauss() * 14, y + r.gauss() * 14, r() * 360, r.range(0.9, 2.7) * r.sign(), r.range(36, 130), r.range(7, 20));
}
for (let i = 0; i < 26; i += 1) {
  const [x, y] = somewhere();
  fold(mix(x, 330, r() * 0.35), mix(y, 350, r() * 0.3), r() * 360, r.range(0.9, 2.4) * r.sign(), r.range(90, 260), r.range(22, 60));
}
const crease = (x, y) => {
  let h = 0;
  for (const f of folds) {
    const dx = x - f.x, dy = y - f.y;
    const t = dx * f.ux + dy * f.uy;
    const d = Math.abs(-dx * f.uy + dy * f.ux);
    if (Math.abs(t) > f.length || d > f.fall * 2.4) continue;
    h += f.height * Math.exp(-d / f.fall) * (1 - (t / f.length) ** 2);
  }
  return h;
};

/* ---------- Pleats: paper that goes round a curve has to be folded, a small step every few millimetres ---------- */
const pleats = [];
let next = 20;
for (const row of segments(FIVE, 40)) {
  if (row.length < 5) {
    next = 16; // a straight side needs none
    continue;
  }
  for (let i = 1; i < row.length; i += 1) {
    const [ax, ay] = row[i - 1];
    const [bx, by] = row[i];
    const l = Math.hypot(bx - ax, by - ay);
    next -= l;
    if (next > 0) continue;
    next = r.range(17, 40);
    let [nx, ny] = [-(by - ay) / l, (bx - ax) / l];
    if (exact[Math.round(py((ay + by) / 2 + ny * 6)) * W + Math.round(px((ax + bx) / 2 + nx * 6))] > 0) [nx, ny] = [-nx, -ny];
    const a = r.gauss() * 0.26;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    pleats.push({
      x: bx - nx * 6, y: by - ny * 6, ux: nx * c - ny * s, uy: nx * s + ny * c,
      length: r.range(26, 84), height: r.range(1.3, 3.1), side: r.sign(), width: r.range(6, 15),
    });
  }
}
const pleat = (x, y) => {
  let h = 0;
  for (const f of pleats) {
    const dx = x - f.x, dy = y - f.y;
    const t = dx * f.ux + dy * f.uy;
    if (t < -14 || t > f.length) continue;
    const d = (-dx * f.uy + dy * f.ux) * f.side;
    if (d < -0.8 || d > f.width * 3) continue;
    h += f.height * (1 - Math.max(0, t) / f.length) * smooth(-0.8, 0.5, d) * Math.exp(-Math.max(0, d) / f.width);
  }
  return h;
};

/* ---------- The two open ends, folded to a point like the end of any parcel ---------- */
const FLAPS = [
  [[588, 2], [530, 97], [588, 192]],
  [[28, 470], [127, 560], [226, 470]],
];
const toLine = (x, y, a, b) => {
  const ex = b[0] - a[0], ey = b[1] - a[1];
  const t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey));
  return Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t);
};
const onFlap = (x, y, flap) => {
  const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const a = side(flap[0], flap[1]), b = side(flap[1], flap[2]), c = side(flap[2], flap[0]);
  return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0);
};

/* ---------- The label. Negative inside. ---------- */
const LABEL = { x: 268, y: 34, w: 286, h: 122, turn: -0.026 };
const label = (x, y) => {
  if (OPEN) return 1e3;
  const dx = x - (LABEL.x + LABEL.w / 2), dy = y - (LABEL.y + LABEL.h / 2);
  const c = Math.cos(-LABEL.turn), s = Math.sin(-LABEL.turn);
  return Math.max(Math.abs(dx * c - dy * s) - LABEL.w / 2, Math.abs(dx * s + dy * c) - LABEL.h / 2);
};

/* ---------- All of the paper as heights ---------- */
const RIM = 8;
const height = new Float32Array(W * H);
for (let j = 0; j < H; j += 1) {
  for (let i = 0; i < W; i += 1) {
    const o = j * W + i;
    const d = -outside[o];
    if (d < -3) continue;
    const x = VIEW.x0 + i / K, y = VIEW.y0 + j / K;
    const e = clamp(d / RIM);
    let h =
      Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)) * RIM +
      (crease(x, y) + pleat(x, y)) * smooth(-2, 6, d) +
      (n1(x * 0.011, y * 0.011) - 0.5) * 7 * e +
      (n2(x * 0.05, y * 0.05) - 0.5) * 0.9 * e;
    const free = label(x, y) > 0;
    for (const flap of FLAPS) {
      if (free && onFlap(x, y, flap)) h -= 3.2 * smooth(0, 1.6, Math.min(toLine(x, y, flap[0], flap[1]), toLine(x, y, flap[1], flap[2])));
    }
    height[o] = h;
  }
}
const at = sampler(blur(height, W, H, 1), W, H);

/* ---------- The string: once down, once across, and a bow where they meet ---------- */
const [KX, KY] = [178, 338];
const THICK = 4.6;
const walk = (x, y, dx, dy) => {
  while (inTop(x, y) > 0.5) [x, y] = [x + dx, y + dy];
  return [x, y];
};
const bottom = walk(KX - 2, 600, 0, 1);
const right = walk(480, KY + 2, 1, 0);
const down = [walk(KX, 100, 0, -1), [KX + 1, 140], [KX, KY], [KX - 2, 560], bottom];
const across = [walk(KX, KY - 3, -1, 0), [KX, KY], [420, KY + 2], right];
const overTheEdge = ([x, y]) => [[x, y], [x + DEPTH[0], y + DEPTH[1]]];
const bow = [
  [[0, 0], [-40, -52], [-88, -62], [-98, -26], [-56, -4], [0, 0]],
  [[0, 0], [46, -48], [100, -50], [104, -14], [56, 2], [0, 0]],
  [[0, 0], [-20, 24], [-30, 46], [-52, 60]],
  [[0, 0], [20, 26], [46, 40], [56, 64]],
].map((points) => points.map(([x, y]) => [KX + x, KY + y]));

/** z says which one lies on top. */
const ropes = OPEN ? [] : [
  { line: spline(down, 14), r: THICK, z: 0 },
  { line: spline(across, 14), r: THICK, z: 1 },
  { line: overTheEdge(bottom), r: THICK, z: 0, side: true },
  { line: overTheEdge(right), r: THICK, z: 0, side: true },
  ...bow.map((points, i) => ({ line: spline(points, 14), r: THICK * 0.94, z: 2 + i * 0.1 })),
];
for (const rope of ropes) {
  let way = 0;
  rope.way = rope.line.map(([x, y], i) => (i ? (way += Math.hypot(x - rope.line[i - 1][0], y - rope.line[i - 1][1])) : 0));
  const [xs, ys] = [rope.line.map((p) => p[0]), rope.line.map((p) => p[1])];
  rope.box = [Math.min(...xs) - 40, Math.min(...ys) - 40, Math.max(...xs) + 40, Math.max(...ys) + 40];
}
/** The nearest point of a rope: how far, on which side, how far along, and in which direction it runs there. */
const near = (rope, x, y) => {
  const { line, way, box } = rope;
  if (x < box[0] || y < box[1] || x > box[2] || y > box[3]) return null;
  const hit = { d: 1e9, side: 0, way: 0, tx: 0, ty: 0 };
  for (let i = 1; i < line.length; i += 1) {
    const ax = line[i - 1][0], ay = line[i - 1][1];
    const ex = line[i][0] - ax, ey = line[i][1] - ay;
    const ll = ex * ex + ey * ey || 1;
    const t = clamp(((x - ax) * ex + (y - ay) * ey) / ll);
    const dx = x - ax - ex * t, dy = y - ay - ey * t;
    const d = dx * dx + dy * dy;
    if (d >= hit.d) continue;
    const l = Math.sqrt(ll);
    hit.d = d;
    hit.tx = ex / l;
    hit.ty = ey / l;
    hit.side = dx * -hit.ty + dy * hit.tx;
    hit.way = mix(way[i - 1], way[i], t);
  }
  hit.d = Math.sqrt(hit.d);
  return hit;
};

/* ---------- Light ---------- */
const lamp = (() => {
  const v = [-0.52, -0.6, 0.61];
  return v.map((c) => c / Math.hypot(...v));
})();
const facing = (nx, ny, nz) => clamp(nx * lamp[0] + ny * lamp[1] + nz * lamp[2]);
const linear = (rgb) => rgb.map((v) => (v / 255) ** 2.2);
const [KRAFT, SIDE, COTTON, WHITE, SHADOW] = [[193, 164, 122], [148, 121, 85], [236, 226, 205], [240, 236, 226], [26, 20, 12]].map(linear);
const fibre = (x, y) =>
  1 + (n3(x * 0.22, y * 0.95) - 0.5) * 0.06 + (n4(x * 1.2, y * 1.2) - 0.5) * 0.12 + (n1(x * 0.03, y * 0.03) - 0.5) * 0.07 - 0.12 * smooth(0.93, 0.99, n2(x * 0.7, y * 0.75));

/** The shadow on the desk: dark and hard at the parcel, longer and softer away from the lamp. */
const onDesk = (x, y, d) => {
  let dark = 0;
  for (let k = 0; k < 9; k += 1) {
    const t = k / 8;
    const soft = 3 + t * 26;
    const off = 10 + t * 40;
    dark = Math.max(dark, smooth(soft, -soft, -inTop(x - DEPTH[0] * 0.9 - off * 0.72, y - DEPTH[1] * 0.9 - off * 0.7)) * mix(0.5, 0.12, t));
  }
  if (d >= 0) return dark;
  // The string bridges the gaps in the 5 and drops its shadow there too.
  for (const rope of ropes.slice(0, 2)) {
    const n = near(rope, x - DEPTH[0] - 17, y - DEPTH[1] - 13);
    if (n && n.way > 20 && n.way < rope.way[rope.way.length - 1] - 20) dark = Math.max(dark, 0.26 * smooth(10, 1, n.d));
  }
  return dark;
};

/** The sides of the parcel, or null where they do not show. */
const onSide = (x, y) => {
  for (let t = 0; t <= 1.0001; t += 1 / 28) {
    const bx = x - DEPTH[0] * t, by = y - DEPTH[1] * t;
    if (inTop(bx, by) <= 0) continue;
    const gx = far(px(bx) + 2, py(by)) - far(px(bx) - 2, py(by));
    const gy = far(px(bx), py(by) + 2) - far(px(bx), py(by) - 2);
    const l = Math.hypot(gx, gy) || 1;
    const [nx, ny] = [gx / l, gy / l];
    const folded = crease(bx, by) + pleat(bx + (-gx / l) * 5, by + (-gy / l) * 5) * 2.4;
    const room = 0.36 + 0.3 * clamp(nx * 0.35 + 0.2) + 0.1 * clamp(ny);
    const ridge = 1 + clamp((n2(bx * 0.09 + by * 0.09, 3) - 0.5) * 0.5 + folded * 0.03, -0.25, 0.25);
    const light = room * mix(1.02, 0.55, t ** 0.8) * ridge * fibre(bx + t * 30, by);
    return SIDE.map((c) => mix(c * 0.5, c * light * 1.5, smooth(1.02, 0.93, t)));
  }
  return null;
};

/** The paper on top, with the label, the flaps and what the string does to it. */
const onTop = (x, y, i, j, d) => {
  const gx = (at(i + 1.5, j + 0.5) - at(i - 0.5, j + 0.5)) * 0.5 * K;
  const gy = (at(i + 0.5, j + 1.5) - at(i + 0.5, j - 0.5)) * 0.5 * K;
  const l = Math.hypot(gx, gy, 1);
  const [nx, ny, nz] = [-gx / l, -gy / l, 1 / l];
  let paper = KRAFT.map((c) => c * fibre(x, y));
  let light = (0.3 + 1.12 * facing(nx, ny, nz)) * mix(1.09, 0.93, clamp((x + y) / 1300));
  light *= mix(0.8, 1, smooth(0, 9, d));
  const away = label(x, y);
  if (away < 0) {
    paper = WHITE.map((c) => c * (1 + (n4(x * 0.8, y * 0.8) - 0.5) * 0.03));
    light = mix(light, 0.3 + 1.12 * facing(nx * 0.35, ny * 0.35, nz), 0.75);
  } else if (away < 7) {
    light *= 1 - 0.34 * smooth(4, -1, label(x - 2.4, y - 2.6));
  }
  if (away > 0) {
    for (const flap of FLAPS) {
      for (const k of [0, 1]) {
        const e = toLine(x, y, flap[k], flap[k + 1]);
        if (e < 6) light *= onFlap(x, y, flap) ? 1 - 0.26 * smooth(5.5, 0, e) : 1 + 0.1 * smooth(1.8, 0, e);
      }
    }
  }
  let dark = 0;
  for (const rope of ropes) {
    if (rope.side) continue;
    const shadow = near(rope, x - 3.4, y - 4.2);
    if (shadow) dark = Math.max(dark, 0.5 * smooth(rope.r + 3.4, rope.r - 2.4, shadow.d));
    const dent = near(rope, x, y);
    if (dent) dark = Math.max(dark, 0.22 * smooth(rope.r + 9, rope.r, dent.d));
  }
  light *= 1 - dark;
  return paper.map((c) => c * light);
};

/** The string itself, twisted from plies. */
const onString = (x, y) => {
  let hit = null;
  for (const rope of ropes) {
    const n = near(rope, x, y);
    if (n && n.d < rope.r + 0.5 / K && (!hit || rope.z >= hit.rope.z)) hit = { ...n, rope };
  }
  if (!hit) return null;
  const { rope, side, way, tx, ty, d } = hit;
  const u = clamp(side / rope.r, -1, 1);
  const up = Math.sqrt(1 - u * u);
  const phase = ((way + u * 3.4) / 6.4) % 1;
  const ply = Math.sin((phase < 0 ? phase + 1 : phase) * Math.PI);
  const light = (0.26 + 1.1 * facing(-ty * u, tx * u, up)) * (rope.side ? 0.5 : 1) * mix(0.56, 1.06, ply) * mix(0.7, 1, up);
  return { color: COTTON.map((c) => c * light), cover: clamp((rope.r - d) * K + 0.5) };
};

/** Looking into the open box: the cut edge of the board, the near walls in the shade, and the floor where the lamp reaches it. */
const INSIDE = [34, 74];
const BOARD = [206, 176, 131].map((v) => (v / 255) ** 2.2);
const inBox = (x, y, d) => {
  if (d < 6.5) {
    const flute = 0.8 + 0.2 * Math.sin((x + y) * 0.9 + n2(x * 0.1, y * 0.1) * 3);
    return BOARD.map((c) => c * mix(0.72, 1.02, smooth(0.4, 3, d)) * mix(1, 0.55, smooth(5, 6.5, d)) * flute);
  }
  for (let t = 0.02; t <= 1.0001; t += 1 / 40) {
    if (inTop(x - INSIDE[0] * t, y - INSIDE[1] * t) > 6) continue;
    const light = mix(0.3, 0.1, t ** 0.7) * fibre(x * 0.7, y + t * 60);
    return KRAFT.map((c) => c * light);
  }
  // How far this spot of the floor lies from the wall that keeps the lamp off it.
  let free = 0;
  while (free < 1 && inTop(x - INSIDE[0] - 70 * free, y - INSIDE[1] - 80 * free) > 6) free += 0.05;
  return KRAFT.map((c) => c * mix(0.09, 0.34, smooth(0, 1, free)) * fibre(x, y));
};

const rgba = Buffer.alloc(W * H * 4);
const save = (to, o, color, alpha) => to.set([...color.map((c) => clamp(c) ** (1 / 2.2) * 255), clamp(alpha) * 255], o * 4);
if (OPEN) {
  const paper = Buffer.alloc(W * H * 4);
  for (let j = 0; j < H; j += 1) {
    for (let i = 0; i < W; i += 1) {
      const x = VIEW.x0 + (i + 0.5) / K;
      const y = VIEW.y0 + (j + 0.5) / K;
      const d = inTop(x, y);
      const cover = clamp(d * K + 0.5);
      if (cover) save(paper, j * W + i, onTop(x, y, i, j, d), cover);
      let [color, alpha] = [SHADOW, onDesk(x, y, d)];
      const side = d < 0.5 && onSide(x, y);
      if (side) [color, alpha] = [side, 1];
      if (cover) {
        const inner = inBox(x, y, d);
        const share = alpha > 0.98 ? cover : cover / Math.max(cover, alpha, 0.001);
        color = color.map((c, k) => mix(alpha > 0 ? c : 0, inner[k], share));
        alpha = Math.max(alpha, cover);
      }
      save(rgba, j * W + i, color, alpha);
    }
  }
  await write("five-top", paper, W, H, { quality: 78, alphaQuality: 80 });
  // The other side of the same paper: smooth, a little paler, with the creases pressed through.
  for (let j = 0; j < H; j += 1) {
    for (let i = 0; i < W; i += 1) {
      const o = j * W + i;
      if (!paper[o * 4 + 3]) continue;
      const x = VIEW.x0 + (i + 0.5) / K;
      const y = VIEW.y0 + (j + 0.5) / K;
      const pressed = clamp(1 - crease(x, y) * 0.02, 0.86, 1.08);
      save(paper, o, KRAFT.map((c) => c * 1.12 * pressed * fibre(x * 1.1, y * 1.1)), paper[o * 4 + 3] / 255);
    }
  }
  await write("five-back", paper, W, H, { quality: 70, alphaQuality: 80 });
  await write("five-tray", rgba, W, H, { quality: 78, alphaQuality: 80 });
  process.exit();
}
for (let j = 0; j < H; j += 1) {
  for (let i = 0; i < W; i += 1) {
    const x = VIEW.x0 + (i + 0.5) / K;
    const y = VIEW.y0 + (j + 0.5) / K;
    const d = inTop(x, y);
    let color = SHADOW;
    let alpha = onDesk(x, y, d);
    const side = d < 0.5 && onSide(x, y);
    if (side) [color, alpha] = [side, 1];
    if (d > -0.5) {
      const cover = clamp(d * K + 0.5);
      const top = onTop(x, y, i, j, d);
      const share = alpha > 0.98 ? cover : cover / Math.max(cover, alpha, 0.001);
      color = color.map((c, k) => mix(alpha > 0 ? c : 0, top[k], share));
      alpha = Math.max(alpha, cover);
    }
    const string = onString(x, y);
    if (string) {
      color = color.map((c, k) => mix(c, string.color[k], string.cover));
      alpha = Math.max(alpha, string.cover);
    }
    save(rgba, j * W + i, color, alpha);
  }
}
await write("five", rgba, W, H, { quality: 80, alphaQuality: 80 });
