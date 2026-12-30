/**
 * The word DROP as a cross-section of the midsole. One layer is one millimetre.
 * 28 layers stand under the heel, 20 under the ball of the foot, and the ramp between them is the drop.
 * Across the sheet: twelve columns, three to a letter, and the first and last letter run off the edges.
 */
export const BASE = 1800; // the bottom edge of the sheet is the ground
export const MM = 40; // one layer
export const HEEL = { x: 223, mm: 28 };
export const BALL = { x: 884, mm: 20 };
const level = (mm) => BASE - mm * MM;
const GUTTER = 14, COLUMN = (1400 - 11 * GUTTER) / 12;
/** Left and right edge of the nth letter. */
const cell = (n) => [n * 3 * (COLUMN + GUTTER), (n * 3 + 3) * (COLUMN + GUTTER) - GUTTER];

/** Height of the cut above the letters at x. */
export function cut(x) {
  if (x <= HEEL.x) return level(HEEL.mm);
  if (x >= BALL.x) return level(BALL.mm);
  return level(HEEL.mm) + ((x - HEEL.x) / (BALL.x - HEEL.x)) * (HEEL.mm - BALL.mm) * MM;
}

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Follows the cut from x0 to x1, easing through the bend where the ramp runs out. */
function along(p, x0, x1) {
  p.lineTo(x0, cut(x0));
  if (x0 < BALL.x && x1 > BALL.x) p.quadraticCurveTo(BALL.x, cut(BALL.x), x1, cut(x1));
  else p.lineTo(x1, cut(x1));
}

/** A slot (counter) whose top runs parallel to the cut. */
function slot(p, x0, x1, thick, bottom, r, top = cut) {
  p.moveTo(x0, bottom - r);
  p.lineTo(x0, top(x0) + thick + r);
  p.quadraticCurveTo(x0, top(x0) + thick, x0 + r, top(x0 + r) + thick);
  p.lineTo(x1 - r, top(x1 - r) + thick);
  p.quadraticCurveTo(x1, top(x1) + thick, x1, top(x1) + thick + r);
  p.lineTo(x1, bottom - r);
  p.quadraticCurveTo(x1, bottom, x1 - r, bottom);
  p.lineTo(x0 + r, bottom);
  p.quadraticCurveTo(x0, bottom, x0, bottom - r);
  p.closePath();
}

