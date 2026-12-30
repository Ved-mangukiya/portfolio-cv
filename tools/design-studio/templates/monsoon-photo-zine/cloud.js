/* A monsoon shelf cloud, worked out from noise: 0 is clear paper, 1 is the blackest part of the belly. It is nobody's photograph. */
const cloud = (() => {
  let s = 90210; const r = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const cell = new Float32Array(65536).map(r), at = (x, y) => cell[((y & 255) << 8) + (x & 255)], lerp = (a, b, t) => a + (b - a) * t;
  const step = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, h = y - Y, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return lerp(lerp(at(X, Y), at(X + 1, Y), u), lerp(at(X, Y + 1), at(X + 1, Y + 1), u), v); };
  const fbm = (x, y, n = 5) => { let t = 0, a = 0.5, k = 0; for (let i = 0; i < n; i += 1) { t += a * noise(x, y); k += a; x = x * 2.03 + 9.2; y = y * 2.03 + 4.7; a *= 0.52; } return t / k; };
  const thick = (x, y) => { const w = fbm(x / 420 + 3, y / 260 + 8, 3) - 0.5, v = fbm(x / 420 + 11, y / 260 + 1, 3) - 0.5; return fbm(x / 250 + 1.5 * w, y / 125 + 1.3 * v, 6); };
  return (x, y) => {
    const h = thick(x, y), lit = thick(x - 13, y - 24) - h;                         // the light is high and to the left: lumps are darker on the far side
    const foot = 366 + 34 * Math.sin(x * 0.0039 + 0.9) + 16 * Math.sin(x * 0.0113 + 4) + 90 * (fbm(x / 130, 3.3, 5) - 0.5) + 130 * (h - 0.5);
    const inside = step(-6, 40, foot - y), belly = Math.exp(-(((foot - 78 - y) / 82) ** 2));
    return Math.min(1, Math.max(0, inside * (0.4 + 2.1 * (h - 0.5) + 2.3 * lit + 0.55 * belly + 0.2 * step(300, 0, y))));
  };
})();
