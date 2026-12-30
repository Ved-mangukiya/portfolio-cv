/**
 * Two kinds of numbers live here.
 *
 * `days` is real: sunrise to sunset in Surat for every day of 2026. The sun's declination comes from the
 * Fourier series NOAA publishes. The horizon sits at -0.833 degrees, because air bends the light and the sun
 * has a width. Almanacs give the same result: 13 h 25 min on 21 June, 10 h 50 min on 22 December.
 *
 * `energy` is invented, like the company. GWh delivered per month, by where it came from.
 */
const RAD = Math.PI / 180;
export const LATITUDE = 21.17;
const HORIZON = -0.833;

export const days = Array.from({ length: 365 }, (_, i) => {
  const g = ((2 * Math.PI) / 365) * i;
  const tilt =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const lat = LATITUDE * RAD;
  const half = Math.acos((Math.sin(HORIZON * RAD) - Math.sin(lat) * Math.sin(tilt)) / (Math.cos(lat) * Math.cos(tilt)));
  return { n: i + 1, month: new Date(Date.UTC(2026, 0, i + 1)).getUTCMonth(), hours: (2 / 15) * (half / RAD) };
});
export const LONGEST = 172; // 21 June
export const SHORTEST = 356; // 22 December

const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const months = names.map((name, m) => {
  const own = days.filter((d) => d.month === m);
  return { name, first: own[0].n, last: own.at(-1).n, middle: (own[0].n + own.at(-1).n) / 2, hours: own.reduce((s, d) => s + d.hours, 0) / own.length };
});

const rows = [
  // sun used at once, sun kept in batteries, wind, bought from the state grid
  [5.9, 1.2, 3.2, 2.3], [5.9, 1.2, 3.1, 1.6], [6.9, 1.3, 3.6, 1.6], [6.8, 1.3, 4.4, 1.1],
  [6.6, 1.3, 5.9, 0.4], [4.9, 1.0, 7.5, 0.4], [3.6, 0.8, 8.4, 0.8], [3.8, 0.8, 7.4, 1.4],
  [4.9, 1.0, 4.6, 2.5], [6.0, 1.2, 2.6, 2.4], [5.6, 1.1, 2.7, 1.8], [5.7, 1.2, 3.2, 2.7],
];
export const energy = rows.map(([sun, stored, wind, bought], m) => ({ month: names[m], sun, stored, wind, bought, all: sun + stored + wind + bought }));
export const total = (key) => Math.round(energy.reduce((s, e) => s + e[key], 0) * 10) / 10;

/** Degrees round the year, clockwise, 1 January at the top. 2 July, the middle day, points straight down. */
export const turn = (day) => ((day - 0.5) / 365) * 360;
export const polar = (deg, r) => [r * Math.sin(deg * RAD), -r * Math.cos(deg * RAD)];
const p2 = (n) => n.toFixed(2);
export const ray = (deg, from, to) => `M${polar(deg, from).map(p2)}L${polar(deg, to).map(p2)}`;
/** Arc from one angle to another; runs backwards when b < a, so that text on the lower half stays upright. */
export const arc = (a, b, r) => `M${polar(a, r).map(p2)}A${r},${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${polar(b, r).map(p2)}`;

/** The mark: twelve rays, each as long as an average day of its month. */
export const mark = (radius, from = 0) => months.map((m, i) => ray(i * 30 + 15, from, (radius * m.hours) / 13.396)).join("");

function random(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
/** Fine paper tooth, as a repeating tile. */
export function tooth(seed = 9, contrast = 60, size = 900) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d"), img = g.createImageData(size, size), r = random(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (r() + r() + r() - 1.5) * contrast;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return `url(${c.toDataURL()})`;
}
