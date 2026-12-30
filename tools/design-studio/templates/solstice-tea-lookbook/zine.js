/**
 * The zine is one long sheet, folded three times. Stood on wet slate its top edge makes a ridge line,
 * and the mist that is printed on it carries on around it.
 *
 * Everything here is upright or level, so a ray can be solved once per pixel column in plan view.
 * Units are millimetres in the scene and board pixels in the picture.
 */
(async () => {
  const W = 1600;
  const H = 1066;
  const S = Math.min(1.13, window.devicePixelRatio || 1);
  const w = Math.round(W * S);
  const h = Math.round(H * S);

  /* ---------- plan ---------- */
  const PW = 210;
  const PH = 297;
  const rad = Math.PI / 180;
  // the angle of each page to the picture plane. With this camera the first fold falls on 38.2% of the
  // width and the middle one on 61.8%, and pages one and three keep their true proportions.
  const TURN = [-0.64, 53.31, 3.31, 29.21];
  const BOW = [-3, 4, -2.5, 3]; // paper is never quite flat
  const nodes = [[0, 0]];
  for (let i = 0; i < 4; i += 1) {
    const a = TURN[i] * rad;
    const [x, y] = nodes[i];
    nodes.push([x + PW * Math.cos(a), y + PW * Math.sin(a)]);
  }
  const panels = [0, 1, 2, 3].map((i) => {
    const [ax, ay] = nodes[i];
    const [bx, by] = nodes[i + 1];
    const ex = (bx - ax) / PW;
    const ey = (by - ay) / PW;
    return { ax, ay, ex, ey, nx: ey, ny: -ex, bow: BOW[i] };
  });
  const CAM = { x: 378.4, y: -312.1, z: 118 };
  const F = 829.2;
  const CX = 1061.7;
  const CY = 566;

  /* ---------- noise ---------- */
  const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rnd = seeded(2600);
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

  /* ---------- light: a low window on the left, in front of the zine ---------- */
  const LX = -0.729;
  const LY = -0.685;
  const RISE = 0.47; // how much a ray climbs per millimetre on the way to the window
  /** How much of the window the zine hides from a point. Shadows get softer with distance. */
  const hidden = (x, y, z, skip) => {
    let sum = 0;
    for (let i = 0; i < 4; i += 1) {
      if (i === skip) continue;
      const p = panels[i];
      const u = ((p.ax - x) * p.nx + (p.ay - y) * p.ny) / (LX * p.nx + LY * p.ny);
      if (u <= 0.5) continue;
      const along = (x + LX * u - p.ax) * p.ex + (y + LY * u - p.ay) * p.ey;
      const soft = 5 + u * 0.17;
      if (along < -soft || along > PW + soft) continue;
      sum += step(-soft, soft, along) * step(-soft, soft, PW - along) * step(-soft, soft, PH - z - u * RISE);
    }
    return Math.min(1, sum);
  };

  /* ---------- the printed pages ---------- */
  const TW = 760;
  const TH = Math.round((TW * 1754) / 1240);
  const pages = [];
  for (let i = 1; i <= 4; i += 1) {
    const img = new Image();
    img.src = `../../../../public/portfolio/masters/solstice-tea-lookbook-p${i}.png`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = TW;
    c.height = TH;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high";
    g.drawImage(img, 0, 0, TW, TH);
    pages.push(g.getImageData(0, 0, TW, TH).data);
  }

  /** For one image column: which page, how far along it, how deep, and all the light that does not change with height. */
  const column = (sx) => {
    const dx = (sx - CX) / F;
    let best = null;
    panels.forEach((p, i) => {
      let off = 0;
      let t = 0;
      let s = 0;
      const den = dx * p.nx + p.ny;
      if (Math.abs(den) < 1e-6) return;
      for (let k = 0; k < 4; k += 1) {
        t = ((p.ax - CAM.x) * p.nx + (p.ay - CAM.y) * p.ny + off) / den;
        s = ((CAM.x + dx * t - p.ax) * p.ex + (CAM.y + t - p.ay) * p.ey) / PW;
        off = p.bow * 4 * s * (1 - s);
      }
      if (s < 0 || s > 1 || t < 1) return;
      if (!best || t < best.t) best = { i, s, t, x: CAM.x + dx * t };
    });
    if (!best) return null;
    const { i, s } = best;
    const p = panels[i];
    const lean = (p.bow * 4 * (1 - 2 * s)) / PW;
    const nx = p.nx - p.ex * lean;
    const ny = p.ny - p.ey * lean;
    const fromStart = s * PW;
    const fromEnd = PW - fromStart;
    best.key = Math.max(0, (nx * LX + ny * LY) / Math.hypot(nx, ny));
    best.sun = 0.56 * (1.05 - 0.1 * s);
    // the middle fold is a valley: page three throws light back on to page two
    best.sky = 0.6;
    if (i === 1) best.sky += 0.03 + 0.13 * Math.exp(-fromEnd / 75) - 0.26 * Math.exp(-fromEnd / 9);
    if (i === 2) best.sky -= 0.2 * Math.exp(-fromStart / 11);
    // ink cracks a little along the two ridge folds, and the cut edges are bare paper
    best.crack = (i === 0 || i === 2 ? fromEnd : fromStart) < 0.7;
    best.cut = (i === 0 && fromStart < 0.75) || (i === 3 && fromEnd < 0.8);
    const u = Math.min(TW - 1.001, Math.max(0, s * TW - 0.5));
    best.u = u | 0;
    best.uf = u - best.u;
    return best;
  };

  // page two throws a shadow across the start of page three
  const KW = 60;
  const KH = 60;
  const cast = new Float32Array(KW * KH);
  for (let j = 0; j < KH; j += 1)
    for (let i = 0; i < KW; i += 1) {
      const p = panels[2];
      const a = (i / (KW - 1)) * PW;
      cast[j * KW + i] = 1 - hidden(p.ax + p.ex * a, p.ay + p.ey * a, (j / (KH - 1)) * PH, 2);
    }
  const castAt = (s, z) => {
    const a = Math.min(KW - 1.001, s * (KW - 1));
    const b = Math.min(KH - 1.001, (z / PH) * (KH - 1));
    const i = a | 0;
    const j = b | 0;
    const fx = a - i;
    const fz = b - j;
    const k = j * KW + i;
    return (cast[k] * (1 - fx) + cast[k + 1] * fx) * (1 - fz) + (cast[k + KW] * (1 - fx) + cast[k + KW + 1] * fx) * fz;
  };

  const page = (c, z, out) => {
    const d = pages[c.i];
    const v = Math.min(TH - 1.001, Math.max(0, (1 - z / PH) * TH - 0.5));
    const vi = v | 0;
    const vf = v - vi;
    const o = (vi * TW + c.u) * 4;
    const below = o + TW * 4;
    const m0 = (1 - c.uf) * (1 - vf);
    const m1 = c.uf * (1 - vf);
    const m2 = (1 - c.uf) * vf;
    const m3 = c.uf * vf;
    const key = c.i === 2 ? c.key * castAt(c.s, z) : c.key;
    let e = c.sky + 0.05 * (z / PH) + key * c.sun;
    if (z < 28) e *= 1 - 0.42 * Math.exp(-z / 5);
    out[0] = (d[o] * m0 + d[o + 4] * m1 + d[below] * m2 + d[below + 4] * m3) * e * (0.965 + 0.05 * key);
    out[1] = (d[o + 1] * m0 + d[o + 5] * m1 + d[below + 1] * m2 + d[below + 5] * m3) * e;
    out[2] = (d[o + 2] * m0 + d[o + 6] * m1 + d[below + 2] * m2 + d[below + 6] * m3) * e * (1 - 0.02 * key);
    if (c.crack || c.cut) {
      const a = c.cut ? 0.8 : 0.5 * (0.5 + 0.7 * noise(z * 1.7, c.i * 9));
      for (let k = 0; k < 3; k += 1) out[k] += (229 * e - out[k]) * a;
    }
  };

  /* ---------- mist, as thin sheets one behind the other ---------- */
  const GX = 340;
  const GZ = 84;
  const MM = 5;
  const X0 = -560;
  const GAP = 21;
  const SHEETS = [];
  for (let k = 0; k < 24; k += 1) {
    const y = -170 + k * GAP;
    const a = new Float32Array(GX * GZ);
    const lit = new Float32Array(GX * GZ);
    // it stays low in front of the pages and stands tall only behind them
    const back = step(225, 330, y);
    const inner = step(30, 190, y);
    const near = step(-170, -40, y);
    let top = 0;
    for (let i = 0; i < GX; i += 1) {
      const x = X0 + i * MM;
      const n = fbm(x / 230 + 2.2, y / 150 + 5.1, 3);
      const right = Math.max(step(120, 420, x) * (1 - 0.35 * step(560, 900, x)), 0.75 * step(70, -110, x) * near);
      const reach = (13 + 12 * near + 14 * right * near + 9 * inner + 62 * back) * (0.35 + 1.35 * n);
      for (let j = 0; j < GZ; j += 1) {
        const z = j * MM;
        const body = Math.exp(-((z / reach) ** 1.35));
        if (body < 0.004) break;
        const u = x / 128 + y * 0.0061;
        const v = z / 46 + y * 0.0047 + 3.3;
        const warp = fbm(u * 0.8 + 9, v * 0.8, 2) - 0.5;
        const c = step(0.3, 0.74, fbm(u + warp * 1.9, v + warp * 1.2, 5));
        const o = j * GX + i;
        a[o] = 1 - Math.exp(-body * (0.1 + 1.15 * c) * (0.17 + 0.2 * right + 0.12 * back));
        lit[o] = 0.56 + 0.4 * (1 - hidden(x, y, z, -1)) * (0.75 + 0.5 * Math.min(1, z / (reach + 8)));
        if (j > top) top = j;
      }
    }
    SHEETS.push({ t: y - CAM.y, a, lit, top: top + 1 });
  }
  SHEETS.reverse(); // far to near
  const MIST = [208, 217, 204];
  const veil = (dx, dz, depth, px) => {
    for (let n = 0; n < SHEETS.length; n += 1) {
      const l = SHEETS[n];
      const gap = depth - l.t;
      if (gap <= 0) continue;
      const b = (CAM.z + dz * l.t) / MM;
      if (b < 0 || b >= l.top || b >= GZ - 1) continue;
      const a = (CAM.x + dx * l.t - X0) / MM;
      if (a < 0 || a >= GX - 1) continue;
      const i = a | 0;
      const j = b | 0;
      const fx = a - i;
      const fz = b - j;
      const k = j * GX + i;
      const p = (1 - fx) * (1 - fz);
      const q = fx * (1 - fz);
      const r = (1 - fx) * fz;
      const s = fx * fz;
      let m = l.a[k] * p + l.a[k + 1] * q + l.a[k + GX] * r + l.a[k + GX + 1] * s;
      if (gap < 48) m *= gap / 48; // it thins out where it touches something
      if (m < 0.002) continue;
      const e = l.lit[k] * p + l.lit[k + 1] * q + l.lit[k + GX] * r + l.lit[k + GX + 1] * s;
      px[0] += (MIST[0] * e - px[0]) * m;
      px[1] += (MIST[1] * e - px[1]) * m;
      px[2] += (MIST[2] * e - px[2]) * m;
    }
  };

  /* ---------- far away: three ranges in the haze ---------- */
  const RANGES = [
    { y: 214, a: 190, l: 420, o: 1.7, c: 0.34 },
    { y: 300, a: 210, l: 300, o: 8.4, c: 0.46 },
    { y: 392, a: 190, l: 230, o: 15.2, c: 0.55 },
  ];
  const crest = RANGES.map((r) => Float32Array.from({ length: w }, (_, i) => r.y - (fbm((i + 0.5) / S / r.l + r.o, r.o * 3.1, 6) - 0.5) * 2 * r.a));
  const NIGHT = [15, 27, 21];
  const HAZE = [122, 142, 128];
  const air = (sx, sy, px) => {
    const up = Math.max(0, CY - sy) / CY;
    const c = fbm(sx / 420 + 3, sy / 170 + 1, 3);
    let a = 0.05 + 0.1 * c + 0.62 * Math.exp(-((up / (0.36 + 0.4 * c)) ** 1.7));
    // thin cloud drifting across, enough of it that the dark never goes flat
    const drift = fbm(sx / 210 + 7, sy / 120 + 2, 2) - 0.5;
    const wisp = fbm(sx / 88 + drift * 3.2, sy / 27 + drift * 4.5 + 11, 5) - 0.5;
    a = Math.max(0.01, a + wisp * (0.14 + 0.2 * a));
    const col = Math.min(w - 1, Math.max(0, (sx * S) | 0));
    for (let i = 0; i < 3; i += 1) {
      const under = sy - crest[i][col];
      if (under > 0) a *= 1 - Math.min(1, under / 1.4) * Math.exp(-under / 190) * RANGES[i].c * (1 + 0.9 * wisp);
    }
    for (let k = 0; k < 3; k += 1) px[k] = NIGHT[k] + (HAZE[k] - NIGHT[k]) * a;
  };
  const horizon = Array.from({ length: w }, (_, i) => {
    const c = [0, 0, 0];
    air((i + 0.5) / S, CY, c);
    return c;
  });

  /* ---------- wet slate: split in layers, with a film of water lying in the low parts ---------- */
  const SS = 2;
  const cols = Array.from({ length: w * SS }, (_, i) => column((i + 0.5) / SS / S));
  const colAt = (sx) => cols[Math.min(cols.length - 1, Math.max(0, Math.round(sx * S * SS - 0.5)))];
  const over = new Float32Array(w).fill(NaN); // the height of the stone in the row above
  let left = NaN;
  const tmp = [0, 0, 0];
  const slate = (i, sx, dx, dz, hit, px, samples) => {
    const t = CAM.z / -dz;
    const X = CAM.x + dx * t;
    const Y = CAM.y + t;
    const sin = -dz / Math.hypot(1, dx, dz);
    const relief = fbm(X / 150 + 4, Y / 110 + 7, 5);
    const water = step(0.53, 0.45, relief);
    const q = relief * 26;
    const layer = Math.floor(q);
    const f = q - layer;
    // how fast the stone changes from one pixel to the next decides how sharp an edge may be
    const run = Math.hypot(Number.isNaN(left) ? 0.05 : q - left, Number.isNaN(over[i]) ? 0.05 : q - over[i]);
    left = q;
    over[i] = q;
    const bright = Math.max(0.055, run * 0.8);
    const dark = Math.max(0.12, run * 0.8);
    const chip = 0.12 + 0.88 * step(0.42, 0.66, noise(X / 34 + 3, Y / 27 + layer * 5.3));
    const lip = ((0.055 / bright) * Math.exp(-f / bright) - 0.7 * (0.12 / dark) * Math.exp(-(1 - f) / dark)) * (1 - water) * chip;
    const lean = (n) => cells[(n * 7919) & 262143] - 0.5;
    const tilt = (lean(layer - 1) + (lean(layer) - lean(layer - 1)) * step(0, bright * 2, f)) * (1 - water);
    const fres = Math.min(0.92, (0.03 + 0.97 * (1 - sin) ** 5) * (1.1 + 2.3 * water));
    const below = hit ? Math.max(0, hit.t - t) : 60;
    const rough = 0.4 + (0.028 + 0.17 * (1 - water)) * below;
    const rip = (noise(X / 27, Y / 8) - 0.5) * (0.9 + 0.035 * below) + (noise(X / 9, Y / 3 + 40) - 0.5) * (0.4 + 0.012 * below);
    let mr = 0;
    let mg = 0;
    let mb = 0;
    for (let k = 0; k < samples; k += 1) {
      const g = (k + rnd()) / samples - 0.5;
      const rh = colAt(sx + rip * 0.7 + (rnd() - 0.5) * (0.7 + rough * 0.3));
      const zr = rh ? -(CAM.z + dz * rh.t) + rip * 1.8 + g * (1.6 + rough * 2.4) + tilt * below * 0.55 : 1e9;
      if (zr <= PH) {
        page(rh, Math.max(0.2, zr), tmp);
        const m = rh.x > 230 ? 0.55 * Math.exp(-Math.max(0, zr) / 48) * step(230, 460, rh.x) : 0;
        mr += tmp[0] + (104 - tmp[0]) * m;
        mg += tmp[1] + (112 - tmp[1]) * m;
        mb += tmp[2] + (103 - tmp[2]) * m;
      } else {
        mr += 42;
        mg += 58;
        mb += 48;
      }
    }
    const open = 1 - hidden(X, Y, 0, -1);
    const grit = 0.55 + 0.7 * fbm(X / 9, Y / 9, 3) + 0.25 * tilt;
    const body = Math.max(0.2, grit + lip * 0.95) * (0.55 + 0.6 * open) * (1 - fres);
    px[0] = 17 * body + (mr / samples) * fres;
    px[1] = 23 * body + (mg / samples) * fres;
    px[2] = 19 * body + (mb / samples) * fres;
    if (hit && hit.t > t) {
      const c = 1 - 0.62 * Math.exp(-(hit.t - t) / 8);
      px[0] *= c;
      px[1] *= c;
      px[2] *= c;
    }
    if (t > 430) {
      const fog = 1 - Math.exp((430 - t) / 340);
      for (let k = 0; k < 3; k += 1) px[k] += (horizon[i][k] - px[k]) * fog;
    }
    return t;
  };

  /* ---------- picture ---------- */
  const canvas = document.getElementById("scene");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const n = SS * SS;
  const PAGE = 1;
  const SLATE = 2;
  const AIR = 3;
  const kindAt = (hit, dz) => {
    const z = hit ? CAM.z + dz * hit.t : -1;
    if (hit && z >= 0 && z <= PH) return PAGE;
    return dz < -0.002 ? SLATE : AIR;
  };
  const sum = [0, 0, 0];
  const part = [0, 0, 0];
  for (let j = 0; j < h; j += 1) {
    const midY = (j + 0.5) / S;
    const cz = (CY - midY) / F;
    left = NaN;
    for (let i = 0; i < w; i += 1) {
      const midX = (i + 0.5) / S;
      const cx = (midX - CX) / F;
      let first = 0;
      let mixed = false;
      for (let q = 0; q < n; q += 1) {
        const k = kindAt(cols[i * SS + (q % SS)], (CY - (j * SS + ((q / SS) | 0) + 0.5) / SS / S) / F);
        if (!q) first = k;
        else if (k !== first) mixed = true;
      }
      if (!mixed && first === AIR) {
        air(midX, midY, sum);
        veil(cx, cz, 1e5, sum);
      } else if (!mixed && first === SLATE) {
        veil(cx, cz, slate(i, midX, cx, cz, cols[i * SS], sum, 5), sum);
      } else {
        sum[0] = 0;
        sum[1] = 0;
        sum[2] = 0;
        let depth = 0;
        for (let q = 0; q < n; q += 1) {
          const ci = i * SS + (q % SS);
          const sx = (ci + 0.5) / SS / S;
          const sy = (j * SS + ((q / SS) | 0) + 0.5) / SS / S;
          const dx = (sx - CX) / F;
          const dz = (CY - sy) / F;
          const hit = cols[ci];
          const k = mixed ? kindAt(hit, dz) : PAGE;
          let deep = 1e5;
          if (k === PAGE) {
            page(hit, CAM.z + dz * hit.t, part);
            deep = hit.t;
          } else if (k === SLATE) deep = slate(i, sx, dx, dz, hit, part, 2);
          else air(sx, sy, part);
          if (mixed) veil(cx, cz, deep, part);
          depth += deep / n;
          sum[0] += part[0] / n;
          sum[1] += part[1] / n;
          sum[2] += part[2] / n;
        }
        if (!mixed) veil(cx, cz, depth, sum);
      }
      const vx = i / w - 0.46;
      const vy = j / h - 0.46;
      const vig = 1 - 0.6 * Math.max(0, vx * vx * 1.1 + vy * vy * 1.3 - 0.12);
      const grain = (rnd() + rnd() - 1) * 0.95; // just enough to keep the gradients from stepping
      const o = (j * w + i) * 4;
      d[o] = sum[0] * vig + grain;
      d[o + 1] = sum[1] * vig + grain;
      d[o + 2] = sum[2] * vig + grain;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  window.__ready = true;
})();
