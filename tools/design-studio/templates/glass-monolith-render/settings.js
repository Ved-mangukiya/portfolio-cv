/** Letter positions in the picture plane (metres), the light levels, and how much work to spend. */
const y0 = 0.4;
const y1 = 3.26;
export const LETTERS = [
  { ch: "S", x: -2.98, w: 1.22, y0, y1 },
  { ch: "T", x: -1.63, w: 1.17, y0, y1 },
  { ch: "L", x: 0.62, w: 0.94, y0, y1 },
  { ch: "L", x: 1.69, w: 0.94, y0, y1 },
];
export const LIGHT = {
  sky: [15.4, 16.2, 17.2],
  sun: [9, 9, 9],
  spectrum: 18,
  bleed: 1.2,
  ambient: [0.05, 0.054, 0.06],
  roomDark: [0.03, 0.033, 0.037],
  roomFront: [0.17, 0.18, 0.195],
  window: [1.4, 1.5, 1.6],
  band: [1.5, 1.58, 1.66],
  absorb: [0.34, 0.12, 0.1],
  wall: [0.5, 0.51, 0.52],
  letter: [0.26, 0.27, 0.285],
  floor: [0.24, 0.245, 0.25],
  slab: [0.42, 0.425, 0.43],
  block: [0.44, 0.445, 0.45],
  gloss: 1,
};
// Board areas (percent: x0, y0, x1, y1) the sun reaches: the line on the left, the spectrum on the floor.
export const SUN_AREAS = [[0, 60, 56, 67], [30, 60, 100, 100]];

/** Output pixels, resolution of each stage, and passes per stage. */
export const QUALITY = {
  draft: { size: [840, 1188], soft: [350, 495], crisp: [840, 1188], passes: { soft: 12, gloss: 6, sun: 8, clear: 24 } },
  final: { size: [1800, 2546], soft: [440, 622], crisp: [1260, 1782], passes: { soft: 24, gloss: 8, sun: 10, clear: 32 } },
};
