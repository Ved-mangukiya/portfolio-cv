/**
 * Photographs the folded specimen. There is no camera: the strip stands on a red paper sweep in numbers,
 * a lamp stands to the right of the viewer, and the light is followed until it stops bouncing.
 *   node tools/design-studio/templates/type-specimen-archivo/plate.mjs [--draft] [--lamp az,el] [--out file]
 *
 * Writes plate.jpg at 3200 x 2200 (or an 800 x 550 draft).
 */
import { readFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import sharp from "sharp";

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : process.argv[i + 1]; };
const DRAFT = process.argv.includes("--draft");
const OUT = arg("out", join(HERE, "plate.jpg"));

const box = { window: {} };
for (const f of ["outlines.js", "wall.js"]) vm.runInNewContext(readFileSync(join(HERE, f), "utf8"), box);
const { STRIP, SMALL, WALL } = box.window;
const wall = WALL.build(STRIP, arg("cam") ? JSON.parse(arg("cam")) : undefined);
const { f, cx, cy, eye } = wall.cam;
const P = wall.panels, N = P.length;

const K = DRAFT ? 0.5 : 2, W = 1600 * K, H = 1100 * K;
const PI = Math.PI, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const hex = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
const enc = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

/* ------------------------------------------------------------------ materials */
const RED = hex("#D43B27"), PAPER = hex("#F5F3EE"), INK = hex("#141311");
const RHO_PAPER = [0.86, 0.85, 0.81], RHO_RED = [0.56, 0.075, 0.035];
const cover = [0.17, 0.26, 0.25, 0.33, 0.42, 0.38, 0.44];      // how much of each panel is ink: it drinks light

/* ------------------------------------------------------------------ the lamp and the room */
const [AZ, EL] = arg("lamp", "28,52").split(",").map((v) => (+v * PI) / 180);
const AIM = [-0.2, 0.45, 1.9], FAR = 11, SIZE = 0.30;
const L = [Math.sin(AZ) * Math.cos(EL), Math.sin(EL), -Math.cos(AZ) * Math.cos(EL)];
const LP = AIM.map((v, i) => v + L[i] * FAR);
const LU = [Math.cos(AZ), 0, Math.sin(AZ)];
const LV = [L[1] * LU[2] - L[2] * LU[1], L[2] * LU[0] - L[0] * LU[2], L[0] * LU[1] - L[1] * LU[0]];
const disc = (n) => Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + 0.5) / n) * SIZE, a = i * 2.399963; return LP.map((v, k) => v + LU[k] * r * Math.cos(a) + LV[k] * r * Math.sin(a)); });
const KEY = [3.1, 2.98, 2.82].map((v) => v * FAR * FAR);
const FILL = +arg("fill", "0.55");
// soft daylight from the left, a dark studio behind the viewer
const room = (dx, dy, dz) => { const b = FILL * (0.42 + 0.75 * smooth(-0.1, 1, -dx) + 0.35 * smooth(0, 1, dy)) * (0.75 + 0.25 * smooth(-1, 0.4, dz)); return [b, b * 0.985, b * 0.96]; };
const BACK = 7.5;                                               // where the sweep turns up into the wall

