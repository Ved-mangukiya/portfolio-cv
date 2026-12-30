/**
 * The pencil that one.mjs draws with. Nothing to run here.
 *
 * Graphite stays on the high points of the paper, so every stroke is laid down by its pressure against a grain.
 * Strokes taper, run past their ends and wander a little, because a hand does.
 */
import { blur, clamp, mix, noise, rng, segments, smooth, write } from "./lib.mjs";

const VIEW = { x0: -60, y0: -75, w: 790, h: 857 };
const K = 1.4;
const W = Math.round(VIEW.w * K);
const H = Math.round(VIEW.h * K);
const INK = [38, 38, 43];

const grain = new Float32Array(W * H);
{
  const [fine, middle, coarse] = [noise(11), noise(23), noise(37)];
  for (let j = 0; j < H; j += 1) {
    for (let i = 0; i < W; i += 1) {
      const x = (i / K) * 1.6;
      const y = (j / K) * 1.6;
      grain[j * W + i] = clamp(
        0.5 + (fine(x * 0.62, y * 0.62) - 0.5) * 0.95 + (middle(x * 0.27, y * 0.34) - 0.5) * 0.62 + (coarse(x * 0.06, y * 0.05) - 0.5) * 0.22
      );
    }
  }
}

const lengthOf = (row) => row.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - row[i - 1][0], p[1] - row[i - 1][1]) : 0), 0);

/** Smooth joints are one movement of the hand; a corner starts a new one. */
function gestures(path) {
  const out = [];
  for (const row of segments(path, 10)) {
    const last = out[out.length - 1];
    if (last) {
      const [a, b, c] = [last[last.length - 2], last[last.length - 1], row[1]];
      const u = [b[0] - a[0], b[1] - a[1]];
      const v = [c[0] - b[0], c[1] - b[1]];
      if ((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) > 0.93) {
        last.push(...row.slice(1));
        continue;
      }
    }
    out.push(row.map((p) => [...p]));
  }
  return out;
}

/** Where a shape begins and ends, from left to right. */
export const extent = (path) => {
  const x = segments(path, 8).flat().map((p) => p[0]);
  return [Math.min(...x), Math.max(...x)];
};

/** One sheet of paper. Everything on it is in font units; p is pressure from 0 to 1. */
export class Sheet {
  constructor(seed) {
    this.lead = new Float32Array(W * H);
    this.fresh = new Float32Array(W * H);
    this.r = rng(seed);
    this.n = noise(seed * 7 + 3);
  }

