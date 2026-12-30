import { useEffect, useId, useRef } from "react";
import { playSignature } from "../../utils/feedbackEngine";

/* Traced from Ved's own signature ("Ved. M.."), in the order he writes it. Times are in seconds. */
const STROKES = [
  // V, and the long bar over the name
  { d: "M 70 210 C 78 231, 88 252, 95 260 C 110 242, 125 192, 134 152 C 143 155, 155 151, 185 138 C 258 106, 336 76, 407 51", duration: 0.52, delay: 0.05, width: 7.5, flick: true },
  // e
  { d: "M 157 224 C 175 215, 192 197, 185 188 C 176 184, 159 201, 157 225 C 156 241, 174 244, 201 232", duration: 0.28, delay: 0.62, width: 7.5 },
  // d
  { d: "M 235 201 C 243 191, 251 180, 256 177 C 244 191, 237 213, 244 218 C 254 221, 262 192, 264 152 L 263 120 C 266 148, 265 180, 267 197", duration: 0.34, delay: 0.94, width: 7.5 },
  { d: "M 303 192 L 306 190", duration: 0.08, delay: 1.32, width: 9 },
  // M
  { d: "M 357 178 C 365 152, 375 123, 383 111 C 388 111, 391 144, 395 156 C 401 144, 408 118, 415 106 C 419 112, 417 141, 418 158", duration: 0.38, delay: 1.44, width: 7.5 },
  { d: "M 455 163 L 459 160", duration: 0.07, delay: 1.86, width: 9 },
  { d: "M 485 164 L 489 161", duration: 0.07, delay: 1.96, width: 9 },
  // the line under it
  { d: "M 295 243 C 271 247, 254 274, 260 286 C 271 298, 297 295, 326 270 C 368 234, 408 197, 452 190 C 473 187, 480 197, 471 210 C 461 222, 444 228, 427 229", duration: 0.48, delay: 2.08, width: 7.5, flick: true },
];

/** Evenly spaced points along a path of M, L and C commands. */
function trace(d, step = 2.5) {
  const raw = [];
  let from;
  for (const [, command, rest] of d.matchAll(/([MLC])([^MLC]*)/g)) {
    const n = rest.match(/-?[\d.]+/g).map(Number);
    if (command === "M") from = n;
    for (let i = 0; command !== "M" && i < n.length; i += command === "C" ? 6 : 2) {
      const to = n.slice(i, i + (command === "C" ? 6 : 2));
      const [x1, y1, x2, y2, x, y] = command === "C" ? to : [...from, ...to, ...to];
      for (let k = raw.length ? 1 : 0; k <= 40; k += 1) {
        const t = k / 40;
        const u = 1 - t;
        const [a, b, c, e] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
        raw.push([a * from[0] + b * x1 + c * x2 + e * x, a * from[1] + b * y1 + c * y2 + e * y]);
      }
      from = [x, y];
    }
  }
  const points = [raw[0]];
  let left = step;
  for (let i = 1; i < raw.length; i += 1) {
    const [x0, y0] = raw[i - 1];
    const [dx, dy] = [raw[i][0] - x0, raw[i][1] - y0];
    const length = Math.hypot(dx, dy);
    let at = left;
    for (; at <= length; at += step) points.push([x0 + (dx * at) / length, y0 + (dy * at) / length]);
    left = at - length;
  }
  points.push(raw[raw.length - 1]);
  return points;
}

/**
 * What the pen does on the way. A hand slows down in a bend, to about the cube root of the bend's radius,
 * and a slow nib leaves more ink. So both the thickness and the timing of a stroke come out of its shape.
 */
function write({ d, width, flick }) {
  const points = trace(d);
  const last = points.length - 1;
  const at = (i) => points[Math.min(last, Math.max(0, i))];
  const speed = points.map((_, i) => {
    const [a, b, c] = [at(i - 3), at(i), at(i + 3)];
    const turn = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
    return Math.min(1, 0.3 * (0.004 + turn / 7.5) ** (-1 / 3) * 0.62);
  });
  const calm = (list, reach) => list.map((_, i) => {
    let sum = 0;
    for (let k = -reach; k <= reach; k += 1) sum += list[Math.min(last, Math.max(0, i + k))];
    return sum / (reach * 2 + 1);
  });
  const pace = calm(speed, 3);
  const half = calm(
    points.map((_, i) => {
      const [a, b] = [at(i - 1), at(i + 1)];
      const nib = Math.abs(Math.sin(Math.atan2(b[1] - a[1], b[0] - a[0]) + 0.7));
      const lands = Math.min(1, 0.72 + i / 14);
      const lifts = Math.min(1, (flick ? 0.12 : 0.62) + (last - i) / (flick ? 17 : 9));
      return (width / 2) * (1.32 - 0.62 * pace[i]) * (0.8 + 0.34 * nib) * lands * lifts;
    }),
    2
  );

  const sides = [[], []];
  points.forEach(([x, y], i) => {
    const [a, b] = [at(i - 1), at(i + 1)];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [(-(b[1] - a[1]) / long) * half[i], ((b[0] - a[0]) / long) * half[i]];
    sides[0].push([x + nx, y + ny]);
    sides[1].unshift([x - nx, y - ny]);
  });
  const round = (n) => n.toFixed(1);
  const cap = (i) => `A${round(half[i])} ${round(half[i])} 0 0 0`;
  const line = (side) => side.map((p) => p.map(round).join(" ")).join("L");
  const outline = `M${line(sides[0])}${cap(last)} ${line(sides[1])}${cap(0)} ${sides[0][0].map(round).join(" ")}Z`;

  let clock = 0;
  const times = pace.map((v) => (clock += 1 / v));
  const frames = Array.from({ length: 13 }, (_, k) => {
    const i = k === 12 ? last : times.findIndex((time) => time >= (clock * k) / 12);
    return { strokeDashoffset: k === 0 ? 1.03 : 1 - i / last, offset: k / 12 };
  });
  return { outline, frames };
}

let ink;
/** Worked out when the first signature is about to be written, not while the page loads. */
const inked = () => (ink ??= STROKES.map((stroke) => ({ ...stroke, ...write(stroke) })));

/**
 * Ved's signature in fountain pen.
 *
 *   take    0 leaves the paper blank. Every higher number writes it once more, with the sound of the nib.
 *   label   for screen readers. Leave it out where something around the signature already names it.
 */
export function VedSignature({ take = 0, className = "", label }) {
  const svg = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!take) return undefined;
    const nibs = [...svg.current.querySelectorAll("mask path")];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nibs.forEach((nib) => nib.setAttribute("stroke-dashoffset", 0));
      return undefined;
    }
    playSignature();
    const runs = nibs.map((nib, i) => nib.animate(ink[i].frames, { duration: ink[i].duration * 1000, delay: ink[i].delay * 1000, fill: "both" }));
    return () => runs.forEach((run) => run.cancel());
  }, [take]);

  return (
    <svg ref={svg} viewBox="52 34 454 278" className={className} fill="currentColor" role={label && "img"} aria-label={label} aria-hidden={!label}>
      {inked().map(({ d, outline }, i) => (
        <g key={d}>
          <mask id={`${id}${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="340">
            <path d={d} pathLength="1" fill="none" stroke="#fff" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 2" strokeDashoffset="1.03" />
          </mask>
          <path d={outline} mask={`url(#${id}${i})`} />
        </g>
      ))}
    </svg>
  );
}