/* nearest thing along a ray: panel index (side +1 front, -1 back), -1 ground, -2 the wall behind, -3 the room */
const hit = { t: 0, id: 0, side: 0, s: 0, y: 0 };
function cast(ox, oy, oz, dx, dy, dz, skip) {
  let best = 1e9, id = -3, side = 0, bs = 0, by = 0;
  for (let i = 0; i < N; i += 1) {
    if (i === skip) continue;
    const p = P[i], det = dz * p.dx - dx * p.dz;
    if (det > -1e-9 && det < 1e-9) continue;
    const ax = p.x - ox, az = p.z - oz, t = (az * p.dx - ax * p.dz) / det;
    if (t < 1e-5 || t >= best) continue;
    const s = (dx * az - dz * ax) / det;
    if (s < 0 || s > p.w) continue;
    const y = oy + dy * t;
    if (y < 0 || y > 1) continue;
    best = t; id = i; side = dx * p.nx + dz * p.nz < 0 ? 1 : -1; bs = s; by = y;
  }
  if (dy < 0) { const t = -oy / dy; if (t < best) { best = t; if (oz + dz * t > BACK) id = -2; else id = -1; } }
  else if (id === -3 && dz > 0) { const t = (BACK - oz) / dz; if (oy + dy * t < 4.2) { best = t; id = -2; by = oy + dy * t; } }
  hit.t = best; hit.id = id; hit.side = side; hit.s = bs; hit.y = by;
  return id;
}
function shadowed(x, y, z, q, skip) {
  const dx = q[0] - x, dy = q[1] - y, dz = q[2] - z;
  for (let i = 0; i < N; i += 1) {
    if (i === skip) continue;
    const p = P[i], det = dz * p.dx - dx * p.dz;
    if (det > -1e-9 && det < 1e-9) continue;
    const ax = p.x - x, az = p.z - z, t = (az * p.dx - ax * p.dz) / det;
    if (t < 1e-4 || t > 1) continue;
    const s = (dx * az - dz * ax) / det;
    if (s >= 0 && s <= p.w && y + dy * t <= 1) return true;
  }
  return false;
}
/* light arriving straight from the lamp, as if nothing stood in between */
const open = (x, y, z, nx, ny, nz) => { const dx = LP[0] - x, dy = LP[1] - y, dz = LP[2] - z, d2 = dx * dx + dy * dy + dz * dz, c = (dx * nx + dy * ny + dz * nz) / Math.sqrt(d2); return c <= 0 ? 0 : c / d2; };
/* the lamp is flagged off the far wall, so the sweep falls away into the dark */
const flag = (x, z) => mix(0.62, 1, smooth(-3.8, -0.9, x)) * mix(0.66, 1, 1 - smooth(2.6, 6.4, z)) * mix(0.8, 1, smooth(0.35, 1.0, z));

/* ------------------------------------------------------------------ light maps for the bounces */
const NU = 14, NV = 20, GX = 60, GZ = 60, GX0 = -5, GX1 = 3, GZ0 = -0.6, GZ1 = BACK;
const maps = { front: P.map(() => new Float64Array(NU * NV * 3)), back: P.map(() => new Float64Array(NU * NV * 3)), ground: new Float64Array(GX * GZ * 3) };
const rad = [0, 0, 0];
const one = (x, y, z, nx, ny, nz, skip) => { const c = open(x, y, z, nx, ny, nz); return c && !shadowed(x, y, z, LP, skip) ? c : 0; };
function look(id) {
  if (id >= 0) {
    const p = P[id], m = (hit.side > 0 ? maps.front : maps.back)[id], a = Math.min(NU - 1, Math.floor((hit.s / p.w) * NU)), b = Math.min(NV - 1, Math.floor(hit.y * NV)), k = (b * NU + a) * 3, r = hit.side > 0 ? 1 - cover[id] * 0.94 : 1;
    const v = one(p.x + p.dx * hit.s, hit.y, p.z + p.dz * hit.s, p.nx * hit.side, 0, p.nz * hit.side, id);
    for (let c = 0; c < 3; c += 1) rad[c] = ((m[k + c] + v * KEY[c]) * RHO_PAPER[c] * r) / PI;
  } else if (id === -1) {
    const x = hit.x, z = hit.z, a = clamp(Math.floor(((x - GX0) / (GX1 - GX0)) * GX), 0, GX - 1), b = clamp(Math.floor(((z - GZ0) / (GZ1 - GZ0)) * GZ), 0, GZ - 1), k = (b * GX + a) * 3, far = z < GZ0 ? 0.35 : 1;
    const v = one(x, 0, z, 0, 1, 0, -1) * flag(x, z);
    for (let c = 0; c < 3; c += 1) rad[c] = ((maps.ground[k + c] + v * KEY[c]) * RHO_RED[c] * far) / PI;
  } else if (id === -2) { const e = 0.9; for (let c = 0; c < 3; c += 1) rad[c] = (e * RHO_RED[c]) / PI; }
}
/* cosine-weighted directions, the same set everywhere: smooth, no grain */
const dirs = (n) => Array.from({ length: n }, (_, i) => { let q = 0, b = 0.5, k = i; while (k) { q += b * (k & 1); k >>= 1; b /= 2; } const r = Math.sqrt((i + 0.5) / n), a = 2 * PI * q; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - (i + 0.5) / n)]; });
function gather(x, y, z, nx, ny, nz, set, skip, out) {
  // tangent frame
  const ux = ny ? 1 : -nz, uz = ny ? 0 : nx, vx = 0, vy = ny ? 0 : 1, vz = ny ? 1 : 0;
  let r = 0, g = 0, b = 0;
  for (const d of set) {
    const dx = ux * d[0] + vx * d[1] + nx * d[2], dy = vy * d[1] + ny * d[2], dz = uz * d[0] + vz * d[1] + nz * d[2];
    const id = cast(x, y, z, dx, dy, dz, skip);
    if (id === -3) { const e = room(dx, dy, dz); r += e[0]; g += e[1]; b += e[2]; continue; }
    if (id === -1) { hit.x = x + dx * hit.t; hit.z = z + dz * hit.t; }
    look(id); r += rad[0]; g += rad[1]; b += rad[2];
  }
  const k = PI / set.length; out[0] = r * k; out[1] = g * k; out[2] = b * k;
}
const T0 = Date.now(), say = (s) => console.log(((Date.now() - T0) / 1000).toFixed(1) + "s", s);
const few = dirs(96), tmp = [0, 0, 0];
for (let pass = 0; pass < 2; pass += 1) {
  const next = { front: P.map(() => new Float64Array(NU * NV * 3)), back: P.map(() => new Float64Array(NU * NV * 3)), ground: new Float64Array(GX * GZ * 3) };
  P.forEach((p, i) => { for (const [side, map] of [[1, next.front[i]], [-1, next.back[i]]]) for (let b = 0; b < NV; b += 1) for (let a = 0; a < NU; a += 1) { const s = ((a + 0.5) / NU) * p.w; gather(p.x + p.dx * s, (b + 0.5) / NV, p.z + p.dz * s, p.nx * side, 0, p.nz * side, few, i, tmp); for (let c = 0; c < 3; c += 1) map[(b * NU + a) * 3 + c] += tmp[c]; } });
  for (let b = 0; b < GZ; b += 1) for (let a = 0; a < GX; a += 1) { gather(mix(GX0, GX1, (a + 0.5) / GX), 0, mix(GZ0, GZ1, (b + 0.5) / GZ), 0, 1, 0, few, -1, tmp); for (let c = 0; c < 3; c += 1) next.ground[(b * GX + a) * 3 + c] += tmp[c]; }
  maps.front = next.front; maps.back = next.back; maps.ground = next.ground;
}
say("light has bounced twice");