  stroke(points, { width = 2.4, p = 0.7, taperIn = 0.04, taperOut = 0.16, wobble = 1.6, over = 0, bow = 0, soft = 0.7 } = {}) {
    const r = this.r;
    let line = points.map((q) => [...q]);
    if (over) {
      const past = (end, before, by) => {
        const l = Math.hypot(end[0] - before[0], end[1] - before[1]) || 1;
        return [end[0] + ((end[0] - before[0]) / l) * by, end[1] + ((end[1] - before[1]) / l) * by];
      };
      const from = past(line[0], line[1], over * r.range(0.4, 1.2));
      line = [from, ...line, past(line[line.length - 1], line[line.length - 2], over * r.range(0.6, 1.8))];
    }

    // Even steps along the line, each with the way travelled so far.
    const steps = [];
    let way = 0;
    for (let i = 1; i < line.length; i += 1) {
      const [ax, ay] = line[i - 1];
      const [bx, by] = line[i];
      const l = Math.hypot(bx - ax, by - ay);
      const n = Math.max(1, Math.round(l / 2.2));
      for (let s = i === 1 ? 0 : 1; s <= n; s += 1) steps.push([mix(ax, bx, s / n), mix(ay, by, s / n), way + (l * s) / n]);
      way += l;
    }

    // The hand: slow wander, tremor, a slight bow, and pressure that comes and goes.
    const seed = r() * 999;
    const wave = r.range(90, 190);
    const side = r.sign() * bow;
    const row = r() * 99;
    const hand = steps.map(([x, y, s], i) => {
      const [ax, ay] = steps[Math.max(0, i - 1)];
      const [bx, by] = steps[Math.min(steps.length - 1, i + 1)];
      const l = Math.hypot(bx - ax, by - ay) || 1;
      const t = s / way;
      const d =
        (this.n(seed + s / wave, row) - 0.5) * 2 * wobble * 1.6 + (this.n(seed + s / 26, row + 40) - 0.5) * 2 * 0.35 + Math.sin(t * Math.PI) * side;
      const pressure = p * smooth(0, taperIn, t + 0.012) * (1 - 0.86 * smooth(1 - taperOut, 1, t)) * (0.75 + 0.5 * this.n(seed + s / 60, row + 80));
      return [(x + (-(by - ay) / l) * d - VIEW.x0) * K, (y + ((bx - ax) / l) * d - VIEW.y0) * K, clamp(pressure, 0, 1.15)];
    });

    // A stroke never darkens itself, only what other strokes left.
    const { lead, fresh } = this;
    const touched = [];
    for (let i = 1; i < hand.length; i += 1) {
      const [ax, ay, ap] = hand[i - 1];
      const [bx, by, bp] = hand[i];
      const [ex, ey] = [bx - ax, by - ay];
      const reach = ((width * K) / 2) * (0.72 + 0.4 * ((ap + bp) / 2)) + soft;
      const [x0, x1] = [Math.max(0, Math.floor(Math.min(ax, bx) - reach)), Math.min(W - 1, Math.ceil(Math.max(ax, bx) + reach))];
      const [y0, y1] = [Math.max(0, Math.floor(Math.min(ay, by) - reach)), Math.min(H - 1, Math.ceil(Math.max(ay, by) + reach))];
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
          const d = Math.hypot(x - ax - ex * t, y - ay - ey * t);
          if (d > reach) continue;
          const o = y * W + x;
          const press = mix(ap, bp, t);
          const round = 1 - smooth(reach - soft * 2.1, reach, d) * 0.96;
          const high = 1.02 - press * 0.98;
          const v = round * smooth(high - 0.26, high + 0.2, grain[o] + (round - 0.6) * 0.18) * (0.34 + 0.62 * press);
          if (v > fresh[o]) {
            if (fresh[o] === 0) touched.push(o);
            fresh[o] = v;
          }
        }
      }
    }
    for (const o of touched) {
      lead[o] = 1 - (1 - lead[o]) * (1 - fresh[o] * 0.9);
      fresh[o] = 0;
    }
    return this;
  }

  /** A loose zigzag, the way large areas are filled. */
  hatch(x0, y0, x1, y1, { gap, p, width, angle = -58 }) {
    const r = this.r;
    const a = (angle * Math.PI) / 180;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const R = Math.hypot(x1 - x0, y1 - y0) / 2;
    for (let s = -R; s < R; s += gap * r.range(0.6, 1.4)) {
      const [px, py] = [cx - uy * s, cy + ux * s];
      let from = null;
      let to = null;
      for (let t = -R; t <= R; t += 3) {
        const [x, y] = [px + ux * t, py + uy * t];
        if (x <= x0 || x >= x1 || y <= y0 || y >= y1) continue;
        from ??= t;
        to = t;
      }
      if (from === null || to - from < 14) continue;
      const start = from - r.range(-6, 9);
      const end = to + r.range(-8, 7);
      this.stroke([[px + ux * end, py + uy * end], [px + ux * start, py + uy * start]], {
        width, p: p * r.range(0.75, 1.2), wobble: 1.4, bow: r.range(1, 4), taperOut: 0.3, soft: 1.2,
      });
    }
    return this;
  }

  /** Goes over an outline, one stroke per side, as often as `passes` says. */
  outline(path, { dx = 0, dy = 0, passes = 1, spread = 3, skip = 0, ...pen }) {
    const r = this.r;
    const sides = gestures(path).map((row) => row.map(([x, y]) => [x + dx, y + dy]));
    for (let pass = 0; pass < passes; pass += 1) {
      for (const side of sides) {
        if (r() < skip) continue;
        const ox = r.gauss() * spread * 0.55;
        const oy = r.gauss() * spread * 0.55;
        const turn = r.gauss() * 0.0045;
        const l = lengthOf(side);
        const [cx, cy] = side[side.length >> 1];
        const line = side.map(([x, y]) => [cx + (x - cx) - (y - cy) * turn + ox, cy + (y - cy) + (x - cx) * turn + oy]);
        this.stroke(r() < 0.5 ? line.reverse() : line, { over: clamp(l * 0.09, 5, 26), bow: clamp(l * 0.008, 0.3, 3.4), ...pen, p: pen.p * r.range(0.85, 1.12) });
      }
    }
    return this;
  }

  /** A soft eraser. It never takes all of it. */
  erase(points, width, keep) {
    const R = (width * K) / 2;
    const line = points.map(([x, y]) => [(x - VIEW.x0) * K, (y - VIEW.y0) * K]);
    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        let d = 1e9;
        for (let i = 1; i < line.length; i += 1) {
          const [ax, ay] = line[i - 1];
          const [ex, ey] = [line[i][0] - ax, line[i][1] - ay];
          const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
          d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t));
        }
        if (d < R) this.lead[y * W + x] *= mix(clamp(keep * (0.75 + 0.5 * this.n(x * 0.03, y * 0.22))), 1, smooth(R * 0.55, R, d));
      }
    }
    return this;
  }

  /** What the side of the hand carries along. */
  smudge(amount, radius, dx, dy) {
    let soft = this.lead;
    for (let i = 0; i < 3; i += 1) soft = blur(soft, W, H, Math.round(radius * K * 0.62));
    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        const o = y * W + x;
        const from = clamp(Math.round(y - dy * K), 0, H - 1) * W + clamp(Math.round(x - dx * K), 0, W - 1);
        this.lead[o] = 1 - (1 - this.lead[o]) * (1 - soft[from] * amount * (0.7 + 0.6 * grain[o]));
      }
    }
    return this;
  }

  /** Cuts the sheet to what is drawn, writes it, and prints the box that Sketched.jsx needs to place it. */
  async save(name, gain) {
    const rgba = Buffer.alloc(W * H * 4);
    let [x0, y0, x1, y1] = [W, H, 0, 0];
    for (let i = 0; i < this.lead.length; i += 1) {
      const alpha = Math.round(clamp(this.lead[i] * gain) * 255);
      rgba.set([...INK, alpha < 6 ? 0 : alpha], i * 4);
      if (alpha < 6) continue;
      const [x, y] = [i % W, (i / W) | 0];
      [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    }
    const [left, top] = [Math.max(0, x0 - 4), Math.max(0, y0 - 4)];
    const crop = { left, top, width: Math.min(W, x1 + 5) - left, height: Math.min(H, y1 + 5) - top };
    await write(name, rgba, W, H, { crop, quality: 72, alphaQuality: 70 });
    console.log("  box:", [left / K + VIEW.x0, top / K + VIEW.y0, crop.width / K, crop.height / K].map((v) => +v.toFixed(1)).join(", "));
  }
}
