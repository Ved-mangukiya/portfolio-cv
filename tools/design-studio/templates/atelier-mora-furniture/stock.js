/**
 * What the paper does to the ink: a little mottle, a little tooth, and white cracks where the sheet was folded.
 * folds: [{ x }] or [{ y }] in board px.
 */
function stock(W, H, { folds = [], seed = 3, mottle = 1, tooth = 1, crack = 1 } = {}) {
  const c = Object.assign(document.createElement("canvas"), { width: W * 2, height: H * 2, className: "stock" }); c.style.width = `${W}px`; c.style.height = `${H}px`;
  const x = c.getContext("2d"); const img = x.createImageData(W * 2, H * 2); const d = img.data; const r = rng(seed);
  const n = 256; const g = new Float32Array(n * n).map(() => r()); const s = (u, v) => { const i = Math.floor(u); const j = Math.floor(v); const a = u - i; const b = v - j; const q = (p, o) => g[((o & 255) << 8) + (p & 255)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < H * 2; y += 1) for (let xx = 0; xx < W * 2; xx += 1) {
    const slow = s(xx * 0.006, y * 0.006) * 0.6 + s(xx * 0.021 + 9, y * 0.021) * 0.4; const fine = s(xx * 0.55, y * 0.55) * 0.5 + r() * 0.5;
    let v = (slow - 0.5) * 0.085 * mottle + (fine - 0.5) * 0.105 * tooth;
    for (const f of folds) { const t = f.x !== undefined ? xx / 2 - f.x : y / 2 - f.y; v += Math.exp(-((t - 5) ** 2) / 90) * -0.085 + Math.exp(-((t + 7) ** 2) / 160) * 0.05 + Math.exp(-(t * t) / 1.1) * 0.05; }
    const i = (y * W * 2 + xx) * 4; const k = v < 0 ? 0 : 255; d[i] = k; d[i + 1] = k; d[i + 2] = k; d[i + 3] = Math.min(255, Math.abs(v) * 255);
  }
  x.putImageData(img, 0, 0); x.scale(2, 2);
  // Ink flakes off along a crease.
  for (const f of folds) {
    const len = f.x !== undefined ? H : W; let p = 0;
    while (p < len) { p += r() * 9; const wear = 0.25 + 0.75 * s(p * 0.02, 40); if (r() > wear * crack) continue; const o = (r() - 0.5) * 1.6; const l = 0.6 + r() * r() * 7; const w = 0.35 + r() * r() * 1.5; x.fillStyle = `rgba(237,233,225,${0.35 + r() * 0.5})`; if (f.x !== undefined) x.fillRect(f.x + o, p, w, l); else x.fillRect(p, f.y + o, l, w); }
  }
  return c;
}
