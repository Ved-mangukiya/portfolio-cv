/**
 * A small lithograph press.
 *
 * Every area of the poster is one opaque ink, laid down through a hard-edged stencil. Where an ink
 * fades, it is not blended: it is spattered, so the fade is made of real dots of that ink
 * (the "crachis" of 1930s litho posters). Everything is seeded, so each print is identical.
 */
window.Litho = function Litho(canvas, W, H, paper) {
  const S = window.devicePixelRatio || 1;
  const PW = W * S;
  const PH = H * S;
  canvas.width = PW;
  canvas.height = PH;
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  const sheet = new ImageData(PW, PH);
  const px = sheet.data;
  for (let i = 0; i < px.length; i += 4) {
    px[i] = paper[0];
    px[i + 1] = paper[1];
    px[i + 2] = paper[2];
    px[i + 3] = 255;
  }
  const stencil = document.createElement("canvas");
  stencil.width = PW;
  stencil.height = PH;
  const g = stencil.getContext("2d", { willReadFrequently: true });

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Spatter field: thousands of droplets, each with its own threshold. A droplet is on the paper
  // once the ink density passes its threshold. Ranked to a flat 0..1 so density stays true.
  const N = 1024;
  const spatter = (() => {
    const r = rng(1937);
    const f = new Float32Array(N * N).fill(2);
    const drops = Math.round((N * N * 1.25) / (S * S));
    for (let i = 0; i < drops; i += 1) {
      const rad = (0.42 + 0.95 * r() ** 3.2) * S;
      const cx = r() * N;
      const cy = r() * N;
      const t = r();
      const x0 = Math.floor(cx - rad);
      const x1 = Math.ceil(cx + rad);
      const y0 = Math.floor(cy - rad);
      const y1 = Math.ceil(cy + rad);
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 > rad * rad) continue;
          const k = ((y + N) % N) * N + ((x + N) % N);
          if (t < f[k]) f[k] = t;
        }
      }
    }
    for (let i = 0; i < f.length; i += 1) if (f[i] > 1) f[i] = 0.6 + 0.4 * r();
    const order = new Uint32Array(N * N).map((_, i) => i).sort((a, b) => f[a] - f[b]);
    const flat = new Float32Array(N * N);
    order.forEach((k, i) => {
      flat[k] = (i + 0.5) / (N * N);
    });
    return flat;
  })();

  function readStencil(paint, x, y, w, h) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.filter = "none";
    g.clearRect(x, y, w, h);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.setTransform(S, 0, 0, S, 0, 0);
    g.fillStyle = "#000";
    g.strokeStyle = "#000";
    paint(g);
    g.restore();
    return g.getImageData(x, y, w, h).data;
  }

  let plate = 0;
  /**
   * ink   [r,g,b]
   * shape Path2D or function(ctx): the stencil, crisp edges
   * tone  number 0..1, or function(ctx) that paints density as alpha: spattered
   */
  function print(ink, shape, tone = 1, { box = [0, 0, W, H], op = 1, soft = 0.3 } = {}) {
    plate += 1;
    const x = Math.max(0, Math.floor(box[0] * S));
    const y = Math.max(0, Math.floor(box[1] * S));
    const w = Math.min(PW, Math.ceil((box[0] + box[2]) * S)) - x;
    const h = Math.min(PH, Math.ceil((box[1] + box[3]) * S)) - y;
    if (w <= 0 || h <= 0) return;
    const m = readStencil((c) => (shape instanceof Path2D ? c.fill(shape) : shape(c)), x, y, w, h);
    const solid = typeof tone === "number";
    const t = solid ? null : readStencil(tone, x, y, w, h);
    const ox = (plate * 397) % N;
    const oy = (plate * 631) % N;
    const [r, gg, b] = ink;
    for (let j = 0; j < h; j += 1) {
      let i = j * w * 4 + 3;
      let o = ((y + j) * PW + x) * 4;
      const row = ((y + j + oy) % N) * N;
      for (let k = 0; k < w; k += 1, i += 4, o += 4) {
        const a = m[i];
        if (!a) continue;
        let cover = solid ? tone : t[i] / 255;
        if (cover <= 0) continue;
        if (cover < 0.995) {
          cover = (cover - spatter[row + ((x + k + ox) % N)]) / soft + 0.5;
          if (cover <= 0) continue;
          if (cover > 1) cover = 1;
        }
        const c = (a / 255) * cover * op;
        px[o] += (r - px[o]) * c;
        px[o + 1] += (gg - px[o + 1]) * c;
        px[o + 2] += (b - px[o + 2]) * c;
      }
    }
  }

  function finish(each) {
    if (each) each(px, PW, PH, S, spatter, N);
    canvas.getContext("2d").putImageData(sheet, 0, 0);
  }
  return { print, finish, rng, S };
};
