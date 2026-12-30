/**
 * What every page of the zine shares: one metre scale, one body of mist, one sheet of paper.
 * A page is 2,600 metres tall. Each altitude line is 50 metres and is also the baseline of the type.
 * Type is light where the air is thin and heavy where it is thick.
 */
const AIR = (() => {
  const W = 1240;
  const H = 1754;
  const TOP = 2600;
  const PITCH = 50;
  const LINE = (H * PITCH) / TOP;
  const yAt = (m) => H * (1 - m / TOP);
  const weightAt = (y) => Math.round(210 + 540 * Math.min(1, Math.max(0, y / H)));

  const S = Math.min(1.46, window.devicePixelRatio || 1);
  const w = Math.round(W * S);
  const h = Math.round(H * S);

  const INK = {
    deep: [15, 30, 23],
    wet: [33, 48, 38],
    moss: [82, 106, 86],
    sage: [183, 192, 174],
    mist: [234, 237, 229],
  };

  const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rnd = seeded(1900);
  const cells = new Float32Array(512 * 512).map(() => rnd());
  const noise = (x, y) => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    let fx = x - xf;
    let fy = y - yf;
    fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const x0 = xf & 511;
    const x1 = (x0 + 1) & 511;
    const y0 = (yf & 511) << 9;
    const y1 = ((yf + 1) & 511) << 9;
    return (cells[y0 + x0] * (1 - fx) + cells[y0 + x1] * fx) * (1 - fy) + (cells[y1 + x0] * (1 - fx) + cells[y1 + x1] * fx) * fy;
  };
  const fbm = (x, y, octaves) => {
    let sum = 0;
    let amp = 0.5;
    let total = 0;
    for (let o = 0; o < octaves; o += 1) {
      sum += amp * noise(x, y);
      total += amp;
      amp *= 0.52;
      const t = x * 1.62 - y * 1.18;
      y = x * 1.18 + y * 1.62 + 11.3;
      x = t + 5.7;
    }
    return sum / total;
  };
  const step = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  /** Cloud texture, 0 to 1. gx counts from the left edge of page one, so mist carries on over the folds. */
  const cloud = (gx, y, seed = 0) => {
    const u = gx / 560 + seed;
    const v = y / 250 + seed * 0.7;
    const wx = fbm(u * 0.9 + 3, v * 0.8 + 9, 3) - 0.5;
    const wy = fbm(u * 0.8 + 21, v * 0.9 + 1, 3) - 0.5;
    return Math.min(1, Math.max(0, (fbm(u + wx * 1.9, v + wy * 1.9, 5) - 0.5) * 1.75 + 0.5));
  };

  /** Evaluate a slow function on a coarse grid and read it back smoothly. */
  const coarse = (fn, cell = 4) => {
    const cw = Math.ceil(W / cell) + 2;
    const ch = Math.ceil(H / cell) + 2;
    const v = new Float32Array(cw * ch);
    for (let j = 0; j < ch; j += 1) for (let i = 0; i < cw; i += 1) v[j * cw + i] = fn(i * cell, j * cell);
    return (x, y) => {
      const a = x / cell;
      const b = y / cell;
      const i = a | 0;
      const j = b | 0;
      const fx = a - i;
      const fy = b - j;
      const k = j * cw + i;
      return (v[k] * (1 - fx) + v[k + 1] * fx) * (1 - fy) + (v[k + cw] * (1 - fx) + v[k + cw + 1] * fx) * fy;
    };
  };

  const tones = (stops) => {
    const t = new Float32Array(256 * 3);
    for (let i = 0; i < 256; i += 1) {
      const v = i / 255;
      let k = 0;
      while (k < stops.length - 2 && v > stops[k + 1][0]) k += 1;
      const q = Math.min(1, Math.max(0, (v - stops[k][0]) / (stops[k + 1][0] - stops[k][0])));
      for (let c = 0; c < 3; c += 1) t[i * 3 + c] = stops[k][1][c] + (stops[k + 1][1][c] - stops[k][1][c]) * q;
    }
    return t;
  };
  const GREEN = tones([
    [0, [11, 24, 18]],
    [0.16, [24, 42, 32]],
    [0.38, [58, 84, 63]],
    [0.6, [128, 147, 124]],
    [0.82, [205, 213, 201]],
    [1, INK.mist],
  ]);

  /** A photo laid on the page: vx, vy is the point of the photo (in 1100 px wide coordinates) at the page's corner. */
  const photo = async (name, { vx, vy, scale, flip = false }) => {
    const img = new Image();
    img.src = `../../photos/solstice-tea-lookbook/${name}.jpg`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high";
    g.scale(S * scale, S * scale);
    g.translate(-vx, -vy);
    if (flip) {
      g.translate(1100, 0);
      g.scale(-1, 1);
    }
    g.drawImage(img, 0, 0, 1100, (1100 * img.naturalHeight) / img.naturalWidth);
    return g.getImageData(0, 0, w, h).data;
  };

  /** Runs one function per pixel. It returns nothing and writes r, g, b (and a) into `out`. */
  const fill = (id, paint, alpha = false) => {
    const canvas = document.getElementById(id);
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d");
    const img = g.createImageData(w, h);
    const d = img.data;
    const out = [0, 0, 0, 1];
    for (let j = 0; j < h; j += 1)
      for (let i = 0; i < w; i += 1) {
        const o = (j * w + i) * 4;
        out[3] = 1;
        paint(i / S, j / S, o, out);
        d[o] = out[0];
        d[o + 1] = out[1];
        d[o + 2] = out[2];
        d[o + 3] = alpha ? out[3] * 255 : 255;
      }
    g.putImageData(img, 0, 0);
  };
  const mix = (out, rgb, a) => {
    out[0] += (rgb[0] - out[0]) * a;
    out[1] += (rgb[1] - out[1]) * a;
    out[2] += (rgb[2] - out[2]) * a;
  };

  /** The altitude lines: dark on mist, pale on the hill, a little stronger every 500 metres. */
  const line = (y, out) => {
    const k = Math.round(y / LINE);
    const m = TOP - k * PITCH;
    const index = m % 500 === 0;
    const d = Math.abs(y - k * LINE);
    const half = index ? 0.85 : 0.5;
    if (k < 1 || k > 51 || d > half + 0.7) return;
    const a = (1 - step(half, half + 0.7, d)) * (index ? 0.46 : 0.2);
    const lum = (out[0] * 0.3 + out[1] * 0.59 + out[2] * 0.11) / 255;
    mix(out, lum > 0.44 ? INK.wet : INK.mist, a * (0.45 + 0.55 * step(0.03, 0.2, Math.abs(lum - 0.44))));
  };

  /** Uncoated paper: soft tooth and a little grain. */
  const paper = (x, y, out) => {
    const n = (noise(x * 0.8, y * 0.8) - 0.5) * 3.4 + (noise(x * 0.23, y * 1.4) - 0.5) * 2.4 + (rnd() - 0.5) * 6;
    out[0] += n;
    out[1] += n;
    out[2] += n * 0.96;
  };

  /**
   * Sets a paragraph line by line on the altitude lines, starting at `alt` metres.
   * Each line gets the weight of its own height.
   */
  const setType = async (host) => {
    await document.fonts.ready;
    for (const el of host.querySelectorAll("[data-alt]")) {
      const size = Number(el.dataset.size || 23);
      const lead = Number(el.dataset.lead || 1);
      const face = el.dataset.face || "Newsreader";
      const lefts = (el.dataset.left || "0").split(",").map(Number);
      const width = Number(el.dataset.width || 600);
      const align = el.dataset.align || "left";
      const parts = el.innerHTML.split(/<br\s*\/?>/).map((s) => s.trim());
      el.textContent = "";
      let y = yAt(Number(el.dataset.alt));
      let n = 0;
      const put = (html) => {
        const s = document.createElement("span");
        s.className = "row";
        s.innerHTML = html;
        s.style.font = `${weightAt(y)} ${size}px/${LINE}px "${face}"`;
        el.append(s);
        return s;
      };
      const seat = (s) => {
        const left = lefts[Math.min(n, lefts.length - 1)];
        s.style.top = `${y}px`;
        const ww = s.getBoundingClientRect().width;
        s.style.left = `${align === "center" ? left + (width - ww) / 2 : align === "right" ? left + width - ww : left}px`;
        y += LINE * lead;
        n += 1;
      };
      for (const part of parts) {
        if (!part) {
          y += LINE * lead;
          n += 1;
          continue;
        }
        const words = part.split(/\s+/);
        while (words.length) {
          const room = width - (align === "left" ? lefts[Math.min(n, lefts.length - 1)] - lefts[0] : 0);
          let take = words.length;
          let s = put(words.join(" "));
          while (take > 1 && s.getBoundingClientRect().width > room) {
            s.remove();
            take -= 1;
            s = put(words.slice(0, take).join(" "));
          }
          seat(s);
          words.splice(0, take);
        }
      }
    }
  };

  return { W, H, S, w, h, LINE, yAt, weightAt, INK, GREEN, noise, fbm, cloud, coarse, step, tones, photo, fill, mix, line, paper, setType, rnd };
})();