/* ------------------------------------------------------------------ last gather, finer: soft light only */
const FU = DRAFT ? 14 : 30, FV = DRAFT ? 20 : 44, many = dirs(DRAFT ? 160 : 512);
const soft = P.map((p, i) => { const m = new Float64Array(FU * FV * 3); for (let b = 0; b < FV; b += 1) for (let a = 0; a < FU; a += 1) { const s = (a / (FU - 1)) * (p.w - 0.004) + 0.002; gather(p.x + p.dx * s, mix(0.002, 0.998, b / (FV - 1)), p.z + p.dz * s, p.nx, 0, p.nz, many, i, tmp); m.set(tmp, (b * FU + a) * 3); } return m; });
const HOR = cy;                                                 // ground is seen only below this line
const QW = DRAFT ? 100 : 200, QH = DRAFT ? 40 : 90, zAt = (y) => (f * eye) / Math.max(1, y - HOR), yMin = HOR + (f * eye) / BACK;
const floor = new Float64Array(QW * QH * 3);
for (let b = 0; b < QH; b += 1) for (let a = 0; a < QW; a += 1) { const y = mix(yMin, 1100, b / (QH - 1)), z = zAt(y), x = (((a / (QW - 1)) * 1600 - cx) * z) / f; gather(x, 0, z, 0, 1, 0, many, -1, tmp); floor.set(tmp, (b * QW + a) * 3); }
say("soft light");
function tap(m, w, h, x, y, out) { const fx = clamp(x, 0, w - 1.0001), fy = clamp(y, 0, h - 1.0001), a = Math.floor(fx), b = Math.floor(fy), u = fx - a, v = fy - b, k = (b * w + a) * 3, k2 = k + w * 3; for (let c = 0; c < 3; c += 1) out[c] = mix(mix(m[k + c], m[k + 3 + c], u), mix(m[k2 + c], m[k2 + 3 + c], u), v); }

