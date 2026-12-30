/**
 * Turns the photograph into the jacket. Run it again after changing anything here:
 *   node tools/design-studio/templates/kora-ceramics-book/plate.mjs
 *
 * At the pot's axis every ridge, the rim and the wheel head are exactly horizontal. So the picture is cut
 * there, and that one column of clay is drawn out to the left: across the front, the spine and the back.
 *
 * Writes, at 3200 x 2000:
 *   plate.jpg  the wet jacket: chalk slip above the rim, thrown clay below it, the hands in front
 *   slip.png   the title, painted in white slip while the wheel is turning, with the streaks it leaves
 */
import { readFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import sharp from "sharp";

const HERE = dirname(fileURLToPath(import.meta.url));
const PHOTO = join(HERE, "../../photos/kora-ceramics-book/hands.jpg");
const box = { window: {} };
vm.runInNewContext(readFileSync(join(HERE, "type.js"), "utf8").replace(/\nTYPE\[/g, "\nwindow.TYPE["), box);
const TITLE = box.window.TYPE.title;

const W = 3200, H = 2000;
const K = 2000 / 2299;              // plate px per photo px
const FRONT = 1700;                 // the front cover starts here
const SX0 = 880;                    // photo column at the front's left edge
const AXIS = 1772;                  // the pot's axis in the photograph
const RIM = 772;                    // top of the rim, on the axis
export const LETTERS = { left: 1752, width: 1396, base: 1794 };

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth value noise, -1 to 1. */
const noise = (x, y, s = 1) => {
  const a = Math.floor(x), b = Math.floor(y), u = smooth(0, 1, x - a), v = smooth(0, 1, y - b);
  return lerp(lerp(hash(a, b, s), hash(a + 1, b, s), u), lerp(hash(a, b + 1, s), hash(a + 1, b + 1, s), u), v) * 2 - 1;
};
function blurF(src, w, h, sx, sy = sx) {
  let a = Float32Array.from(src), b = new Float32Array(w * h);
  for (let pass = 0; pass < 3; pass += 1) {
    let r = Math.round(sx * 1.02), n = 2 * r + 1;
    for (let y = 0; y < h; y += 1) { let s = 0; const o = y * w; for (let x = -r; x <= r; x += 1) s += a[o + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x += 1) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    r = Math.round(sy * 1.02); n = 2 * r + 1;
    for (let x = 0; x < w; x += 1) { let s = 0; for (let y = -r; y <= r; y += 1) s += b[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y += 1) { a[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
  }
  return a;
}
/** Smooth closed outline through photo points, drawn on the plate. */
const spline = (pts) => {
  const n = pts.length, at = (i) => pts[(i + n) % n];
  const P = ([x, y]) => `${((x - SX0) * K + FRONT).toFixed(1)} ${(y * K).toFixed(1)}`;
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < n; i += 1) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`; }
  return `${d}Z`;
};
async function raster(d, soft = 0) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><path d="${d}" fill="#fff"/></svg>`;
  const buf = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer();
  const out = new Float32Array(W * H);
  for (let i = 0; i < out.length; i += 1) out[i] = buf[i] / 255;
  return soft ? blurF(out, W, H, soft) : out;
}
const hex = (s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16));
const ramp = (stops) => { const s = stops.map(([t, c]) => [t, hex(c)]); const T = new Float32Array(1025 * 3); for (let i = 0; i <= 1024; i += 1) { const v = i / 1024; let c = s[s.length - 1][1]; for (let j = 1; j < s.length; j += 1) if (v <= s[j][0]) { const t = clamp((v - s[j - 1][0]) / (s[j][0] - s[j - 1][0])); c = [0, 1, 2].map((q) => lerp(s[j - 1][1][q], s[j][1][q], t)); break; } T.set(c, i * 3); } return (v, c) => T[(clamp(v) * 1024 | 0) * 3 + c]; };

// ---------------------------------------------------------------- the photograph
const { data: px, info } = await sharp(PHOTO).removeAlpha().blur(0.7).raw().toBuffer({ resolveWithObject: true });
const w = info.width, h = info.height;
const { data: calm } = await sharp(PHOTO).removeAlpha().blur(2.4).raw().toBuffer({ resolveWithObject: true });
const at = (x, y, c) => px[(clamp(y | 0, 0, h - 1) * w + clamp(x | 0, 0, w - 1)) * 3 + c];
const pick = (x, y, c) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; return lerp(lerp(at(a, b, c), at(a + 1, b, c), u), lerp(at(a, b + 1, c), at(a + 1, b + 1, c), u), v); };
const lum = (r, g, b) => (0.32 * r + 0.55 * g + 0.13 * b) / 255;

// One column of clay, read at the axis.
const column = new Float32Array(h);
for (let y = 0; y < h; y += 1) { let s = 0, n = 0; for (let x = y > 1660 ? 1722 : 1736; x <= (y > 1660 ? 1822 : 1784); x += 1) { s += lum(at(x, y, 0), at(x, y, 1), at(x, y, 2)); n += 1; } column[y] = s / n; }
const clayAt = (y) => { const v = clamp(y, 0, h - 1.01), a = Math.floor(v); return lerp(column[a], column[a + 1], v - a); };

// ---------------------------------------------------------------- outlines of the hands
const over = [[1158, 812], [1162, 792], [1176, 780], [1196, 783], [1206, 768], [1226, 745], [1256, 719], [1286, 695], [1312, 678], [1346, 655], [1384, 630], [1412, 603], [1440, 588], [1466, 583], [1492, 589], [1520, 595], [1556, 594], [1590, 593], [1622, 586], [1652, 577], [1676, 558], [1690, 522], [1698, 496], [1708, 470], [1722, 443], [1744, 405], [1764, 368], [1784, 330], [1800, 297], [1812, 262], [1818, 236], [1832, 212], [1850, 178], [1868, 142], [1880, 110], [1888, 80], [1902, 54], [1926, 34], [1956, 15], [1992, -4]];
const under = [[1730, 772], [1680, 768], [1620, 761], [1560, 751], [1500, 738], [1470, 731], [1440, 739], [1420, 749], [1398, 756], [1372, 758], [1352, 777], [1330, 802], [1306, 828], [1283, 845], [1250, 855], [1216, 855], [1187, 847], [1167, 835]];
const armLow = [[2660, 170], [2600, 177], [2560, 181], [2520, 189], [2490, 198], [2450, 211], [2420, 222], [2380, 240], [2345, 259], [2326, 272], [2318, 290], [2312, 322], [2324, 358], [2337, 400], [2345, 446], [2352, 490], [2361, 540], [2372, 590], [2381, 630], [2388, 680], [2386, 720], [2379, 770], [2373, 812], [2369, 836]];
const palmTop = [[2400, 810], [2440, 798], [2500, 790], [2560, 783], [2620, 775], [2660, 770]];
const hand = await raster(spline([...over, [2300, -40], [2700, -40], [2700, 60], ...armLow, [2330, 872], [2280, 893], [2230, 913], [2198, 932], [2177, 944], [2171, 900], [2176, 850], [2186, 800], [2187, 780], [2172, 761], [2150, 766], [2134, 772], [2110, 752], [2060, 753], [2000, 764], [1900, 777], [1840, 780], [1790, 778], ...under]), 1);
const openHand = [[1994, 1118], [2006, 1094], [2032, 1078], [2062, 1062], [2084, 1046], [2102, 1026], [2122, 1002], [2142, 982], [2162, 958], [2182, 940], [2204, 927], [2234, 912], [2272, 889], [2312, 868], [2350, 846], [2369, 834], ...palmTop, [2760, 760], [2760, 1470], [2660, 1511], [2560, 1551], [2500, 1581], [2440, 1611], [2380, 1628], [2280, 1632], [2200, 1620], [2140, 1606], [2090, 1606], [2050, 1598], [1960, 1592], [1900, 1593], [1872, 1605], [1836, 1603], [1812, 1585], [1800, 1548], [1808, 1512], [1834, 1482], [1868, 1465], [1910, 1448], [1950, 1428], [1980, 1404], [2012, 1383], [2060, 1356], [2110, 1338], [2132, 1322], [2152, 1296], [2180, 1262], [2210, 1216], [2234, 1186], [2246, 1150], [2214, 1146], [2180, 1167], [2148, 1181], [2108, 1189], [2060, 1188], [2024, 1176], [2004, 1156]];
const palm = await raster(spline(openHand), 1.6);
const farWall = await raster(spline([...armLow, ...palmTop, [2760, 740], [2760, 200]]), 1);
const chink = await raster(spline([[2128, 784], [2150, 765], [2172, 761], [2185, 782], [2176, 804], [2160, 799], [2146, 792]]), 1);
const pinch = await raster(spline([[1352, 781], [1372, 748], [1398, 738], [1420, 728], [1440, 716], [1470, 706], [1500, 712], [1560, 725], [1620, 735], [1680, 742], [1730, 746], [1800, 748], [1800, 777], [1500, 777], [1400, 777]]), 1.2);
const cast = blurF(hand, W, H, 13);
const castWide = blurF(hand, W, H, 58);
const edge = blurF(hand, W, H, 7);

// ---------------------------------------------------------------- colour
const CLAY = ramp([[0, "#160A06"], [0.12, "#38190E"], [0.26, "#6B3220"], [0.42, "#99502F"], [0.58, "#BD7350"], [0.74, "#D69A7A"], [0.88, "#EBC6AE"], [1, "#F8E9DC"]]);
const SKIN = ramp([[0, "#0D0705"], [0.14, "#2A150D"], [0.3, "#5B3020"], [0.46, "#8B5139"], [0.62, "#B97B5D"], [0.8, "#DEB095"], [1, "#F7E5D6"]]);
const CHALK = hex("#F1ECE3"), DUSK = hex("#BFAE9D");

const plate = Buffer.alloc(W * H * 3);
const grain = rng(9);
for (let Y = 0; Y < H; Y += 1) {
  const sy = Y / K;
  for (let X = 0; X < W; X += 1) {
    const o = Y * W + X, sx = (X - FRONT) / K + SX0;
    let handHere = X > FRONT ? smooth(0.42, 0.98, hand[o]) : 0;
    if (handHere > 0 && sy < 800 && edge[o] > 0.015 && edge[o] < 0.985) {
      const i = ((sy | 0) * w + (sx | 0)) * 3, r = calm[i], gg = calm[i + 1], b = calm[i + 2];
      if (lum(r, gg, b) > 0.17) handHere *= 1 - smooth(0.05, 0.12, (b - r) / (r + gg + b + 1));
    }
    const g = grain() - 0.5;
    let q = [0, 0, 0];

    // 1. chalk slip, brushed on while the pot was turning
    const brush = noise(X / 900, Y / 2.6, 3) * 0.5 + noise(X / 1500, Y / 9, 4) * 0.7 + noise(X / 260, Y / 1.7, 8) * 0.25;
    let chalk = 1 + brush * 0.022 + noise(X / 700, Y / 420, 5) * 0.02 - smooth(560, 668, Y) * 0.035;
    if (X > FRONT - 200) { const s = Y * W + clamp(X - 26, 0, W - 1) - (Y > 20 ? 20 * W : 0); chalk *= 1 - 0.3 * castWide[s] * (1 - handHere); }

    // 2. the drawn-out column: ridges that climb by one ridge on their way round
    const reach = Math.max(0, AXIS - sx);
    const body = smooth(900, 1080, sy) * (1 - smooth(1460, 1640, sy));
    const wob = (noise(X / 760, sy / 70, 11) * 6.5 + noise(X / 230, sy / 38, 12) * 2 + noise(X / 90, sy / 20, 13) * 0.6) * smooth(0, 700, reach);
    const row = sy + (reach / 2900) * 47 * body + wob * (0.35 + body * 0.65);
    let clay = clayAt(row);
    const far = smooth(0, 260, reach);
    clay *= 1 + (noise(X / 1.7, Y / 1.7, 25) * 0.05 + noise(X / 520, row / 5, 21) * 0.12 + noise(X / 170, row / 2.2, 22) * 0.09 + noise(X / 60, row / 1.3, 23) * 0.05) * far;
    // light from a window slides along the wet ridges; grit dragged by the fingers leaves short scratches
    const slope = clayAt(row + 3) - clayAt(row - 3);
    const glint = Math.exp(-Math.pow((X - 1980 - (sy - 1200) * 0.12) / 300, 2)) * 0.5 + Math.exp(-Math.pow((X - 620 + (sy - 1200) * 0.1) / 420, 2)) * 0.42;
    clay += glint * far * (0.055 + Math.max(0, -slope) * 1.1 + Math.max(0, noise(X / 46, row / 3.4, 24)) * 0.07) * smooth(RIM, 1000, sy) * (0.35 + clay * 1.6);
    const cell = hash(Math.floor((X + hash(0, Y >> 1, 61) * 90) / 74), Y >> 1, 62);
    if (cell > 0.988) clay *= 1 - 0.3 * far * Math.sin((((X + hash(0, Y >> 1, 61) * 90) % 74) / 74) * Math.PI);
    else if (cell < 0.007) clay += 0.1 * far * Math.sin((((X + hash(0, Y >> 1, 61) * 90) % 74) / 74) * Math.PI);

    if (X < FRONT || sx < AXIS + 6 || sy < RIM + 4) {
      const band = sx < AXIS ? smooth(RIM - 1.6, RIM + 1.6, row) : 0;
      const lit = Math.pow(clamp(clay), 0.7) * 1.12 * (1 - 0.26 * smooth(1600, 1900, sy)) * lerp(0.9, 1.02, smooth(0, 1900, X));
      const thumb = X > FRONT - 40 ? 1 - 0.62 * cast[clamp(Y - 15, 0, H - 1) * W + clamp(X - 5, 0, W - 1)] : 1;
      for (let c = 0; c < 3; c += 1) q[c] = lerp(lerp(DUSK[c], CHALK[c], clamp(chalk * 2.2 - 1.2)) * lerp(1, chalk, 0.6), CLAY(lit * thumb, c), band);
    }
    // the dark gap where the thumb rests on the rim
    if (X > FRONT && pinch[o] > 0) for (let c = 0; c < 3; c += 1) q[c] = lerp(q[c], [20, 10, 6][c], pinch[o] * smooth(1352, 1400, sx));
    // 3. the photograph, from the axis to the right, and the thumb that reaches back over the cut
    if (X > FRONT) {
      const right = smooth(AXIS - 34, AXIS, sx) * (sy > RIM + 3 || (sy > 690 && sx < 2200) ? 1 : handHere);
      const wall = Math.max(farWall[o], chink[o]);
      const show = Math.max(handHere, right);
      if (show > 0) {
        const r = pick(sx, sy, 0), gg = pick(sx, sy, 1), b = pick(sx, sy, 2), l = lum(r, gg, b);
        const l1 = Math.pow(l, 0.7) * 1.12 * (1 - 0.26 * smooth(1600, 1900, sy) * (1 - handHere));
        const l2 = Math.pow(l, 0.74) * 1.14;
        const warm = [r * 1.14, gg * 1.0, Math.min(b, r * 0.86) * 0.9];
        for (let c = 0; c < 3; c += 1) {
          const skin = lerp(SKIN(l2, c), Math.pow(clamp(warm[c] / 255), 0.76) * 262, 0.42);
          const pot = CLAY(l1, c);
          let v = lerp(pot, skin, Math.max(handHere, palm[o]));
          v = lerp(v, lerp(DUSK[c], CHALK[c], clamp(chalk * 2.2 - 1.2)) * lerp(1, chalk, 0.6), wall);
          q[c] = lerp(q[c], v, show);
        }
      }
    }
    // 4. printed on cloth-grained paper
    const weave = Math.sin(X * 1.42 + noise(X / 60, Y / 9, 31) * 1.6) * 0.5 + Math.sin(Y * 1.42 + noise(X / 9, Y / 60, 32) * 1.6) * 0.5;
    const cloth = 1 + weave * 0.022 + noise(X / 3, Y / 26, 33) * 0.012 + noise(X / 26, Y / 3, 34) * 0.012;
    for (let c = 0; c < 3; c += 1) plate[o * 3 + c] = clamp(q[c] * cloth + g * 6, 0, 255);
  }
}
// ---------------------------------------------------------------- the title in wet slip
const s = LETTERS.width / (TITLE.x1 - TITLE.x0);
const T = (x, y) => `${((x - TITLE.x0) * s + LETTERS.left).toFixed(2)} ${(LETTERS.base + y * s).toFixed(2)}`;
let word = "";
for (const g of TITLE.g) for (const c of g) word += c[0] === "Z" ? "Z" : c[0] + Array.from({ length: (c.length - 1) / 2 }, (_, i) => T(c[1 + i * 2], c[2 + i * 2])).join(" ");
const ink = await raster(word);
const top = Math.floor(LETTERS.base - 74 * s), low = Math.ceil(LETTERS.base + 6 * s);
const slip = Buffer.alloc(W * H * 4);
const round = blurF(ink, W, H, 3), fall = blurF(ink, W, H, 5);
for (let Y = top - 30; Y < low + 40; Y += 1) {
  // each hair of the brush runs dry at its own distance
  const hair = 0.5 + 0.5 * noise(0.5, Y / 2.1, 51), clump = 0.5 + 0.5 * noise(0.5, Y / 11, 52);
  const len = 60 + 2300 * Math.pow(hair * 0.5 + clump * 0.5, 2.6);
  const keep = Math.exp(-1 / len);
  let tail = 0;
  for (let X = W - 1; X >= 0; X -= 1) {
    const o = Y * W + X;
    tail = Math.max(ink[o], tail * keep);
    const inside = smooth(LETTERS.left - 30, LETTERS.left + 40, X);
    const dry = 0.62 + 0.38 * noise(X / 90, Y / 1.6, 53) + 0.25 * noise(X / 300, Y / 6, 54);
    const streak = clamp(tail * dry) * lerp(0.86, 0.24, inside);
    const a = Math.max(ink[o], streak * (1 - ink[o]));
    const shade = Y > 2 && X > 2 && Y < H - 3 && X < W - 3 ? (round[o - 2 * W - 2] - round[o + 2 * W + 2]) : 0;
    const under = Y > 7 && X > 5 ? fall[o - 6 * W - 4] * (1 - a) * 0.5 : 0;
    const alpha = a + under * (1 - a);
    if (alpha <= 0.003) continue;
    const tone = clamp(0.955 + noise(X / 500, Y / 2.4, 55) * 0.03 - shade * 0.2, 0, 1.03);
    const cover = a / alpha;
    slip[o * 4] = clamp(lerp(30, 244 * tone, cover), 0, 255);
    slip[o * 4 + 1] = clamp(lerp(12, 238 * tone, cover), 0, 255);
    slip[o * 4 + 2] = clamp(lerp(6, 227 * tone, cover), 0, 255);
    slip[o * 4 + 3] = clamp(alpha) * 255;
  }
}
const save = async (img, name) => { await img.toFile(join(HERE, `.${name}`)); renameSync(join(HERE, `.${name}`), join(HERE, name)); };
await save(sharp(plate, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 88, chromaSubsampling: "4:4:4" }), "plate.jpg");
await save(sharp(slip, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9 }), "slip.png");
console.log("plate.jpg and slip.png written");
