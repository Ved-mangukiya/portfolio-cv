/**
 * Lights turned metal rods the way a small studio would: a tall softbox to the left,
 * a thin kicker to the right, a dark room behind the camera, and the neighbours reflected at the edges.
 * All sums are done in linear light.
 */
const METAL = {
  copper: { f: [0.93, 0.385, 0.185], room: 0.05 },
  steel: { f: [0.74, 0.775, 0.82], room: 0.11 },
};
const canvasOf = (w, h) => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }); return [c, c.getContext("2d", { willReadFrequently: true })]; };
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const LINEAR = new Float32Array(256).map((_, i) => ((i / 255) <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4));
const encode = (v) => { const c = v <= 0 ? 0 : 1 - Math.exp(-v); return (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255; };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Azimuth of what the rod sees: 0 is the camera, 180 is the wall behind it. */
const band = (a, mid, half, soft) => smooth(mid - half - soft, mid - half, a) * (1 - smooth(mid + half, mid + half + soft, a));

/**
 * Draws rods into an RGBA canvas.
 * rods: { x, y0, y1, r, heat, metal, left, right } in canvas pixels; left/right say what stands next to it.
 */
function drawRods(w, h, rods, { grain = 1, keyTop = 0, keyFall = 1e9 } = {}) {
  const [c, ctx] = canvasOf(w, h); const img = ctx.createImageData(w, h); const o = img.data;
  rods.forEach((rod, idx) => {
    const { x: cx, r } = rod; const m = METAL[rod.metal];
    const top = Math.min(rod.y0 + r, (rod.y0 + rod.y1) / 2); const bot = Math.max(rod.y1 - r, (rod.y0 + rod.y1) / 2);
    const tint = 0.93 + hash(idx * 3.1) * 0.13; const f = [m.f[0] * tint, m.f[1] * tint * (0.97 + hash(idx) * 0.06), m.f[2] * tint];
    const mid = (rod.y0 + rod.y1) / 2; const half = Math.max(1, (rod.y1 - rod.y0) / 2);
    for (let y = Math.max(0, Math.floor(rod.y0 - 1)); y < Math.min(h, rod.y1 + 1); y += 1) {
      const py = y + 0.5; const ny = py < top ? (py - top) / r : py > bot ? (py - bot) / r : 0;
      const turn = (hash(y * 0.731 + idx * 17.3) - 0.5) * 13 * grain + (hash(Math.floor(y / 3) * 1.7 + idx * 5.9) - 0.5) * 7 * grain;
      const key = 0.45 + 0.75 * Math.exp(-(((py - keyTop) / keyFall) ** 2));
      const along = 1 - 0.42 * ((py - mid) / half) ** 2;
      for (let x = Math.max(0, Math.floor(cx - r - 1)); x < Math.min(w, cx + r + 1); x += 1) {
        const nx = (x + 0.5 - cx) / r; const d = Math.hypot(nx, ny); const cover = Math.min(1, Math.max(0, (1 - d) * r + 0.5));
        if (cover <= 0) continue;
        const nz = Math.sqrt(Math.max(0.0001, 1 - Math.min(1, d) ** 2));
        const rx = 2 * nz * nx; const ry = 2 * nz * ny; const rz = 2 * nz * nz - 1;
        const a = (Math.atan2(rx, rz) * 180) / Math.PI + turn;
        const up = smooth(0.15, 0.8, -ry); const down = smooth(0.1, 0.8, ry);
        let light = band(a, -58, 9, 15) * 4.6 * key * (1 - down * 0.8) + Math.exp(-(((a + 50) / 58) ** 2)) * 0.62 * key + band(a, 98, 5, 9) * 1.5 * key * (1 - down) + up * 1.1 * key + m.room;
        light *= 1 - smooth(128, 175, Math.abs(a)) * 0.6;
        // At the edges a rod sees the rod beside it, so copper lights copper and the seam turns deep red.
        const side = smooth(105, 150, Math.abs(a)); const near = a < 0 ? rod.left : rod.right;
        const fr = (1 - nz) ** 5; const p = (y * w + x) * 4; const col = [0, 0, 0];
        for (let k = 0; k < 3; k += 1) {
          const F = f[k] + (1 - f[k]) * fr * 0.55;
          const beside = near ? METAL[near.metal].f[k] * (0.32 + near.heat * 0.55) : 0.02;
          let v = F * (light * (1 - side) + beside * side);
          if (rod.heat) { const e = rod.heat; v += ([1.0, 0.125, 0.014][k] * e * e * 1.25 + [0.45, 0.20, 0.03][k] * e ** 5) * (0.45 + 0.55 * nz) * along; }
          if (rod.spill) v += f[k] * rod.spill * [1, 0.32, 0.1][k] * (0.35 + down);
          col[k] = encode(v * 1.15);
        }
        if (cover >= o[p + 3] / 255) { o[p] = col[0]; o[p + 1] = col[1]; o[p + 2] = col[2]; o[p + 3] = Math.max(o[p + 3], cover * 255); }
      }
    }
  });
  ctx.putImageData(img, 0, 0);
  return c;
}

/** One square picture: photograph, light, shadows, metal. n = pixels per side, always a multiple of 64. */
function panel({ n, photo, crop, rods, gain = 1, spill = 1, ring = 1, grain = 1, hush = null }) {
  const u = n / GRID; const [c, x] = canvasOf(n, n);
  const key = (r) => `${r.col}`; const byCol = new Map();
  rods.forEach((r) => { if (!byCol.has(key(r))) byCol.set(key(r), []); byCol.get(key(r)).push(r); });
  const beside = (r, d) => (byCol.get(`${r.col + d}`) || []).find((q) => q.y0 < r.y1 - 0.5 && q.y1 > r.y0 + 0.5) || null;
  const real = rods.map((r) => ({ ...r, x: (r.col + 0.5) * u, y0: (r.y0 + (r.stud ? 0.06 : 0.04)) * u, y1: (r.y1 - (r.stud ? 0.06 : 0.04)) * u, r: u * (r.stud ? 0.40 : 0.465), left: beside(r, -1), right: beside(r, 1), spill: r.metal === "steel" ? 0.30 : 0 }));

  // What the hot rods throw back on the mesh, and the shadow all of them cast on it.
  const mask = (paint, blur, dx = 0, dy = 0) => {
    const s = 256; const [m0, a] = canvasOf(s, s); const [m1, b] = canvasOf(s, s); const k = s / GRID;
    rods.forEach((r) => { a.fillStyle = paint(r); a.fillRect(r.col * k, r.y0 * k, k, (r.y1 - r.y0) * k); });
    b.filter = `blur(${blur * k}px)`; b.drawImage(m0, dx * k, dy * k); b.filter = "none";
    const d = b.getImageData(0, 0, s, s).data; const v = new Float32Array(s * s).map((_, i) => (d[i * 4] / 255) * (d[i * 4 + 3] / 255));
    return (px, py) => { const X = Math.min(s - 1.001, Math.max(0, (px / n) * s - 0.5)); const Y = Math.min(s - 1.001, Math.max(0, (py / n) * s - 0.5)); const i = X | 0; const j = Y | 0; const fx = X - i; const fy = Y - j; const q = j * s + i; return (v[q] * (1 - fx) + v[q + 1] * fx) * (1 - fy) + (v[q + s] * (1 - fx) + v[q + s + 1] * fx) * fy; };
  };
  const hot = (r) => { const g = Math.round(255 * (r.heat || 0) ** 1.4); return `rgb(${g},${g},${g})`; };
  const near = mask(hot, 1.6); const far = mask(hot, 7); const cast = mask(() => "#fff", 0.9, 0.9, 1.5); const wide = mask(() => "#fff", 2.6, 0.6, 1.2);

  x.drawImage(photo, crop[0], crop[1], crop[2], crop[2], 0, 0, n, n);
  const img = x.getImageData(0, 0, n, n); const d = img.data;
  for (let y = 0; y < n; y += 1) for (let xx = 0; xx < n; xx += 1) {
    const i = (y * n + xx) * 4; const R = LINEAR[d[i]]; const G = LINEAR[d[i + 1]]; const B = LINEAR[d[i + 2]];
    const L = R * 0.3 + G * 0.55 + B * 0.15; const warm = Math.max(0, R - G * 1.15);
    const U = xx / n; const V = y / n;
    const pool = 0.30 + 1.0 * Math.exp(-(((U - 0.36) / 0.46) ** 2 + ((V - 0.16) / 0.46) ** 2));
    let shade = (1 - 0.88 * Math.min(1, cast(xx, y) * 1.25)) * (1 - 0.72 * Math.min(1, wide(xx, y) * 1.5));
    if (hush) { // the wall goes darker behind the quiet word, or nobody would hear it
      const a = Math.max(0, Math.abs(U * GRID - hush[0] - hush[2] / 2) - hush[2] / 2 + 1.5); const b = Math.max(0, Math.abs(V * GRID - hush[1] - hush[3] / 2) - hush[3] / 2 + 1.5);
      shade *= 1 - 0.68 * Math.exp(-(a * a + b * b) / 9);
    }
    const lift = (near(xx, y) * 1.5 + far(xx, y) * 2.4) * spill;
    const body = L * 2.3 + 0.0022; const g = 1 + (hash(xx * 1.13 + y * 57.7) - 0.5) * 0.11;
    const cold = body * pool * shade * gain;
    const copper = (L * 1.5 + 0.0035) * lift * (0.3 + 0.7 * shade);
    d[i] = encode((cold * 0.90 + copper + warm * ring * shade) * g);
    d[i + 1] = encode((cold * 0.97 + copper * 0.24 + warm * ring * 0.27 * shade) * g);
    d[i + 2] = encode((cold * 1.07 + copper * 0.05 + warm * ring * 0.06 * shade) * g);
    d[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const metal = drawRods(n, n, real, { grain, keyTop: n * 0.32, keyFall: n * 0.62 });
  // A little halation from the lens, only where the metal is bright.
  x.drawImage(metal, 0, 0);
  const [b0, bx] = canvasOf(n / 4, n / 4); bx.filter = `blur(${u * 0.32}px) brightness(.72)`; bx.drawImage(metal, 0, 0, n / 4, n / 4);
  x.globalCompositeOperation = "screen"; x.globalAlpha = 0.20; x.drawImage(b0, 0, 0, n, n); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  return c;
}

/** An honest thumbnail: every pixel is the average of one whole cell of the big picture. */
function shrink(big, size) {
  const n = big.width; const k = n / size; const d = big.getContext("2d").getImageData(0, 0, n, n).data;
  const [c, x] = canvasOf(size, size); const img = x.createImageData(size, size);
  for (let j = 0; j < size; j += 1) for (let i = 0; i < size; i += 1) {
    const s = [0, 0, 0];
    for (let y = 0; y < k; y += 1) for (let xx = 0; xx < k; xx += 1) { const p = ((j * k + y) * n + i * k + xx) * 4; s[0] += LINEAR[d[p]]; s[1] += LINEAR[d[p + 1]]; s[2] += LINEAR[d[p + 2]]; }
    for (let q = 0; q < 3; q += 1) { const v = s[q] / (k * k); img.data[(j * size + i) * 4 + q] = (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255; }
    img.data[(j * size + i) * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}