/* ------------------------------------------------------------------ the lamp's shadow on the ground, half size */
const SW = Math.round(W / 2), SY0 = Math.floor((yMin * K) / 2), SH = Math.round(H / 2) - SY0, rim = disc(DRAFT ? 24 : 40), dark = new Float32Array(SW * SH);
for (let b = 0; b < SH; b += 1) for (let a = 0; a < SW; a += 1) {
  const y = ((b + SY0 + 0.5) * 2) / K, z = zAt(y), x = ((((a + 0.5) * 2) / K - cx) * z) / f;
  let v = 0; const probe = [rim[rim.length - 1], rim[rim.length - 2], rim[rim.length - 3], rim[0]];
  for (const q of probe) if (!shadowed(x, 0, z, q, -1)) v += 1;
  if (v === 0 || v === 4) dark[b * SW + a] = v / 4;
  else { v = 0; for (const q of rim) if (!shadowed(x, 0, z, q, -1)) v += 1; dark[b * SW + a] = v / rim.length; }
}
const darkAt = (px, py) => { const x = clamp(px / 2 - 0.5, 0, SW - 1.001), y = clamp(py / 2 - 0.5 - SY0, 0, SH - 1.001), a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, k = b * SW + a; return mix(mix(dark[k], dark[k + 1], u), mix(dark[k + SW], dark[k + SW + 1], u), v); };
say("shadows on the ground");

/* ------------------------------------------------------------------ what is printed on the strip */
const NAMES = ["Light 300", "Regular 400", "Medium 500", "SemiBold 600", "Bold 700", "ExtraBold 800", "Black 900"];
const words = (p, text, u, v, size, right) => { const S = size / 1000; let w = 0; for (const c of text) w += SMALL[c].w * S; let at = right ? u - w : u, d = ""; for (const c of text) { d += WALL.lay(wall, p, SMALL[c].g, { u: at, v, scale: S, steps: 4 }); at += SMALL[c].w * S; } return d; };
const quad = (p, u0, v0, u1, v1) => "M" + [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => wall.at(p, u, v).map((n) => n.toFixed(2)).join(" ")).join("L") + "Z";
let black = "", red = ""; const oPanel = P[N - 1];
// capitals grow a little with weight, so each panel's red line sits on its own letter
const HAIR = 0.0021, CAPS = [686.3, 686.4, 686.3, 686.2, 686.6, 687.4, 688], TOP = CAPS.map((c) => WALL.FOOT + c * WALL.S);
P.forEach((p, i) => {
  black += WALL.lay(wall, p, p.g, { steps: 40 });
  black += words(p, `${NAMES[i]} / ${p.wdth}`, WALL.PAD, 0.052, 0.033);
  red += quad(p, 0, TOP[i], p.w, TOP[i] + HAIR) + quad(p, 0, WALL.FOOT - HAIR, p.w, WALL.FOOT);
});
red += words(oPanel, "cap height 688", WALL.PAD, TOP[N - 1] + 0.014, 0.022) + words(oPanel, "baseline 0", WALL.PAD, WALL.FOOT + 0.014, 0.022);
const artwork = (d, fill) => `<path d="${d}" fill="${fill}" fill-rule="nonzero"/>`;
const print = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1600 1100"><rect width="1600" height="1100" fill="#000"/>${artwork(black, "#f00")}${artwork(red, "#0f0")}</svg>`), { limitInputPixels: false }).removeAlpha().raw().toBuffer();
say("printed");

/* ------------------------------------------------------------------ paper tooth: a tile of smooth noise */
const TN = 512, tile = (seed, step) => { let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), n = TN / step, g = Float32Array.from({ length: n * n }, r), t = new Float32Array(TN * TN); for (let y = 0; y < TN; y += 1) for (let x = 0; x < TN; x += 1) { const fx = x / step, fy = y / step, a = Math.floor(fx), b = Math.floor(fy), u = smooth(0, 1, fx - a), v = smooth(0, 1, fy - b), q = (i, j) => g[((j + b) % n) * n + ((i + a) % n)]; t[y * TN + x] = mix(mix(q(0, 0), q(1, 0), u), mix(q(0, 1), q(1, 1), u), v) - 0.5; } return t; };
const T1 = tile(7, 2), T2 = tile(23, 4), T3 = tile(91, 16), T4 = tile(5, 64);
const tex = (t, x, y) => { x = ((x % TN) + TN) % TN; y = ((y % TN) + TN) % TN; const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, a1 = (a + 1) % TN, b1 = (b + 1) % TN; return mix(mix(t[b * TN + a], t[b * TN + a1], u), mix(t[b1 * TN + a], t[b1 * TN + a1], u), v); };

