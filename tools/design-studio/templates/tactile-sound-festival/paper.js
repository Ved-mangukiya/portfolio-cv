/*
 * paper.js: paper, scissors, photocopier, tape. Canvas 2D, everything seeded, so each render is identical.
 * One light: a tube light up and to the left of the floor. Every shadow falls right and down.
 */
(() => {
  const S = window.devicePixelRatio || 1;
  const TAU = Math.PI * 2;
  const LIGHT = [0.54, 0.84];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  function rng(seed) {
    let a = (seed * 2654435761) >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function noise1(seed) {
    const r = rng(seed);
    const v = Float32Array.from({ length: 1024 }, () => r() * 2 - 1);
    return (x) => {
      const i = Math.floor(x);
      const f = x - i;
      const u = f * f * (3 - 2 * f);
      return v[i & 1023] * (1 - u) + v[(i + 1) & 1023] * u;
    };
  }
  function fbm1(seed, oct = 4) {
    const ns = Array.from({ length: oct }, (_, i) => noise1(seed * 31 + i * 977 + 5));
    return (x) => {
      let v = 0;
      let a = 0.55;
      let f = 1;
      for (const n of ns) {
        v += a * n(x * f);
        a *= 0.52;
        f *= 2.17;
      }
      return v;
    };
  }
  function noise2(seed) {
    const r = rng(seed);
    const v = Float32Array.from({ length: 65536 }, () => r() * 2 - 1);
    const at = (x, y) => v[((y & 255) << 8) | (x & 255)];
    return (x, y) => {
      const i = Math.floor(x);
      const j = Math.floor(y);
      const fx = x - i;
      const fy = y - j;
      const u = fx * fx * (3 - 2 * fx);
      const w = fy * fy * (3 - 2 * fy);
      return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), w);
    };
  }

  const make = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };

  let ctx;
  let W;
  let H;
  function stage(canvas, w, h) {
    W = w;
    H = h;
    canvas.width = w * S;
    canvas.height = h * S;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx = canvas.getContext("2d");
    ctx.scale(S, S);
    ctx.imageSmoothingQuality = "high";
    return ctx;
  }
  const use = (c) => {
    const old = ctx;
    ctx = c;
    return old;
  };

  /* ---------- textures ---------- */

  const cache = {};
  function grain() {
    if (cache.grain) return cache.grain;
    const n = 320 * S;
    const c = make(n, n);
    const g = c.getContext("2d");
    const d = g.createImageData(n, n);
    const r = rng(11);
    const n2 = noise2(12);
    for (let y = 0, i = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1, i += 4) {
        const v = 254 - r() * 21 + n2((x / S) * 0.8, (y / S) * 0.8) * 8;
        d.data[i] = v;
        d.data[i + 1] = v;
        d.data[i + 2] = v;
        d.data[i + 3] = 255;
      }
    }
    g.putImageData(d, 0, 0);
    // fibres in the pulp
    g.scale(S, S);
    for (let k = 0; k < 260; k += 1) {
      const x = r() * 320;
      const y = r() * 320;
      const a = r() * TAU;
      const l = 2 + r() * 7;
      g.strokeStyle = r() < 0.55 ? "rgba(70,60,50,.13)" : "rgba(255,255,255,.35)";
      g.lineWidth = 0.35 + r() * 0.4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 2 - 1, y + Math.sin(a) * l * 0.5 + r() * 2 - 1, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    cache.grain = c;
    return c;
  }
  function grainFill(alpha, dx = 0, dy = 0) {
    const p = ctx.createPattern(grain(), "repeat");
    p.setTransform(new DOMMatrix().translate(dx, dy).scale(1 / S));
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p;
    ctx.fillRect(-W, -H, W * 3, H * 3);
    ctx.restore();
  }

  /** Crumpled paper: a sum of short random creases, lit from the top left. Neutral is 128 (for soft-light). */
  function crumple(w, h, { n = 34, amp = 30, reach = 150, len = 420, seed = 3 } = {}) {
    const key = `cr${w}x${h}-${n}-${amp}-${reach}-${len}-${seed}`;
    if (cache[key]) return cache[key];
    const c = make(w, h);
    const g = c.getContext("2d");
    const d = g.createImageData(w, h);
    const r = rng(seed);
    const gx = new Float32Array(w * h);
    const gy = new Float32Array(w * h);
    for (let k = 0; k < n; k += 1) {
      const cx = r() * w;
      const cy = r() * h;
      const a = r() * Math.PI;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const L = len * (0.35 + r());
      const R = reach * (0.3 + r());
      const m = (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.65);
      const x0 = Math.max(0, Math.floor(cx - Math.abs(ux) * L - R * 3));
      const x1 = Math.min(w, Math.ceil(cx + Math.abs(ux) * L + R * 3));
      const y0 = Math.max(0, Math.floor(cy - Math.abs(uy) * L - R * 3));
      const y1 = Math.min(h, Math.ceil(cy + Math.abs(uy) * L + R * 3));
      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) {
          const dx = x - cx;
          const dy = y - cy;
          const t = Math.abs(dx * ux + dy * uy) / L;
          if (t >= 1) continue;
          const s = -dx * uy + dy * ux;
          const q = (1 - t) * Math.exp(-Math.abs(s) / R) * m * (s < 0 ? -1 : 1);
          gx[y * w + x] += -uy * q;
          gy[y * w + x] += ux * q;
        }
      }
    }
    for (let i = 0; i < w * h; i += 1) {
      const v = 128 - (gx[i] * LIGHT[0] + gy[i] * LIGHT[1]) * amp;
      d.data[i * 4] = v;
      d.data[i * 4 + 1] = v;
      d.data[i * 4 + 2] = v;
      d.data[i * 4 + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    cache[key] = c;
    return c;
  }

  /* ---------- outlines ---------- */

  function walk(pts, step) {
    const out = [];
    let carry = 0;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const L = Math.hypot(bx - ax, by - ay);
      if (!L) continue;
      for (let t = carry; t < L; t += step) {
        const q = t / L;
        out.push([ax + (bx - ax) * q, ay + (by - ay) * q]);
        carry = t + step - L;
      }
      carry = Math.max(0, carry);
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  /**
   * edges: [{ pts, tear, amp, rough, white: [min, max] }]  in order, closing on themselves.
   * Returns the paper outline (outer) and the printed-face outline (inner).
   */
  function outline(edges, seed) {
    const area = edges
      .flatMap((e) => e.pts)
      .reduce((s, p, i, all) => {
        const q = all[(i + 1) % all.length];
        return s + p[0] * q[1] - q[0] * p[1];
      }, 0);
    const sign = area >= 0 ? 1 : -1;
    const outer = [];
    const inner = [];
    const torn = [];
    edges.forEach((e, k) => {
      const tear = e.tear ?? 0;
      const amp = e.amp ?? 5;
      const rough = e.rough ?? 1.7;
      const [w0, w1] = e.white ?? [1.5, 12];
      const A = fbm1(seed * 7 + k * 13 + 1, 3);
      const B = fbm1(seed * 7 + k * 13 + 2, 4);
      const C = fbm1(seed * 7 + k * 13 + 3, 2);
      const D = fbm1(seed * 7 + k * 13 + 4, 4);
      const r = rng(seed * 101 + k);
      const pts = walk(e.pts, tear ? 1.3 : 5);
      const last = pts.length - 1;
      let s = 0;
      pts.forEach((p, i) => {
        const a = pts[Math.max(0, i - 2)];
        const b = pts[Math.min(pts.length - 1, i + 2)];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = (sign * (b[1] - a[1])) / L;
        const ny = (-sign * (b[0] - a[0])) / L;
        if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
        if (tear) {
          const o = amp * A(s / 70) + rough * B(s / 7) + (r() - 0.5) * 0.9;
          // where two torn sides meet, the white narrows into the corner
          const corner = edges.length > 1 ? smooth(0, 18, Math.min(i, last - i) * 1.3) : 1;
          const w = Math.max(0.3, (lerp(w0, w1, clamp(0.45 + 0.85 * C(s / 55)) ** 1.35) + rough * 0.8 * D(s / 6) + (r() - 0.5) * 0.8) * corner);
          const q = [p[0] + nx * o, p[1] + ny * o];
          outer.push(q);
          inner.push([q[0] - nx * w, q[1] - ny * w]);
          torn.push([q[0], q[1], nx, ny]);
        } else {
          const o = (e.wobble ?? 0.5) * A(s / 34);
          const q = [p[0] + nx * o, p[1] + ny * o];
          outer.push(q);
          inner.push(q);
        }
      });
    });
    return { outer, inner, torn };
  }

  const pathOf = (pts) => {
    const p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    return p;
  };
  const boxOf = (pts, pad = 0) => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  };

  /* ---------- shadow ---------- */

  function blurred(box, blur, paint) {
    const q = blur * S > 14 ? 4 : blur * S > 5 ? 2 : 1;
    const c = make((box.w * S) / q, (box.h * S) / q);
    const g = c.getContext("2d");
    g.filter = `blur(${(blur * S) / q}px)`;
    g.scale(S / q, S / q);
    g.translate(-box.x, -box.y);
    paint(g);
    return c;
  }
  /** lift: how far the sheet floats. curl: [{ x, y, r, h }] raises it near a point. */
  function cast(pts, { lift = 5, blur, alpha = 0.34, curl = [], color = "#1c1418" } = {}) {
    const moved = pts.map(([x, y]) => {
      let h = lift;
      for (const k of curl) h += k.h * Math.exp(-(((x - k.x) ** 2 + (y - k.y) ** 2) / (k.r * k.r)));
      return [x + LIGHT[0] * h, y + LIGHT[1] * h];
    });
    const b = blur ?? 1.5 + lift * 0.95;
    const box = boxOf(moved, b * 3 + 2);
    const shape = pathOf(moved);
    const c = blurred(box, b, (g) => {
      g.fillStyle = color;
      g.fill(shape);
    });
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = alpha;
    ctx.drawImage(c, box.x, box.y, box.w, box.h);
    ctx.restore();
  }

  /* ---------- a piece of paper ---------- */

  const place = (pts, o) => {
    const c = Math.cos(o.rot || 0);
    const s = Math.sin(o.rot || 0);
    return pts.map((p) => [(o.x || 0) + p[0] * c - p[1] * s, (o.y || 0) + p[0] * s + p[1] * c, ...p.slice(2)]);
  };

  /**
   * o: { edges, x, y, rot, seed, lift, curl, core, face(g, box), grain, crease, shadow }
   * face draws in the piece's own coordinates; its corners are the clip.
   */
  function piece(o) {
    const seed = o.seed || 1;
    const shape = outline(o.edges, seed);
    const outer = place(shape.outer, o);
    const inner = place(shape.inner, o);
    const pOuter = pathOf(outer);
    const pInner = pathOf(inner);
    const box = boxOf(outer, 2);
    const lift = o.lift ?? 5;
    const curl = (o.curl || []).map((k) => {
      const [[x, y]] = place([[k.x, k.y]], o);
      return { ...k, x, y };
    });
    if (o.shadow !== false) {
      cast(outer, { lift: lift * 1.5, blur: 2 + lift * 1.35, alpha: (o.shade ?? 1) * 0.3, curl });
      cast(outer, { lift: 0.7 + lift * 0.42, blur: 0.8 + lift * 0.28, alpha: (o.shade ?? 1) * 0.46, curl: curl.map((k) => ({ ...k, h: k.h * 0.45 })) });
    }
    // the cut side of the sheet, then the white core
    ctx.save();
    ctx.translate(0.55, 0.8);
    ctx.fillStyle = o.side || "rgba(96,84,74,.75)";
    ctx.fill(pOuter);
    ctx.restore();
    ctx.fillStyle = o.core || "#f4f0e8";
    ctx.fill(pOuter);

    if (shape.torn.length) {
      const r = rng(seed * 17 + 9);
      const torn = place(shape.torn, o);
      const c = Math.cos(o.rot || 0);
      const s = Math.sin(o.rot || 0);
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < torn.length; i += 1) {
        if (r() > 0.55) continue;
        const [x, y, lx, ly] = torn[i];
        const nx = lx * c - ly * s;
        const ny = lx * s + ly * c;
        const a = Math.atan2(ny, nx) + (r() - 0.5) * 2.4;
        const l = 1 + r() ** 2.4 * 6.5;
        ctx.strokeStyle = o.core || "#f4f0e8";
        ctx.globalAlpha = 0.45 + r() * 0.45;
        ctx.lineWidth = 0.3 + r() * 0.42;
        ctx.beginPath();
        ctx.moveTo(x - nx * 1.2, y - ny * 1.2);
        ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, x + Math.cos(a + 0.5) * l, y + Math.sin(a + 0.5) * l);
        ctx.stroke();
      }
      ctx.restore();
      // pulp texture and the small step down from the printed face to the core
      ctx.save();
      ctx.clip(pOuter);
      for (let i = 0; i < torn.length; i += 1) {
        if (r() > 0.5) continue;
        const [x, y, lx, ly] = torn[i];
        const nx = lx * c - ly * s;
        const ny = lx * s + ly * c;
        const d = r() * 11;
        const a = r() * TAU;
        const l = 1 + r() * 4;
        ctx.strokeStyle = r() < 0.6 ? "rgba(120,104,90,.28)" : "rgba(255,255,255,.7)";
        ctx.lineWidth = 0.35 + r() * 0.4;
        ctx.beginPath();
        ctx.moveTo(x - nx * d, y - ny * d);
        ctx.lineTo(x - nx * d + Math.cos(a) * l, y - ny * d + Math.sin(a) * l);
        ctx.stroke();
      }
      ctx.restore();
      cast(inner, { lift: 0.7, blur: 0.9, alpha: 0.42 });
    }

    ctx.save();
    ctx.clip(pInner);
    ctx.save();
    ctx.translate(o.x || 0, o.y || 0);
    ctx.rotate(o.rot || 0);
    o.face?.(ctx, boxOf(shape.outer, 2));
    ctx.restore();
    const r = rng(seed * 5 + 77);
    grainFill(o.grain ?? 0.75, r() * 300, r() * 300);
    if (o.crease !== 0) {
      const m = crumple(900, 900, { n: 46, amp: 46, reach: 90, len: 300, seed: 21 });
      const k = Math.max(box.w / 900, box.h / 900, 0.55);
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = o.crease ?? 0.55;
      ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
      ctx.rotate(r() * TAU);
      const z = 900 * k * 1.45;
      ctx.drawImage(m, -z / 2, -z / 2, z, z);
    }
    ctx.restore();
    // light catches the top-left edges
    ctx.save();
    ctx.clip(pInner);
    ctx.strokeStyle = "rgba(255,255,255,.5)";
    ctx.lineWidth = 0.9;
    ctx.translate(0.6, 0.7);
    ctx.globalAlpha = o.rim ?? 0.5;
    ctx.stroke(pInner);
    ctx.restore();
    return { outer, inner, pOuter, pInner, box };
  }

  /* ---------- shapes ---------- */

  /** A rectangle cut by hand: corners wander, sides are straight. torn: which sides are ripped, "tblr". */
  function rect(w, h, { torn = "", skew = 5, seed = 1, amp, rough, white } = {}) {
    const r = rng(seed * 3 + 2);
    const j = () => (r() - 0.5) * 2 * skew;
    const a = [-w / 2 + j(), -h / 2 + j()];
    const b = [w / 2 + j(), -h / 2 + j()];
    const c = [w / 2 + j(), h / 2 + j()];
    const d = [-w / 2 + j(), h / 2 + j()];
    const e = (p, q, side) => ({ pts: [p, q], tear: torn.includes(side) ? 1 : 0, amp, rough, white });
    return [e(a, b, "t"), e(b, c, "r"), e(c, d, "b"), e(d, a, "l")];
  }
  function disc(rad, { tear = 1, amp = 7, rough = 2, white = [3, 16], n = 90, squash = 1 } = {}) {
    const pts = Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * TAU + Math.PI / 2) * rad, Math.sin((i / n) * TAU + Math.PI / 2) * rad * squash]);
    return [{ pts, tear, amp, rough, white }];
  }
  const poly = (pts, e = {}) => [{ pts: [...pts, pts[0]], tear: 0, ...e }];

  /* ---------- photocopier ---------- */

  /**
   * Runs a crop of a photo through a coarse dot screen. Returns black toner with alpha, ready to print on any paper.
   * crop: [x, y, w, h] as fractions of the photo.
   */
  function photocopy(img, crop, w, h, { cell = 4.6, angle = 45, black = 0.05, white = 0.7, gamma = 1, noise = 0.1, seed = 5, ink = [20, 18, 17], invert = false, see = [0.3, 0.59, 0.11] } = {}) {
    const cw = Math.round(w * S);
    const ch = Math.round(h * S);
    const c = make(cw, ch);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high";
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    g.drawImage(img, crop[0] * nw, crop[1] * nh, crop[2] * nw, crop[3] * nh, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch);
    const p = d.data;
    const r = rng(seed);
    const drift = noise2(seed + 3);
    const a = (angle * Math.PI) / 180;
    const cs = Math.cos(a) / (cell * S);
    const sn = Math.sin(a) / (cell * S);
    const k = cell * S * 0.62;
    for (let y = 0, i = 0; y < ch; y += 1) {
      for (let x = 0; x < cw; x += 1, i += 4) {
        let l = (see[0] * p[i] + see[1] * p[i + 1] + see[2] * p[i + 2]) / 255;
        l = clamp((l - black) / (white - black)) ** gamma;
        if (invert) l = 1 - l;
        l = l * 1.24 - 0.12 + (r() - 0.5) * noise + drift(x / (90 * S), y / (60 * S)) * 0.05;
        const u = (x * cs + y * sn) * TAU;
        const v = (-x * sn + y * cs) * TAU;
        const spot = 0.5 + 0.25 * (Math.cos(u) + Math.cos(v));
        p[i] = ink[0];
        p[i + 1] = ink[1];
        p[i + 2] = ink[2];
        p[i + 3] = 255 * clamp((spot - l) * k + 0.5);
      }
    }
    g.putImageData(d, 0, 0);
    // dust on the glass, and toner that did not stick
    g.scale(S, S);
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < (w * h) / 900; i += 1) {
      g.globalAlpha = 0.5 + r() * 0.5;
      g.beginPath();
      g.arc(r() * w, r() * h, 0.25 + r() ** 5 * 2.2, 0, TAU);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
    g.fillStyle = `rgb(${ink})`;
    for (let i = 0; i < (w * h) / 1600; i += 1) {
      g.globalAlpha = 0.6;
      g.beginPath();
      g.arc(r() * w, r() * h, 0.2 + r() ** 6 * 1.6, 0, TAU);
      g.fill();
    }
    return c;
  }

  /** A sheet that came out of the machine solid black: tired drum, dust, hairs on the glass. */
  function blackCopy(g, b, { seed = 8, stars = 1, fade = null, tone = "#1a1817" } = {}) {
    const r = rng(seed);
    g.save();
    g.fillStyle = tone;
    g.fillRect(b.x, b.y, b.w, b.h);
    const n = noise2(seed + 1);
    // uneven toner
    const q = 6;
    const m = make(b.w / q, b.h / q);
    const mg = m.getContext("2d");
    const d = mg.createImageData(m.width, m.height);
    for (let y = 0, i = 0; y < m.height; y += 1) {
      for (let x = 0; x < m.width; x += 1, i += 4) {
        const v = clamp(n(x / 26, y / 9) * 0.5 + n(x / 7 + 40, y / 34) * 0.35 + 0.1);
        d.data[i] = 214;
        d.data[i + 1] = 208;
        d.data[i + 2] = 200;
        d.data[i + 3] = v * 34;
      }
    }
    mg.putImageData(d, 0, 0);
    g.drawImage(m, b.x, b.y, b.w, b.h);
    // drum streaks
    for (let i = 0; i < b.w / 26; i += 1) {
      g.fillStyle = `rgba(235,230,220,${0.02 + r() ** 3 * 0.16})`;
      g.fillRect(b.x + r() * b.w, b.y, 0.4 + r() * 1.3, b.h);
    }
    // dust is the stars
    for (let i = 0; i < ((b.w * b.h) / 850) * stars; i += 1) {
      const s = 0.3 + r() ** 9 * 3.4;
      g.fillStyle = `rgba(244,240,232,${0.35 + r() * 0.65})`;
      g.beginPath();
      g.ellipse(b.x + r() * b.w, b.y + r() * b.h, s, s * (0.7 + r() * 0.5), r() * 3, 0, TAU);
      g.fill();
    }
    g.lineCap = "round";
    for (let i = 0; i < 5; i += 1) {
      let x = b.x + r() * b.w;
      let y = b.y + r() * b.h;
      let a = r() * TAU;
      g.strokeStyle = "rgba(240,236,228,.55)";
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 16; k += 1) {
        a += (r() - 0.46) * 0.7;
        x += Math.cos(a) * 4;
        y += Math.sin(a) * 4;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.restore();
    if (fade) dotFade(g, b, fade);
  }

  /** Dot-screen gradient, paper showing through toner. fade: { y0, y1, cell, color } or by function. */
  function dotFade(g, b, { y0, y1, cell = 9, color = "#f1ede4", max = 0.78, angle = 45, bend = () => 0 }) {
    g.save();
    g.fillStyle = color;
    const a = (angle * Math.PI) / 180;
    const R = Math.hypot(b.w, b.h);
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    for (let i = -R / cell; i < R / cell; i += 1) {
      for (let j = -R / cell; j < R / cell; j += 1) {
        const x = cx + (i * Math.cos(a) - j * Math.sin(a)) * cell;
        const y = cy + (i * Math.sin(a) + j * Math.cos(a)) * cell;
        if (x < b.x - cell || x > b.x + b.w + cell || y < Math.min(y0, y1) - cell || y > b.y + b.h + cell) continue;
        const t = clamp((y - y0 - bend(x)) / (y1 - y0));
        if (t <= 0) continue;
        g.beginPath();
        g.arc(x, y, cell * max * Math.sqrt(t), 0, TAU);
        g.fill();
      }
    }
    g.restore();
  }

  /* ---------- printed matter ---------- */

  const flat = (color, extra) => (g, b) => {
    g.fillStyle = color;
    g.fillRect(b.x, b.y, b.w, b.h);
    extra?.(g, b);
  };

  /** Ink that did not cover: draws on its own layer, eats specks out of it, then multiplies it down. */
  function inked(g, b, paint, { seed = 4, wear = 1, mode = "multiply", alpha = 1 } = {}) {
    const c = make(b.w * S, b.h * S);
    const k = c.getContext("2d");
    k.scale(S, S);
    k.translate(-b.x, -b.y);
    paint(k);
    const r = rng(seed);
    k.globalCompositeOperation = "destination-out";
    const n = noise1(seed + 2);
    for (let i = 0; i < ((b.w * b.h) / 70) * wear; i += 1) {
      const x = b.x + r() * b.w;
      const y = b.y + r() * b.h;
      const s = 0.22 + r() ** 7 * 1.7;
      k.globalAlpha = clamp(0.25 + r() * 0.7 + n(y / 30) * 0.3);
      k.beginPath();
      k.arc(x, y, s, 0, TAU);
      k.fill();
    }
    g.save();
    g.globalCompositeOperation = mode;
    g.globalAlpha = alpha;
    g.drawImage(c, b.x, b.y, b.w, b.h);
    g.restore();
  }

  /** Fits one glyph (or word) to a height in px and returns how to draw it from its ink box. */
  function glyph(text, font, height) {
    ctx.save();
    ctx.font = font.replace("$", "200");
    const m = ctx.measureText(text);
    ctx.restore();
    const k = height / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
    const size = 200 * k;
    return {
      font: font.replace("$", size.toFixed(2)),
      size,
      w: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * k,
      h: height,
      left: m.actualBoundingBoxLeft * k,
      up: m.actualBoundingBoxAscent * k,
      advance: m.width * k,
    };
  }

  /** Sets a justified column. Returns the y after the last line. */
  function column(g, text, x, y, w, { font, size, lead = 1.24, color = "#22201e", justify = true, indent = 0 }) {
    g.save();
    g.font = font.replace("$", size);
    g.fillStyle = color;
    g.textBaseline = "alphabetic";
    for (const para of text.split("\n")) {
      const words = para.split(" ");
      let line = [];
      let first = true;
      const flush = (last) => {
        const dx = first ? indent : 0;
        const natural = g.measureText(line.join(" ")).width;
        const gaps = line.length - 1;
        if (justify && !last && gaps > 0) {
          const sp = (w - dx - natural) / gaps;
          let cx = x + dx;
          const space = g.measureText(" ").width;
          for (const word of line) {
            g.fillText(word, cx, y);
            cx += g.measureText(word).width + space + sp;
          }
        } else g.fillText(line.join(" "), x + dx, y);
        y += size * lead;
        first = false;
      };
      for (const word of words) {
        const trial = [...line, word].join(" ");
        if (line.length && g.measureText(trial).width > w - (first ? indent : 0)) {
          flush(false);
          line = [word];
        } else line.push(word);
      }
      flush(true);
    }
    g.restore();
    return y;
  }

  /** One letter cut out of a headline. The neighbours in `word` leave slivers at the edge of the cut. */
  function letter(o) {
    const f = glyph(o.ch, o.font, o.h);
    const pad = o.pad || [16, 16, 14, 16];
    const w = f.w + pad[1] + pad[3];
    const h = f.h + pad[0] + pad[2];
    const ox = (pad[3] - pad[1]) / 2;
    const oy = (pad[0] - pad[2]) / 2;
    const edges = o.edges || rect(w, h, { seed: o.seed, skew: o.skew ?? 6, torn: o.torn || "", white: o.white || [2, 9], amp: 4 });
    return piece({
      ...o,
      edges,
      core: o.core || "#f1ede4",
      face: (g, b) => {
        g.fillStyle = o.paper;
        g.fillRect(b.x, b.y, b.w, b.h);
        o.under?.(g, b);
        inked(
          g,
          b,
          (k) => {
            k.font = f.font;
            k.fillStyle = o.ink;
            k.textBaseline = "alphabetic";
            const x = -f.w / 2 + f.left + ox;
            const y = -f.h / 2 + f.up + oy;
            k.fillText(o.ch, x, y);
            if (o.next) k.fillText(o.next, x + f.advance + (o.gap || 0), y);
            if (o.prev) {
              const pw = k.measureText(o.prev).width;
              k.fillText(o.prev, x - pw - (o.gap || 0), y);
            }
          },
          { seed: o.seed + 40, wear: o.wear ?? 1, mode: o.mode || "multiply" }
        );
        o.over?.(g, b);
      },
    });
  }

  /**
   * A photo run through the copier and cut out with scissors.
   * size: [w, h] on the board. unit: the coordinate space of `cut` and `mask` ([w, h]). pivot sits at x, y.
   */
  function cutout(img, crop, { size, unit, cut, mask, pivot, tones = {}, paper = "#f1ede4", under, over, ...o }) {
    const k = [size[0] / unit[0], size[1] / unit[1]];
    const c = pivot || [unit[0] / 2, unit[1] / 2];
    const local = ([x, y]) => [(x - c[0]) * k[0], (y - c[1]) * k[1]];
    const toner = photocopy(img, crop, size[0], size[1], tones);
    return piece({
      lift: 6,
      crease: 0.4,
      ...o,
      edges: o.edges || poly(cut.map(local), { wobble: 1 }),
      face: (g, b) => {
        g.fillStyle = paper;
        g.fillRect(b.x, b.y, b.w, b.h);
        under?.(g, local);
        g.save();
        if (mask) g.clip(pathOf(mask.map(local)));
        g.drawImage(toner, -c[0] * k[0], -c[1] * k[1], size[0], size[1]);
        g.restore();
        over?.(g, local);
      },
    });
  }

  /** One typed line on its own strip. */
  function typed(text, x, y, rot, size, seed, { paper = "#f3efe7", ink = "#1d1b1a", lift = 3, align = "center" } = {}) {
    ctx.save();
    ctx.font = `400 ${size}px "Special Elite"`;
    const w = ctx.measureText(text).width;
    ctx.restore();
    const cx = align === "left" ? x + w / 2 + 13 : x;
    piece({
      edges: rect(w + 26, size * 1.62, { skew: 2.4, seed }),
      x: cx, y, rot, seed, lift, crease: 0.3,
      face: (g, b) => {
        g.fillStyle = paper;
        g.fillRect(b.x, b.y, b.w, b.h);
        inked(g, b, (k) => {
          k.font = `400 ${size}px "Special Elite"`;
          k.fillStyle = ink;
          k.fillText(text, -w / 2, size * 0.33);
        }, { seed, wear: 0.35 });
      },
    });
    return w + 26;
  }

  /* ---------- stationery ---------- */

  function tape(x, y, w, h, rot, seed = 1, { color = "#ead9a6", alpha = 0.9, bump = null } = {}) {
    const r = rng(seed * 13 + 1);
    const zig = (n) => Array.from({ length: n }, (_, i) => [(i % 2 ? 1 : -1) * r() * 3.4, (i / (n - 1) - 0.5) * h]);
    const L = zig(7).map(([dx, yy]) => [-w / 2 + dx, yy]);
    const R = zig(8).map(([dx, yy]) => [w / 2 + dx, yy]);
    const pts = place([...L.reverse(), ...R], { x, y, rot });
    const p = pathOf(pts);
    cast(pts, { lift: 1.6, blur: 2, alpha: 0.36 });
    const box = boxOf(pts, 2);
    ctx.save();
    ctx.clip(p);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.globalAlpha = 1;
    ctx.translate(x, y);
    ctx.rotate(rot);
    // crepe
    const n = noise1(seed + 3);
    for (let i = -w / 2 - 4; i < w / 2 + 4; i += 0.9) {
      const v = n(i / 3.1) * 0.6 + (r() - 0.5) * 0.9;
      ctx.fillStyle = v > 0 ? `rgba(255,250,228,${v * 0.26})` : `rgba(120,92,40,${-v * 0.2})`;
      ctx.fillRect(i, -h / 2 - 2, 0.9 + r() * 0.8, h + 4);
    }
    const e = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    e.addColorStop(0, "rgba(255,255,255,.4)");
    e.addColorStop(0.08, "rgba(255,255,255,0)");
    e.addColorStop(0.9, "rgba(110,84,40,0)");
    e.addColorStop(1, "rgba(110,84,40,.28)");
    ctx.fillStyle = e;
    ctx.fillRect(-w / 2 - 6, -h / 2 - 2, w + 12, h + 4);
    // something round is under the tape: [position along it, width]
    if (bump) {
      const [bx, bw] = bump;
      const u = ctx.createLinearGradient(bx - bw, 0, bx + bw, 0);
      u.addColorStop(0, "rgba(90,66,30,0)");
      u.addColorStop(0.2, "rgba(90,66,30,.2)");
      u.addColorStop(0.36, "rgba(255,252,236,.75)");
      u.addColorStop(0.55, "rgba(255,252,236,.1)");
      u.addColorStop(0.78, "rgba(70,48,24,.5)");
      u.addColorStop(1, "rgba(70,48,24,0)");
      ctx.fillStyle = u;
      ctx.fillRect(bx - bw, -h / 2 - 2, bw * 2, h + 4);
    }
    ctx.restore();
  }

  function staple(x, y, rot, len = 30) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.lineCap = "round";
    // dent in the paper
    ctx.globalCompositeOperation = "multiply";
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 0.8);
    g.addColorStop(0, "rgba(60,46,46,.34)");
    g.addColorStop(1, "rgba(60,46,46,0)");
    ctx.save();
    ctx.scale(1, 0.32);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, len * 0.85, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.rotate(-rot);
    ctx.translate(1.6, 2.6);
    ctx.rotate(rot);
    ctx.strokeStyle = "rgba(26,18,22,.62)";
    ctx.lineWidth = 3.4;
    ctx.filter = `blur(${0.9 * S}px)`;
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.lineTo(len / 2, 0);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.lineCap = "round";
    for (const [c, w, o] of [["#4b4a4c", 3.5, 0.3], ["#a9a8a6", 2.7, 0], ["#f3f2ee", 1, -0.7]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(-len / 2, o);
      ctx.lineTo(len / 2, o);
      ctx.stroke();
    }
    ctx.fillStyle = "#1d1a1b";
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse((sx * len) / 2 + sx * 1.1, 0.5, 1.7, 2.1, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Felt marker: many thin hairs side by side, so the ends streak and overlaps go darker. */
  function stroke(pts, width, color, { seed = 1, alpha = 0.92, dry = 0.35, taper = 0.12 } = {}) {
    const r = rng(seed);
    const d = walk(smoothLine(pts), 2);
    const hairs = Math.max(5, Math.round(width * 1.6));
    const b = boxOf(d, width + 4);
    const c = make(b.w * S, b.h * S);
    const g = c.getContext("2d");
    g.scale(S, S);
    g.translate(-b.x, -b.y);
    g.strokeStyle = color;
    g.lineCap = "round";
    const wob = noise1(seed + 6);
    for (let i = 0; i < hairs; i += 1) {
      const t = (i / (hairs - 1) - 0.5) * 2;
      const start = Math.floor(r() * d.length * taper * 0.5);
      const end = d.length - Math.floor(r() ** 1.5 * d.length * taper);
      g.lineWidth = (width / hairs) * (1.5 + r() * 0.6);
      g.globalAlpha = 0.72 + r() * 0.28;
      g.beginPath();
      let pen = false;
      for (let k = start; k < end; k += 1) {
        const p = d[k];
        const q = d[Math.min(d.length - 1, k + 1)];
        const o = d[Math.max(0, k - 1)];
        const L = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
        const w = width * 0.5 * t * (1 + 0.1 * wob(k / 30));
        const x = p[0] - ((q[1] - o[1]) / L) * w;
        const y = p[1] + ((q[0] - o[0]) / L) * w;
        const gap = dry * smooth(0.55, 1, k / d.length) * (Math.abs(t) * 0.5 + 0.5);
        if (r() < gap * 0.16) pen = false;
        else if (pen) g.lineTo(x, y);
        else {
          g.moveTo(x, y);
          pen = true;
        }
      }
      g.stroke();
    }
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = alpha;
    ctx.drawImage(c, b.x, b.y, b.w, b.h);
    ctx.restore();
  }

  /** Marker writing: a hand font, set line by line with a wandering baseline and slightly starved ink. */
  function scrawl(text, x, y, size, { font = '400 $px "Covered By Your Grace"', color = "#1a1817", rot = 0, seed = 3, align = "left", mode = "multiply", alpha = 0.95, heavy = 0, track = 0 } = {}) {
    const r = rng(seed);
    ctx.save();
    ctx.font = font.replace("$", size);
    ctx.letterSpacing = `${track}px`;
    const w = ctx.measureText(text).width;
    ctx.restore();
    const x0 = align === "center" ? -w / 2 : align === "right" ? -w : 0;
    const box = { x: x0 - size * 0.4, y: -size * 1.3, w: w + size * 0.8, h: size * 2 };
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    inked(
      ctx,
      box,
      (k) => {
        k.fillStyle = color;
        k.strokeStyle = color;
        k.lineWidth = heavy;
        k.lineJoin = "round";
        let cx = x0;
        for (const ch of text) {
          const s = size * (0.95 + r() * 0.1);
          k.font = font.replace("$", s.toFixed(1));
          k.save();
          k.translate(cx, (r() - 0.5) * size * 0.07);
          k.rotate((r() - 0.5) * 0.06);
          k.fillText(ch, 0, 0);
          if (heavy) k.strokeText(ch, 0, 0);
          k.restore();
          cx += k.measureText(ch).width + track;
        }
      },
      { seed, wear: 0.55, mode, alpha }
    );
    ctx.restore();
    return w;
  }

  /** Embossed plastic label strip. */
  function dymo(text, x, y, rot, { color = "#1b3bb5", size = 21, seed = 1, h = 32 } = {}) {
    const r = rng(seed * 7);
    ctx.save();
    ctx.font = `700 ${size}px "Courier Prime"`;
    const adv = size * 0.74;
    ctx.restore();
    const w = text.length * adv + 22;
    const pts = place([[-w / 2, -h / 2], [w / 2, -h / 2 + 1], [w / 2 + 1, h / 2], [-w / 2 - 1, h / 2]], { x, y, rot });
    cast(pts, { lift: 3, blur: 3.4, alpha: 0.4 });
    cast(pts, { lift: 1, blur: 1, alpha: 0.5 });
    ctx.save();
    ctx.clip(pathOf(pts));
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, "rgba(255,255,255,.34)");
    g.addColorStop(0.1, "rgba(255,255,255,.04)");
    g.addColorStop(0.42, "rgba(255,255,255,.13)");
    g.addColorStop(0.55, "rgba(0,0,0,.02)");
    g.addColorStop(1, "rgba(0,0,0,.36)");
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    ctx.font = `700 ${size}px "Courier Prime"`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    [...text].forEach((ch, i) => {
      if (ch === " ") return;
      const cx = -w / 2 + 11 + adv * (i + 0.5);
      const cy = (r() - 0.5) * 1.6 + 1.5;
      ctx.fillStyle = "rgba(0,0,0,.42)";
      ctx.fillText(ch, cx + 1, cy + 1.5);
      ctx.save();
      ctx.shadowColor = "rgba(255,255,255,.85)";
      ctx.shadowBlur = 2.2 * S;
      ctx.fillStyle = "#f6f4ee";
      ctx.fillText(ch, cx, cy);
      ctx.fillText(ch, cx, cy);
      ctx.restore();
    });
    ctx.restore();
    return w;
  }

  function smoothLine(pts, n = 14) {
    if (pts.length < 3) return pts;
    const out = [];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < n; k += 1) {
        const t = k / n;
        const t2 = t * t;
        const t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const p = hex(a);
    const q = hex(b);
    return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t)))})`;
  };

  /** A real cord lying on the paper. lift(t) says how high it stands off the page along its length. */
  function cord(pts, width, color, { lift = () => 4, seed = 1, shadow = true, gloss = 0.7, dark = "#120d12", raw = false, bare = 0 } = {}) {
    const d = walk(raw ? pts : smoothLine(pts, 24), 3);
    const n = d.length;
    if (shadow) {
      for (const [k, blur, alpha] of [[1.5, 6, 0.34], [0.75, 2.4, 0.5]]) {
        // `bare` px at the start throw no shadow, so a second strand can carry on from a first one unseen
        const moved = d
          .map(([x, y], i) => {
            const h = lift(i / n) * k + 1.5;
            return [x + LIGHT[0] * h, y + LIGHT[1] * h];
          })
          .slice(Math.round(bare / 3));
        const box = boxOf(moved, width + blur * 3);
        const c = blurred(box, blur, (g) => {
          g.lineWidth = width * 0.96;
          g.lineJoin = "round";
          g.lineCap = "butt";
          g.strokeStyle = "#1c1418";
          g.beginPath();
          moved.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        });
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = alpha;
        ctx.drawImage(c, box.x, box.y, box.w, box.h);
        ctx.restore();
      }
    }
    const line = (off, w, style, alpha = 1) => {
      ctx.save();
      ctx.lineWidth = w;
      ctx.lineJoin = "round";
      ctx.strokeStyle = style;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      d.forEach(([x, y], i) => {
        const X = x - LIGHT[0] * off;
        const Y = y - LIGHT[1] * off;
        if (i) ctx.lineTo(X, Y);
        else ctx.moveTo(X, Y);
      });
      ctx.stroke();
      ctx.restore();
    };
    const steps = 9;
    for (let i = 0; i < steps; i += 1) {
      const t = i / (steps - 1);
      line(width * 0.2 * t, width * (1 - t * 0.78), mix(dark, color, clamp(0.42 + t * 0.85)));
    }
    line(width * 0.21, width * 0.16, "#ffffff", 0.4 * gloss);
    // the highlight breaks where the cord turns away from the lamp
    const r = noise1(seed + 9);
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    for (let i = 1; i < n; i += 1) {
      const dx = d[i][0] - d[i - 1][0];
      const dy = d[i][1] - d[i - 1][1];
      const L = Math.hypot(dx, dy) || 1;
      const face = Math.abs((-dy * LIGHT[0] + dx * LIGHT[1]) / L);
      const a = gloss * face ** 3 * clamp(0.55 + 0.45 * r(i / 9));
      if (a < 0.06) continue;
      ctx.globalAlpha = a * 0.8;
      ctx.lineWidth = width * 0.085;
      ctx.beginPath();
      ctx.moveTo(d[i - 1][0] - LIGHT[0] * width * 0.24, d[i - 1][1] - LIGHT[1] * width * 0.24);
      ctx.lineTo(d[i][0] - LIGHT[0] * width * 0.24, d[i][1] - LIGHT[1] * width * 0.24);
      ctx.stroke();
    }
    ctx.restore();
    return d;
  }

  /** Quarter-inch plug, seen from the side. (x, y) is the tip; the cord leaves from the far end, along `rot`. */
  function plug(x, y, rot, { scale = 1, body = "#1c1b1d", band = "#b9b7b2", hide = 0, seed = 1 } = {}) {
    const k = scale;
    const L = { tip: 13, shaft: 34, collar: 9, body: 62, relief: 26 };
    const at = (v) => v * k;
    const total = at(L.tip + L.shaft + L.collar + L.body + L.relief);
    const corners = place([[at(hide), -at(5)], [at(L.tip + L.shaft), -at(6)], [at(L.tip + L.shaft + L.collar), -at(13)], [total - at(L.relief), -at(13)], [total, -at(7)], [total, at(7)], [total - at(L.relief), at(13)], [at(L.tip + L.shaft + L.collar), at(13)], [at(L.tip + L.shaft), at(6)], [at(hide), at(5)]], { x, y, rot });
    cast(corners, { lift: 8, blur: 7, alpha: 0.4 });
    cast(corners, { lift: 3, blur: 2.4, alpha: 0.5 });
    const across = (h, stops) => {
      // light is fixed to the room, so flip the shading when the plug points the other way
      const up = Math.cos(rot) * LIGHT[1] - Math.sin(rot) * LIGHT[0] >= 0 ? 1 : -1;
      const g = ctx.createLinearGradient(0, -h * up, 0, h * up);
      stops.forEach(([t, c]) => g.addColorStop(t, c));
      return g;
    };
    const steel = (h) => across(h, [[0, "#6d6a68"], [0.18, "#f6f4ef"], [0.34, "#c9c6c0"], [0.62, "#7e7b79"], [0.82, "#47444a"], [1, "#8b8784"]]);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.save();
    ctx.beginPath();
    ctx.rect(at(hide), -100, 1000, 200);
    ctx.clip();
    ctx.fillStyle = steel(at(6));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(at(3), -at(6), at(9), -at(5.4));
    ctx.lineTo(at(L.tip), -at(3.2));
    ctx.lineTo(at(L.tip), at(3.2));
    ctx.lineTo(at(9), at(5.4));
    ctx.quadraticCurveTo(at(3), at(6), 0, 0);
    ctx.fill();
    ctx.fillRect(at(L.tip), -at(5.2), at(L.shaft), at(10.4));
    ctx.fillStyle = "#17151a";
    ctx.fillRect(at(L.tip), -at(5.2), at(2.2), at(10.4));
    ctx.fillRect(at(L.tip + 9), -at(5.2), at(2), at(10.4));
    ctx.restore();
    let cx = at(L.tip + L.shaft);
    ctx.fillStyle = steel(at(12));
    ctx.fillRect(cx, -at(12), at(L.collar), at(24));
    cx += at(L.collar);
    ctx.fillStyle = across(at(13), [[0, mixAny(body, "#ffffff", 0.18)], [0.2, mixAny(body, "#ffffff", 0.5)], [0.36, body], [0.8, mixAny(body, "#000000", 0.45)], [1, mixAny(body, "#000000", 0.2)]]);
    ctx.fillRect(cx, -at(13), at(L.body), at(26));
    ctx.fillStyle = "rgba(0,0,0,.35)";
    for (let i = 0; i < 9; i += 1) ctx.fillRect(cx + at(8 + i * 5.4), -at(13), at(1.5), at(26));
    ctx.fillStyle = band;
    ctx.fillRect(cx, -at(13), at(3), at(26));
    cx += at(L.body);
    ctx.fillStyle = across(at(12), [[0, "#3a393c"], [0.22, "#6f6e72"], [0.45, "#242326"], [1, "#0f0e10"]]);
    ctx.beginPath();
    ctx.moveTo(cx, -at(11.5));
    ctx.lineTo(cx + at(L.relief), -at(8));
    ctx.lineTo(cx + at(L.relief), at(8));
    ctx.lineTo(cx, at(11.5));
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.5)";
    ctx.lineWidth = at(1.4);
    for (let i = 1; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + at(i * 5), -at(11));
      ctx.lineTo(cx + at(i * 5), at(11));
      ctx.stroke();
    }
    ctx.restore();
    const end = place([[total - at(3), 0]], { x, y, rot })[0];
    return { x: end[0], y: end[1], rot };
  }
  const mixAny = (a, b, t) => mix(a, b, t);

  /* ---------- the kitchen floor: Indian mosaic tile, chips of marble set in cement ---------- */

  function floor({ seed = 2, base = "#77746c", tile = 520, ox = 90, oy = 140, rot = 0.05, dim = 0.62 } = {}) {
    const r = rng(seed);
    const n = noise2(seed + 1);
    ctx.save();
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2);
    ctx.rotate(rot);
    ctx.translate(-W / 2, -H / 2);
    const tones = ["#e6e2d8", "#d5d0c3", "#b5b0a4", "#f0ede5", "#38363a", "#4c4a4d", "#8a857b", "#c7bfae", "#5d5a58"];
    const count = (W * H) / 95;
    for (let i = 0; i < count; i += 1) {
      const x = -80 + r() * (W + 160);
      const y = -80 + r() * (H + 160);
      const s = 0.8 + r() ** 3.2 * 12;
      const k = 4 + Math.floor(r() * 4);
      const a0 = r() * TAU;
      ctx.fillStyle = tones[Math.floor(r() * tones.length)];
      ctx.globalAlpha = 0.55 + r() * 0.45;
      ctx.beginPath();
      for (let j = 0; j < k; j += 1) {
        const a = a0 + (j / k) * TAU + (r() - 0.5) * 0.7;
        const q = s * (0.65 + r() * 0.6);
        ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // cement joints
    for (let k = -1; k < 6; k += 1) {
      for (const vertical of [true, false]) {
        const p = (vertical ? ox : oy) + k * tile;
        ctx.fillStyle = "rgba(30,28,30,.6)";
        if (vertical) ctx.fillRect(p, -200, 2.4, H + 400);
        else ctx.fillRect(-200, p, W + 400, 2.4);
        ctx.fillStyle = "rgba(255,255,255,.16)";
        if (vertical) ctx.fillRect(p + 2.4, -200, 1, H + 400);
        else ctx.fillRect(-200, p + 2.4, W + 400, 1);
      }
    }
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = `rgba(46,42,58,${dim})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    void n;
  }

  /** Small things that fall off the scissors. */
  function snips(list, seed = 1) {
    const r = rng(seed);
    for (const [x, y, s, color] of list) {
      const k = 3 + Math.floor(r() * 2);
      const a0 = r() * TAU;
      const pts = Array.from({ length: k }, (_, j) => {
        const a = a0 + (j / k) * TAU + (r() - 0.5) * 0.6;
        const q = s * (0.5 + r() * 0.8);
        return [Math.cos(a) * q * 1.5, Math.sin(a) * q * 0.7];
      });
      piece({ edges: poly(pts), x, y, rot: r() * TAU, seed: Math.round(r() * 900) + 1, lift: 1.6 + r() * 3, face: flat(color), crease: 0.3 });
    }
  }

  /** Room light over everything. */
  function room({ warm = "rgba(255,240,206,.16)", dark = 0.36, x = 0.34, y = 0.26 } = {}) {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    let g = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, Math.max(W, H) * 0.75);
    g.addColorStop(0, warm);
    g.addColorStop(1, "rgba(255,240,206,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "multiply";
    g = ctx.createRadialGradient(W * x, H * y, Math.min(W, H) * 0.5, W * (x + 0.06), H * (y + 0.08), Math.max(W, H) * 0.92);
    g.addColorStop(0, "rgba(36,26,48,0)");
    g.addColorStop(1, `rgba(36,26,48,${dark})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  const image = (src) =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error(`photo did not load: ${src}`));
      i.src = src;
    });
  const fonts = (list) => Promise.all(list.map(([f, t]) => document.fonts.load(f, t)));

  window.Paper = {
    S, TAU, clamp, lerp, smooth, rng, noise1, fbm1, noise2, make, stage, use, grainFill, crumple, walk, outline, pathOf, boxOf,
    cast, place, piece, rect, disc, poly, cutout, typed, photocopy, blackCopy, dotFade, flat, inked, glyph, column, letter, tape, staple,
    stroke, scrawl, dymo, smoothLine, cord, plug, floor, snips, room, image, fonts, mix,
    get ctx() {
      return ctx;
    },
  };
})();
