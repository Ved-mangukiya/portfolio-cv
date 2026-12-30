/**
 * LOAD / SPAN / VOID, printed as four plates and then cut.
 *
 * The words interlock like a crossword: LOAD and VOID share the O, LOAD and SPAN share the A.
 * There are only two directions in the sheet: level, and one steep diagonal that runs from a quarter
 * along the bottom edge to three quarters along the top, through the exact centre. Every upright in
 * every letter is sheared onto it; only the O stays a true circle, because it is a hole.
 */
(async () => {
  const W = 1400;
  const H = 1980;
  const S = Math.min(1.5, window.devicePixelRatio || 1);
  const w = Math.round(W * S);
  const h = Math.round(H * S);
  const M = W / 2 / H; // sideways travel per unit of height
  const TILT = Math.atan(1 / M);

  /* ---------- the frame ---------- */
  const axis = (y) => W * 0.75 - M * y;
  const O = { x: axis(H / 3), y: H / 3, r: 188 };
  const HALF = 220; // half the column, measured level
  const SLAB = 84;
  const MARGIN = 64;
  const TOP = { L: SLAB, span: 924, base: 1360 };

  await Promise.all(["400", "500", "600", "700"].map((k) => document.fonts.load(`${k} 40px Jost`)));

  const plate = (paint, blur = 0) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.scale(S, S);
    g.fillStyle = g.strokeStyle = "#fff";
    paint(g);
    const read = (radius) => {
      let src = c;
      if (radius) {
        src = document.createElement("canvas");
        src.width = w;
        src.height = h;
        const b = src.getContext("2d", { willReadFrequently: true });
        b.filter = `blur(${radius * S}px)`;
        b.drawImage(c, 0, 0);
      }
      const d = src.getContext("2d").getImageData(0, 0, w, h).data;
      const out = new Uint8Array(w * h);
      for (let i = 0; i < out.length; i += 1) out[i] = d[i * 4 + 3];
      return out;
    };
    return { read, sharp: read(blur) };
  };

  /** Draws an upright letter, sheared onto the diagonal. (cx, top) is the middle of its row. */
  const lean = (g, cx, top, hgt, path) => {
    g.save();
    g.transform(1, 0, -M, 1, cx + (M * hgt) / 2, top);
    g.beginPath();
    path(g);
    g.fill("evenodd");
    g.restore();
  };
  const letters = {
    L: (g, wd, hg, s) => g.fill(new Path2D(`M${-wd / 2} 0H${-wd / 2 + s}V${hg - s}H${wd / 2}V${hg}H${-wd / 2}Z`)),
    D: (g, wd, hg) => {
      const x = wd / 2 - hg / 2;
      g.moveTo(-wd / 2, 0);
      g.lineTo(x, 0);
      g.arc(x, hg / 2, hg / 2, -Math.PI / 2, Math.PI / 2);
      g.lineTo(-wd / 2, hg);
      g.closePath();
    },
    P: (g, wd, hg, s) => {
      const r = hg * 0.31;
      const x = wd / 2 - r;
      g.moveTo(-wd / 2, 0);
      g.lineTo(x, 0);
      g.arc(x, r, r, -Math.PI / 2, Math.PI / 2);
      g.lineTo(-wd / 2 + s, r * 2);
      g.lineTo(-wd / 2 + s, hg);
      g.lineTo(-wd / 2, hg);
      g.closePath();
      g.moveTo(x + r * 0.3, r);
      g.arc(x, r, r * 0.3, 0, Math.PI * 2);
    },
    S: (g, wd, hg, slit) => {
      const r = hg / 4;
      const L = -wd / 2;
      const Rr = wd / 2;
      g.moveTo(Rr, 0);
      g.lineTo(L + r, 0);
      g.arc(L + r, r, r, -Math.PI / 2, Math.PI / 2, true);
      g.lineTo(L, r * 2);
      g.lineTo(L, r * 3 - slit / 2);
      g.lineTo(Rr - r, r * 3 - slit / 2);
      g.lineTo(Rr - r, r * 3 + slit / 2);
      g.lineTo(L, r * 3 + slit / 2);
      g.lineTo(L, r * 4);
      g.lineTo(Rr - r, r * 4);
      g.arc(Rr - r, r * 3, r, Math.PI / 2, -Math.PI / 2, true);
      g.lineTo(Rr, r * 2);
      g.lineTo(Rr, r + slit / 2);
      g.lineTo(L + r, r + slit / 2);
      g.lineTo(L + r, r - slit / 2);
      g.lineTo(Rr, r - slit / 2);
      g.closePath();
    },
    N: (g, wd, hg, s) => {
      const L = -wd / 2;
      const Rr = wd / 2;
      const k = 0.66;
      g.rect(L, 0, wd, hg);
      g.moveTo(L + s * 1.12, 0);
      g.lineTo(Rr - s, 0);
      g.lineTo(Rr - s, hg * k);
      g.closePath();
      g.moveTo(Rr - s * 1.12, hg);
      g.lineTo(L + s, hg);
      g.lineTo(L + s, hg * (1 - k));
      g.closePath();
    },
    I: (g, wd, hg) => g.rect(-wd / 2, 0, wd, hg),
    V: (g, wd, hg) => {
      g.moveTo(-wd / 2, 0);
      g.lineTo(wd / 2, 0);
      g.lineTo(0, hg);
      g.closePath();
    },
  };

  /* ---------- force lines: Laplace's equation in the column, with the hole as an obstacle ---------- */
  const COL = HALF * Math.sin(TILT); // half width square to the axis
  const forceLines = (count) => {
    const step = 3.2;
    const reach = 640;
    const nx = Math.round((reach * 2) / step);
    const ny = Math.round(COL / step);
    const dy = COL / ny;
    const psi = new Float64Array((nx + 1) * (ny + 1));
    const solid = new Uint8Array(psi.length);
    for (let i = 0; i <= nx; i += 1)
      for (let j = 0; j <= ny; j += 1) {
        const k = i * (ny + 1) + j;
        const s = i * step - reach;
        const n = j * dy;
        psi[k] = j / ny;
        if (j === 0 || s * s + n * n <= (O.r + 3) ** 2) {
          psi[k] = 0;
          solid[k] = 1;
        }
        if (j === ny || i === 0 || i === nx) solid[k] = 1;
      }
    for (let it = 0; it < 520; it += 1)
      for (let i = 1; i < nx; i += 1)
        for (let j = 1; j < ny; j += 1) {
          const k = i * (ny + 1) + j;
          if (solid[k]) continue;
          const v = (psi[k - ny - 1] + psi[k + ny + 1] + psi[k - 1] + psi[k + 1]) / 4;
          psi[k] += 1.86 * (v - psi[k]);
        }
    const lines = [];
    for (let c = 1; c < count; c += 1) {
      const level = c / count;
      const pts = [];
      for (let i = 0; i <= nx; i += 1) {
        for (let j = 0; j < ny; j += 1) {
          const a = psi[i * (ny + 1) + j];
          const b = psi[i * (ny + 1) + j + 1];
          if (a <= level && b > level) {
            pts.push([i * step - reach, (j + (level - a) / (b - a)) * dy]);
            break;
          }
        }
      }
      lines.push(pts);
    }
    return lines;
  };
  const dir = [-Math.cos(TILT), Math.sin(TILT)]; // down the column
  const across = [dir[1], -dir[0]];
  const onColumn = (s, n) => [O.x + dir[0] * s + across[0] * n, O.y + dir[1] * s + across[1] * n];

  /* ---------- text ---------- */
  const setLines = (g, lines, { size, lead, weight = 500, at, y, align = "left" }) => {
    g.font = `${weight} ${size}px Jost`;
    g.textAlign = align;
    let yy = y;
    for (const l of lines) {
      if (l) g.fillText(l, at(yy - size * 0.34), yy);
      yy += lead;
    }
    return yy;
  };

  const red = plate((g) => {
    g.beginPath();
    [[-HALF, 0], [HALF, 0], [HALF, H], [-HALF, H]].forEach(([dx, y], i) => g[i ? "lineTo" : "moveTo"](axis(y) + dx, y));
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = 2.5;
    g.lineJoin = "round";
    for (const pts of forceLines(7))
      for (const side of [1, -1]) {
        g.beginPath();
        g.moveTo(...onColumn(-1400, side * pts[0][1]));
        pts.forEach(([s, n]) => g.lineTo(...onColumn(s, side * n)));
        g.lineTo(...onColumn(1700, side * pts.at(-1)[1]));
        g.stroke();
      }
    g.beginPath();
    g.moveTo(...onColumn(-1400, 0));
    g.lineTo(...onColumn(-O.r, 0));
    g.moveTo(...onColumn(O.r, 0));
    g.lineTo(...onColumn(1700, 0));
    g.stroke();
  });

  const spanH = TOP.base - TOP.span - 32;
  const spanMid = TOP.span + 16 + spanH / 2;
  const apex = onColumn(O.r, 0);
  const blue = plate((g) => {
    g.fillRect(-10, TOP.span, W + 20, 16);
    g.fillRect(-10, TOP.base - 16, W + 20, 16);
    const row = (cx, path) => lean(g, cx, TOP.span + 16, spanH, path);
    // the word bears on both edges of the sheet: S starts at the left edge, N is stretched to the right one
    const from = (M * spanH) / 2;
    row(from + 112, (k) => letters.S(k, 224, spanH, 25));
    row(from + 224 + 22 + 104, (k) => letters.P(k, 208, spanH, 92));
    const n0 = axis(TOP.base) + HALF + 2 + from; // clears the foot of the A
    const n1 = W - from;
    row((n0 + n1) / 2, (k) => letters.N(k, n1 - n0, spanH, 116));
    // the shared A: a frame standing on the lower chord, its point under the hole
    const bx = axis(TOP.base);
    g.beginPath();
    g.moveTo(apex[0], apex[1]);
    g.lineTo(bx + HALF - 14, TOP.base);
    g.lineTo(bx - HALF + 14, TOP.base);
    g.closePath();
    const door = 52;
    g.moveTo(bx + door + M * 0, TOP.base - 16);
    g.lineTo(bx - door, TOP.base - 16);
    g.lineTo(bx - door + M * 74, TOP.base - 90);
    g.bezierCurveTo(bx - door + M * 150 + 8, TOP.base - 158, bx + door + M * 142, TOP.base - 158, bx + door + M * 74, TOP.base - 90);
    g.closePath();
    g.fill("evenodd");
  });

  const black = plate((g) => {
    g.fillRect(0, 0, W, SLAB);
    lean(g, axis((TOP.L + O.y - O.r) / 2), TOP.L - 2, O.y - O.r - TOP.L + 2, (k) => {
      const hg = O.y - O.r - TOP.L + 2;
      const wd = 306;
      const s = 116;
      k.moveTo(-wd / 2, 0);
      k.lineTo(-wd / 2 + s, 0);
      k.lineTo(-wd / 2 + s, hg - s);
      k.lineTo(wd / 2, hg - s);
      k.lineTo(wd / 2, hg);
      k.lineTo(-wd / 2, hg);
      k.closePath();
    });
    const dh = H - TOP.base;
    lean(g, axis(TOP.base + dh / 2) + 4, TOP.base, dh, (k) => letters.D(k, HALF * 2 - 20, dh));

    // type hangs off the column: flush to it on the left, stepping along it on the right
    setLines(g, ["three lectures", "on what holds", "a building up"], { size: 86, lead: 85, weight: 500, y: 206, align: "right", at: (y) => axis(y) - HALF - 36 });

    const edge = (y) => axis(y) + HALF + 58;
    let y = 1434;
    const entry = (word, date, body) => {
      g.font = "700 37px Jost";
      g.textAlign = "left";
      const x = edge(y - 12);
      g.fillText(word, x, y);
      const wd = g.measureText(word).width;
      g.font = "500 37px Jost";
      g.fillText(date, x + wd + 14, y);
      y = setLines(g, body, { size: 26.5, lead: 32, weight: 400, y: y + 34, at: edge }) + 17;
    };
    entry("load", "thursday 21 january", ["everything wants to be on the floor.", "a column is how you say no."]);
    entry("span", "thursday 28 january", ["a stone beam always cracks from below.", "we will break one and show you why."]);
    entry("void", "thursday 4 february", ["windows, stepwells and the o in this sheet:", "where the load goes when the middle is gone."]);
    y += 2;
    setLines(g, ["all at 7 pm in the drawing hall. to get in,", "bring one sheet of a4 paper. by nine o’clock", "it will be holding up a brick."], { size: 26.5, lead: 32, weight: 600, y, at: edge });

    // reversed out of the slab
    g.globalCompositeOperation = "destination-out";
    g.font = "500 31px Jost";
    g.textAlign = "left";
    g.fillText("tapi school of building, surat", MARGIN, 53);
    g.textAlign = "right";
    g.fillText("2027", W - MARGIN, 53);
  });

  const holes = plate((g) => {
    const top = O.y - O.r;
    const hg = O.r * 2;
    g.beginPath();
    g.arc(O.x, O.y, O.r, 0, Math.PI * 2);
    g.fill();
    lean(g, O.x - 372, top, hg, (k) => letters.V(k, 300, hg));
    lean(g, O.x + HALF + 12 + 34, top, hg, (k) => letters.I(k, 68, hg));
    lean(g, O.x + HALF + 12 + 68 + 20 + O.r / 2, top, hg, (k) => letters.D(k, O.r, hg)); // half of the O
  });

  // printed on the board behind the sheet, seen through the hole
  const behind = plate((g) => {
    setLines(g, ["this much of the", "column is missing.", "nothing fell down."], { size: 24, lead: 29, weight: 500, y: O.y - 12, at: (y) => axis(y) - 74 });
  });

  /* ---------- printing ---------- */
  const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rnd = seeded(1923);
  const cells = new Float32Array(512 * 512).map(() => rnd());
  const noise = (x, y) => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    let fx = x - xf;
    let fy = y - yf;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const x0 = xf & 511;
    const x1 = (x0 + 1) & 511;
    const y0 = (yf & 511) << 9;
    const y1 = ((yf + 1) & 511) << 9;
    return (cells[y0 + x0] * (1 - fx) + cells[y0 + x1] * fx) * (1 - fy) + (cells[y1 + x0] * (1 - fx) + cells[y1 + x1] * fx) * fy;
  };
  const step = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  const PAPER = [213, 219, 224];
  const inks = [
    { p: red, soft: red.read(3.2), edge: red.read(1.1), rgb: [212, 33, 27], dx: 1.2, dy: -0.8, seed: 11, salt: 0.9 },
    { p: blue, soft: blue.read(3.2), edge: blue.read(1.1), rgb: [17, 58, 172], dx: -1.4, dy: 0.9, seed: 57, salt: 1 },
    { p: black, soft: black.read(3.2), edge: black.read(1.1), rgb: [21, 20, 23], dx: 0, dy: 0, seed: 131, salt: 0.8 },
  ].map((k) => ({ ...k, t: k.rgb.map((v, c) => v / PAPER[c]) }));

  const nearShade = holes.read(5);
  const farShade = holes.read(30);
  const canvas = document.getElementById("sheet");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(w, h);
  const out = img.data;
  const pick = (buf, x, y) => {
    const xi = Math.min(w - 1, Math.max(0, Math.round(x)));
    const yi = Math.min(h - 1, Math.max(0, Math.round(y)));
    return buf[yi * w + xi] / 255;
  };

  for (let y = 0; y < h; y += 1) {
    const my = y / S;
    for (let x = 0; x < w; x += 1) {
      const mx = x / S;
      const i = (y * w + x) * 4;
      const cut = holes.sharp[y * w + x] / 255;

      const fibre = noise(mx * 0.55, my * 1.6) * 0.5 + noise(mx * 1.7 + 40, my * 0.6) * 0.5 - 0.5;
      const cloud = noise(mx * 0.006 + 9, my * 0.006) - 0.5;
      const light = 1.018 - 0.05 * (mx / W) * 0.6 - 0.045 * (my / H) + cloud * 0.016;
      const tooth = light + fibre * 0.026 + (rnd() - 0.5) * 0.012;
      let r = PAPER[0] * tooth;
      let g = PAPER[1] * tooth;
      let b = PAPER[2] * tooth;

      let relief = 0;
      for (const k of inks) {
        const px = x - k.dx * S;
        const py = y - k.dy * S;
        const a = pick(k.p.sharp, px, py);
        const soft = pick(k.soft, px, py);
        if (a === 0 && soft === 0) continue;
        // ink creeps and starves along the edge
        const rough = (noise(mx * 0.62 + k.seed, my * 0.62) - 0.5) * 0.5 + (noise(mx * 1.9, my * 1.9 + k.seed) - 0.5) * 0.4;
        const c = a > 0.98 && soft > 0.97 ? 1 : step(0.18, 0.82, a + rough * 0.5 * (1 - Math.abs(2 * soft - 1)));
        if (c > 0) {
          const pool = noise(mx * 0.021 + k.seed, my * 0.021 + k.seed * 2) * 0.6 + noise(mx * 0.09 + k.seed, my * 0.09) * 0.4;
          const grit = noise(mx * 0.83 + k.seed * 3, my * 0.83);
          const pin = noise(mx * 1.31 + 7, my * 1.31 + k.seed);
          const bite = step(0.76, 0.97, pin * 0.62 + grit * 0.3 + (0.62 - pool) * 0.42) * k.salt * step(0.72, 1, soft);
          const squeeze = 1 - step(0.55, 0.98, soft);
          const d = Math.min(1, 0.915 + 0.075 * pool + 0.07 * squeeze) * (1 - 0.78 * bite) * c;
          r *= 1 + (k.t[0] - 1) * d;
          g *= 1 + (k.t[1] - 1) * d;
          b *= 1 + (k.t[2] - 1) * d;
        }
        relief += pick(k.edge, px + 0.8 * S, py + S) - pick(k.edge, px - 0.8 * S, py - S);
      }
      // the forme bites into the sheet: shadow on the near lip, light on the far one
      const lip = 1 - 0.07 * Math.max(-1, Math.min(1, relief));
      const glint = lip > 1 ? (lip - 1) * 120 : 0;
      r = Math.min(255, r * lip + glint);
      g = Math.min(255, g * lip + glint);
      b = Math.min(255, b * lip + glint);

      if (cut > 0) {
        // through the sheet: a yellow board 10mm behind, lit from the upper left
        const lit = Math.min(pick(nearShade, x - 14 * S, y - 22 * S), pick(nearShade, x - 7 * S, y - 11 * S) + 0.12);
        const room = pick(farShade, x - 6 * S, y - 9 * S);
        const sh = 0.36 + 0.64 * step(0.1, 0.9, lit);
        const ao = 0.8 + 0.2 * step(0.35, 1, room);
        const board = 0.985 + (noise(mx * 0.9, my * 0.9 + 77) - 0.5) * 0.04;
        const q = sh * ao * board;
        let yr = 252 * q ** 0.82;
        let yg = 200 * q ** 1.02;
        let yb = 6 + 6 * q;
        const type = behind.sharp[y * w + x] / 255;
        if (type) {
          yr += (30 - yr) * type * 0.94;
          yg += (24 - yg) * type * 0.94;
          yb += (20 - yb) * type * 0.94;
        }
        // the cut thickness of the paper, bright where it faces the light
        const e = pick(holes.sharp, x + 1.5 * S, y + 2.1 * S);
        if (e < 1) {
          const t = 1 - e;
          yr += (236 - yr) * t;
          yg += (240 - yg) * t;
          yb += (243 - yb) * t;
        }
        r += (yr - r) * cut;
        g += (yg - g) * cut;
        b += (yb - b) * cut;
      } else {
        // the sheet lifts very slightly at the lower edge of each hole
        const near = pick(nearShade, x - 2 * S, y - 3 * S);
        if (near > 0.02) {
          const t = near * 0.09;
          r *= 1 + t;
          g *= 1 + t;
          b *= 1 + t;
        }
      }
      out[i] = r;
      out[i + 1] = g;
      out[i + 2] = b;
      out[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  window.__ready = true;
})();