/* ------------------------------------------------------------------ exposure: the O's paper is white, the red is the red */
const oP = P[N - 1], ref = [0, 0, 0], refG = [0, 0, 0];
{ const s = oP.w * 0.42; tap(soft[N - 1], FU, FV, 0.42 * (FU - 1), 0.5 * (FV - 1), ref); const c = open(oP.x + oP.dx * s, 0.5, oP.z + oP.dz * s, oP.nx, 0, oP.nz); for (let i = 0; i < 3; i += 1) ref[i] += c * KEY[i]; }
{ const z = zAt(930), x = ((330 - cx) * z) / f; tap(floor, QW, QH, (330 / 1600) * (QW - 1), ((930 - yMin) / (1100 - yMin)) * (QH - 1), refG); const c = open(x, 0, z, 0, 1, 0) * flag(x, z); for (let i = 0; i < 3; i += 1) refG[i] += c * KEY[i]; }
say("paper " + ref.map((v) => v.toFixed(2)) + "  ground " + refG.map((v) => v.toFixed(2)));
const shoulder = (v) => (v < 0.72 ? v : 0.72 + (1 - Math.exp(-(v - 0.72) / 0.26)) * 0.26);

/* ------------------------------------------------------------------ expose */
const film = new Float32Array(W * H * 3), look2 = disc(DRAFT ? 48 : 96), e = [0, 0, 0];
const SUB = DRAFT ? 3 : 4;                                      // looks per pixel, across
const bow = [2.5, -3, 3, -2.5, 2, -2, 3.2];                     // no sheet of paper is flat: degrees of belly
for (let px = 0; px < W; px += 1) for (let q = 0; q < SUB; q += 1) {
  const sx = (px + (q + 0.5) / SUB) / K, dx = (sx - cx) / f;
  // one upright column of the picture sees at most one panel
  let z = 1e9, id = -1, s = 0;
  for (let i = 0; i < N; i += 1) { const p = P[i], det = p.dx - dx * p.dz; if (Math.abs(det) < 1e-9) continue; const t = (p.z * p.dx - p.x * p.dz) / det, u = (dx * p.z - p.x) / det; if (t > 0 && t < z && u >= 0 && u <= p.w) { z = t; id = i; s = u; } }
  let top = 1e9, foot = -1e9, p, nx, nz, c0, steps, X0;
  if (id >= 0) {
    p = P[id]; X0 = dx * z; top = cy - (f * (1 - eye)) / z; foot = cy + (f * eye) / z;
    const b = ((s / p.w - 0.5) * 2 * bow[id] * PI) / 180; nx = p.nx * Math.cos(b) - p.nz * Math.sin(b); nz = p.nx * Math.sin(b) + p.nz * Math.cos(b);
    // for each point of the lamp: how high its shadow reaches on this upright
    steps = look2.map((l) => { let h = -1; const ax = l[0] - X0, az = l[2] - z; if (ax * p.nx + az * p.nz <= 0) return 9; for (let i = 0; i < N; i += 1) { if (i === id) continue; const o = P[i], det = az * o.dx - ax * o.dz; if (Math.abs(det) < 1e-9) continue; const bx = o.x - X0, bz = o.z - z, t = (bz * o.dx - bx * o.dz) / det, u = (ax * bz - az * bx) / det; if (t > 1e-4 && t < 1 && u >= 0 && u <= o.w) h = Math.max(h, (1 - l[1] * t) / (1 - t)); } return h; }).sort((a, b2) => a - b2);
    c0 = [LP[0] - X0, 0, LP[2] - z];
  }
  const zoom = id >= 0 ? f / z / 1000 : 0;                       // px per thousandth of a panel, before K
  for (let py = 0; py < H; py += 1) {
    const y0 = py / K, y1 = (py + 1) / K, k = (py * W + px) * 3;
    let on = id >= 0 ? clamp((Math.min(y1, foot) - Math.max(y0, top)) * K, 0, 1) : 0;
    const sy = (py + 0.5) / K;
    if (on > 0) {
      const y = clamp(eye - ((sy - cy) * z) / f, 0.0005, 0.9995);
      tap(soft[id], FU, FV, (s / p.w) * (FU - 1), y * (FV - 1), e);
      let lit = 0; while (lit < steps.length && steps[lit] < y) lit += 1; lit /= steps.length;
      const dy = LP[1] - y, d2 = c0[0] * c0[0] + dy * dy + c0[2] * c0[2], cos = Math.max(0, (c0[0] * nx + c0[2] * nz) / Math.sqrt(d2)), key = (lit * cos) / d2;
      // tooth, in thousandths of a panel, fading as the sheet goes away
      const U = s * 1000, V = y * 1000, far = smooth(0.25, 0.9, zoom), tooth = (tex(T1, U * 0.95, V * 0.95) * 0.5 * far + tex(T2, U * 0.7, V * 0.7) * 0.6 * far + tex(T3, U * 0.5, V * 0.8) * 0.45), cloud = tex(T4, U * 0.35, V * 0.35);
      const grain = 1 + tooth * mix(0.035, 0.1, lit * (1 - clamp(cos, 0, 1))) + cloud * 0.02;
      const m = print[k] / 255, r = print[k + 1] / 255, gap = smooth(0.34, 0.54, tex(T1, U * 1.9 + 91, V * 1.9) + tex(T4, U * 0.3, V * 0.3) * 0.16) * 0.07 * far;
      // folds: a crack of bare paper on a ridge, a dark line in a valley
      const edgeR = (p.w - s) * p.wpx, edgeL = s * p.wpx;
      let fold = 1; if (id % 2 === 1) fold *= 1 - 0.3 * Math.exp(-edgeL / 1.6); else if (id < N - 1) fold *= 1 - 0.3 * Math.exp(-edgeR / 1.6);
      const foot2 = 1 - 0.42 * Math.exp(-(y * f) / z / 2.2);
      // white paper in shade may go red from the ground, never green: the eye corrects that, a sensor does not
      const E3 = [0, 1, 2].map((c) => ((e[c] * foot2 + key * KEY[c]) / ref[c]) * grain * fold);
      E3[0] = Math.max(E3[0], (E3[1] + E3[2]) * 0.524); E3[2] = Math.min(E3[2], E3[1]);
      for (let c = 0; c < 3; c += 1) {
        const E = E3[c];
        let alb = PAPER[c]; alb = mix(alb, RED[c] * 0.94, r); alb = mix(alb, INK[c], m * (1 - gap));
        const sheen = m * key * KEY[c] * 0.0035;
        film[k + c] += (on * shoulder(E * alb + sheen)) / SUB;
      }
      if (on >= 1) continue;
    }
    // red ground and red wall
    const yy = Math.max(sy, yMin), z2 = zAt(yy), x2 = ((sx - cx) * z2) / f;
    tap(floor, QW, QH, (sx / 1600) * (QW - 1), ((yy - yMin) / (1100 - yMin)) * (QH - 1), e);
    const up = clamp((yMin - sy) / 620, 0, 1), v = sy > yMin ? darkAt(px, py) : darkAt(px, yMin * K + 2);
    const key = v * open(x2, 0, z2, 0, 1, 0) * flag(x2, z2) * (1 + up * 0.1);
    const g = 1 + (tex(T1, sx * 1.7, sy * 1.7) * 0.03 + tex(T3, sx * 0.9, sy * 0.9) * 0.012);
    for (let c = 0; c < 3; c += 1) film[k + c] += ((1 - on) * shoulder(((e[c] + key * KEY[c]) / refG[c]) * RED[c] * g)) / SUB;
  }
}
say("exposed");
/* ------------------------------------------------------------------ develop */
const out = Buffer.alloc(W * H * 3); let sd = 99; const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
for (let i = 0; i < W * H; i += 1) { const n = (rnd() + rnd() - 1) * 2.1; for (let c = 0; c < 3; c += 1) out[i * 3 + c] = clamp(Math.round(enc(clamp(film[i * 3 + c], 0, 1)) * 255 + n), 0, 255); }
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 93, chromaSubsampling: "4:4:4" }).toFile(OUT + ".tmp");
renameSync(OUT + ".tmp", OUT);
say(OUT);
