import { clamp } from "../../stage/craft";
import { mix, span } from "../../../stage/scrub";

/**
 * The cotton string of the parcel, drawn as it comes undone. Lengths are the font units of shapes.js. The canvas is larger
 * than the parcel, so the string has room to leave. The ways of the string are those of tools/numerals/five.mjs, so the
 * drawing can take over from the picture.
 */
const ROOM = { x: -215, y: -205, w: 1100, h: 1160 };
const R = 4.7;
const [KX, KY] = [178, 338];
const DOWN = [[178, 6], [179, 140], [178, 338], [176, 560], [175, 690], [188, 722]];
const ACROSS = [[66, 335], [178, 338], [420, 340], [604, 340], [617, 371]];
const BOW = [
  [[0, 0], [-40, -52], [-88, -62], [-98, -26], [-56, -4], [0, 0]],
  [[0, 0], [46, -48], [100, -50], [104, -14], [56, 2], [0, 0]],
  [[0, 0], [-20, 24], [-30, 46], [-52, 60]],
  [[0, 0], [20, 26], [46, 40], [56, 64]],
];

/** A smooth line through the points, about one step every few units. */
function spline(points) {
  const line = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    const n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 12));
    for (let s = 0; s < n; s += 1) {
      const t = s / n;
      const f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      line.push([f(0), f(1)]);
    }
  }
  line.push(points.at(-1));
  return line;
}

function trace(ctx, line, dx = 0, dy = 0) {
  ctx.beginPath();
  line.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x + dx, y + dy));
  ctx.stroke();
}

/** Twisted from plies: a short dark stroke across it every few units. */
function plies(ctx, line) {
  ctx.beginPath();
  let next = 0;
  for (let i = 1; i < line.length; i += 1) {
    const [x, y] = line[i - 1];
    const l = Math.hypot(line[i][0] - x, line[i][1] - y) || 1;
    const [tx, ty] = [(line[i][0] - x) / l, (line[i][1] - y) / l];
    for (; next < l; next += 6.4) {
      const [px, py] = [x + tx * next, y + ty * next];
      ctx.moveTo(px - ty * R - tx * 1.9, py + tx * R - ty * 1.9);
      ctx.lineTo(px + ty * R + tx * 1.9, py - tx * R + ty * 1.9);
    }
    next -= l;
  }
  ctx.stroke();
}

function rope(ctx, points) {
  const line = spline(points);
  const coat = (style, width, dx, dy) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    trace(ctx, line, dx, dy);
  };
  coat("rgba(38, 26, 12, 0.2)", R * 2 + 5, 3.4, 4.2);
  coat("rgba(38, 26, 12, 0.3)", R * 2, 2.8, 3.4);
  coat("#8f8672", R * 2, 0, 0);
  coat("#d3cab6", R * 1.35, -0.8, -0.8);
  coat("#eee7d8", R * 0.6, -1.5, -1.6);
  ctx.strokeStyle = "rgba(78, 66, 46, 0.5)";
  ctx.lineWidth = 1.5;
  ctx.lineCap = "butt";
  plies(ctx, line);
  ctx.lineCap = "round";
}

/** `loose` runs from 0, tied, to 1, gone. */
export function drawString(canvas, loose) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (loose >= 1) return;
  ctx.scale(canvas.width / ROOM.w, canvas.height / ROOM.h);
  ctx.translate(-ROOM.x, -ROOM.y);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = 1 - span(loose, 0.78, 1);
  // First the ends are pulled and the bow runs out through the knot, then both strings slide off the parcel.
  const pull = span(loose, 0, 0.42);
  const slip = span(loose, 0.36, 1, false) ** 1.6;
  const sag = Math.sin(clamp(slip * 1.2) * Math.PI);
  const wave = (v, k) => Math.sin(v * 0.013 + k + slip * 7) * 30 * sag;
  rope(ctx, DOWN.map(([x, y], i) => [x - slip * 90 + wave(y, 0), y + slip * (760 + i * 24)]));
  rope(ctx, ACROSS.map(([x, y], i) => [x + slip * (790 - i * 16), y + wave(x, 2) + slip * 130]));
  if (pull < 1) {
    BOW.forEach((points, i) => {
      const grow = i < 2 ? 1 - pull : mix(1, 2.1, pull);
      const drop = i < 2 ? 0 : pull * 26;
      if (grow > 0.04) rope(ctx, points.map(([x, y]) => [KX + x * grow - slip * 60, KY + y * grow + drop * (y / 60) + slip * 500]));
    });
  }
}
