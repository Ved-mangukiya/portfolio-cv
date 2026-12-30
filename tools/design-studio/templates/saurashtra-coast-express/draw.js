/* Saurashtra by Rail. Everything turns round one point: the headlamp, at (700, 764). */
const W = 1400, H = 2000;
const CX = 700, CY = 764;      // headlamp = pole of the night sky = centre of the sun
const HZ = 1360;               // horizon, eye level 0.7 m above the rail
const INK = {
  paper: [245, 232, 203],
  moon: [208, 226, 212],
  sea: [118, 170, 163],
  teal: [30, 114, 117],
  deep: [12, 74, 85],
  night: [7, 45, 55],
  ink: [4, 27, 35],
  straw: [248, 212, 134],
  gold: [230, 165, 55],
  coral: [239, 91, 66],
  rust: [170, 47, 41],
};
const L = window.Litho(document.getElementById("sheet"), W, H, INK.paper);
const { print } = L;
const rad = (d) => (d * Math.PI) / 180;
const UP = -Math.PI / 2, DOWN = Math.PI / 2;

/* ---------- stencils and fades ---------- */
function ring(r0, r1, a0 = 0, a1 = Math.PI * 2, cx = CX, cy = CY) {
  const p = new Path2D();
  p.arc(cx, cy, r1, a0, a1);
  p.arc(cx, cy, r0, a1, a0, true);
  p.closePath();
  return p;
}
function poly(pts) {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
}
const fill = (style) => (c) => { c.fillStyle = style(c); c.fillRect(-10, -10, W + 20, H + 20); };
const stops = (gr, list) => { list.forEach(([o, a]) => gr.addColorStop(o, `rgba(0,0,0,${a})`)); return gr; };
const fadeR = (r0, r1, list, cx = CX, cy = CY) => fill((c) => stops(c.createRadialGradient(cx, cy, r0, cx, cy, r1), list));
const fadeL = (x0, y0, x1, y1, list) => fill((c) => stops(c.createLinearGradient(x0, y0, x1, y1), list));

/* ---------- 1. the sky ---------- */
const STEP = [330, 420, 490, 560, 630, 700, 840, 910, 1050]; // steps of 70, the module of the sheet
const SKY = [0, 0, W, HZ + 4];
const half = (side) => (side < 0 ? [DOWN, DOWN + Math.PI] : [UP, DOWN]);

// Night: every step is dark where it starts and lifts towards its rim.
print(INK.night, (c) => c.fillRect(0, 0, CX, HZ + 4), 1, { box: SKY });
STEP.slice(0, -1).forEach((r, i) => {
  const r1 = STEP[i + 1];
  const [a, b] = half(-1);
  const lift = [0.62, 0.72, 0.85, 0.8, 0.76, 0.7, 0.55, 0.45][i];
  print(INK.ink, ring(r, r1, a, b), fadeR(r, r1, [[0, 0.85], [0.45, 0.1], [1, 0]]), { box: SKY, soft: 0.5 });
  print(INK.deep, ring(r, r1, a, b), fadeR(r, r1, [[0, 0], [0.35, 0.05], [1, lift]]), { box: SKY, soft: 0.55 });
});
print(INK.teal, (c) => c.fillRect(0, 900, CX, HZ - 896), fadeL(0, HZ, 0, 960, [[0, 0.62], [0.4, 0.2], [1, 0]]), { box: SKY });

