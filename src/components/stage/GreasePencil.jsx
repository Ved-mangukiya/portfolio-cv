import { useEffect, useRef } from "react";
import { clamp, cssVar, finishNow, noiseField, pixelRatio, reducedMotion, rgb, seeded, sheet, smooth, whenIdle, whenSeen } from "./craft";
import "./GreasePencil.css";

/** Room around the box for overshoot and crumbs. The same number stands in GreasePencil.css. */
const PAD = 28;
const STEP = 1.6;

/* ---------- The wax ----------
   Paper has a tooth. Wax stays where the tooth is high enough for the pressure, so the same grain is cut at five
   heights, from a dry skid that only catches the peaks to a press that fills nearly everything. */

const COVER = [0.17, 0.38, 0.6, 0.78, 0.91];
function* mix(colour, dpr, tiles) {
  const n = Math.round(176 * dpr);
  const rand = seeded(5);
  const fine = noiseField(rand, 156);
  const coarse = noiseField(rand, 60);
  // Height of the paper at every pixel, 0 to 255.
  const tooth = new Uint8Array(n * n);
  const count = new Uint32Array(256);
  for (let j = 0, i = 0; j < n; j += 1) {
    for (let k = 0; k < n; k += 1, i += 1) {
      tooth[i] = (fine((k / n) * 156, (j / n) * 156) * 0.6 + coarse((k / n) * 60, (j / n) * 60) * 0.4) * 255;
      count[tooth[i]] += 1;
    }
    yield;
  }
  const [r, g, b] = rgb(colour);
  for (const cover of COVER) {
    let cut = 255;
    for (let above = count[255]; above < cover * n * n; above += count[cut]) cut -= 1;
    const wax = Uint8Array.from({ length: 256 }, (_, height) => smooth(cut - 11.5, cut + 15.5, height) * (0.72 + 0.22 * cover) * 255);
    const img = new ImageData(n, n);
    for (let i = 0, k = 0; i < tooth.length; i += 1, k += 4) {
      img.data[k] = r;
      img.data[k + 1] = g;
      img.data[k + 2] = b;
      img.data[k + 3] = wax[tooth[i]];
    }
    const tile = sheet(n, n);
    tile.getContext("2d").putImageData(img, 0, 0);
    tiles.push(tile);
    yield;
  }
}

const pots = new Map();
/** One pot for every colour. Whoever needs it first starts to stir, and the next one goes on where they stopped. */
function potOf(colour, dpr) {
  const key = `${colour}|${dpr}`;
  if (!pots.has(key)) {
    const tiles = [];
    pots.set(key, { tiles, work: mix(colour, dpr, tiles) });
  }
  return pots.get(key);
}

/* ---------- The hand ----------
   Every shape is built in pixels for the box it has to fill, so the line keeps its weight at any size. */

