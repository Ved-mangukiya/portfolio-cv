/**
 * The 1 in pencil, on four sheets that lie on top of each other: what was rubbed out, the narrower and the
 * wider try, the one that wins, and the question in the margin.
 *
 *   node tools/numerals/one.mjs        writes one-a, one-b, one-c and one-d.webp
 *
 * The shapes in one.json are Archivo's own, at four widths and weights. one.py takes them from the font.
 */
import { readFileSync } from "node:fs";
import { spline } from "./lib.mjs";
import { Sheet, extent } from "./pencil.mjs";

const { light, narrow, wide, final } = JSON.parse(readFileSync(new URL("one.json", import.meta.url), "utf8"));

/** Moves a 1 so that its middle stands where the others have theirs. */
const centred = (path) => 364 - (extent(path)[0] + extent(path)[1]) / 2;

/* ---------- a: guide lines, and an idea that was rubbed out ---------- */
const first = new Sheet(5);
first.outline(light, { dx: centred(light) - 34, dy: 4, p: 0.62, width: 2.6, passes: 2, spread: 6 });
first.hatch(300, 120, 380, 640, { gap: 16, p: 0.4, width: 5 });
first.erase([[250, 60], [390, 260], [280, 480], [430, 690]], 190, 0.3);
first.erase([[150, 640], [540, 610]], 90, 0.36);
first.smudge(0.55, 13, 20, 7);
first.stroke([[-54, 703], [330, 699], [726, 702]], { p: 0.5, width: 2, wobble: 1.4, taperOut: 0.1 });
first.stroke([[-20, 697], [690, 698]], { p: 0.32, width: 1.9 });
first.stroke([[-44, 9], [360, 12], [706, 8]], { p: 0.46, width: 1.9, taperOut: 0.2 });
first.stroke([[367, -66], [362, 300], [366, 772]], { p: 0.4, width: 1.9, wobble: 2.2 });
await first.save("one-a", 0.95);

/* ---------- b: narrower, wider. Both real ends of the font's width axis ---------- */
const tries = new Sheet(12);
tries.outline(narrow, { dx: centred(narrow) + 6, p: 0.62, width: 2.4, passes: 2, spread: 6, wobble: 2.4 });
tries.outline(wide, { dx: centred(wide) - 4, p: 0.56, width: 2.3, passes: 2, spread: 7, wobble: 2.6 });
await tries.save("one-b", 0.9);

/* ---------- c: the one that wins, gone over again and again ---------- */
const winner = new Sheet(29);
winner.outline(final, { p: 0.5, width: 2.4, passes: 3, spread: 11, taperOut: 0.24, wobble: 2.8, skip: 0.1 });
winner.outline(final, { p: 0.72, width: 2.7, passes: 2, spread: 5.5, taperOut: 0.18, wobble: 2.2, skip: 0.08 });
winner.outline(final, { p: 0.9, width: 3, passes: 1, spread: 3, taperOut: 0.3, skip: 0.5 });
winner.hatch(274, 262, 460, 560, { gap: 15, p: 0.3, width: 3.6, angle: -56 });
winner.hatch(384, 60, 462, 640, { gap: 10, p: 0.42, width: 3.8, angle: -57 });
winner.hatch(300, 560, 616, 694, { gap: 12, p: 0.36, width: 3.8, angle: -55 });
await winner.save("one-c", 0.93);

/* ---------- d: the question mark, and three small ones that ask it again ---------- */
const doubt = new Sheet(43);
const hook = [[560, 152], [566, 108], [602, 74], [652, 72], [688, 104], [688, 150], [660, 186], [634, 214], [625, 246], [626, 280]];
const moved = (dx, dy, s) => hook.map(([x, y]) => [625 + (x - 625) * s + dx, 180 + (y - 180) * s + dy]);
doubt.stroke(spline(moved(0, 0, 1), 8), { p: 0.8, width: 3.6, taperOut: 0.16, wobble: 2.4 });
doubt.stroke(spline(moved(7, -5, 1.03), 8), { p: 0.62, width: 3, wobble: 4, taperOut: 0.24 });
doubt.stroke(spline(moved(-5, 4, 0.98).slice(2), 8), { p: 0.7, width: 3, wobble: 4, taperOut: 0.2 });
const dot = [[617, 322], [629, 312], [639, 321], [630, 332], [618, 326], [626, 317], [635, 323], [627, 329], [621, 322], [629, 319], [631, 325]];
doubt.stroke(spline(dot, 8), { p: 0.95, width: 5, wobble: 0.8, taperIn: 0.01, taperOut: 0.05 });

/** A thumbnail of a 1: stem, flag, and a foot if it gets one. */
const small = (x, y, foot, flag) => {
  const at = (points) => points.map(([u, v]) => [x + u * 0.72, y + v * 0.72]);
  doubt.stroke(at([[0, 0], [0, 100]]), { p: 0.72, width: 2.4, over: 4, wobble: 1 });
  doubt.stroke(at([[1, 0], [-34, flag]]), { p: 0.66, width: 2.2, over: 3, wobble: 1 });
  if (!foot) return;
  doubt.stroke(at([[-foot, 100], [foot, 101]]), { p: 0.7, width: 2.4, over: 4, wobble: 1 });
  doubt.stroke(at([[-foot + 4, 103], [foot, 102]]), { p: 0.4, width: 2, over: 2, wobble: 1 });
};
small(548, 420, 0, 26);
small(618, 421, 30, 20);
small(694, 419, 38, 34);
// No foot: no.
doubt.stroke([[508, 498], [588, 414]], { p: 0.8, width: 2.8, wobble: 2.4 });
doubt.stroke([[514, 416], [584, 496]], { p: 0.74, width: 2.6, wobble: 2.4 });
await doubt.save("one-d", 0.95);