// Day: the same steps, printed in fire.
const day = [
  [INK.coral, INK.rust, 0.95],
  [INK.coral, INK.rust, 0.62],
  [INK.coral, INK.rust, 0.42],
  [INK.gold, INK.coral, 0.8],
  [INK.straw, INK.gold, 0.95],
  [INK.paper, INK.gold, 0.8],
  [INK.moon, INK.sea, 0.85],
  [INK.sea, INK.teal, 0.95],
];
print(INK.straw, (c) => c.fillRect(CX, 0, CX, HZ + 4), 1, { box: SKY });
day.forEach(([base, shade, k], i) => {
  const [a, b] = half(1);
  const s = ring(STEP[i], STEP[i + 1], a, b);
  print(base, s, 1, { box: SKY });
  print(shade, s, fadeR(STEP[i], STEP[i + 1], [[0, k], [0.5, k * 0.36], [1, 0]]), { box: SKY, soft: 0.34 });
});
// Rays: one hard edge, one soft, every 15 degrees.
for (let d = -90; d < 90; d += 15) {
  const p = new Path2D();
  p.moveTo(CX, CY);
  p.arc(CX, CY, 1300, rad(d), rad(d + 7.5));
  p.closePath();
  const sweep = (c) => {
    const gr = c.createConicGradient(rad(d), CX, CY);
    gr.addColorStop(0, "rgba(0,0,0,.5)");
    gr.addColorStop(7.5 / 360, "rgba(0,0,0,0)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
  };
  const only = (c) => { c.save(); c.clip(ring(560, 1300, UP, DOWN)); c.fill(p); c.restore(); };
  print(INK.paper, only, sweep, { box: [CX, 0, CX, HZ + 4] });
}

// Star trails: twelve hours turn the sky through half a circle. Each trail here is 1½ hours, 22.5°.
{
  const r = L.rng(21);
  const SWEEP = rad(22.5);
  const paths = [];
  const hero = [[372, 262, 5], [447, 214, 6.5], [452, 262, 3.4], [523, 176, 5], [528, 243, 3.4], [596, 226, 4], [604, 196, 3.4], [664, 208, 7], [700, 252, 4], [742, 180, 6], [752, 226, 3.4], [806, 221, 5.5], [868, 216, 3.4], [886, 204, 5]];
  hero.forEach(([R, tailDeg, w]) => paths.push([R, rad(tailDeg), w]));
  for (let R = 352; R < 1034; R += 9 + r() * 10) {
    let a = Math.PI * 1.5 - r() * rad(70);
    while (a - SWEEP > rad(94)) {
      const m = r();
      const at = (k) => [CX + Math.cos(a - SWEEP * k) * R, CY + Math.sin(a - SWEEP * k) * R];
      const clear = [0, 0.33, 0.66, 1].every((k) => { const [x, y] = at(k); return !(x < 420 && y < 176 && y > 40); });
      const free = hero.every(([hR, t]) => Math.abs(hR - R) > 8 || Math.abs(rad(t) - a) > SWEEP * 1.15);
      if (r() < 0.6 && clear && free) paths.push([R, a, m > 0.7 ? 2.2 : 1.4]);
      a -= SWEEP + rad(8 + r() * 60);
    }
  }
  paths.forEach(([R, tail, m]) => {
    const w = m;
    const seg = 18;
    const shape = (c) => {
      for (let i = 0; i < seg; i += 1) {
        const a0 = tail - (SWEEP * i) / seg;
        const a1 = tail - (SWEEP * (i + 1)) / seg - 0.0006;
        c.globalAlpha = 0.12 + 0.88 * ((i + 1) / seg) ** 1.5;
        c.fill(ring(R - w / 2, R + w / 2, a1, a0));
      }
      c.globalAlpha = 1;
      const hx = CX + Math.cos(tail - SWEEP) * R, hy = CY + Math.sin(tail - SWEEP) * R;
      c.beginPath(); c.arc(hx, hy, w * 0.95, 0, 7); c.fill();
    };
    const xs = [tail, tail - SWEEP, tail - SWEEP / 2].map((a) => CX + Math.cos(a) * R);
    const ys = [tail, tail - SWEEP, tail - SWEEP / 2].map((a) => CY + Math.sin(a) * R);
    const x0 = Math.min(...xs) - 30, y0 = Math.min(...ys) - 30;
    print(m > 3 ? INK.paper : m > 2 ? INK.moon : INK.sea, shape, 1, { box: [x0, y0, Math.min(CX, Math.max(...xs) + 30) - x0, Math.max(...ys) + 30 - y0] });
  });
}


/* ---------- helpers for the engine: draw the right side once, mirror it for the left ---------- */
const mirror = new DOMMatrix([-1, 0, 0, 1, 2 * CX, 0]);
const on = (s, p) => { if (s > 0) return p; const q = new Path2D(); q.addPath(p, mirror); return q; };
const X = (s, dx) => CX + s * dx;
const sideBox = (s, y = 0, h = H) => (s > 0 ? [CX, y, CX, h] : [0, y, CX, h]);
/** Airbrush that follows an edge: densest on the line, gone `w` px away from it. */
const along = (path, w, k = 1) => (c) => {
  const n = 14;
  c.lineJoin = "round";
  for (let i = n; i > 0; i -= 1) {
    c.globalAlpha = Math.min(1, (k * 2.4) / n);
    c.lineWidth = 2 * w * (i / n) ** 1.25;
    c.stroke(path);
  }
  c.globalAlpha = 1;
};
const stroke = (path, w) => (c) => { c.lineWidth = w; c.stroke(path); };
const inside = (clip, paint) => (c) => { c.save(); c.clip(clip); paint(c); c.restore(); };

/* ---------- 2. the lighthouse and its beam ---------- */
const LH = [150, 1168];
{
  const beam = poly([[LH[0], LH[1] - 6], [350, 690], [420, 1096], [LH[0], LH[1] + 6]]);
  const len = (c) => {
    const gr = c.createRadialGradient(LH[0], LH[1], 0, LH[0], LH[1], 540);
    stops(gr, [[0, 1], [0.2, 0.78], [0.6, 0.5], [1, 0.4]]);
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
  };
  print(INK.moon, beam, len, { box: [100, 660, 340, 530] });
  const back = poly([[LH[0], LH[1] - 5], [-20, 1070], [-20, 1236], [LH[0], LH[1] + 5]]);
  print(INK.moon, back, fadeL(LH[0], 0, 0, 0, [[0, 0.9], [1, 0.25]]), { box: [0, 1040, 160, 220] });
}

/* ---------- 3. sea, shore and the long shadow ---------- */
{
  // sea
  print(INK.night, (c) => c.fillRect(0, HZ, CX, 300), 1);
  print(INK.teal, (c) => c.fillRect(0, HZ, CX, 300), fadeL(0, HZ, 0, HZ + 90, [[0, 0.75], [1, 0.05]]), { box: [0, HZ, CX, 300] });
  print(INK.teal, (c) => c.fillRect(CX, HZ, CX, 300), 1);
  print(INK.deep, (c) => c.fillRect(CX, HZ, CX, 300), fadeL(0, HZ, 0, HZ + 80, [[0, 0], [1, 0.9]]), { box: [CX, HZ, CX, 300] });
  const r = L.rng(8);
  for (let i = 0; i < 150; i += 1) {
    const d = r() ** 1.6 * 78 + 3;
    const s = r() < 0.5 ? -1 : 1;
    const x = s < 0 ? r() * 420 : 960 + r() * 440;
    const len = (14 + r() * 60) * (0.4 + d / 50);
    const h = 1 + d / 22;
    const p = new Path2D();
    p.moveTo(x - len / 2, HZ + d);
    p.quadraticCurveTo(x, HZ + d - h * 1.6, x + len / 2, HZ + d);
    p.quadraticCurveTo(x, HZ + d + h * 0.7, x - len / 2, HZ + d);
    const near = Math.exp(-(((x - CX) / 330) ** 2));
    const ink = s < 0 ? (r() < 0.5 ? INK.moon : INK.sea) : r() < near ? INK.coral : r() < 0.7 ? INK.straw : INK.gold;
    print(ink, p, s < 0 ? 0.75 : 0.95, { box: [x - len, HZ + d - 10, len * 2, 20] });
  }
  // shore: a long deco curve each side
  const sand = new Path2D();
  sand.moveTo(CX, 1420);
  sand.bezierCurveTo(1000, 1424, 1200, 1446, 1400, 1428);
  sand.lineTo(1400, H); sand.lineTo(CX, H); sand.closePath();
  print(INK.straw, sand, 1);
  print(INK.gold, sand, fadeL(0, 1430, 0, 1640, [[0, 0], [0.5, 0.55], [1, 1]]), { box: [CX, 1400, CX, 600] });
  print(INK.paper, stroke((() => { const p = new Path2D(); p.moveTo(CX, 1420); p.bezierCurveTo(1000, 1424, 1200, 1446, 1400, 1428); return p; })(), 5), 1, { box: [CX, 1400, CX, 60] });
  print(INK.deep, on(-1, sand), 1);
  print(INK.sea, on(-1, sand), fadeL(0, 1424, 0, 1560, [[0, 0.62], [1, 0.05]]), { box: [0, 1400, CX, 300] });
  // the locomotive's shadow: its edges radiate from the point on the horizon under the sun
  [-1, 1].forEach((s) => {
    const sh = on(s, poly([[CX, 1440], [CX + 440, 1520], [CX + 700, 1618], [CX + 700, H], [CX, H]]));
    print(INK.night, sh, 1);
    print(INK.ink, sh, fadeL(0, 1560, 0, 1960, [[0, 0.75], [0.5, 0.2], [1, 0.65]]), { box: sideBox(s, 1430, 570) });
  });
}


// headland and lighthouse
{
  const cliff = poly([[-5, 1318], [64, 1328], [112, 1350], [188, 1350], [228, 1364], [258, 1370], [292, 1386], [330, 1396], [-5, 1400]]);
  const box = { box: [0, 1300, 360, 150] };
  print(INK.ink, cliff, 1, box);
  print(INK.teal, poly([[112, 1350], [188, 1350], [204, 1398], [140, 1399]]), fadeL(150, 1350, 160, 1400, [[0, 1], [1, 0.35]]), box);
  print(INK.sea, poly([[188, 1350], [228, 1364], [236, 1397], [204, 1398]]), fadeL(200, 1350, 206, 1400, [[0, 1], [1, 0.35]]), box);
  print(INK.moon, poly([[228, 1364], [258, 1370], [292, 1386], [330, 1396], [236, 1397]]), fadeL(250, 1364, 256, 1400, [[0, 1], [1, 0.35]]), box);
  print(INK.teal, poly([[-5, 1318], [64, 1328], [112, 1350], [78, 1399], [-5, 1400]]), fadeL(50, 1318, 44, 1396, [[0, 0.85], [1, 0.05]]), box);
  print(INK.moon, (c) => { c.beginPath(); c.moveTo(-5, 1401); c.quadraticCurveTo(180, 1396, 372, 1398); c.quadraticCurveTo(200, 1404, -5, 1406); c.fill(); }, 0.95, box);
  print(INK.moon, (c) => { c.beginPath(); c.moveTo(60, 1412); c.quadraticCurveTo(180, 1408, 300, 1411); c.quadraticCurveTo(180, 1415, 60, 1412); c.fill(); }, 0.7, box);
  const [x, y] = LH;
  const tower = poly([[x - 17, y + 30], [x + 17, y + 30], [x + 27, 1354], [x - 27, 1354]]);
  const tb = { box: [x - 60, y - 60, 120, 260] };
  print(INK.moon, tower, 1, tb);
  [[0.0, 0.17], [0.36, 0.55], [0.75, 0.94]].forEach(([a, b]) => {
    const yy = (k) => y + 30 + k * (1354 - y - 30);
    const ww = (k) => 17 + k * 10;
    print(INK.teal, poly([[x - ww(a), yy(a)], [x + ww(a), yy(a)], [x + ww(b), yy(b)], [x - ww(b), yy(b)]]), 1, tb);
  });
  print(INK.ink, tower, fadeL(x - 24, 0, x + 10, 0, [[0, 0.98], [0.45, 0.6], [1, 0]]), tb);
  print(INK.paper, inside(tower, (c) => c.fill(poly([[x + 12, y + 30], [x + 17, y + 30], [x + 27, 1354], [x + 20, 1354]]))), 1, tb);
  print(INK.ink, (c) => { c.fillRect(x - 27, y + 18, 54, 6); c.fillRect(x - 22, y + 24, 44, 7); }, 1, tb);
  print(INK.moon, (c) => c.fillRect(x - 27, y + 16, 54, 2.5), 1, tb);
  print(INK.paper, (c) => c.fillRect(x - 13, y - 14, 26, 32), 1, tb);
  print(INK.straw, (c) => c.fillRect(x - 13, y - 14, 26, 32), fadeR(3, 22, [[0, 0], [1, 1]], x, y), tb);
  print(INK.ink, (c) => { c.fillRect(x - 14, y - 15, 3, 33); c.fillRect(x + 11, y - 15, 3, 33); c.fillRect(x - 5, y - 15, 1.6, 33); c.fillRect(x + 4, y - 15, 1.6, 33); }, 1, tb);
  print(INK.ink, (c) => { c.beginPath(); c.arc(x, y - 14, 17, Math.PI, 0); c.fill(); c.fillRect(x - 1.5, y - 44, 3, 16); c.beginPath(); c.arc(x, y - 33, 4, 0, 7); c.fill(); }, 1, tb);
  print(INK.sea, (c) => { c.beginPath(); c.arc(x, y - 14, 15, -1.2, 0); c.lineTo(x + 8, y - 14); c.fill(); }, 0.9, tb);
}

/* ---------- 4. sleepers and rails ---------- */
{
  const at = (d, k) => [CX - k * d, CX + k * d];
  [[211, 224], [246, 266], [298, 328], [378, 428], [512, 612]].forEach(([d0, d1]) => {
    const [a0, b0] = at(d0, 1.72);
    const [a1, b1] = at(d1, 1.72);
    const top = poly([[a0, HZ + d0], [b0, HZ + d0], [b1, HZ + d1], [a1, HZ + d1]]);
    print(INK.deep, top, fadeL(0, HZ + d0, 0, HZ + d1, [[0, 0.95], [1, 0.35]]), { box: [0, HZ + d0 - 2, W, d1 - d0 + 4] });
    const t = Math.max(1.5, d0 / 110);
    print(INK.sea, (c) => c.fillRect(Math.max(0, a0), HZ + d0, CX - Math.max(0, a0), t), 0.8, { box: [0, HZ + d0 - 2, CX, t + 4] });
    print(INK.gold, (c) => c.fillRect(CX, HZ + d0, Math.min(W, b0) - CX, t), 0.7, { box: [CX, HZ + d0 - 2, CX, t + 4] });
  });
  [-1, 1].forEach((s) => {
    const wedge = (k0, k1) => poly([[X(s, k0 * 150), HZ + 150], [X(s, k1 * 150), HZ + 150], [X(s, k1 * 640), HZ + 640], [X(s, k0 * 640), HZ + 640]]);
    print(INK.ink, wedge(1.0, 1.24), 1);
    print(s < 0 ? INK.sea : INK.rust, wedge(1.05, 1.085), 0.9);
    print(s < 0 ? INK.moon : INK.gold, wedge(1.085, 1.165), 1);
    print(s < 0 ? INK.paper : INK.straw, wedge(1.085, 1.165), fadeL(0, HZ + 190, 0, HZ + 470, [[0, 1], [1, 0.1]]), { box: sideBox(s, HZ + 140, 510) });
  });
}


// greater flamingos, the state bird, on the morning side; their shadows run from the same point
{
  const SUN = [CX, HZ];
  const bird = (x, y, h, flip, pose) => {
    const k = h / 160;
    const at = (c) => { c.translate(x, y); c.scale(flip * k, k); };
    const neck = pose === "feed"
      ? (c) => { c.moveTo(-22, -84); c.bezierCurveTo(-52, -112, -60, -62, -52, -30); c.bezierCurveTo(-50, -18, -47, -12, -43, -8); }
      : (c) => { c.moveTo(-20, -86); c.bezierCurveTo(-46, -92, -46, -112, -32, -122); c.bezierCurveTo(-20, -131, -20, -146, -33, -150); };
    const head = pose === "feed" ? [-42, -10, 0.5] : [-35, -150, -0.2];
    const bodyP = new Path2D("M-30,-90 C-20,-106 6,-106 24,-94 C36,-86 46,-78 52,-66 C38,-66 30,-66 18,-66 C-4,-64 -24,-70 -30,-90 Z");
    const wing = new Path2D("M-10,-92 C6,-100 26,-92 52,-66 C34,-70 20,-70 8,-74 C-2,-78 -10,-84 -10,-92 Z");
    const tip = new Path2D("M26,-80 C36,-76 46,-70 52,-66 C40,-65 30,-66 20,-70 Z");
    const legs = (c) => {
      c.lineWidth = 3.4; c.beginPath(); c.moveTo(4, -68); c.lineTo(5, -34); c.lineTo(2, 0); c.stroke();
      c.lineWidth = 3.2; c.beginPath(); c.moveTo(12, -68);
      if (pose === "stand") { c.lineTo(22, -40); c.lineTo(4, -46); } else { c.lineTo(18, -33); c.lineTo(14, -1); }
      c.stroke();
    };
    const all = (c) => {
      c.save(); at(c); c.lineCap = "round"; c.lineJoin = "round";
      legs(c); c.fill(bodyP);
      c.lineWidth = 8; c.beginPath(); neck(c); c.stroke();
      c.beginPath(); c.ellipse(head[0], head[1], 8, 5.6, head[2], 0, 7); c.fill();
      c.restore();
    };
    // shadow: the same figure laid down along the ray from the sun's foot
    const dir = [x - SUN[0], y - SUN[1]];
    const n = Math.hypot(...dir);
    const u = [dir[0] / n, dir[1] / n];
    const lay = (c) => {
      c.save();
      c.transform(1, 0, -1.7 * u[0], -1.7 * u[1] - 0.05, x, y);
      c.scale(flip * k, k); c.lineCap = "round"; c.lineJoin = "round";
      legs(c); c.fill(bodyP); c.lineWidth = 10; c.beginPath(); neck(c); c.stroke();
      c.beginPath(); c.ellipse(head[0], head[1], 8, 7, 0, 0, 7); c.fill();
      c.restore();
    };
    const bx = { box: [x - 90, y - h - 30, 190, h + 60] };
    print(INK.deep, lay, fadeL(x, 0, x + 230, 0, [[0, 1], [0.5, 0.9], [1, 0.55]]), { box: [x - 60, y - 30, 330, 160] });
    print(INK.coral, all, 1, bx);
    const local = (fn) => (c) => { c.save(); at(c); fn(c); c.restore(); };
    print(INK.rust, local((c) => c.fill(bodyP)), local((c) => { stops2(c, 0, -100, 0, -62, [[0, 0], [0.5, 0.2], [1, 1]]); }), bx);
    print(INK.paper, local((c) => c.fill(wing)), local((c) => { stops2(c, -10, -100, 30, -66, [[0, 0.9], [1, 0]]); }), bx);
    print(INK.ink, local((c) => c.fill(tip)), 1, bx);
    print(INK.rust, local((c) => { c.lineCap = "round"; legs(c); }), 0.75, bx);
    print(INK.paper, local((c) => { c.lineWidth = 2.4; c.lineCap = "round"; c.beginPath(); neck(c); c.stroke(); }), 0.55, bx);
    // bill, bent in the middle, black at the end
    const bill = pose === "feed"
      ? [new Path2D("M-47,-12 L-40,-4 L-34,-2 L-36,-10 Z"), new Path2D("M-40,-5 L-33,2 L-28,1 L-33,-6 Z")]
      : [new Path2D("M-42,-152 L-52,-147 L-52,-141 L-42,-145 Z"), new Path2D("M-51,-148 L-56,-139 L-53,-134 L-48,-142 Z")];
    print(INK.rust, local((c) => c.fill(bill[0])), 1, bx);
    print(INK.ink, local((c) => c.fill(bill[1])), 1, bx);
  };
  const stops2 = (c, x0, y0, x1, y1, list) => { c.fillStyle = stops(c.createLinearGradient(x0, y0, x1, y1), list); c.fillRect(-300, -300, 600, 600); };
  bird(1199, 1422, 84, 1, "walk");
  bird(1341, 1420, 82, 1, "walk");
  bird(1262, 1444, 120, 1, "stand");
  bird(1308, 1470, 124, -1, "feed");
}

/* ---------- 5. the locomotive ---------- */
const C1 = [CX, 780];           // smokebox front, a little lower than the lamp: we look up at it
const flank = (wTop, yTop, wBot, r) => {
  const p = new Path2D();
  p.moveTo(CX, yTop - 16);
  p.quadraticCurveTo(CX + wTop * 0.7, yTop - 10, CX + wTop - r, yTop);
  p.quadraticCurveTo(CX + wTop, yTop + r * 0.35, CX + wTop + 2, yTop + r * 1.5);
  p.quadraticCurveTo(CX + wTop + (wBot - wTop) * 0.35, (yTop + 1540) / 2, CX + wBot, 1540);
  p.lineTo(CX, 1540);
  p.closePath();
  return p;
};
const body = (() => {
  const p = new Path2D();
  p.moveTo(CX, 470);
  p.arc(CX, 800, 330, UP, 0);
  p.quadraticCurveTo(CX + 344, 1180, CX + 384, 1540);
  p.lineTo(CX, 1540);
  p.closePath();
  return p;
})();
const setbacks = [flank(442, 1112, 474, 34), flank(405, 898, 446, 34), flank(367, 684, 416, 34), body];

[-1, 1].forEach((s) => {
  const light = s < 0;
  setbacks.forEach((p, i) => {
    const q = on(s, p);
    const box = sideBox(s, 440, 1110);
    print(light ? INK.moon : INK.night, q, 1, { box });
    const next = setbacks[i + 1];
    if (light) {
      print(INK.sea, q, 0.35, { box });
      if (next) print(INK.teal, q, along(on(s, next), 34, 0.9), { box });
      if (next) print(INK.deep, q, along(on(s, next), 15, 1), { box });
      print(INK.paper, q, along(q, 13, 0.9), { box });
      print(INK.paper, inside(q, stroke(q, 5)), 1, { box });
    } else {
      if (next) print(INK.ink, q, along(on(s, next), 26, 1), { box });
      print(INK.rust, q, along(q, 26, 0.55), { box });
      print(INK.gold, q, along(q, 13, 0.85), { box });
      print(INK.straw, inside(q, stroke(q, 5)), 1, { box });
    }
  });

  // front of the shroud: turned metal, dark towards the fin
  const q = on(s, body);
  const low = { box: sideBox(s, 860, 700) };
  if (light) {
    print(INK.sea, q, fadeL(CX, 0, CX - 330, 0, [[0, 0.95], [0.5, 0.45], [0.85, 0]]), low);
    print(INK.teal, q, fadeL(CX, 0, CX - 210, 0, [[0, 0.85], [1, 0]]), low);
  } else {
    print(INK.ink, q, fadeL(CX, 0, CX + 300, 0, [[0, 0.9], [1, 0]]), low);
    print(INK.deep, q, fadeL(CX + 150, 0, CX + 330, 0, [[0, 0], [0.7, 0.7], [1, 0.1]]), low);
  }

  // speed bars: a winged disc, wrapped round the nose, so every bar is an arch from this low
  for (let i = 0; i < 8; i += 1) {
    const y0 = 872 + i * 45;
    const a = 384, drop = 92, th = 12 + i * 0.9;
    const yy = (dx, o) => y0 + o + drop * (1 - Math.sqrt(Math.max(0, 1 - (dx / a) ** 2)));
    const bar = (o0, o1) => {
      const p = new Path2D();
      for (let dx = 0; dx <= 372; dx += 6) p.lineTo(CX + dx, yy(dx, o0));
      for (let dx = 372; dx >= 0; dx -= 6) p.lineTo(CX + dx, yy(dx, o1));
      p.closePath();
      return on(s, p);
    };
    const box = sideBox(s, y0 - 20, 160);
    if (light) {
      print(INK.deep, inside(q, (c) => c.fill(bar(0, th))), 1, { box });
      print(INK.paper, inside(q, (c) => c.fill(bar(-5, 0))), 1, { box });
      print(INK.teal, inside(q, (c) => c.fill(bar(th, th + 13))), fadeL(0, y0, 0, y0 + 1, [[0, 0.45], [1, 0.45]]), { box });
    } else {
      print(INK.ink, inside(q, (c) => c.fill(bar(th, th + 12))), 0.9, { box });
      print(INK.rust, inside(q, (c) => c.fill(bar(0, th))), fadeL(CX, 0, CX + 360, 0, [[0, 0.25], [0.5, 0.9], [1, 1]]), { box });
      print(INK.gold, inside(q, (c) => c.fill(bar(0, th))), fadeL(CX + 40, 0, CX + 350, 0, [[0, 0.05], [0.55, 0.7], [1, 1]]), { box });
      print(INK.straw, inside(q, (c) => c.fill(bar(0, 4))), fadeL(CX + 120, 0, CX + 350, 0, [[0, 0], [1, 1]]), { box });
    }
  }
});


// steam from the cylinder cocks, in steps like the sky: crisp on top, lost in the ground below
[-1, 1].forEach((s) => {
  const light = s < 0;
  [[356, 498, 1452, 40], [372, 566, 1478, 42], [380, 650, 1507, 42], [392, 596, 1535, 40]].forEach(([d0, d1, y, h], i) => {
    const p = new Path2D();
    const r = h / 2;
    p.moveTo(CX + d0, y); p.lineTo(CX + d1 - r, y);
    p.arc(CX + d1 - r, y + r, r, UP, DOWN);
    p.lineTo(CX + d0, y + h); p.closePath();
    const q = on(s, p);
    const box = { box: [X(s, s > 0 ? d0 : d1) - 20, y - 20, d1 - d0 + 40, h + 40] };
    const a = X(s, d0), b = X(s, d1);
    print(light ? INK.night : INK.rust, q, fadeL(0, y + h * 0.3, 0, y + h, [[0, 0.7], [1, 0.2]]), box);
    print(light ? INK.sea : INK.gold, q, fadeL(0, y, 0, y + h, [[0, 1], [0.45, 0.9], [1, 0.1]]), box);
    print(light ? INK.moon : INK.straw, q, fadeL(0, y, 0, y + h * 0.85, [[0, 1], [0.4, 0.75], [1, 0]]), box);
    print(INK.paper, q, fadeL(0, y, 0, y + h * 0.5, [[0, 1], [0.35, 0.9], [1, 0]]), box);
    print(light ? INK.teal : INK.coral, q, fadeL(a, 0, b, 0, [[0, 0.85], [0.35, 0.25], [0.6, 0]]), box);
  });
});

// smokebox front
[-1, 1].forEach((s) => {
  const light = s < 0;
  const [a, b] = half(s);
  const box = sideBox(s, 480, 610);
  const R = (r0, r1) => ring(r0, r1, a, b, C1[0], C1[1]);
  // shadow it throws on the shroud
  print(light ? INK.deep : INK.ink, R(278, 330), fadeR(280, 326, [[0, 0.85], [1, 0]], C1[0], C1[1] + 8), { box });
  print(light ? INK.moon : INK.night, R(0, 282), 1, { box });
  if (light) {
    print(INK.teal, R(0, 262), fadeR(100, 262, [[0, 0.95], [0.5, 0.55], [1, 0.05]], C1[0], C1[1]), { box });
    print(INK.deep, R(262, 268), 1, { box });
    print(INK.sea, R(268, 282), fadeL(CX, 0, CX - 280, 0, [[0, 0.9], [0.6, 0.15], [1, 0]]), { box });
    print(INK.paper, R(277, 282), 1, { box });
  } else {
    print(INK.ink, R(0, 262), fadeR(100, 262, [[0, 1], [0.6, 0.5], [1, 0]], C1[0], C1[1]), { box });
    print(INK.deep, R(200, 262), fadeR(200, 262, [[0, 0], [1, 0.8]], C1[0], C1[1]), { box });
    print(INK.ink, R(262, 268), 1, { box });
    print(INK.rust, R(268, 282), fadeL(CX, 0, CX + 280, 0, [[0, 0.5], [0.5, 1], [1, 1]]), { box });
    print(INK.gold, R(268, 282), fadeL(CX, 0, CX + 270, 0, [[0, 0.1], [0.5, 0.7], [1, 1]]), { box });
    print(INK.straw, R(277, 282), fadeL(CX, 0, CX + 200, 0, [[0, 0.3], [1, 1]]), { box });
  }
  // door studs, one every 15 degrees
  for (let d = 7.5; d < 180; d += 15) {
    const t = rad(-90 + d);
    const x = X(s, Math.cos(t) * 242), y = C1[1] + Math.sin(t) * 242;
    const dot = (dx, dy, r0) => (c) => { c.beginPath(); c.arc(x + dx, y + dy, r0, 0, 7); c.fill(); };
    const bx = { box: [x - 16, y - 16, 32, 32] };
    print(light ? INK.deep : INK.ink, dot(2, 3, 7), 1, bx);
    print(light ? INK.paper : INK.gold, dot(0, 0, 5.6), 1, bx);
    if (!light) print(INK.rust, dot(-1.6, 1.4, 4), 0.9, bx);
  }
});

// the fin: the edge between night and day
{
  const blade = (s) => on(s, poly([[CX, 404], [CX + 9, 480], [CX + 12, 700], [CX + 16, 900], [CX + 26, 1216], [CX, 1216]]));
  print(INK.paper, blade(-1), 1);
  print(INK.sea, blade(-1), fadeL(CX - 26, 0, CX, 0, [[0, 0.75], [0.6, 0]]), { box: [660, 400, 40, 820] });
  print(INK.ink, blade(1), 1);
  print(INK.gold, inside(blade(1), stroke(on(1, (() => { const p = new Path2D(); p.moveTo(CX + 9, 480); p.lineTo(CX + 12, 700); p.lineTo(CX + 16, 900); p.lineTo(CX + 26, 1216); return p; })()), 7)), 1);
}

// buffer beam, buffers, coupling
[-1, 1].forEach((s) => {
  const light = s < 0;
  const box = sideBox(s, 1180, 200);
  const y0 = 1208, y1 = 1304;
  const beam = on(s, (() => {
    const p = new Path2D();
    p.moveTo(CX, y0); p.lineTo(CX + 424, y0); p.quadraticCurveTo(CX + 440, y0, CX + 440, y0 + 16);
    p.lineTo(CX + 440, y1); p.lineTo(CX, y1); p.closePath(); return p;
  })());
  // drop shadow on the shroud above and below
  print(light ? INK.deep : INK.ink, (c) => c.fillRect(s < 0 ? 290 : CX, y1, 410, 22), fadeL(0, y1, 0, y1 + 22, [[0, 1], [1, 0]]), { box });
  if (light) {
    print(INK.sea, beam, 1, { box });
    print(INK.teal, beam, fadeL(CX, 0, 280, 0, [[0, 1], [0.6, 0.35], [1, 0]]), { box });
    print(INK.deep, beam, fadeL(0, y0 + 40, 0, y1, [[0, 0], [1, 0.65]]), { box });
    print(INK.paper, (c) => c.fillRect(264, y0, CX - 264, 6), 1, { box });
  } else {
    print(INK.rust, beam, 1, { box });
    print(INK.coral, beam, fadeL(CX + 60, 0, CX + 440, 0, [[0, 0], [0.6, 0.6], [1, 1]]), { box });
    print(INK.ink, beam, fadeL(CX, 0, CX + 220, 0, [[0, 0.8], [1, 0]]), { box });
    print(INK.ink, beam, fadeL(0, y0 + 40, 0, y1, [[0, 0], [1, 0.6]]), { box });
    print(INK.straw, (c) => c.fillRect(CX, y0, 430, 6), fadeL(CX, 0, CX + 400, 0, [[0, 0.3], [1, 1]]), { box });
  }
  for (let i = 0; i < 11; i += 1) {
    [y0 + 20, y1 - 15].forEach((y) => {
      const x = X(s, 40 + i * 38);
      const bx = { box: [x - 10, y - 10, 20, 20] };
      print(light ? INK.deep : INK.ink, (c) => { c.beginPath(); c.arc(x + 1.5, y + 2, 5, 0, 7); c.fill(); }, 0.9, bx);
      print(light ? INK.moon : INK.coral, (c) => { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }, 1, bx);
    });
  }
  // buffer
  const bx = X(s, 268), by = 1258;
  const disc = (r, dx = 0, dy = 0) => (c) => { c.beginPath(); c.arc(bx + dx, by + dy, r, 0, 7); c.fill(); };
  const soft = (r0, r1, list, dx = 0, dy = 0) => fadeR(r0, r1, list, bx + dx, by + dy);
  print(light ? INK.deep : INK.ink, disc(92, s * 6, 14), soft(56, 92, [[0, 1], [1, 0]], s * 6, 14), { box: [bx - 110, by - 100, 220, 220] });
  const near = { box: [bx - 80, by - 80, 160, 160] };
  if (light) {
    print(INK.paper, disc(70), 1, near);
    print(INK.sea, disc(65), 1, near);
    print(INK.teal, disc(65), soft(10, 92, [[0, 0], [0.5, 0.25], [1, 1]], -26, -26), near);
    print(INK.moon, disc(50), soft(0, 60, [[0, 1], [0.6, 0.65], [1, 0]], -20, -20), near);
    print(INK.paper, disc(15, -18, -20), soft(0, 15, [[0, 1], [0.6, 0.9], [1, 0]], -18, -20), near);
  } else {
    print(INK.straw, disc(70), 1, near);
    print(INK.night, disc(69, -4, 2), 1, near);
    print(INK.rust, disc(65), soft(20, 100, [[0, 0], [0.5, 0.25], [1, 1]], -30, 14), near);
    print(INK.gold, disc(65), soft(50, 104, [[0, 0], [0.4, 0.2], [1, 1]], -34, 16), near);
    print(INK.ink, disc(44, -8, 6), soft(0, 44, [[0, 1], [1, 0]], -8, 6), near);
  }
});

// pilot: a fan of blades, the sunburst upside down
[-1, 1].forEach((s) => {
  const light = s < 0;
  const box = sideBox(s, 1290, 300);
  const n = 9;
  const top = (i) => [X(s, (i * 322) / n), 1306];
  const bot = (i) => [X(s, (i * 420) / n), 1578 - 44 * (i / n) ** 1.7];
  print(light ? INK.deep : INK.ink, poly([top(0), top(n), bot(n), ...Array.from({ length: n }, (_, i) => bot(n - 1 - i))]), 1, { box });
  for (let i = 0; i < n; i += 1) {
    const f = 0.7;
    const t0 = top(i), t1 = top(i + f), b0 = bot(i), b1 = bot(i + f);
    const blade = poly([t0, t1, b1, b0]);
    if (light) {
      print(INK.moon, blade, 1, { box });
      print(INK.teal, blade, fadeL(0, 1306, 0, 1470, [[0, 0.95], [1, 0]]), { box });
      print(INK.sea, blade, fadeL(CX, 0, 400, 0, [[0, 0.85], [1, 0]]), { box });
      print(INK.paper, stroke(poly([t1, b1]), 4), 1, { box });
    } else {
      print(INK.night, blade, 1, { box });
      print(INK.deep, blade, fadeL(0, 1380, 0, 1560, [[0, 0], [1, 0.6]]), { box });
      print(INK.rust, blade, fadeL(CX, 0, CX + 420, 0, [[0, 0], [1, 0.8]]), { box });
      print(INK.gold, stroke(poly([t1, b1]), 5), fadeL(0, 1306, 0, 1560, [[0, 0.35], [1, 1]]), { box });
    }
  }
  const lip = new Path2D();
  for (let i = 0; i <= n; i += 0.5) lip.lineTo(...bot(i));
  print(light ? INK.paper : INK.gold, stroke(lip, 11), 1, { box });
  print(light ? INK.teal : INK.rust, stroke((() => { const p = new Path2D(); for (let i = 0; i <= n; i += 0.5) p.lineTo(bot(i)[0], bot(i)[1] + 5); return p; })(), 5), 1, { box });
});
// coupling: a plate, a boss and one hanging link
{
  const plate = (s) => on(s, (() => { const p = new Path2D(); p.moveTo(CX, 1214); p.lineTo(CX + 50, 1214); p.lineTo(CX + 58, 1222); p.lineTo(CX + 58, 1290); p.lineTo(CX + 50, 1298); p.lineTo(CX, 1298); p.closePath(); return p; })());
  const link = new Path2D();
  link.roundRect(CX - 19, 1262, 38, 96, 19);
  const bx = { box: [600, 1190, 200, 200] };
  print(INK.moon, plate(-1), 1, bx);
  print(INK.teal, plate(-1), fadeL(CX, 0, CX - 60, 0, [[0, 0.7], [1, 0]]), bx);
  print(INK.paper, inside(plate(-1), stroke(plate(-1), 7)), 1, bx);
  print(INK.ink, plate(1), 1, bx);
  print(INK.gold, inside(plate(1), stroke(plate(1), 7)), 1, bx);
  [[-1, INK.deep], [1, INK.ink]].forEach(([s, k]) => print(k, inside(on(s, poly([[CX, 1200], [CX + 80, 1200], [CX + 80, 1400], [CX, 1400]])), stroke(link, 22)), 1, bx));
  print(INK.paper, inside(poly([[CX, 1200], [CX - 80, 1200], [CX - 80, 1400], [CX, 1400]]), stroke(link, 11)), 1, bx);
  print(INK.gold, inside(poly([[CX, 1200], [CX + 80, 1200], [CX + 80, 1400], [CX, 1400]]), stroke(link, 11)), 1, bx);
  [[-1, INK.deep, INK.paper], [1, INK.ink, INK.gold]].forEach(([s, dark, lit]) => {
    const [a, b] = half(s);
    print(dark, ring(0, 31, a, b, CX, 1256), 1, bx);
    print(lit, ring(20, 27, a, b, CX, 1256), 1, bx);
    print(lit, ring(0, 11, a, b, CX, 1256), 1, bx);
  });
}

// name plate round the lamp, and the lamp: the one thing that belongs to both halves
async function lamp() {
  await document.fonts.load('700 52px "Josefin Sans"', "COAST EXPRESS");
  const text = "COAST EXPRESS";
  const word = (c) => {
    c.font = '700 52px "Josefin Sans"';
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    const R = 157;
    const gap = 5;
    const w = [...text].map((ch) => c.measureText(ch).width + gap);
    const total = w.reduce((x, y) => x + y, 0) - gap;
    let run = -total / 2;
    [...text].forEach((ch, i) => {
      const ang = (run + (w[i] - gap) / 2) / (R + 16);
      run += w[i];
      c.save();
      c.translate(CX + Math.sin(ang) * R, CY - Math.cos(ang) * R);
      c.rotate(ang);
      c.fillText(ch, 0, 0);
      c.restore();
    });
  };
  const span = rad(83);
  [-1, 1].forEach((s) => {
    const light = s < 0;
    const box = sideBox(s, 520, 420);
    const seg = (r0, r1, k = 1) => (light ? ring(r0, r1, UP - span * k, UP) : ring(r0, r1, UP, UP + span * k));
    print(light ? INK.deep : INK.ink, seg(138, 222), fadeR(150, 222, [[0, 1], [0.7, 0.8], [1, 0]]), { box });
    print(light ? INK.deep : INK.gold, seg(140, 210), 1, { box });
    if (!light) print(INK.straw, seg(140, 210), fadeL(CX, 0, CX + 200, 0, [[0, 0], [1, 0.9]]), { box });
    print(light ? INK.paper : INK.ink, seg(144, 147.5), 1, { box });
    print(light ? INK.paper : INK.ink, seg(202, 205.5), 1, { box });
    print(light ? INK.paper : INK.ink, word, 1, { box });
  });
  const L0 = (r0, r1) => ring(r0, r1);
  const box = { box: [CX - 150, CY - 150, 300, 300] };
  print(INK.ink, L0(0, 122), fadeR(98, 122, [[0, 1], [1, 0]]), box);
  print(INK.gold, L0(0, 105), 1, box);
  print(INK.rust, L0(70, 105), (c) => {
    const gr = c.createConicGradient(rad(-150), CX, CY);
    [[0, 0], [0.18, 0], [0.42, 0.9], [0.55, 0.95], [0.8, 0.2], [1, 0]].forEach(([o, a]) => gr.addColorStop(o, `rgba(0,0,0,${a})`));
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
  }, box);
  print(INK.straw, L0(97, 105), 1, box);
  print(INK.ink, L0(70, 77), 1, box);
  print(INK.paper, L0(0, 70), 1, box);
  print(INK.straw, L0(0, 70), fadeR(22, 70, [[0, 0], [0.5, 0.35], [1, 1]]), box);
  print(INK.gold, L0(0, 70), fadeR(48, 70, [[0, 0], [1, 0.9]]), box);
  [28, 42, 56].forEach((r) => print(INK.gold, L0(r - 1.2, r + 1.2), 0.85, box));
}


/* ---------- 6. title ---------- */
// Letters drawn for this sheet. Upright strokes all point at the headlamp, and every A is a
// railway track seen from the sleepers: two rails, four ties, one vanishing point.
const T = 20, B = 18;
const arcPts = (cx, cy, rx, ry, a0, a1, n = 30) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + ((a1 - a0) * i) / n); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const band = (cx, cy, rx, ry, ix, iy, a0, a1, b0 = a0, b1 = a1) => [...arcPts(cx, cy, rx, ry, a0, a1), ...arcPts(cx, cy, ix, iy, b1, b0)];
const box4 = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const railA = (w) => {
  const m = w / 2;
  const parts = [
    [[m - 13, 0], [m, 0], [m, 26], [18, 100], [0, 100]],
    [[m + 13, 0], [m, 0], [m, 26], [w - 18, 100], [w, 100]],
  ];
  [[44, 47.5], [53, 57.5], [64, 70], [78, 86]].forEach(([y0, y1]) => {
    const half = (y) => ((m - 18) * (y - 26)) / 74 + 1.5;
    parts.push([[m - half(y0), y0], [m + half(y0), y0], [m + half(y1), y1], [m - half(y1), y1]]);
  });
  return parts;
};
const GLYPH = {
  S: [58, [band(29, 30, 29, 30, 29 - T, 30 - B, 90, 356, 90, 344), band(29, 70, 29, 30, 29 - T, 30 - B, -90, 176, -90, 164)]],
  A: [76, railA(76)],
  U: [62, [box4(0, 0, T, 64), box4(62 - T, 0, 62, 64), band(31, 63, 31, 37, 31 - T, 37 - B, 0, 180)]],
  R: [62, [box4(0, 0, T, 100), box4(T - 1, 0, 31, B), box4(T - 1, 62 - B, 31, 62), band(30, 31, 30, 31, 30 - T, 31 - B, -90, 90), [[22, 61], [45, 58], [64, 100], [41, 100]]]],
  H: [64, [box4(0, 0, T, 100), box4(64 - T, 0, 64, 100), box4(T - 1, 34, 65 - T, 39), box4(T - 1, 45, 65 - T, 51), box4(T - 1, 57, 65 - T, 64)]],
  T: [58, [box4(0, 0, 58, B), box4(29 - T / 2, B - 1, 29 + T / 2, 100)]],
  B: [60, [box4(0, 0, T, 100), box4(T - 1, 0, 30, B), box4(T - 1, 42, 30, 58), box4(T - 1, 100 - B, 30, 100), band(29, 29, 28, 29, 28 - T, 29 - B, -90, 90), band(30, 71, 30, 29, 30 - T, 29 - B, -90, 90)]],
  Y: [66, [[[0, 0], [23, 0], [43, 58], [23, 58]], [[66, 0], [43, 0], [23, 58], [43, 58]], box4(23, 50, 43, 100)]],
  I: [T, [box4(0, 0, T, 100)]],
  L: [46, [box4(0, 0, T, 100), box4(T - 1, 100 - B, 46, 100)]],
  " ": [26, []],
};
function lettering(text, y0, y1, width, gap) {
  const total = [...text].reduce((a, ch) => a + GLYPH[ch][0] + gap, -gap);
  const unit = width / total;
  let run = -total / 2;
  const polys = [];
  [...text].forEach((ch) => {
    const [w, parts] = GLYPH[ch];
    parts.forEach((pts) => {
      const fine = [];
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6));
        for (let k = 0; k < n; k += 1) fine.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
      });
      polys.push(fine.map(([gx, gy]) => {
        const y = y0 + (gy / 100) * (y1 - y0);
        return [CX + (run + gx) * unit * ((y - CY) / (y1 - CY)), y];
      }));
    });
    run += w + gap;
  });
  return (scale = 1, dy = 0) => (c) => {
    polys.forEach((pts) => {
      c.beginPath();
      pts.forEach(([x, y], i) => {
        const X1 = CX + (x - CX) * scale, Y1 = CY + (y - CY) * scale + dy;
        if (i) c.lineTo(X1, Y1); else c.moveTo(X1, Y1);
      });
      c.closePath();
      c.fill();
    });
  };
}
function setTitle(text, y0, y1, width, gap, depth) {
  const draw = lettering(text, y0, y1, width, gap);
  const block = (c) => { for (let i = 0; i <= 44; i += 1) draw(1 + (depth * i) / 44)(c); };
  const pad = (y1 - CY) * depth;
  [-1, 1].forEach((s) => {
    const light = s < 0;
    const box = sideBox(s, y0 - 30, y1 - y0 + pad + 60);
    // soft shadow on the ballast, then the side of the block, then the face
    print(INK.ink, (c) => { c.lineWidth = 16; c.lineJoin = "round"; block(c); draw(1 + depth)(c); }, 1, { box });
    print(light ? INK.teal : INK.rust, block, 1, { box });
    print(INK.ink, block, fadeL(0, y1 - 40, 0, y1 + pad, [[0, 0], [0.5, 0.35], [1, 0.95]]), { box });
    print(light ? INK.moon : INK.gold, draw(1), 1, { box });
    print(light ? INK.sea : INK.coral, draw(1), fadeL(0, y0 + (y1 - y0) * (light ? 0.55 : 0.45), 0, y1, [[0, 0], [1, light ? 0.75 : 0.85]]), { box });
    print(light ? INK.paper : INK.straw, draw(1), fadeL(0, y0, 0, y0 + (y1 - y0) * 0.5, [[0, 1], [1, 0]]), { box });
  });
}