export function letters() {
  const B = BASE + 40; // the letters run off the sheet at the bottom
  const bar = 3 * MM;
  const out = [];

  { // D
    const [x0, x1, t, r] = [-40, cell(0)[1], 112, 128];
    const p = new Path2D();
    p.moveTo(x0, B);
    p.lineTo(x0, cut(x0));
    along(p, x0, x1 - r);
    p.quadraticCurveTo(x1, cut(x1 - r), x1, cut(x1) + r * 1.15);
    p.lineTo(x1, BASE - r);
    p.quadraticCurveTo(x1, BASE, x1 - r, BASE);
    p.lineTo(x1 - r, B);
    p.closePath();
    slot(p, 104, x1 - t, bar, BASE - bar, 34);
    out.push(p);
  }
  { // R
    const [x0, x1, t, r] = [...cell(1), 112, 118];
    const waist = [level(15), level(12)];
    const p = new Path2D();
    p.moveTo(x0, B);
    p.lineTo(x0, cut(x0));
    along(p, x0, x1 - r);
    p.quadraticCurveTo(x1, cut(x1), x1, cut(x1) + r);
    p.lineTo(x1, waist[0] - 20);
    p.quadraticCurveTo(x1, waist[0] + 52, x1 - 44, waist[0] + 60);
    p.quadraticCurveTo(x1, waist[0] + 68, x1, waist[1] + 44);
    p.lineTo(x1, B);
    p.lineTo(x1 - t, B);
    p.lineTo(x1 - t, waist[1] + 30);
    p.quadraticCurveTo(x1 - t, waist[1], x1 - t - 30, waist[1]);
    p.lineTo(x0 + t, waist[1]);
    p.lineTo(x0 + t, B);
    p.closePath();
    slot(p, x0 + t, x1 - t, bar, waist[0], 32);
    out.push(p);
  }
  { // O
    const [x0, x1, t, r] = [...cell(2), 112, 124];
    const p = new Path2D();
    p.moveTo(x0, BASE - r);
    p.lineTo(x0, cut(x0) + r);
    p.quadraticCurveTo(x0, cut(x0), x0 + r, cut(x0 + r));
    along(p, x0 + r, x1 - r);
    p.quadraticCurveTo(x1, cut(x1), x1, cut(x1) + r);
    p.lineTo(x1, BASE - r);
    p.quadraticCurveTo(x1, BASE, x1 - r, BASE);
    p.lineTo(x0 + r, BASE);
    p.quadraticCurveTo(x0, BASE, x0, BASE - r);
    p.closePath();
    slot(p, x0 + t, x1 - t, bar, BASE - bar, 36, () => level(BALL.mm)); // the O closes at forefoot height
    out.push(p);
  }
  { // P
    const [x0, x1, t, r] = [cell(3)[0], 1440, 110, 128];
    const foot = [level(10), level(7)];
    const p = new Path2D();
    p.moveTo(x0, B);
    p.lineTo(x0, cut(x0));
    along(p, x0, x1 - r);
    p.quadraticCurveTo(x1, cut(x1), x1, cut(x1) + r);
    p.lineTo(x1, foot[1] - r);
    p.quadraticCurveTo(x1, foot[1], x1 - r, foot[1]);
    p.lineTo(x0 + t, foot[1]);
    p.lineTo(x0 + t, B);
    p.closePath();
    slot(p, x0 + t, 1312, bar, foot[0], 36);
    out.push(p);
  }
  return out;
}

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/** Mirrored shoe, placed so that heel and ball sit on the two levels. Returns a painter. */
export function placeShoe(img, lift = 0) {
  const w = img.naturalWidth;
  const heel = [w - 1300, 1035], ball = [w - 480, 1338]; // contact points in the picture, mirrored
  const from = [ball[0] - heel[0], ball[1] - heel[1]];
  const to = [BALL.x - HEEL.x, level(BALL.mm) - level(HEEL.mm)];
  const scale = Math.hypot(...to) / Math.hypot(...from);
  const turn = Math.atan2(to[1], to[0]) - Math.atan2(from[1], from[0]);
  return (ctx, dx = 0, dy = 0) => {
    ctx.save();
    ctx.translate(HEEL.x + dx, level(HEEL.mm) + dy - lift);
    ctx.rotate(turn);
    ctx.scale(scale, scale);
    ctx.translate(-heel[0], -heel[1]);
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  };
}

