/**
 * The studio. Five emissive cards in an otherwise black room, light from the top left like everywhere on
 * the site. Each card is worked out in the shader instead of a prefiltered environment map: a blurred
 * rectangle has an exact formula, so reflections stay sharp in the glass, can stretch along turned metal,
 * and nothing has to be baked when the page starts.
 * dir: from the lens to the card · size: half width and half height at 300 mm
 */
export const CARDS = [
  { dir: [-0.5, 0.56, 0.66], size: [78, 60], colour: [7.4, 6.9, 6.2] },
  { dir: [0.8, 0.06, 0.6], size: [9, 112], colour: [3, 3.1, 3.4] },
  { dir: [-0.66, 0.7, 0.26], size: [130, 84], colour: [4.6, 4.35, 4] },
  { dir: [0.78, 0.3, -0.55], size: [26, 84], colour: [4.6, 4.8, 5.2] },
  { dir: [0.6, -0.72, 0.36], size: [110, 70], colour: [0.62, 0.66, 0.74] },
];
export const norm = (v) => v.map((x) => x / Math.hypot(...v));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const KEY = norm(CARDS[0].dir);
/** Radius of the front element, and of the rim that stands round it. */
export const GLASS = 26.2;
export const RIM = 30.1;

/** The five surfaces of the glass that show the cards. z: depth, null for the front one, which is a dome · curve: its radius,
    negative for a hollow side towards us · coat: reflectance per colour · shows: which cards, how strongly */
export const GLASSES = [
  { z: null, curve: 38, wide: GLASS - 0.3, coat: [0.074, 0.07, 0.062], soft: 0.09, shows: { 1: 0.4, 2: 1 } },
  { z: -7, curve: 56, wide: 25, coat: [0.02, 0.015, 0.0078], soft: 0.14, shows: { 0: 1, 2: 0.6 } },
  { z: -8, curve: -33, wide: 24.4, coat: [0.013, 0.0098, 0.0052], soft: 0.1, shows: { 0: 1 } },
  { z: -11, curve: 23, wide: 23, coat: [0.005, 0.008, 0.006], soft: 0.09, shows: { 0: 1, 1: 0.5 } },
  { z: -15, curve: -74, wide: 23, coat: [0.004, 0.0066, 0.0054], soft: 0.12, shows: { 0: 1, 2: 1 } },
];