(async () => {
  await lamp();
  // the ground darkens under the lettering
  print(INK.ink, (c) => c.fillRect(0, 1600, W, 400), fadeL(0, 1610, 0, 1960, [[0, 0], [0.35, 0.55], [1, 0.9]]), { box: [0, 1600, W, 400] });
  setTitle("SAURASHTRA", 1648, 1838, 1264, 7, 0.032);
  setTitle("BY RAIL", 1893, 1944, 322, 9, 0.006);
  const M = 30;
  const r = L.rng(5);
  const wob = Array.from({ length: 4 }, () => Array.from({ length: 60 }, () => (r() - 0.5) * 1.3));
  const edge = (o) => {
    const p = [];
    for (let i = 0; i < 60; i += 1) p.push([M + o[0] + ((W - 2 * M) * i) / 60, M + o[1] + wob[0][i]]);
    for (let i = 0; i < 60; i += 1) p.push([W - M + o[0] + wob[1][i], M + o[1] + ((H - 2 * M) * i) / 60]);
    for (let i = 0; i < 60; i += 1) p.push([W - M + o[0] - ((W - 2 * M) * i) / 60, H - M + o[1] + wob[2][i]]);
    for (let i = 0; i < 60; i += 1) p.push([M + o[0] + wob[3][i], H - M + o[1] - ((H - 2 * M) * i) / 60]);
    return poly(p);
  };
  const outside = (...holes) => (c) => {
    const p = new Path2D(); p.rect(-5, -5, W + 10, H + 10);
    p.addPath(holes[0]);
    c.fill(p, "evenodd");
  };
  print(INK.gold, outside(edge([0, 0])), 1);
  print(INK.teal, outside(edge([1.1, 0.5])), 1, { box: [0, 0, W, 60] });
  print(INK.paper, outside(edge([1.6, 1.4])), 1);
  // the sheet itself: soft mottling and a few pinholes where the stone missed
  const field = Array.from({ length: 41 * 58 }, () => r() - 0.5);
  L.finish((px, PW, PH, S) => {
    const cell = 36 * S;
    for (let y = 0; y < PH; y += 1) {
      const gy = y / cell, iy = Math.floor(gy), fy = gy - iy;
      for (let x = 0; x < PW; x += 1) {
        const gx = x / cell, ix = Math.floor(gx), fx = gx - ix;
        const k = iy * 41 + ix;
        const v = (field[k] * (1 - fx) + field[k + 1] * fx) * (1 - fy) + (field[k + 41] * (1 - fx) + field[k + 42] * fx) * fy;
        const d = 1 + v * 0.05;
        const i = (y * PW + x) * 4;
        px[i] *= d; px[i + 1] *= d; px[i + 2] *= d;
      }
    }
    for (let i = 0; i < 520; i += 1) {
      const x = Math.floor(r() * PW), y = Math.floor(r() * PH), n = 1 + Math.floor(r() * 1.7 * S);
      for (let a = 0; a < n; a += 1) for (let b = 0; b < n; b += 1) {
        const k = (Math.min(PH - 1, y + a) * PW + Math.min(PW - 1, x + b)) * 4;
        px[k] += (238 - px[k]) * 0.7; px[k + 1] += (224 - px[k + 1]) * 0.7; px[k + 2] += (192 - px[k + 2]) * 0.7;
      }
    }
  });
  window.__ready = true;
})();
