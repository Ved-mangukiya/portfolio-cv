/**
 * Nocturne 09: the numbers the whole package is built on. Millimetres throughout.
 *
 * Each side is the total lunar eclipse of 7-8 September 2025 at one tenth of its length.
 * Contacts (UTC, NASA/Espenak): 16:27:02 partial begins, 17:30:41 total begins, 18:11:43 greatest,
 * 18:52:47 total ends, 19:56:26 partial ends. Intervals 63:39 / 41:02 / 41:04 / 63:39 become
 * 6:22 / 4:06 / 4:06 / 6:22 = 20:56, and the whole eclipse, 209:24, becomes 20:56.
 */
const LP = {
  jacket: 315,
  discR: 150,
  windowR: 55, // 300 / 110 = 2.73, the ratio of Earth's umbra to the moon that night
  labelR: 50,
  musicOuter: 146,
  musicInner: 62,
  gap: 1.6,
  sideA: { city: "Mumbai", tracks: [["A1", "Trains Still Running", 382], ["A2", "Shutters Down", 246], ["A3", "Monday Comes In", 246], ["A4", "Last Local", 382]] },
  sideB: { city: "Tokyo", tracks: [["B1", "Last Train Gone", 382], ["B2", "Vending Machine Light", 246], ["B3", "Newspaper Bikes", 246], ["B4", "First Train", 382]] },
};

/** Constant groove pitch, so a band is exactly as wide as its tune is long. */
LP.bands = (() => {
  const secs = LP.sideA.tracks.map((t) => t[2]);
  const total = secs.reduce((a, b) => a + b, 0);
  const perSecond = (LP.musicOuter - LP.musicInner - LP.gap * (secs.length - 1)) / total;
  let r = LP.musicOuter;
  return secs.map((s) => {
    const band = { outer: r, inner: r - s * perSecond };
    r = band.inner - LP.gap;
    return band;
  });
})();

/** Radii of the printed rules: outer edge, the three gaps, inner edge. */
LP.rules = [LP.musicOuter, ...LP.bands.slice(0, -1).map((b) => b.inner - LP.gap / 2), LP.musicInner];

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value noise in a 512 square, sampled bilinearly. */
const noiseTile = (() => {
  const n = 512;
  const rnd = seeded(909);
  const cells = new Float32Array(n * n);
  for (let i = 0; i < cells.length; i += 1) cells[i] = rnd();
  return (x, y) => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    let fx = x - xf;
    let fy = y - yf;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const x0 = xf & 511;
    const y0 = (yf & 511) * 512;
    const x1 = (x0 + 1) & 511;
    const y1 = ((yf + 1) & 511) * 512;
    const a = cells[y0 + x0] * (1 - fx) + cells[y0 + x1] * fx;
    const b = cells[y1 + x0] * (1 - fx) + cells[y1 + x1] * fx;
    return a * (1 - fy) + b * fy;
  };
})();
const fbm = (x, y, oct = 4) => {
  let s = 0;
  let a = 0.5;
  let t = 0;
  for (let i = 0; i < oct; i += 1) {
    s += a * noiseTile(x, y);
    t += a;
    x = x * 2.03 + 17.3;
    y = y * 2.03 + 41.7;
    a *= 0.5;
  }
  return s / t;
};

const loadImage = (src) =>
  new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => no(new Error(`could not load ${src}`));
    im.src = src;
  });

/**
 * The moon: the engraved bell of an alto saxophone, as an evenly lit 0-1 map.
 * Tarnish is read through the blue channel, where orange falls into dark "seas";
 * the engraving and scratches come from the sharper green channel.
 */
async function moonMap(size) {
  const im = await loadImage("../../photos/nocturne-vinyl-sleeve/sax-bell.jpg");
  const [cx, cy, r] = [2330, 1330, 700];
  const draw = (blur) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (blur) g.filter = `blur(${blur}px)`;
    g.drawImage(im, cx - r, cy - r, r * 2, r * 2, 0, 0, size, size);
    return g.getImageData(0, 0, size, size).data;
  };
  const sharp = draw(0);
  const near = draw(size * 0.007);
  const far = draw(size * 0.2);
  const out = new Float32Array(size * size);
  for (let i = 0; i < out.length; i += 1) {
    const k = i * 4;
    const seas = (near[k + 2] * 0.8 + near[k + 1] * 0.35) / (far[k + 2] * 0.62 + far[k + 1] * 0.27 + 21);
    const line = (sharp[k + 1] + 8) / (near[k + 1] + 8);
    const v = (seas - 0.58) * 1.02 * (line < 1 ? line ** 3.1 : line ** 1.7);
    out[i] = Math.min(1, Math.max(0, v));
  }
  return out;
}
