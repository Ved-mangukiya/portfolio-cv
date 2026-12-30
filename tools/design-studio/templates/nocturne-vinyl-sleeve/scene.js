/**
 * A small ray tracer for one still: jacket, record and lacquer table, in millimetres.
 *
 * Object space: u right, v up, w towards the viewer. The jacket fills u -315..0, v 0..315.
 * The record's spindle sits exactly on the jacket's right edge, so every printed rule on the
 * sleeve runs straight into the gap between two tracks.
 */
(async () => {
  const PX = 8; // sleeve texture, px per mm
  const LPX = 14; // label texture, px per mm
  const C = LP.jacket / 2;
  const SANS = '"Instrument Sans"';
  const MONO = '"IBM Plex Mono"';
  await Promise.all(
    [`500 40px ${SANS}`, `600 40px ${SANS}`, `400 40px ${SANS}`, `400 40px ${MONO}`, `500 40px ${MONO}`, 'italic 400 40px "Newsreader"'].map((f) => document.fonts.load(f, "Nocturne 09 ⅓"))
  );

  /* ---------- artwork ---------- */
  const sheet = (mm, px, paint) => {
    const c = document.createElement("canvas");
    c.width = c.height = Math.round(mm * px);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.scale(px, px);
    g.fillStyle = g.strokeStyle = "#fff";
    g.textRendering = "geometricPrecision";
    paint(g);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const out = new Uint8Array(c.width * c.height);
    for (let i = 0; i < out.length; i += 1) out[i] = d[i * 4 + 3];
    return { data: out, size: c.width, px };
  };
  const type = (g, size, { family = SANS, weight = 500, stretch = "condensed", spacing = 0, align = "left" } = {}) => {
    g.font = `${weight} ${size}px ${family}`;
    g.fontStretch = family === SANS ? stretch : "normal";
    g.letterSpacing = `${spacing * size}px`;
    g.textAlign = align;
  };
  /** Sets text on a circle round (cx, cy). dir 1 reads clockwise with tops outward, -1 along the bottom. */
  const onArc = (g, text, cx, cy, radius, midDeg, dir = 1) => {
    const chars = [...text];
    const at = chars.map((_, i) => g.measureText(chars.slice(0, i + 1).join("")).width - g.measureText(chars[i]).width / 2);
    const total = g.measureText(text).width;
    chars.forEach((ch, i) => {
      const a = (midDeg * Math.PI) / 180 + (dir * (at[i] - total / 2)) / radius;
      g.save();
      g.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      g.rotate(a + (dir * Math.PI) / 2);
      g.textAlign = "center";
      g.fillText(ch, 0, 0);
      g.restore();
    });
  };

  const sleeve = sheet(LP.jacket, PX, (g) => {
    LP.rules.forEach((r, i) => {
      g.lineWidth = i === 0 || i === LP.rules.length - 1 ? 0.5 : 0.42;
      g.beginPath();
      g.moveTo(LP.jacket, C - r);
      g.lineTo(C, C - r);
      g.arc(C, C, r, -Math.PI / 2, Math.PI / 2, true);
      g.lineTo(LP.jacket, C + r);
      g.stroke();
    });
    const side = (s, sign) => {
      s.tracks.forEach(([no, name, secs], i) => {
        // Side B's running order starts at the bottom edge, so both sides read from the rim inwards.
        const b = LP.bands[i];
        const mid = (b.outer + b.inner) / 2;
        const size = (b.outer - b.inner) * 0.545;
        const y = C + sign * mid;
        type(g, size, { weight: 500 });
        g.fillText(name, C + 13, y + size * 0.35);
        type(g, size * 0.6, { family: MONO, weight: 400, align: "right", spacing: -0.03 });
        g.fillText(clock(secs), LP.jacket - 6, y + size * 0.6 * 0.33);
        type(g, 4.6, { family: MONO, weight: 400 });
        g.fillText(no, C + 1.5, y + 1.55);
      });
      const y = C + sign * (LP.musicOuter + 5.9);
      type(g, 4.6, { weight: 500, stretch: "normal" });
      g.fillText(`Side ${sign < 0 ? "A" : "B"}, ${s.city}`, C + 13, y + 1.6);
      type(g, 4.4, { family: MONO, weight: 400, align: "right" });
      g.fillText(clock(s.tracks.reduce((a, t) => a + t[2], 0)), LP.jacket - 6, y + 1.5);
    };
    side(LP.sideA, -1);
    side(LP.sideB, 1);

    const band = (i) => (LP.bands[i].outer + LP.bands[i].inner) / 2;
    type(g, 23, { weight: 600, stretch: "normal", spacing: 0.015 });
    onArc(g, "Nocturne 09", C, C, band(0) - 23 * 0.35, 226);
    type(g, 13.1, { weight: 500 });
    onArc(g, "One eclipse, two rooms", C, C, band(0) + 13.1 * 0.35, 134, -1);
    type(g, 6.4, { weight: 500, stretch: "semi-condensed", spacing: 0.02 });
    onArc(g, "Ira Kapadia, alto saxophone", C, C, band(1) - 2.2, 214);
    onArc(g, "Sohrab Vakil, piano", C, C, band(2) - 2.2, 214);
    onArc(g, "Natsu Arai, double bass", C, C, band(1) + 2.2, 146, -1);
    onArc(g, "Ken Hirose, drums", C, C, band(2) + 2.2, 146, -1);

    type(g, 4.5, { family: MONO, weight: 400 });
    ["NCT-009", "Stereo", "33⅓ rpm"].forEach((t, i) => g.fillText(t, 8, 12.6 + i * 6.2));
    type(g, 4.7, { weight: 400, stretch: "normal" });
    ["Put the record away", "and the moon goes red.", "Pull it out and the light", "comes back."].forEach((t, i, a) =>
      g.fillText(t, 8, LP.jacket - 9 - (a.length - 1 - i) * 6.1)
    );
  });

  const label = sheet(LP.labelR * 2 + 2, LPX, (g) => {
    g.translate(LP.labelR + 1, LP.labelR + 1);
    type(g, 37, { weight: 600, stretch: "normal", spacing: -0.02 });
    g.fillText("A", 9.6, -2.5);
    type(g, 7.6, { weight: 500, stretch: "normal" });
    g.fillText("33⅓ rpm", 10.6, 9.5);
    type(g, 4.7, { family: MONO, weight: 400 });
    g.fillText("Mumbai", 10.7, 18);
    g.fillText("20:56", 10.7, 24.4);
    g.fillText("NCT-009", 10.7, 30.8);
  });

  const moonSize = 1024;
  const moon = await moonMap(moonSize);
  const moonAt = (x, y) => {
    // x, y in radii from the centre of the moon, y down
    const px = (x * 0.5 + 0.5) * (moonSize - 1);
    const py = (y * 0.5 + 0.5) * (moonSize - 1);
    if (px < 0 || py < 0 || px >= moonSize - 1 || py >= moonSize - 1) return 0.4;
    const xi = px | 0;
    const yi = py | 0;
    const fx = px - xi;
    const fy = py - yi;
    const i = yi * moonSize + xi;
    return (moon[i] * (1 - fx) + moon[i + 1] * fx) * (1 - fy) + (moon[i + moonSize] * (1 - fx) + moon[i + moonSize + 1] * fx) * fy;
  };
  const inkAt = (t, xmm, ymm) => {
    const px = xmm * t.px - 0.5;
    const py = ymm * t.px - 0.5;
    if (px < 0 || py < 0 || px >= t.size - 1 || py >= t.size - 1) return 0;
    const xi = px | 0;
    const yi = py | 0;
    const fx = px - xi;
    const fy = py - yi;
    const i = yi * t.size + xi;
    const d = t.data;
    return ((d[i] * (1 - fx) + d[i + 1] * fx) * (1 - fy) + (d[i + t.size] * (1 - fx) + d[i + t.size + 1] * fx) * fy) / 255;
  };

  /* ---------- groove noise, one value per 0.05mm of radius ---------- */
  const RN = 3200;
  const ringTilt = new Float32Array(RN);
  const ringTone = new Float32Array(RN);
  {
    const rnd = seeded(33);
    const layer = (step, seedOff) => {
      const k = new Float32Array(Math.ceil(RN / step) + 3);
      for (let i = 0; i < k.length; i += 1) k[i] = rnd() * 2 - 1;
      return (i) => {
        const p = i / step + seedOff;
        const a = p | 0;
        const f = p - a;
        return k[a] * (1 - f) + k[a + 1] * f;
      };
    };
    const f1 = layer(5, 0.2);
    const f2 = layer(11, 0.4);
    const f3 = layer(34, 0.1);
    const f4 = layer(130, 0.6);
    for (let i = 0; i < RN; i += 1) {
      ringTilt[i] = 0.034 * f1(i) + 0.03 * f2(i) + 0.022 * f3(i) + 0.012 * f4(i);
      ringTone[i] = 1 + 0.3 * f2(i) + 0.26 * f1(RN - 1 - i) + 0.2 * f3(RN - 1 - i) + 0.16 * f4(i);
    }
  }

  /* ---------- lights, in object space relative to the spindle ---------- */
  const lights = [
    { p: [760, 640, 700], c: [1, 0.6, 0.17], e: 1.62, s: 0.07 },
    { p: [640, -980, 560], c: [1, 0.46, 0.11], e: 0.4, s: 0.05 },
    { p: [-900, 260, 560], c: [1, 0.55, 0.15], e: 0.15, s: 0.055 },
  ];

  /* ---------- camera ---------- */
  const W = 1600;
  const H = 1000;
  const SCALE = 2.6; // px per mm at the spindle
  const DIST = 2600;
  const F = SCALE * DIST;
  const X0 = W * 0.618034; // the spindle, and the jacket's open edge, stand on the right golden vertical
  const TURN = (21.18 * Math.PI) / 180; // and this turn puts the moon's centre on the left one, 38.2%
  const BASE = 866; // screen y where the jacket meets the table
  const EYE = 62; // camera height, mm
  const horizon = BASE - EYE * SCALE;
  const camX = -(X0 - W / 2) / SCALE;
  const cosT = Math.cos(TURN);
  const sinT = Math.sin(TURN);
  // camera in object space
  const cu = camX * cosT + DIST * sinT;
  const cv = EYE;
  const cw = -camX * sinT + DIST * cosT;

  const Z_DISC = -2.3;
  const Z_BACK = -4.8;
  const BOARD = 1.1;
  const R2 = LP.discR * LP.discR;
  const HOLE2 = LP.windowR * LP.windowR;

  let R = 0;
  let G = 0;
  let B = 0;
  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  const brassRamp = (l) => {
    // tarnish to polished brass, linear light
    if (l < 0.35) {
      const t = l / 0.35;
      R = 0.02 + t * 0.15;
      G = 0.007 + t * 0.062;
      B = 0.002 + t * 0.012;
    } else if (l < 0.7) {
      const t = (l - 0.35) / 0.35;
      R = 0.17 + t * 0.5;
      G = 0.069 + t * 0.33;
      B = 0.014 + t * 0.088;
    } else {
      const t = (l - 0.7) / 0.3;
      R = 0.67 + t * 0.5;
      G = 0.399 + t * 0.46;
      B = 0.102 + t * 0.36;
    }
  };

  /** Anisotropic highlight for a circular grain, summed over the lights. Returns via R, G, B. */
  const grain = (du, dv, r, vu, vv, vw, tilt, width, wall) => {
    R = G = B = 0;
    const tu = -dv / r;
    const tv = du / r;
    const ru = du / r;
    const rv = dv / r;
    for (let j = 0; j < lights.length; j += 1) {
      const l = lights[j];
      let lu = l.p[0] - du;
      let lv = l.p[1] - dv;
      let lw = l.p[2];
      const d2 = lu * lu + lv * lv + lw * lw;
      const inv = 1 / Math.sqrt(d2);
      lu *= inv;
      lv *= inv;
      lw *= inv;
      let hu = lu + vu;
      let hv = lv + vv;
      let hw = lw + vw;
      const hi = 1 / Math.sqrt(hu * hu + hv * hv + hw * hw);
      hu *= hi;
      hv *= hi;
      hw *= hi;
      const ht = hu * tu + hv * tv + tilt;
      const hr = hu * ru + hv * rv;
      const s = l.s * width;
      const q = (ht * ht) / (2 * s * s);
      if (q > 14) continue;
      // tight core on a wide skirt
      let k = Math.exp(-q) * 0.8 + 0.2 / (1 + q * 1.1) ** 2;
      const psi = Math.atan2(Math.abs(hr), hw);
      const side = (psi - 0.62) / 0.42;
      k *= 1 - wall + wall * Math.exp(-0.5 * side * side);
      k *= (l.e * 1.35e6) / d2;
      R += k * l.c[0];
      G += k * l.c[1];
      B += k * l.c[2];
    }
  };

  const shadeDisc = (u, v, vu, vv, vw) => {
    const du = u;
    const dv = v - C;
    const r = Math.sqrt(du * du + dv * dv);
    const phi = Math.atan2(dv, du);
    // the jacket sits 2mm above the record: soft occlusion beside its edge and inside the window
    let occ = 1;
    if (u > 0) occ = 0.12 + 0.88 * smooth(-0.6, 7, u);
    else {
      const e = LP.windowR - Math.sqrt((u + C) * (u + C) + dv * dv);
      occ = 0.18 + 0.82 * smooth(-0.4, 6.5, e);
    }

    if (r < LP.labelR) {
      if (r < 3.65) {
        R = G = B = 0.0016;
        if (r > 3.1) R = G = B = 0.05;
        return;
      }
      const m = moonAt(du / LP.windowR, -dv / LP.windowR);
      const fibre = 0.9 + 0.2 * noiseTile(u * 7 + 90, v * 7);
      const lit = 0.55 + 0.6 * smooth(-60, 60, du * 0.6 + dv * 0.75);
      const l = (0.22 + 1.45 * m) * fibre * lit;
      let cr = 0.15 * l;
      let cg = 0.0132 * l;
      let cb = 0.0142 * l;
      // brass rim: spun metal with its own sharp fan of light
      const rim = smooth(45.2, 45.45, r) * (1 - smooth(49.45, 49.75, r));
      if (rim > 0) {
        grain(du, dv, r, vu, vv, vw, ringTilt[((r - 40) * 60) | 0] * 0.7, 1.7, 0);
        const spun = 0.8 + 0.4 * noiseTile(r * 26, 3.3);
        const a = 0.085 * spun;
        cr += rim * (a * 0.95 + R * 0.62 * spun - cr);
        cg += rim * (a * 0.6 + G * 0.6 * spun - cg);
        cb += rim * (a * 0.17 + B * 0.5 * spun - cb);
      }
      const ink = inkAt(label, du + LP.labelR + 1, LP.labelR + 1 - dv);
      if (ink > 0) {
        const f = (0.62 + 0.5 * lit) * (0.86 + 0.28 * noiseTile(u * 11, v * 11 + 50));
        cr += ink * (0.62 * f - cr);
        cg += ink * (0.37 * f - cg);
        cb += ink * (0.094 * f - cb);
      }
      const press = 1 - 0.55 * (1 - smooth(0, 0.7, LP.labelR - r));
      R = cr * occ * press;
      G = cg * occ * press;
      B = cb * occ * press;
      return;
    }

    let k = ((r - 0) * 20) | 0;
    if (k >= RN) k = RN - 1;
    let tilt = ringTilt[k] + 0.016 * Math.sin(2 * phi + 1.1) + 0.011 * Math.sin(3 * phi + 0.4) * (r / 150);
    let tone = ringTone[k];
    let width = 1;
    let wall = 0.72;
    let gain = 0.4;
    let base = 0.0042;
    let line = 0;
    // loud and quiet passages drift as the groove runs round
    tone *= 0.82 + 0.36 * noiseTile(r * 0.9, phi * 3.2 + 60 + r * 0.05);

    if (r > LP.discR - 1.3) {
      // rounded rim
      const e = (r - (LP.discR - 1.3)) / 1.3;
      tone = 0.55 + 1.5 * e;
      width = 2.4;
      wall = 0;
      gain = 0.42;
      base = 0.012 + 0.03 * e;
      tilt = 0;
    } else if (r > LP.musicOuter) {
      gain = 0.16;
      width = 0.8;
      base = 0.0032;
      line = Math.max(0, 1 - Math.abs(r - LP.musicOuter - 0.15) / 0.34);
    } else if (r < LP.musicInner) {
      // dead wax: polished, with the run-out spiral
      gain = 0.1;
      width = 0.62;
      base = 0.0036;
      const turn = (((phi / (2 * Math.PI) + 1) % 1) + 1) % 1;
      for (let n = 0; n < 3; n += 1) {
        const rr = LP.musicInner - 0.4 - (n + turn) * 3.1;
        line = Math.max(line, 0.8 * Math.max(0, 1 - Math.abs(r - rr) / 0.26));
      }
      line = Math.max(line, 0.8 * Math.max(0, 1 - Math.abs(r - (LP.musicInner - 9.7)) / 0.26));
      line = Math.max(line, Math.max(0, 1 - Math.abs(r - LP.musicInner + 0.1) / 0.3));
    } else {
      for (let i = 0; i < 3; i += 1) {
        const mid = LP.bands[i].inner - LP.gap / 2;
        const d = Math.abs(r - mid);
        if (d < LP.gap / 2) {
          gain = 0.12;
          width = 0.8;
          base = 0.0028;
          tone = 1;
          line = Math.max(0, 1 - d / 0.3);
        }
      }
    }
    grain(du, dv, r, vu, vv, vw, tilt, width, wall);
    const fres = 1 + 5 * (1 - vw) ** 2;
    let cr = R * gain * tone + base * 1.06 * fres;
    let cg = G * gain * tone + base * 0.95 * fres;
    let cb = B * gain * tone + base * 0.92 * fres;
    if (line > 0) {
      // a single wide groove catches light all the way round
      grain(du, dv, r, vu, vv, vw, 0, 3.4, 0.2);
      cr += line * (0.05 + R * 0.5);
      cg += line * (0.032 + G * 0.5);
      cb += line * (0.0105 + B * 0.5);
    }
    // a little dust, only where the light rakes
    const speck = noiseTile(u * 3.1 + 300, v * 3.1 + 11);
    if (speck > 0.985) {
      const a = (speck - 0.985) * 9 * (0.1 + R);
      cr += a;
      cg += a * 0.86;
      cb += a * 0.66;
    }
    R = cr * occ;
    G = cg * occ;
    B = cb * occ;
  };

  const shadePrint = (u, v) => {
    // the inside wall of the jacket, printed with the moon
    const x = u + C;
    const y = v - C;
    const d = Math.sqrt(x * x + y * y);
    const m = moonAt(x / LP.windowR, -y / LP.windowR);
    const limb = Math.sqrt(Math.max(0, 1 - (d / (LP.windowR * 1.05)) ** 2));
    const l = Math.min(1.1, (0.13 + 1.13 * m) * (0.76 + 0.33 * limb));
    brassRamp(l);
    const grainy = 0.95 + 0.1 * noiseTile(u * 9, v * 9);
    let cr = R * grainy;
    let cg = G * grainy;
    let cb = B * grainy;
    // edge of the record's shadow: soft, and red as the edge of Earth's shadow is
    const e = Math.sqrt(u * u + y * y) - LP.discR;
    const s = smooth(-3, 21, e);
    const red = 1 - smooth(1, 19, e);
    cr = cr * (0.04 + 0.96 * s) + 0.045 * red * (0.4 + m);
    cg = cg * (0.01 + 0.99 * s) * (1 - 0.8 * red) + 0.0035 * red;
    cb = cb * (0.01 + 0.99 * s) * (1 - 0.7 * red) + 0.0036 * red;
    const rimShade = 0.45 + 0.55 * smooth(-0.3, 1.9, LP.windowR - d);
    R = cr * rimShade;
    G = cg * rimShade;
    B = cb * rimShade;
  };

  const shadeJacket = (u, v, vu, vv, vw) => {
    const x = u + LP.jacket;
    const y = LP.jacket - v;
    const e = Math.min(x, y, LP.jacket - x, LP.jacket - y);
    // uncoated black board: broad light from the right, a cooler breath from above
    const key = 0.34 + 0.66 * smooth(-40, 330, x * 0.8 + (LP.jacket - y) * 0.34);
    const tooth = 0.86 + 0.28 * noiseTile(x * 5.2, y * 5.2) * (0.7 + 0.6 * noiseTile(x * 1.3 + 40, y * 1.3));
    const cloud = 0.86 + 0.28 * fbm(x * 0.035 + 7, y * 0.035 + 3, 3);
    let base = 0.0105 * key * tooth * cloud;
    // ring wear: the record inside has rubbed the ink over the years
    const dx = x - C;
    const dy = y - C;
    const d = Math.sqrt(dx * dx + dy * dy);
    const patch = smooth(0.5, 0.78, fbm(Math.atan2(dy, dx) * 5 + 30, d * 0.05, 3) + 0.08);
    const ring = Math.exp(-(((d - 150.4) / 1.5) ** 2)) * patch * smooth(0.36, 0.7, noiseTile(x * 2.4, y * 2.4));
    const edgeN = noiseTile(x * 1.7 + 200, y * 1.7) * 0.7 + noiseTile(x * 6, y * 6 + 99) * 0.5;
    const corner = Math.min(Math.hypot(Math.min(x, LP.jacket - x), Math.min(y, LP.jacket - y)), 40);
    const run = smooth(0.6, 0.78, noiseTile((x + y * 1.7) * 0.021 + 5, (x - y) * 0.019 + 3));
    const rub =
      smooth(0.95, 0.05, e) * (0.16 + 0.84 * run) * smooth(0.3, 0.8, edgeN) * 0.75 + smooth(6.5, 0.3, corner) * smooth(0.42, 0.78, edgeN);
    const wear = 0.026 * ring * key + 0.075 * Math.min(1, rub) * key;
    let cr = base * 1.04 + wear;
    let cg = base * 0.985 + wear * 0.9;
    let cb = base * 0.98 + wear * 0.76;

    const ink = inkAt(sleeve, x, y);
    if (ink > 0.004) {
      // hot-stamped brass: mirrors the key light, so it warms towards the record
      const sheen = Math.exp(-(((x * 0.86 + y * 0.5 - 214) / 62) ** 2));
      const lobe = 0.36 + 0.3 * smooth(-30, 330, x) + 0.12 * smooth(300, 20, y) + 0.5 * sheen;
      const flaw = 0.86 + 0.28 * noiseTile(x * 8 + 11, y * 8 + 60);
      const worn = 1 - 0.75 * ring;
      const relief = inkAt(sleeve, x, y + 0.16) - inkAt(sleeve, x, y - 0.16);
      const f = Math.max(0, lobe * flaw * worn * (1 + 0.55 * relief));
      cr += ink * (0.68 * f - cr);
      cg += ink * ((0.4 + 0.05 * sheen) * f - cg);
      cb += ink * ((0.096 + 0.07 * sheen) * f - cb);
    }
    // cut edge of the window catches the light on the side facing it
    const hole = d - LP.windowR;
    if (hole < 0.55) {
      const a = Math.atan2(-dy, dx);
      const k = 0.05 + 0.5 * Math.max(0, Math.cos(a - Math.PI - 0.5)) ** 2;
      cr += k * 0.7;
      cg += k * 0.44;
      cb += k * 0.15;
    }
    R = cr;
    G = cg;
    B = cb;
  };

  /** Traces the object only. Returns false when the ray misses it. */
  const hitObject = (ou, ov, ow, du, dv, dw) => {
    const inv = 1 / dw;
    let t = -ow * inv;
    let u = ou + du * t;
    let v = ov + dv * t;
    const vu = -du;
    const vv = -dv;
    const vw = -dw;
    if (t > 0 && u <= 0 && u >= -LP.jacket && v >= 0 && v <= LP.jacket) {
      const x = u + C;
      const y = v - C;
      if (x * x + y * y > HOLE2) {
        shadeJacket(u, v, vu, vv, vw);
        return true;
      }
      // through the window: does the ray meet the cut wall of the board?
      t = (-BOARD - ow) * inv;
      const uu = ou + du * t + C;
      const vvv = ov + dv * t - C;
      if (uu * uu + vvv * vvv > HOLE2) {
        const a = Math.atan2(vvv, uu);
        const k = 0.012 + 0.24 * Math.max(0, Math.cos(a - Math.PI - 0.3)) ** 2;
        R = k * 0.75;
        G = k * 0.48;
        B = k * 0.18;
        return true;
      }
      t = (Z_DISC - ow) * inv;
      u = ou + du * t;
      v = ov + dv * t;
      if (u * u + (v - C) * (v - C) < R2) {
        shadeDisc(u, v, vu, vv, vw);
        return true;
      }
      t = (Z_BACK - ow) * inv;
      shadePrint(ou + du * t, ov + dv * t);
      return true;
    }
    // the open side of the pocket, seen edge on
    if (du < 0) {
      const ts = -ou / du;
      const ws = ow + dw * ts;
      const vs = ov + dv * ts;
      if (ts > 0 && vs >= 0 && vs <= LP.jacket && ws <= 0 && ws >= -7.2) {
        const lip = ws > -BOARD || ws < -5.4;
        const k = lip ? 0.075 * (0.8 + 0.4 * noiseTile(vs * 3, ws * 9)) : 0.002;
        R = k * 0.8;
        G = k * 0.62;
        B = k * 0.4;
        return true;
      }
    }
    t = (Z_DISC - ow) * inv;
    u = ou + du * t;
    v = ov + dv * t;
    if (t > 0 && u > 0 && u * u + (v - C) * (v - C) < R2) {
      shadeDisc(u, v, vu, vv, vw);
      return true;
    }
    return false;
  };

  /** Night: nearly nothing, with the light that comes before moonrise low on the right. */
  const sky = (sx, rise) => {
    const side = Math.exp(-(((sx - 1390) / 430) ** 2));
    const glow = side * (0.72 * Math.exp(-Math.max(0, rise) * 34) + 0.9 * Math.exp(-Math.max(0, rise) * 260));
    R = 0.0027 + 0.0115 * glow;
    G = 0.0026 + 0.0059 * glow;
    B = 0.0028 + 0.0015 * glow;
  };

  const swell = (x, z) => {
    // small-angle slopes of the lacquer, stretched across the view
    const a = noiseTile(x * 0.0042 + 20, z * 0.0065 + 3) - 0.5;
    const b = noiseTile(x * 0.008 + 70, z * 0.0145 + 9) - 0.5;
    const c = noiseTile(x * 0.017 + 5, z * 0.031 + 33) - 0.5;
    return a * 0.004 + b * 0.0046 + c * 0.0034;
  };

  /* ---------- picture ---------- */
  const canvas = document.getElementById("scene");
  const S = Math.min(1.6, window.devicePixelRatio || 1); // masters are 1800px wide
  const w = (canvas.width = Math.round(W * S));
  const h = (canvas.height = Math.round(H * S));
  const light = new Float32Array(w * h * 3);
  const rnd = seeded(2025);
  const quad = S > 1 ? [[0.25, 0.25], [0.75, 0.75]] : [[0.12, 0.38], [0.38, 0.88], [0.62, 0.12], [0.88, 0.62]];
  const tableSamples = S > 1 ? 9 : 18;

  for (let py = 0; py < h; py += 1) {
    for (let px = 0; px < w; px += 1) {
      const sy0 = (py + 0.5) / S;
      const water = sy0 > horizon + 0.6;
      let ar = 0;
      let ag = 0;
      let ab = 0;
      let n = 0;
      let missed = 0;
      for (let q = 0; q < quad.length; q += 1) {
        const sx = (px + quad[q][0]) / S;
        const sy = (py + quad[q][1]) / S;
        const dx = (sx - W / 2) / F;
        const dy = (horizon - sy) / F;
        // world direction (dx, dy, -1) into object space
        const len = 1 / Math.sqrt(dx * dx + dy * dy + 1);
        const du = (dx * cosT - sinT) * len;
        const dw = (-dx * sinT - cosT) * len;
        if (hitObject(cu, cv, cw, du, dy * len, dw)) {
          ar += R;
          ag += G;
          ab += B;
          n += 1;
        } else if (!water) {
          sky(sx, dy);
          ar += R;
          ag += G;
          ab += B;
          n += 1;
        } else missed += 1;
      }
      if (missed) {
        // the table: trace the mirrored ray, several times, over the lacquer's faint unevenness
        let tr = 0;
        let tg = 0;
        let tb = 0;
        const many = Math.max(3, Math.round((tableSamples * missed) / quad.length));
        for (let q = 0; q < many; q += 1) {
          const sx = (px + rnd()) / S;
          const sy = (py + (q + rnd()) / many) / S;
          const dx = (sx - W / 2) / F;
          const dy = Math.min(-1e-5, (horizon - sy) / F);
          const t = EYE / -dy;
          const wx = camX + dx * t;
          const wz = DIST - t;
          const slope = swell(wx, wz) + (rnd() + rnd() - 1) * 0.0009;
          const side = (rnd() - 0.5) * 0.0007;
          const rx = dx + side;
          const ry = -dy + 2 * slope;
          const ou = wx * cosT + wz * sinT;
          const ow = -wx * sinT + wz * cosT;
          const len = 1 / Math.sqrt(rx * rx + ry * ry + 1);
          const du = (rx * cosT - sinT) * len;
          const dw = (-rx * sinT - cosT) * len;
          const reach = wz > 0 && ow > 0 && hitObject(ou, 0.01, ow, du, ry * len, dw);
          if (!reach) sky(sx, Math.abs(ry));
          const near = Math.exp(-Math.max(0, wz) / 900);
          const k = reach ? 0.44 * near + 0.05 : 0.62;
          tr += R * k;
          tg += G * k;
          tb += B * k;
        }
        const part = missed / quad.length;
        ar = (n ? ar / quad.length : 0) + (tr / many) * part;
        ag = (n ? ag / quad.length : 0) + (tg / many) * part;
        ab = (n ? ab / quad.length : 0) + (tb / many) * part;
      } else {
        ar /= n;
        ag /= n;
        ab /= n;
      }
      const i = (py * w + px) * 3;
      light[i] = ar;
      light[i + 1] = ag;
      light[i + 2] = ab;
    }
  }

  /* ---------- lens: a little halation round the brightest metal ---------- */
  const q = Math.round(4 * S);
  const bw = Math.ceil(w / q);
  const bh = Math.ceil(h / q);
  let halo = new Float32Array(bw * bh * 3);
  for (let y = 0; y < h; y += 1) {
    const by = ((y / q) | 0) * bw;
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 3;
      const j = (by + ((x / q) | 0)) * 3;
      const lum = light[i] * 0.3 + light[i + 1] * 0.6 + light[i + 2] * 0.1;
      const over = Math.max(0, lum - 0.46) / (lum + 1e-6) / (q * q);
      for (let c = 0; c < 3; c += 1) halo[j + c] += light[i + c] * over;
    }
  }
  const blur = (src, stepX, radius) => {
    const out = new Float32Array(src.length);
    const kern = [];
    let sum = 0;
    for (let k = -radius; k <= radius; k += 1) {
      kern.push(Math.exp((-2.6 * k * k) / (radius * radius)));
      sum += kern.at(-1);
    }
    for (let y = 0; y < bh; y += 1)
      for (let x = 0; x < bw; x += 1)
        for (let c = 0; c < 3; c += 1) {
          let s = 0;
          for (let k = -radius; k <= radius; k += 1) {
            const xx = stepX ? Math.min(bw - 1, Math.max(0, x + k)) : x;
            const yy = stepX ? y : Math.min(bh - 1, Math.max(0, y + k));
            s += src[(yy * bw + xx) * 3 + c] * kern[k + radius];
          }
          out[(y * bw + x) * 3 + c] = s / sum;
        }
    return out;
  };
  const tight = blur(blur(halo, true, 5), false, 5);
  const wide = blur(blur(halo, true, 22), false, 22);

  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(w, h);
  const encode = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  for (let y = 0; y < h; y += 1) {
    const fy = Math.min(bh - 1.001, Math.max(0, (y + 0.5) / q - 0.5));
    const y0 = fy | 0;
    const ty = fy - y0;
    for (let x = 0; x < w; x += 1) {
      const fx = Math.min(bw - 1.001, Math.max(0, (x + 0.5) / q - 0.5));
      const x0 = fx | 0;
      const tx = fx - x0;
      const i = (y * w + x) * 3;
      const o = (y * w + x) * 4;
      const a = (y0 * bw + x0) * 3;
      const b = a + bw * 3;
      const vx = (x / w - 0.5) * 1.08;
      const vy = (y / h - 0.48) * 1.05;
      const vig = 1 - 0.42 * smooth(0.32, 0.86, Math.sqrt(vx * vx + vy * vy));
      const film = (rnd() - 0.5) * 0.0165;
      for (let c = 0; c < 3; c += 1) {
        const mixAt = (buf) => (buf[a + c] * (1 - tx) + buf[a + 3 + c] * tx) * (1 - ty) + (buf[b + c] * (1 - tx) + buf[b + 3 + c] * tx) * ty;
        const l = (light[i + c] + mixAt(tight) * 0.3 + mixAt(wide) * 0.42) * vig;
        const t = (l * (1 + l / 2.2)) / (1 + l * 0.82);
        image.data[o + c] = Math.max(0, Math.min(1, encode(t) + film)) * 255;
      }
      image.data[o + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  document.title = `Nocturne 09 ${Math.round(performance.now())}ms`;
  window.__ready = true;
})();