export async function paint(canvas) {
  const K = 2, W = 1400, H = 1800;
  const ctx = canvas.getContext("2d");
  const layer = () => { const c = document.createElement("canvas"); c.width = W * K; c.height = H * K; const g = c.getContext("2d"); g.scale(K, K); return [c, g]; };
  ctx.scale(K, K);
  const img = await load("shoe.webp");
  const shoe = placeShoe(img, 26);
  const shapes = letters();
  const rand = rng(28);

  // the wall
  const wall = ctx.createRadialGradient(980, 260, 100, 760, 800, 1500);
  wall.addColorStop(0, "#2b3df2");
  wall.addColorStop(0.45, "#1f2fe0");
  wall.addColorStop(1, "#1420b4");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);

  // hard light from the upper left: one flat shadow for shoe and letters together
  const [sc, sg] = layer();
  sg.save(); sg.translate(58, 44); sg.fillStyle = "#000"; shapes.forEach((p) => sg.fill(p, "evenodd")); sg.restore();
  shoe(sg, 96, 92);
  sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#0a1086"; sg.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.72; ctx.filter = "blur(3px)"; ctx.drawImage(sc, 0, 0, W, H); ctx.restore();

  // the letters, layer by layer
  const [lc, lg] = layer();
  const body = ["#ff4a12", "#ff5a20", "#f7400a", "#ff6428", "#ff4e16"];
  const wedge = ["#ff9152", "#ffa268", "#ff8644", "#ffab76"];
  for (let k = 1; k <= HEEL.mm; k++) {
    const top = level(k), slip = (rand() - 0.5) * 5;
    lg.save();
    lg.beginPath(); lg.rect(0, top, W, MM + 0.5); lg.clip();
    lg.translate(slip, 0);
    const tone = k > BALL.mm ? wedge[k % wedge.length] : body[(k * 2) % body.length];
    lg.fillStyle = tone; shapes.forEach((p) => lg.fill(p, "evenodd"));
    lg.globalCompositeOperation = "source-atop";
    const g = lg.createLinearGradient(0, top, 0, top + MM);
    g.addColorStop(0, "rgba(255,226,196,.55)"); g.addColorStop(0.07, "rgba(255,226,196,.0)");
    g.addColorStop(0.72, "rgba(120,10,0,0)"); g.addColorStop(0.95, "rgba(120,10,0,.26)"); g.addColorStop(1, "rgba(70,0,20,.72)");
    lg.fillStyle = g; lg.fillRect(-20, top, W + 40, MM);
    // recycled crumb in the foam
    for (let n = 0; n < 210; n++) {
      const x = rand() * W, y = top + rand() * MM, s = 0.8 + rand() * 2.4, q = rand();
      lg.fillStyle = q < 0.45 ? "rgba(150,24,0,.5)" : q < 0.8 ? "rgba(255,196,150,.6)" : q < 0.93 ? "rgba(28,43,216,.75)" : "rgba(238,242,255,.9)";
      lg.beginPath(); lg.ellipse(x, y, s, s * (0.5 + rand() * 0.5), rand() * 3, 0, 7); lg.fill();
    }
    lg.restore();
  }
  // cut edges: light catches the left side of each letter, the right side turns away from it
  const rim = (dx, dy, color, alpha, blur) => {
    const [ec, eg] = layer();
    eg.drawImage(lc, 0, 0, W, H);
    eg.globalCompositeOperation = "destination-out"; eg.drawImage(lc, dx, dy, W, H);
    eg.globalCompositeOperation = "source-in"; eg.fillStyle = color; eg.fillRect(0, 0, W, H);
    lg.save(); lg.globalCompositeOperation = "source-atop"; lg.globalAlpha = alpha; lg.filter = `blur(${blur}px)`; lg.drawImage(ec, 0, 0, W, H); lg.restore();
  };
  rim(-9, 0, "#6d0a10", 0.62, 5);
  rim(5, 0, "#ffd9b8", 0.5, 2.5);

  // the shoe's own shadow on the letters just under it
  const [cc, cg] = layer();
  shoe(cg, 22, 66);
  cg.globalCompositeOperation = "source-in"; cg.fillStyle = "#5a0a1e"; cg.fillRect(0, 0, W, H);
  lg.save(); lg.globalCompositeOperation = "source-atop"; lg.globalAlpha = 0.55; lg.filter = "blur(8px)"; lg.drawImage(cc, 0, 0, W, H); lg.restore();
  ctx.drawImage(lc, 0, 0, W, H);

  // the shoe, with the orange foam reflected in its sole
  shoe(ctx);
  const [bc, bg] = layer();
  shoe(bg);
  const mid = [(HEEL.x + BALL.x) / 2, (level(HEEL.mm) + level(BALL.mm)) / 2 - 20];
  const glow = bg.createLinearGradient(mid[0], mid[1], mid[0] + 82, mid[1] - 170);
  glow.addColorStop(0, "#ff9a62"); glow.addColorStop(0.35, "#ffd2b6"); glow.addColorStop(1, "#ffffff");
  bg.globalCompositeOperation = "source-in"; bg.fillStyle = glow; bg.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 0.85; ctx.drawImage(bc, 0, 0, W, H); ctx.restore();

  // one fine grain over everything, so photo and foam share a surface
  const [nc, ng] = layer();
  const tile = document.createElement("canvas"); tile.width = tile.height = 512;
  const tg = tile.getContext("2d"), px = tg.createImageData(512, 512);
  for (let i = 0; i < px.data.length; i += 4) { const v = 128 + (rand() + rand() + rand() - 1.5) * 92; px.data[i] = px.data[i + 1] = px.data[i + 2] = v; px.data[i + 3] = 255; }
  tg.putImageData(px, 0, 0);
  ng.fillStyle = ng.createPattern(tile, "repeat"); ng.save(); ng.scale(0.75, 0.75); ng.fillRect(0, 0, W * 1.4, H * 1.4); ng.restore();
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = 0.2; ctx.drawImage(nc, 0, 0, W, H); ctx.restore();
}

/** The mark: half rings, one step out of line, so separate layers join into a single run. */
export function markPath(step = 15, n = 3) {
  let d = "";
  for (let k = 1; k <= n; k++) d += `M${-k * step},0 A${k * step},${k * step} 0 0 1 ${k * step},0 `;
  for (let k = 1; k <= n; k++) { const r = (k - 0.5) * step, c = 0.5 * step; d += `M${c - r},0 A${r},${r} 0 0 0 ${c + r},0 `; }
  return d;
}
