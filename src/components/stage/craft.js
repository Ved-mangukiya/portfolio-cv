/** Shared tools for the props, so they all come from one hand and stand under one light (top left). */

/** Repeatable randomness: the same seed gives the same tear, the same wobble, the same worn spot. */
export function seeded(seed = 1) {
  let s = Math.imul(Math.round(seed * 97) + 11, 2654435761) | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise from 0 to 1 on a lattice of nx by ny that wraps, so whatever is baked from it tiles. */
export function noiseField(rand, nx, ny = nx) {
  const grid = Float32Array.from({ length: nx * ny }, rand);
  const wrap = (i, n) => (i >= 0 && i < n ? i : ((i % n) + n) % n);
  return (x, y = 0) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let fx = x - xi;
    let fy = y - yi;
    fx *= fx * (3 - 2 * fx);
    fy *= fy * (3 - 2 * fy);
    const x0 = wrap(xi, nx);
    const x1 = x0 + 1 < nx ? x0 + 1 : 0;
    const y0 = wrap(yi, ny) * nx;
    const y1 = y0 + nx < grid.length ? y0 + nx : 0;
    const top = grid[y0 + x0] + (grid[y0 + x1] - grid[y0 + x0]) * fx;
    const low = grid[y1 + x0] + (grid[y1 + x1] - grid[y1 + x0]) * fx;
    return top + (low - top) * fy;
  };
}

/** Works a soft shape out on every `step`-th pixel only and fills in between. Baking must not keep the page waiting. */
export function coarse(width, height, step, shape) {
  const nx = Math.ceil(width / step) + 1;
  const ny = Math.ceil(height / step) + 1;
  const grid = new Float32Array(nx * ny);
  for (let j = 0, i = 0; j < ny; j += 1) for (let k = 0; k < nx; k += 1, i += 1) grid[i] = shape(k * step, j * step);
  return (x, y) => {
    const xi = Math.floor(x / step);
    const yi = Math.floor(y / step);
    const fx = x / step - xi;
    const i = yi * nx + xi;
    const top = grid[i] + (grid[i + 1] - grid[i]) * fx;
    const low = grid[i + nx] + (grid[i + nx + 1] - grid[i + nx]) * fx;
    return top + (low - top) * (y / step - yi);
  };
}

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (lo, hi, v) => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const pixelRatio = () => clamp(window.devicePixelRatio || 1, 1, 2);

export function sheet(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

let probe;
/** Any CSS colour as [r, g, b]. */
export function rgb(colour) {
  probe ||= sheet(1, 1).getContext("2d", { willReadFrequently: true });
  probe.fillStyle = "#000";
  probe.fillStyle = colour;
  probe.fillRect(0, 0, 1, 1);
  return probe.getImageData(0, 0, 1, 1).data.slice(0, 3);
}

/** The value of a custom property where the element stands, or a fallback. */
export const cssVar = (el, name, fallback) => getComputedStyle(el).getPropertyValue(name).trim() || fallback;

/** Milliseconds a job may keep the page busy before it lets go. */
const TURN = 8;

/**
 * Baking that nobody is waiting for is done when the page has nothing better to do. A long job hands back a generator:
 * every `yield` in it is a place where it can be laid down and picked up again. Returns a way to call it off.
 */
export function whenIdle(job, within = 1500) {
  const ask = window.requestIdleCallback || ((run, { timeout }) => setTimeout(run, Math.min(timeout, 200)));
  const forget = window.cancelIdleCallback || clearTimeout;
  let work;
  let id = ask(turn, { timeout: within });
  function turn() {
    work ||= job();
    if (!work?.next) return;
    for (const stop = performance.now() + TURN; performance.now() < stop; ) if (work.next().done) return;
    id = ask(turn, { timeout: 60 });
  }
  return () => forget(id);
}

/** Somebody is waiting after all: the rest of a job, at once. */
export function finishNow(work) {
  while (!work.next().done);
}

const waiting = new Map();
let observer;
/** Calls back once, the first time the element is on screen. One observer serves every prop. */
export function whenSeen(el, callback) {
  observer ||= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const run = waiting.get(target);
        waiting.delete(target);
        run?.();
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.15 }
  );
  waiting.set(el, callback);
  observer.observe(el);
  return () => {
    observer.unobserve(el);
    waiting.delete(el);
  };
}
