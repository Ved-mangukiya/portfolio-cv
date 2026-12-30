/**
 * Retouches the puddle photograph for the poster. Run it again after changing anything here:
 *   node tools/design-studio/templates/deccan-film-festival/plate.mjs
 *
 * Writes, at 2800 x 3960:
 *   plate.jpg  the photograph turned upside down, given a taller sky, graded from day to night
 *   lit.jpg    the same water as it looks under sodium light; the title is cut out of this one
 *   water.png  white where open water shows, black on asphalt and on the towers that stand in front
 */
import { readFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import sharp from "sharp";

const HERE = dirname(fileURLToPath(import.meta.url));
const PHOTO = join(HERE, "../../photos/deccan-film-festival/puddle.jpg");
vm.runInThisContext(readFileSync(join(HERE, "water.js"), "utf8"));
const box = { window: {} };
vm.runInNewContext(readFileSync(join(HERE, "type.js"), "utf8").replace(/\nTYPE\[/g, "\nwindow.TYPE["), box);
const TYPE = box.window.TYPE;

const W = 2800, H = 3960;          // the plate
const X0 = 706;                    // photo column at the poster's left edge
const TOP = -240;                  // near shore: plate row = photo row + TOP
const LOW = 1019;                  // towers and far shore: plate row = photo row + LOW
const DROP3 = 549;                 // the right-hand tower is lowered so it clears the title

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Value at x on a list of [x, y] points. */
const along = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i += 1) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };

/** Three passes of a running box: close to a Gaussian, and fast. */
function blurF(src, w, h, sigma) {
  let a = Float32Array.from(src), b = new Float32Array(w * h);
  const r = Math.max(1, Math.round(sigma * 1.02));
  const n = 2 * r + 1;
  for (let pass = 0; pass < 3; pass += 1) {
    for (let y = 0; y < h; y += 1) {
      let s = 0; const o = y * w;
      for (let x = -r; x <= r; x += 1) s += a[o + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x += 1) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < w; x += 1) {
      let s = 0;
      for (let y = -r; y <= r; y += 1) s += b[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y += 1) { a[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; }
    }
  }
  return a;
}
async function shape(d, w, h, extra = "") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/><path d="${d}" fill="#fff" ${extra}/></svg>`;
  const buf = await sharp(Buffer.from(svg), { limitInputPixels: false }).greyscale().raw().toBuffer();
  const out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i += 1) out[i] = buf[i] / 255;
  return out;
}
const pathOf = (pts) => `M${pts.map((p) => p.join(" ")).join("L")}Z`;

// ---------------------------------------------------------------- the photograph, upside down
const { data: px, info } = await sharp(PHOTO).flip().removeAlpha().raw().toBuffer({ resolveWithObject: true });
const w = info.width, h = info.height, N = w * h;
// A flag hangs on one balcony. Cover it with the same wall from a little higher up.
for (let y = 1838; y < 1896; y += 1) for (let x = 1508; x < 1600; x += 1) {
  const a = smooth(0, 9, Math.min(x - 1508, 1599 - x, y - 1838, 1895 - y));
  const s = ((y - 86) * w + x - 4) * 3, t = (y * w + x) * 3;
  for (let c = 0; c < 3; c += 1) px[t + c] = lerp(px[t + c], px[s + c], a);
}
const L = new Float32Array(N), F = new Float32Array(N), Warm = new Float32Array(N), Red = new Float32Array(N);
for (let i = 0; i < N; i += 1) {
  const r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2];
  L[i] = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
  F[i] = (b - r) / (r + g + b + 1);
  Warm[i] = clamp((r - b - 2) / 34) * clamp(1 - (r - g - 42) / 26);
  Red[i] = clamp((r - g - 27) / 20) * (r > 60 ? 1 : 0);
}
const blue = blurF(F, w, h, 4);
const blueSoft = blurF(F, w, h, 8);

// ---------------------------------------------------------------- where the asphalt is
const nearShore = [[0, 0], [0, 560], [150, 600], [280, 625], [460, 655], [640, 682], [850, 694], [1000, 690], [1100, 674], [1165, 655], [1230, 640], [1310, 622], [1400, 598], [1500, 580], [1600, 566], [1700, 540], [1780, 505], [1850, 462], [1885, 420], [1950, 395], [2050, 385], [2180, 412], [2300, 418], [2406, 422], [2470, 385], [2590, 362], [2765, 333], [2840, 300], [2880, 240], [2870, 190], [3020, 133], [3330, 115], [3440, 50], [3456, 0]];
const farShore = [[0, 1700], [64, 1702], [154, 1766], [282, 1830], [435, 1882], [589, 1907], [768, 1940], [900, 1966], [1000, 1990], [1050, 2008], [1100, 2030], [1150, 2052], [1200, 2076], [1235, 2100], [1280, 2132], [1288, 2170], [1300, 2192], [1340, 2207], [1400, 2226], [1440, 2241], [1500, 2236], [1600, 2214], [1642, 2196], [1626, 2130], [1614, 2090], [1590, 2068], [1564, 2040], [1550, 2014], [1560, 1994], [1590, 1974], [1630, 1950], [1650, 1925], [1660, 1900], [1672, 1880], [1700, 1858], [1760, 1849], [1850, 1843], [1900, 1838], [2000, 1836], [2080, 1845], [2180, 1855], [2300, 1870], [2400, 1880], [2460, 1890], [2509, 1908], [2560, 1890], [2620, 1870], [2680, 1845], [2730, 1829], [2780, 1838], [2806, 1850], [2836, 1850], [2856, 1838], [2852, 1820], [2870, 1796], [2900, 1786], [2940, 1778], [2965, 1765], [2960, 1735], [2964, 1700], [2966, 1660], [2972, 1620], [2955, 1590], [2938, 1560], [2945, 1530], [2960, 1505], [2992, 1495], [2985, 1470], [2960, 1466], [2935, 1456], [2920, 1430], [2914, 1400], [2935, 1375], [2960, 1350], [2990, 1310], [3020, 1280], [3050, 1256], [3090, 1236], [3140, 1216], [3200, 1202], [3260, 1192], [3330, 1186], [3400, 1175], [3440, 1160], [3500, 1150], [3560, 1130], [3620, 1110], [3680, 1095], [3740, 1080], [3800, 1062], [3840, 1050], [3840, 2560], [0, 2560]];
const grit = new Float32Array(N); { const b = blurF(L, w, h, 9); for (let i = 0; i < N; i += 1) grit[i] = L[i] - b[i]; }
const nearSoft = blurF(await shape(pathOf(nearShore), w, h), w, h, 20);
const farSoft = blurF(await shape(pathOf(farShore), w, h), w, h, 12);
const near = new Float32Array(N), far = new Float32Array(N);
const borrow = (x) => smooth(1180, 1320, x) * smooth(1664, 1644, x);
for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
  const i = y * w + x;
  if (nearSoft[i] > 0.02) {
    const trust = clamp(smooth(1190, 1090, x) + smooth(1640, 1720, x)) * smooth(2790, 2700, x);
    // where a tower top stands in the bank, borrow the bank's own grit from higher up
    const rough = lerp(grit[i], y > 540 ? grit[(1080 - y) * w + x] : grit[i], borrow(x));
    near[i] = smooth(0.4, 0.6, nearSoft[i] + trust * clamp((0.2 - blueSoft[i]) * 5, -0.42, 0.42) + rough * 1.1);
  }
  if (farSoft[i] > 0.02) {
    const trust = clamp(smooth(990, 960, x) + smooth(1690, 1720, x) * smooth(2800, 2770, x) + smooth(3440, 3480, x));
    far[i] = smooth(0.4, 0.6, farSoft[i] + trust * clamp((0.145 - blue[i]) * 5, -0.42, 0.42) + grit[i] * 0.8);
  }
}

// ---------------------------------------------------------------- the towers
const roof12 = [[1148, 716], [1158, 709], [1338, 705], [1339, 700], [1352, 700], [1353, 655], [1366, 655], [1367, 609], [1537, 606], [1538, 610], [1641, 612], [1642, 868], [1934, 866]];
const left12 = [[606, 1160], [709, 1153], [850, 1131], [1000, 1112], [1200, 1084], [1310, 1070], [1500, 1052], [1700, 1030], [1850, 1014], [2000, 1000]];
const right12 = [[609, 1641], [700, 1636], [868, 1626], [869, 1908], [1000, 1922], [1200, 1927], [1500, 1914], [1700, 1903], [1850, 1898]];
const tower12 = (x, y) => (y < 600 ? 0 : smooth(-1, 1.4, y - along(roof12, x)) * smooth(-1.2, 1.2, x - along(left12, y)) * smooth(-1.2, 1.2, along(right12, y) - x));
const roof3 = [[2784, 336], [2889, 319], [2890, 325], [3104, 323], [3105, 330], [3128, 330], [3129, 297], [3346, 295], [3352, 300]];
const left3 = (y) => 2785 + (y - 331) * 0.0395;
const right3 = (y) => 3353 + (y - 305) * 0.0855;
const tower3 = (x, y) => (y < 290 ? 0 : smooth(-1, 1.4, y - along(roof3, x)) * smooth(-1.2, 1.2, x - left3(y)) * smooth(-1.2, 1.2, right3(y) - x));

// Lit rooms. Floor lines were read off the photograph; [left x, left y, right x, right y].
const T1 = (r) => [973 + r[0] / 1.5, 520 + r[1] / 1.5, 973 + r[2] / 1.5, 520 + r[3] / 1.5];
const T1b = (r) => [973 + r[0] / 1.5, 1300 + r[1] / 1.5, 973 + r[2] / 1.5, 1300 + r[3] / 1.5];
const T3 = (r) => [2700 + r[0] / 1.5116, 100 + r[1] / 1.5116, 2700 + r[2] / 1.5116, 100 + r[3] / 1.5116];
const blockA = [[270, 300, 545, 292], [262, 362, 540, 362], [252, 430, 530, 425], [240, 493, 525, 493], [237, 562, 517, 558], [225, 628, 513, 628], [220, 693, 503, 690], [208, 768, 498, 767], [203, 837, 490, 832], [193, 903, 485, 900], [188, 972, 475, 968], [178, 1045, 470, 1042], [172, 1113, 462, 1112], [163, 1185, 458, 1183]].map(T1)
  .concat([[155, 80, 445, 80], [143, 155, 443, 160], [138, 238, 432, 240], [128, 305, 428, 308], [118, 385, 415, 385], [108, 455, 410, 458], [100, 543, 400, 545], [88, 625, 395, 625], [80, 703, 385, 705], [72, 780, 380, 782], [64, 860, 370, 862], [52, 935, 362, 938], [45, 1022, 355, 1025], [40, 1105, 350, 1108]].map(T1b));
const blockB = [[600, 140, 845, 140], [570, 205, 840, 205], [565, 265, 835, 265], [560, 330, 828, 330], [553, 395, 822, 395], [545, 463, 818, 463], [540, 530, 812, 530], [530, 598, 808, 598], [523, 665, 802, 665], [515, 740, 798, 740], [510, 812, 788, 812], [503, 880, 785, 880], [497, 950, 778, 950], [490, 1020, 775, 1020], [483, 1088, 767, 1088], [473, 1163, 763, 1163]].map(T1)
  .concat([[470, 65, 755, 65], [460, 135, 750, 135], [455, 215, 740, 215], [445, 292, 738, 292], [440, 368, 730, 368], [425, 440, 722, 440], [425, 527, 715, 527], [413, 605, 710, 605], [410, 688, 703, 688], [400, 765, 697, 765], [390, 850, 690, 850], [382, 933, 688, 933], [378, 1015, 680, 1015], [365, 1100, 672, 1100]].map(T1b));
const blockC = [605, 672, 722, 770, 822, 872, 918, 968, 1025, 1075, 1128, 1178].map((y) => T1([lerp(965, 925, (y - 605) / 573), y, lerp(1395, 1388, (y - 605) / 573), y]))
  .concat([12, 58, 105, 160, 212, 268, 322, 380, 432, 488, 545, 598, 652, 708, 765, 825, 880, 940].map((y) => T1b([lerp(920, 870, y / 860), y, lerp(1385, 1350, y / 860), y])));
const blockD = [345, 415, 490, 565, 640, 710, 790, 858, 935, 1018, 1092, 1180, 1250, 1332, 1412, 1492].map((y) => T3([lerp(295, 345, (y - 345) / 1147), y, lerp(610, 690, (y - 345) / 1147), y]));
const blockE = [305, 375, 455, 520, 600, 670, 745, 820, 895, 985, 1060, 1145, 1220, 1300, 1380, 1460].map((y) => T3([lerp(650, 740, (y - 305) / 1155), y, lerp(975, 1085, (y - 305) / 1155), y]));
const Lit = new Float32Array(N);
function light(lines, { split, chance, inset, seed, rise = 4, gain = 1 }) {
  const r = rng(seed);
  for (let i = 0; i < lines.length - 1; i += 1) {
    const a = lines[i], b = lines[i + 1];
    for (let c = 0; c < split; c += 1) {
      const on = r() < chance, power = gain * (0.5 + r() * 0.5), cut = r();
      if (!on) continue;
      const u0 = c / split, u1 = (c + (cut < 0.25 ? 0.62 : 1)) / split;
      const xa = lerp(a[0] + inset[0], a[2] - inset[1], u0), xb = lerp(a[0] + inset[0], a[2] - inset[1], u1);
      for (let y = Math.floor(a[1]) + rise; y < b[1] - rise + 2; y += 1) {
        const t = (y - a[1]) / (b[1] - a[1]);
        const lean = lerp(0, b[0] - a[0], t);
        for (let x = Math.floor(xa + lean); x < xb + lean; x += 1) {
          const e = smooth(0, 3, Math.min(x - xa - lean, xb + lean - x)) * smooth(0, 2.5, Math.min(y - a[1] - rise, b[1] - rise + 2 - y));
          const p = y * w + x;
          Lit[p] = Math.max(Lit[p], e * power * (1 - Warm[p]) * (0.78 + 0.22 * Math.sin(((x - xa) / (xb - xa)) * 3.1)));
        }
      }
    }
  }
}
light(blockA, { split: 2, chance: 0.4, inset: [27, 7], seed: 11 });
light(blockB, { split: 2, chance: 0.44, inset: [8, 30], seed: 29 });
light(blockC, { split: 3, chance: 0.36, inset: [5, 9], seed: 5, rise: 5, gain: 0.82 });
light(blockD, { split: 2, chance: 0.42, inset: [28, 6], seed: 41 });
light(blockE, { split: 2, chance: 0.42, inset: [8, 26], seed: 47 });

// ---------------------------------------------------------------- clean water: light without its slow changes
const open = new Float32Array(N);
for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
  const i = y * w + x;
  const roofs = y < 1650 || x > 900;
  open[i] = (1 - Math.max(near[i], far[i])) * (roofs && !(x > 990 && x < 1945 && y > 500) && !(x > 2768 && x < 3452 && y > 40) ? 1 : 0);
}
const openSoft = blurF(open, w, h, 46), LO = new Float32Array(N);
for (let i = 0; i < N; i += 1) LO[i] = L[i] * open[i];
const mean = blurF(LO, w, h, 46);
const ratioAt = (x, y) => { const i = clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1); return openSoft[i] > 0.05 ? clamp(L[i] / (mean[i] / openSoft[i]), 0.55, 1.75) : 1; };
/** Texture of the water at a point of the near-shore photograph, borrowed where a tower or the far shore is in the way. */
function waterRatio(x, y0) {
  const y = y0 > 1700 ? 3400 - y0 : y0;
  const mid = (u) => ratioAt(u, y < 470 ? 940 - y : y);
  if (x < 1010) return ratioAt(x, y > 1560 ? 3120 - y : y);
  if (x < 1965) {
    const a = x < 1790 ? mid(x + 940) : x > 1830 ? mid(x + 500) : lerp(mid(x + 940), mid(x + 500), smooth(1790, 1830, x));
    if (x < 1130) return lerp(ratioAt(2020 - x, y > 1560 ? 3120 - y : y), a, smooth(1010, 1130, x));
    if (x > 1935) return lerp(a, ratioAt(x, y), smooth(1935, 1965, x));
    return a;
  }
  return x < 2745 ? ratioAt(x, y) : mid(5490 - x);
}
// Brightness of the new sky: read from the photograph along the seam, then let fall away upwards.
const seamRow = (x) => along([[738, 770], [1100, 770], [1700, 700], [1900, 640], [1990, 560], [2700, 560], [2790, 900], [3840, 900]], x);
const skyFall = [[0, 0.46], [500, 0.56], [1000, 0.72], [1500, 0.92], [1800, 1], [2400, 1.12]];
const seamKeys = [[760, 830], [900, 830], [1000, 830], [2020, 640], [2300, 640], [2600, 640], [3500, 1010]].map(([x, y]) => {
  const i = y * w + x; return [x, mean[i] / Math.max(0.05, openSoft[i]) / along(skyFall, y + LOW)];
});
const skyLight = (x, Y) => along(seamKeys, x) * along(skyFall, Y);

// ---------------------------------------------------------------- put the scene together, plate pixel by pixel
const M = W * H;
const Lp = new Float32Array(M), Wp = new Float32Array(M), Rp = new Float32Array(M), Kp = new Float32Array(M), Ap = new Float32Array(M), Fp = new Float32Array(M), Dp = new Float32Array(M);
for (let Y = 0; Y < H; Y += 1) for (let X = 0; X < W; X += 1) {
  const o = Y * W + X, x = X + X0;
  const yn = Y - TOP, yf = Y - LOW;
  const inNear = yn < h, inFar = yf >= 0 && yf < h;
  const iN = inNear ? yn * w + x : -1, iF = inFar ? yf * w + x : -1;
  // new water
  const ratio = inNear ? waterRatio(x, yn) : 1;
  const base = skyLight(x, Y);
  let l = base * ratio, warm = 0, red = 0, lit = 0, front = 0;
  Dp[o] = ratio;
  if (inFar) {
    // the photograph below the seam
    let show = smooth(0, 150, yf - seamRow(x)) * (1 - smooth(2700, 2760, x) * smooth(960, 900, yf));
    const t12 = tower12(x, yf);
    if (yf > 700 && x > 985 && x < 1960) show = Math.max(show, t12);
    if (yf > 600 && x >= 1150 && x < 1645) show = t12;
    if (x >= 1642 && x < 1945 && yf > 860) show = Math.max(show, t12);
    if (show > 0) { l = lerp(l, L[iF], show); warm = Warm[iF] * show; red = Red[iF] * show * smooth(900, 980, x); lit = Lit[iF] * show; }
    front = t12;
    if (openSoft[iF] > 0.35) Dp[o] = lerp(Dp[o], ratioAt(x, yf), show);
    // the right-hand tower, moved down with a soft margin of its own sky
    const ys = yf - DROP3;
    if (x > 2690 && ys > 150 && ys < 1440) {
      const solid = tower3(x, ys);
      const side = smooth(-62, -22, x - left3(ys)) * smooth(-96, -46, right3(ys) - x);
      const inside = x > left3(ys) - 1 && x < right3(ys) + 1;
      const cover = inside ? solid : side * smooth(330, 430, ys);
      if (cover > 0) {
        const j = ys * w + x;
        const here = show > 0.5 && openSoft[iF] > 0.05 ? mean[iF] / openSoft[iF] : base;
        const own = inside ? L[j] : here * ratioAt(x, ys);
        l = lerp(l, own, cover); warm = lerp(warm, inside ? Warm[j] : 0, cover); red = lerp(red, 0, cover); lit = lerp(lit, inside ? Lit[j] : 0, cover);
        front = Math.max(front, solid);
      }
    }
  }
  const aN = inNear ? near[iN] : 0, aF = inFar ? far[iF] : yf >= h ? 1 : 0;
  Lp[o] = l; Wp[o] = warm; Rp[o] = red; Kp[o] = lit; Fp[o] = front;
  Ap[o] = Math.max(aN, aF);
}

// The rings bend everything that lies in the water.
for (const d of DROPS) {
  const R = d.r + d.w * 3.2;
  const x0 = Math.max(2, Math.floor((d.x - R) * 2)), x1 = Math.min(W - 3, Math.ceil((d.x + R) * 2));
  const y0 = Math.max(2, Math.floor((d.y - R * FORESHORTEN) * 2)), y1 = Math.min(H - 3, Math.ceil((d.y + R * FORESHORTEN) * 2));
  for (const A of [Lp, Wp, Rp, Kp, Fp, Dp]) {
    const copy = new Float32Array((x1 - x0 + 1) * (y1 - y0 + 1));
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
      const [dx, dy] = ripple(x / 2, y / 2);
      const u = clamp(x - dx * 2, 1, W - 2), v = clamp(y - dy * 2, 1, H - 2);
      const a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b, q = b * W + a;
      copy[(y - y0) * (x1 - x0 + 1) + x - x0] = lerp(lerp(A[q], A[q + 1], fu), lerp(A[q + W], A[q + W + 1], fu), fv);
    }
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) A[y * W + x] = copy[(y - y0) * (x1 - x0 + 1) + x - x0];
  }
}

// ---------------------------------------------------------------- light thrown on the wet ground by the title and the windows
const letters = await shape(TITLE.map((t) => titlePath(t, TYPE, true)).join(""), W, H);
const lampSrc = new Float32Array((W / 4) * (H / 4));
for (let y = 0; y < H / 4; y += 1) for (let x = 0; x < W / 4; x += 1) { const i = y * 4 * W + x * 4; lampSrc[y * (W / 4) + x] = letters[i] * (1 - Ap[i]) * (1 - Fp[i]) + Kp[i] * 0.55 + Rp[i] * (1 - Ap[i]) * 0.9; }
const lampNear = blurF(lampSrc, W / 4, H / 4, 14), lampFar = blurF(lampSrc, W / 4, H / 4, 52);
const lampAt = (A, X, Y) => { const u = clamp(X / 4, 0, W / 4 - 1.001), v = clamp(Y / 4, 0, H / 4 - 1.001), a = Math.floor(u), b = Math.floor(v), q = b * (W / 4) + a; return lerp(lerp(A[q], A[q + 1], u - a), lerp(A[q + W / 4], A[q + W / 4 + 1], u - a), v - b); };

// Asphalt brightness without its slow changes, so near and far shore match.
const groundMean = (() => { const A = blurF(near, w, h, 40), B = blurF(far, w, h, 40); const a = new Float32Array(N), b = new Float32Array(N); for (let i = 0; i < N; i += 1) { a[i] = L[i] * near[i]; b[i] = L[i] * far[i]; } const c = blurF(a, w, h, 40), d = blurF(b, w, h, 40); return { near: (i) => c[i] / Math.max(0.03, A[i]), far: (i) => d[i] / Math.max(0.03, B[i]) }; })();

const hex = (s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16));
const ramp = (stops) => { const s = stops.map(([t, c]) => [t, hex(c)]); return (v) => { if (v <= s[0][0]) return s[0][1]; for (let i = 1; i < s.length; i += 1) if (v <= s[i][0]) { const t = (v - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return [0, 1, 2].map((c) => lerp(s[i - 1][1][c], s[i][1][c], t)); } return s[s.length - 1][1]; }; };
const table = (f, max) => { const T = new Float32Array(1025 * 3); for (let i = 0; i <= 1024; i += 1) T.set(f((i / 1024) * max), i * 3); return (v, c) => T[(clamp(v / max) * 1024 | 0) * 3 + c]; };
const WATER = table(ramp([[0, "#05080C"], [0.12, "#0E1822"], [0.28, "#213546"], [0.45, "#3A546A"], [0.6, "#58758B"], [0.75, "#8199A6"], [0.9, "#C2CDCF"], [1, "#E6E1D6"]]), 1);
const BONE = table(ramp([[0, "#070809"], [0.35, "#2B2D2E"], [0.6, "#6C6A66"], [0.82, "#B9B1A4"], [1, "#E6DFD2"]]), 1);
const GROUND = table(ramp([[0, "#030405"], [0.6, "#07090B"], [0.85, "#0C1014"], [1, "#12181D"], [1.18, "#222C34"], [1.4, "#43525C"], [1.75, "#8795A0"], [2.2, "#CFCFC8"]]), 2.2);
const SODIUM = table(ramp([[0, "#1A0B04"], [0.25, "#6A2E0E"], [0.5, "#D2701F"], [0.72, "#F59A38"], [0.9, "#FFC778"], [1, "#FFE6B8"]]), 1);
const RUST = table(ramp([[0, "#140604"], [0.45, "#5E1E13"], [0.72, "#A23A26"], [1, "#D9693F"]]), 1);

const FADE = [2880, 3080, 3370], PITCH = 12, COS = Math.cos(Math.PI / 4), SIN = Math.sin(Math.PI / 4);
const INK = hex("#0B0D0F"), DOT = hex("#8C9CA7");
const tone = blurF(L, w, h, 3);
/** How much ink-free paper a printed dot should show at a plate position. */
const toneAt = (X, Y) => {
  const x = clamp(Math.round(X) + X0, 0, w - 1);
  let y = Math.round(Y) - LOW; if (y > h - 1) y = 2 * (h - 1) - y;
  const i = clamp(y, 0, h - 1) * w + x;
  return clamp(0.085 + (tone[i] / groundMean.far(i) - 1) * 0.95, 0.006, 0.6);
};
const plate = Buffer.alloc(M * 3), lit = Buffer.alloc(M * 3), mask = Buffer.alloc(M);
const noise = rng(77);
for (let Y = 0; Y < H; Y += 1) for (let X = 0; X < W; X += 1) {
  const o = Y * W + X, x = X + X0;
  const yn = Y - TOP, yf = Y - LOW, a = Ap[o], g = (noise() - 0.5) * 7;
  const l = clamp(Lp[o]);
  const near1 = lampAt(lampNear, X, Y), far1 = lampAt(lampFar, X, Y);
  // water and buildings
  const night = l * (1 - 0.34 * Fp[o]) * (1 - 0.12 * Wp[o]);
  const dusk = clamp(night);
  const t = lampAt(lampFar, X, Y);
  let q = [0, 0, 0];
  for (let c = 0; c < 3; c += 1) {
    let v = lerp(WATER(dusk, c), BONE(dusk, c), Wp[o] * 0.8);
    v = lerp(v, RUST(clamp(l * 0.92), c), Rp[o]);
    if (Kp[o] > 0.01) v = lerp(v, SODIUM(clamp(0.38 + l * 0.72), c), clamp(Kp[o] * 1.15));
    v += SODIUM(0.55, c) * (1 - Fp[o] * 0.7) * t * 0.2 * (0.4 + dusk);
    q[c] = v;
  }
  // light on the leaning faces of the rings
  if (a < 1) { const k = ripple(X / 2, Y / 2)[2]; if (k) { const s = k > 0 ? k * 0.34 : k * 0.3; for (let c = 0; c < 3; c += 1) q[c] = s > 0 ? lerp(q[c], [205, 196, 178][c], clamp(s)) : q[c] * (1 + s); } }
  // asphalt
  if (a > 0) {
    let v = 1, soft = 1;
    if (yn < h && near[yn * w + x] > 0.01 && Y < 1400) { const i = yn * w + x, k = yn > 540 ? borrow(x) : 0; v = L[i] / groundMean.near(i); if (k > 0) { const j = (1080 - yn) * w + x; v = lerp(v, L[j] / groundMean.near(j), k); } }
    else if (yf >= 0 && yf < h) { const i = yf * w + x; v = L[i] / groundMean.far(i); soft = 1.06; }
    v = 1 + (v - 1) * (Y < 1400 ? 1.12 : 1.35);
    // quieter ground where the first two lines of type stand
    if (Y < 420) v = lerp(v, 0.62 + (v - 1) * 0.34, smooth(1180, 560, X) * smooth(420, 210, Y) * 0.92);
    const wet = clamp((v - 1.02) * 2.4);
    const glow = clamp(near1 * 1.5 + far1 * 0.75);
    for (let c = 0; c < 3; c += 1) {
      let k = GROUND(clamp(v * soft, 0, 2.2), c);
      k += SODIUM(clamp(0.3 + wet * 0.62), c) * glow * (0.1 + wet * 0.95);
      q[c] = lerp(q[c], k, a);
    }
  }
  // towards the bottom the photograph breaks up into printed dots, then into plain ink
  let grain = g;
  if (Y > FADE[0] && a > 0) {
    const k = smooth(FADE[0], FADE[1], Y) * a;
    const hold = 1 - smooth(FADE[1] - 60, FADE[2], Y);
    const cu = Math.round((X * COS + Y * SIN) / PITCH), cv = Math.round((Y * COS - X * SIN) / PITCH);
    const cx = (cu * COS - cv * SIN) * PITCH, cy = (cu * SIN + cv * COS) * PITCH;
    const r = PITCH * 0.72 * Math.sqrt(clamp(toneAt(cx, cy) * hold));
    const on = smooth(r + 0.7, r - 0.7, Math.hypot(X - cx, Y - cy)) * (r > 0.8 ? 1 : 0);
    for (let c = 0; c < 3; c += 1) q[c] = lerp(q[c], lerp(INK[c], DOT[c], on), k);
    grain = g * (1 - k * 0.7);
  }
  for (let c = 0; c < 3; c += 1) plate[o * 3 + c] = clamp(q[c] + grain, 0, 255);
  // the same water, lit from the title
  const d = clamp(Dp[o], 0.4, 1.7);
  const bands = Math.sin(Y / 9.5 + Math.sin(X / 170 + Y / 260) * 2.4) * 0.5 + Math.sin(Y / 23 - X / 330) * 0.5;
  const glow = clamp((lerp(0.69, 0.79, smooth(200, 2700, Y)) + bands * 0.028) * Math.pow(d, 0.5));
  for (let c = 0; c < 3; c += 1) lit[o * 3 + c] = clamp(SODIUM(glow, c) + g * 0.8, 0, 255);
  mask[o] = clamp((1 - a) * (1 - Fp[o])) * 255;
}
const raw = { width: W, height: H, channels: 3 };
const save = async (img, name) => { await img.toFile(join(HERE, `.${name}`)); renameSync(join(HERE, `.${name}`), join(HERE, name)); };
await Promise.all([
  save(sharp(plate, { raw }).jpeg({ quality: 87, chromaSubsampling: "4:4:4" }), "plate.jpg"),
  save(sharp(lit, { raw }).jpeg({ quality: 82 }), "lit.jpg"),
  save(sharp(mask, { raw: { width: W, height: H, channels: 1 } }).png({ compressionLevel: 9 }), "water.png"),
]);
console.log("plate.jpg, lit.jpg, water.png written");