function curve(points) {
  const out = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const b = points[i];
    const c = points[i + 1];
    const a = points[i - 1] || b;
    const d = points[i + 2] || c;
    const n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / STEP));
    for (let k = 0; k < n; k += 1) {
      const t = k / n;
      out.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
        )
      );
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** A line that turns corners the way a wrist does: tight, never sharp. */
function corners(points, radius) {
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i += 1) {
    for (const from of [points[i - 1], points[i + 1]]) {
      const len = Math.hypot(from[0] - points[i][0], from[1] - points[i][1]) || 1;
      const r = Math.min(radius, len * 0.4);
      out.push([points[i][0] + ((from[0] - points[i][0]) / len) * r, points[i][1] + ((from[1] - points[i][1]) / len) * r]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

const SHAPES = {
  circle(w, h, rand) {
    const aspect = Math.max(w, h) / Math.min(w, h);
    const squareness = 2 + clamp((aspect - 1.15) * 0.42, 0, 1.3);
    const from = -0.95 + rand() * 0.5;
    const sweep = Math.PI * 2 + 0.55 + rand() * 0.55;
    const drift = (rand() > 0.45 ? 1 : -1) * (0.045 + rand() * 0.04);
    const lean = clamp(h * 0.07, 1, 9) * (0.5 + rand() * 0.7);
    const phase = rand() * 6.28;
    const points = [];
    const n = 46;
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      const a = from - sweep * t;
      const grow = 0.985 + drift * (t - 0.35) + 0.014 * Math.sin(a * 2 + phase) + 0.01 * Math.sin(a * 3 - phase);
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      const x = Math.sign(cx) * Math.abs(cx) ** (2 / squareness) * (w / 2) * grow;
      const y = Math.sign(cy) * Math.abs(cy) ** (2 / squareness) * (h / 2) * grow;
      points.push([w / 2 + x, h / 2 + y - (x / (w / 2)) * lean]);
    }
    return [points];
  },
  underline(w, h, rand) {
    const rise = clamp(h * 0.24, 1, 7) * (0.5 + rand());
    const y = h * 0.55;
    const main = [
      [w * 0.005, y + rise * 0.6],
      [w * 0.3, y - rise * 0.2 + rand() * 2],
      [w * 0.68, y - rise * 0.55],
      [w * (0.985 + rand() * 0.02), y - rise * 0.25],
    ];
    return [main];
  },
  arrow(w, h, rand) {
    const bow = 0.8 + rand() * 0.4;
    const tip = [w * 0.965, h * 0.18];
    const shaft = [
      [w * 0.03, h * 0.86],
      [w * 0.24, h * (0.86 - 0.34 * bow)],
      [w * 0.56, h * (0.4 - 0.13 * bow)],
      tip,
    ];
    const size = clamp(Math.min(w, h) * 0.3, 9, 30);
    const back = Math.atan2(shaft[2][1] - tip[1], shaft[2][0] - tip[0]);
    const barb = (angle, k) => [tip[0] + Math.cos(back + angle) * size * k, tip[1] + Math.sin(back + angle) * size * k];
    const a = barb(0.62 + rand() * 0.12, 1);
    const b = barb(-0.55 - rand() * 0.14, 0.9);
    return [shaft, [a, [(a[0] + tip[0]) / 2 + 1, (a[1] + tip[1]) / 2], tip, [(b[0] + tip[0]) / 2, (b[1] + tip[1]) / 2 - 1], b]];
  },
  tick(w, h, rand) {
    const low = [w * (0.32 + rand() * 0.05), h * 0.92];
    return [
      [
        [w * 0.05, h * (0.52 + rand() * 0.08)],
        [w * 0.17, h * 0.7],
        [low[0] - w * 0.025, low[1] - h * 0.035],
        [low[0] + w * 0.035, low[1] - h * 0.05],
        [w * 0.6, h * 0.44],
        [w * 0.97, h * 0.05],
      ],
    ];
  },
  cross(w, h, rand) {
    const j = () => (rand() - 0.5) * 0.06;
    return [
      [[w * (0.07 + j()), h * (0.08 + j())], [w * 0.5, h * (0.49 + j())], [w * (0.94 + j()), h * (0.93 + j())]],
      [[w * (0.93 + j()), h * (0.06 + j())], [w * (0.52 + j()), h * 0.47], [w * (0.06 + j()), h * (0.95 + j())]],
    ];
  },
  box(w, h, rand) {
    const j = (k) => (rand() - 0.5) * k;
    const over = clamp(Math.min(w, h) * 0.08, 4, 16);
    return [
      corners(
        [
          [-over * 0.5, 2 + j(4)],
          [w * 0.5, j(5)],
          [w - 1 + j(4), 2 + j(4)],
          [w + j(5), h * 0.5],
          [w - 2 + j(4), h - 1 + j(4)],
          [w * 0.5, h + j(5)],
          [1 + j(4), h - 1 + j(4)],
          [j(5), h * 0.5],
          [3 + j(3), -over],
        ],
        5
      ),
    ];
  },
  bracket(w, h, rand) {
    const j = (k) => (rand() - 0.5) * k;
    const x = Math.min(w * 0.1, 10);
    const arm = clamp(w * 0.22, 7, 26);
    return [corners([[x + arm, 1 + j(3)], [x, 2 + j(3)], [x - 1 + j(3), h * 0.5], [x, h - 2 + j(3)], [x + arm * (0.9 + rand() * 0.3), h - 1 + j(3)]], 4)];
  },
};

/** How hard the hand presses from touch-down (0) to lift-off (1). */
const PRESSURE = {
  circle: (t) => 0.72 + 0.34 * smooth(0, 0.07, t) - 0.12 * smooth(0.3, 0.6, t) + 0.1 * smooth(0.6, 0.8, t) - 0.5 * smooth(0.9, 1, t),
  underline: (t) => 0.86 + 0.24 * smooth(0, 0.05, t) - 0.56 * smooth(0.72, 1, t),
  tick: (t) => 0.78 + 0.42 * smooth(0, 0.3, t) - 0.74 * smooth(0.5, 1, t),
};
const press = (t) => 0.82 + 0.24 * smooth(0, 0.08, t) - 0.42 * smooth(0.86, 1, t);

function plan(shape, w, h, seed, weight) {
  const rand = seeded(seed);
  const strokes = SHAPES[shape](w, h, rand);
  const wander = noiseField(rand, 64, 4);
  const sway = clamp(Math.min(w, h) / 80, 0.3, 1.5);
  const pressure = PRESSURE[shape] || press;
  // The tip has been worn to a slant, so the line is thinner in one direction, as with a broad pen.
  const slant = 0.5 + rand() * 0.6;
  const dabs = [];
  let along = rand() * 90;
  strokes.forEach((points, s) => {
    const line = curve(points);
    line.forEach(([x, y], i) => {
      const [px, py] = line[Math.max(0, i - 2)];
      const [nx, ny] = line[Math.min(line.length - 1, i + 2)];
      const slanted = 0.74 + 0.42 * Math.abs(Math.sin(Math.atan2(ny - py, nx - px) + slant));
      const force = pressure(i / (line.length - 1)) * (0.72 + 0.56 * wander(along / 38, 2));
      dabs.push({
        x: x + PAD + (wander(along / 64, 0) - 0.5) * 3.4 * sway + (rand() - 0.5) * 0.4,
        y: y + PAD + (wander(along / 64, 1) - 0.5) * 3.4 * sway + (rand() - 0.5) * 0.4,
        width: weight * slanted * (0.42 + 0.6 * force) * (0.9 + rand() * 0.2),
        level: clamp(Math.round(0.9 + force * 2.9 + (rand() - 0.5) * 0.9), 1, 4),
        lift: i === 0,
      });
      along += STEP;
    });
    // The hand travels to the next stroke without touching the paper.
    if (s < strokes.length - 1) for (let k = 0; k < 22; k += 1) dabs.push(null);
  });
  const crumbs = [];
  for (let k = 0; k < Math.round(dabs.length / 46); k += 1) {
    const d = dabs[Math.floor(rand() * dabs.length)];
    if (d) crumbs.push([d.x + (rand() - 0.5) * weight * 4.5, d.y + (rand() - 0.5) * weight * 4.5, 0.35 + rand() * 0.55]);
  }
  return { dabs, crumbs };
}

function lay(ctx, wax, dabs, from, to) {
  for (let i = Math.max(1, from); i < to; i += 1) {
    const a = dabs[i - 1];
    const b = dabs[i];
    if (!a || !b || b.lift) continue;
    // A dry rim, the body, and the middle where the tip presses hardest.
    for (const [spread, less] of [[1.22, 2], [1, 1], [0.6, 0]]) {
      ctx.strokeStyle = wax[Math.max(0, b.level - less)];
      ctx.lineWidth = b.width * spread;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
}

/**
 * A mark in china marker: waxy, uneven, drawn once in front of the visitor.
 *
 *   shape    "circle" | "underline" | "arrow" | "tick" | "cross" | "box" | "bracket"
 *   seed     another hand for every number
 *   delay    seconds to wait after it comes into view
 *   weight   line weight in px, if the automatic one does not suit
 *
 * Give it a box with className or style (width and height, or inset). It fills any box from 40×40 to 700×300
 * without stretching the line, takes its colour from --mark, and may poke out of its box by a few pixels.
 */
export function GreasePencil({ shape = "circle", seed = 1, delay = 0, weight, className = "", style }) {
  const box = useRef(null);
  const paper = useRef(null);

  useEffect(() => {
    const host = box.current;
    const canvas = paper.current;
    const ctx = canvas.getContext("2d");
    const dpr = pixelRatio();
    const still = reducedMotion();
    const pot = () => potOf(cssVar(host, "--mark", "#a63a2e"), dpr);
    const wax = () => {
      const { tiles, work } = pot();
      finishNow(work);
      return tiles.map((tile) => ctx.createPattern(tile, "repeat"));
    };
    let width = 0;
    let height = 0;
    let seen = false;
    let job = null;
    let raf = 0;
    let timer = 0;

    const prepare = () => {
      const w = Math.max(width, 8);
      const h = height > 6 ? height : shape === "underline" ? 14 : w;
      canvas.width = Math.round((w + PAD * 2) * dpr);
      canvas.height = Math.round((h + PAD * 2) * dpr);
      canvas.style.width = `${w + PAD * 2}px`;
      canvas.style.height = `${h + PAD * 2}px`;
      job = { wax: wax(), ...plan(shape, w, h, seed, weight || clamp(2.3 + Math.sqrt(w * h) * 0.0125, 2.9, 7.2)) };
      // The tooth belongs to the paper, so its grain is laid out in device pixels.
      job.wax.forEach((p) => p.setTransform(new DOMMatrix().scale(1 / dpr)));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
    };
    const crumble = () => {
      ctx.fillStyle = job.wax[4];
      for (const [x, y, r] of job.crumbs) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      }
    };
    const finish = () => {
      cancelAnimationFrame(raf);
      prepare();
      lay(ctx, job.wax, job.dabs, 0, job.dabs.length);
      crumble();
    };
    const draw = () => {
      timer = 0;
      prepare();
      const length = job.dabs.length;
      const time = clamp(380 + length * 0.9, 500, 800);
      let done = 0;
      let start = 0;
      const step = (now) => {
        start ||= now;
        const t = clamp((now - start) / time);
        const upTo = Math.ceil(length * (t * 0.45 + 0.55 * t * t * (3 - 2 * t)));
        lay(ctx, job.wax, job.dabs, done, upTo);
        done = upTo;
        if (t < 1) raf = requestAnimationFrame(step);
        else crumble();
      };
      raf = requestAnimationFrame(step);
    };

    // The wax is mixed in a quiet moment. The mark itself is worked out when somebody gets there.
    const callOff = whenIdle(() => pot().work);
    const forget = whenSeen(host, () => {
      seen = true;
      if (still) finish();
      else timer = setTimeout(draw, delay * 1000);
    });
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (!w || (Math.round(w) === Math.round(width) && Math.round(h) === Math.round(height))) return;
      [width, height] = [w, h];
      if (seen && !timer) finish();
    });
    ro.observe(host);
    return () => {
      ro.disconnect();
      forget();
      callOff();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [shape, seed, delay, weight]);

  return (
    <span ref={box} aria-hidden="true" className={`gpencil ${className}`} style={style}>
      <canvas ref={paper} width="1" height="1" />
    </span>
  );
}
