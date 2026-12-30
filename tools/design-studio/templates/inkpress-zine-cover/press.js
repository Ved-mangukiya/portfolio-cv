/**
 * A two-drum stencil press.
 * Each drum gets one grey plate. The press turns tone into real dots, lays the ink unevenly,
 * and prints the second drum a little out of register.
 */
const TAU = Math.PI * 2;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise on a small lattice, read back with bilinear lookups. */
function noiseField(size, seed) {
  const rnd = seeded(seed);
  const a = new Float32Array(size * size).map(() => rnd());
  return (x, y) => {
    const xi = Math.floor(x); const yi = Math.floor(y);
    let fx = x - xi; let fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const m = size - 1; const x0 = xi & m; const x1 = (xi + 1) & m; const y0 = (yi & m) * size; const y1 = ((yi + 1) & m) * size;
    return (a[y0 + x0] * (1 - fx) + a[y0 + x1] * fx) * (1 - fy) + (a[y1 + x0] * (1 - fx) + a[y1 + x1] * fx) * fy;
  };
}

/** Round dot screen. The table turns "how much ink" into the exact threshold that gives that much ink. */
const COS = new Float32Array(1024).map((_, i) => Math.cos((i / 1024) * TAU));
const THRESHOLD = (() => {
  const n = 240; const v = [];
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) v.push(0.5 + 0.25 * (Math.cos((i / n) * TAU) + Math.cos((j / n) * TAU)));
  v.sort((a, b) => b - a);
  return new Float32Array(257).map((_, i) => (i === 0 ? 1.2 : i === 256 ? -0.2 : v[Math.min(v.length - 1, Math.floor((i / 256) * v.length))]));
})();

/**
 * tone  : canvas, black = full ink, already in page position
 * solid : canvas, black = line work and type, printed without a screen
 * returns a canvas holding only this ink, ready to be multiplied onto paper
 */
function printPlate({ tone, solid, ink, angle, pitch, seed, dry }) {
  const W = tone.width; const H = tone.height;
  const t = tone.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const s = solid.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const out = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ox = out.getContext("2d"); const img = ox.createImageData(W, H); const o = img.data;
  const ca = Math.cos((angle * Math.PI) / 180) / pitch * 1024; const sa = Math.sin((angle * Math.PI) / 180) / pitch * 1024;
  const slow = noiseField(64, seed); const mid = noiseField(256, seed + 1); const fine = noiseField(512, seed + 2); const streak = noiseField(1024, seed + 3);
  const soft = 1.15 / pitch; const k = 2800 / W;
  for (let y = 0; y < H; y += 1) {
    const Y = y * k;
    for (let x = 0; x < W; x += 1) {
      const i = (y * W + x) * 4;
      const cover = 1 - t[i] / 255; const line = s[i + 3] / 255;
      if (cover < 0.012 && line < 0.01) continue;
      const X = x * k;
      const f = fine(X * 0.42, Y * 0.42); const m = mid(X * 0.055, Y * 0.055); const l = slow(X * 0.0052, Y * 0.0052);
      // Dots, with edges that bite into the paper a little unevenly.
      let a = 0;
      if (cover >= 0.012) {
        const u = (x * ca + y * sa) | 0; const v = (-x * sa + y * ca) | 0;
        const spot = 0.5 + 0.25 * (COS[u & 1023] + COS[v & 1023]) + (f - 0.5) * 0.09;
        const th = THRESHOLD[(cover * 256) | 0];
        a = (spot - th) / soft + 0.5; a = a < 0 ? 0 : a > 1 ? 1 : a;
      }
      if (line > a) a = line;
      if (a <= 0) continue;
      // Ink film: mottled, pinholed, and starved where the drum ran dry.
      let film = 0.90 + (l - 0.5) * 0.16 + (m - 0.5) * 0.12 + (f - 0.5) * 0.14;
      if (f < 0.07 + (0.5 - l) * 0.06) film *= 0.45;
      const thirst = dry(X / 2, Y / 2);
      if (thirst > 0) {
        const lane = streak(X * 0.030, Y * 0.0011) * 0.62 + streak(X * 0.21 + 91, Y * 0.004) * 0.38;
        const gap = thirst * 1.25 - lane + (f - 0.5) * 0.55 + (m - 0.5) * 0.3;
        if (gap > 0) film *= Math.max(0.05, 1 - gap * 3.2);
      }
      film = film > 1 ? 1 : film;
      o[i] = ink[0]; o[i + 1] = ink[1]; o[i + 2] = ink[2]; o[i + 3] = a * film * 255;
    }
  }
  ox.putImageData(img, 0, 0);
  return out;
}

/** Uncoated stock: warm white, long soft fibres, a few flecks. */
function paper(W, H, base, seed) {
  const c = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const x = c.getContext("2d"); const img = x.createImageData(W, H); const d = img.data;
  const a = noiseField(512, seed); const b = noiseField(128, seed + 1); const k = 2800 / W;
  for (let y = 0; y < H; y += 1) for (let xx = 0; xx < W; xx += 1) {
    const X = xx * k; const Y = y * k; const i = (y * W + xx) * 4;
    const v = (a(X * 0.33, Y * 0.12) - 0.5) * 5 + (a(X * 0.09 + 40, Y * 0.31) - 0.5) * 4 + (b(X * 0.006, Y * 0.006) - 0.5) * 7;
    d[i] = base[0] + v; d[i + 1] = base[1] + v; d[i + 2] = base[2] + v * 1.15; d[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const rnd = seeded(seed + 9);
  for (let i = 0; i < 260; i += 1) {
    x.strokeStyle = `rgba(${rnd() > 0.5 ? "120,100,70" : "90,90,95"},${0.08 + rnd() * 0.16})`; x.lineWidth = (0.6 + rnd()) / k * 1.4;
    const px = rnd() * W; const py = rnd() * H; const an = rnd() * TAU; const len = (6 + rnd() * 20) / k;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an) * len * 0.5 + rnd() * 5, py + Math.sin(an) * len * 0.5, px + Math.cos(an + 0.5) * len, py + Math.sin(an + 0.5) * len); x.stroke();
  }
  return c;
}
