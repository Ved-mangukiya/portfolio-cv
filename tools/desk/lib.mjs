// Small float-image toolbox for baking lit surfaces. Linear light in, sRGB out.
import sharp from "sharp";
import { getPriority, setPriority } from "node:os";
if (getPriority() < 10) setPriority(10);
export { sharp };

/** Where the pictures go: straight into the site, or into the folder given as the first argument. */
export const OUT = process.argv[2] || new URL("../../src/components/acts/epilogue/surfaces/", import.meta.url).pathname;
export const TEXTURES = new URL("./textures/", import.meta.url).pathname;

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const toLin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const toSrgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export const hex = (h) => [1, 3, 5].map((i) => toLin(parseInt(h.slice(i, i + 2), 16) / 255));
export const norm = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

let seed = 11;
export const reseed = (s) => (seed = s);
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** Tiling gradient noise, about -1…1. */
const PERM = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256);
{
  reseed(5);
  const p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
  for (let i = 0; i < 256; i++) { const a = rnd() * Math.PI * 2; GX[i] = Math.cos(a); GY[i] = Math.sin(a); }
}
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const X = xi & 255, Y = yi & 255;
  const g = (ix, iy, dx, dy) => { const h = PERM[PERM[(X + ix) & 255] + ((Y + iy) & 255)]; return GX[h] * dx + GY[h] * dy; };
  const a = g(0, 0, xf, yf), b = g(1, 0, xf - 1, yf), c = g(0, 1, xf, yf - 1), d = g(1, 1, xf - 1, yf - 1);
  return 1.5 * (a + u * (b - a) + v * (c - a) + u * v * (a - b - c + d));
}
export const fbm = (x, y, o = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f + i * 17.3, y * f - i * 9.1); a *= 0.5; f *= 2.03; } return s; };

export const field = (w, h, fn) => { const d = new Float32Array(w * h); if (fn) for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) d[i] = fn(x, y); return { w, h, d }; };

export function blur(src, sigma) {
  if (sigma < 0.2) return src;
  const { w, h, d } = src, r = Math.ceil(sigma * 3), k = new Float32Array(r * 2 + 1);
  let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma));
  for (let i = 0; i < k.length; i++) k[i] /= s;
  const t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -r; i <= r; i++) { const X = x + i; a += k[i + r] * d[y * w + (X < 0 ? 0 : X >= w ? w - 1 : X)]; } t[y * w + x] = a; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -r; i <= r; i++) { const Y = y + i; a += k[i + r] * t[(Y < 0 ? 0 : Y >= h ? h - 1 : Y) * w + x]; } o[y * w + x] = a; }
  return { w, h, d: o };
}

/** Rasterise SVG shapes (white on black) into a 0…1 field. */
export async function raster(w, h, body, viewBox = `0 0 ${w} ${h}`) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${viewBox}" preserveAspectRatio="none"><rect x="-9999" y="-9999" width="99999" height="99999" fill="#000"/>${body}</svg>`;
  const { data } = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer({ resolveWithObject: true });
  const n = data.length / (w * h);
  return field(w, h, (x, y) => data[(y * w + x) * n] / 255);
}

export async function load(path, { grey = false, linear = false } = {}) {
  let s = sharp(path); if (grey) s = s.greyscale(); else s = s.toColourspace("srgb").removeAlpha();
  const { data, info } = await s.raw({ depth: "uchar" }).toBuffer({ resolveWithObject: true });
  const lut = new Float32Array(256).map((_, i) => (linear ? toLin(i / 255) : i / 255));
  return { w: info.width, h: info.height, n: info.channels, data, lut };
}
/** Bilinear, wrapping. */
export function sample(t, x, y, out) {
  const { w, h, n, data, lut } = t;
  const xf = Math.floor(x), yf = Math.floor(y), fx = x - xf, fy = y - yf;
  const x0 = ((xf % w) + w) % w, y0 = ((yf % h) + h) % h, x1 = (x0 + 1) % w, y1 = (y0 + 1) % h;
  for (let c = 0; c < n; c++) {
    const a = lut[data[(y0 * w + x0) * n + c]], b = lut[data[(y0 * w + x1) * n + c]], p = lut[data[(y1 * w + x0) * n + c]], q = lut[data[(y1 * w + x1) * n + c]];
    out[c] = (a + (b - a) * fx) * (1 - fy) + (p + (q - p) * fx) * fy;
  }
  return out;
}
export const sampleField = (f, x, y) => {
  const X = clamp(x, 0, f.w - 1.001), Y = clamp(y, 0, f.h - 1.001), x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, i = y0 * f.w + x0;
  return (f.d[i] * (1 - fx) + f.d[i + 1] * fx) * (1 - fy) + (f.d[i + f.w] * (1 - fx) + f.d[i + f.w + 1] * fx) * fy;
};

/** GGX specular lobe times n·l. All vectors unit length. */
export function ggx(n, l, v, rough, f0 = 0.04) {
  const nl = dot(n, l), nv = dot(n, v); if (nl <= 0 || nv <= 0) return 0;
  const hv = norm([l[0] + v[0], l[1] + v[1], l[2] + v[2]]), nh = Math.max(dot(n, hv), 0), vh = Math.max(dot(v, hv), 0);
  const a = rough * rough, a2 = a * a, q = nh * nh * (a2 - 1) + 1, D = a2 / (Math.PI * q * q);
  const k = ((rough + 1) ** 2) / 8, G = (nl / (nl * (1 - k) + k)) * (nv / (nv * (1 - k) + k));
  return (D * G * (f0 + (1 - f0) * (1 - vh) ** 5)) / (4 * nv);
}

/** Soft shoulder so highlights roll off instead of clipping. */
export const shoulder = (v, knee = 0.7) => (v <= knee ? v : knee + (1 - knee) * (1 - Math.exp(-(v - knee) / (1 - knee))));

/** rgb(x, y) → linear triple, optional alpha(x, y). Adds a hair of dither so 8 bits do not band. */
export async function save(path, w, h, rgb, { alpha, quality = 72, alphaQuality = 90, scale = 1, grain = 0, format } = {}) {
  const n = alpha ? 4 : 3, buf = Buffer.alloc(w * h * n);
  reseed(91);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rgb(x, y), g = (rnd() + rnd() - 1) * grain;
    for (let k = 0; k < 3; k++) buf[i++] = clamp(Math.round(255 * (toSrgb(clamp(shoulder(c[k]))) + g) + (rnd() - 0.5) * 0.9), 0, 255);
    if (alpha) buf[i++] = clamp(Math.round(255 * alpha(x, y)), 0, 255);
  }
  let img = sharp(buf, { raw: { width: w, height: h, channels: n } });
  if (scale !== 1) img = sharp(await img.png().toBuffer()).resize(Math.round(w * scale), Math.round(h * scale), { kernel: "lanczos3" });
  if (/\.png$/.test(path)) await img.png({ compressionLevel: 9 }).toFile(path);
  else if (/\.avif$/.test(path)) await img.avif({ quality, effort: 6 }).toFile(path);
  else await img.webp({ quality, alphaQuality, effort: 6, smartSubsample: true }).toFile(path);
  const { size, width, height } = await sharp(path).metadata().then(async (m) => ({ ...m, size: (await import("node:fs")).statSync(path).size }));
  console.log(path.split("/").pop(), `${width}×${height}`, `${(size / 1024).toFixed(1)} KB`);
}
