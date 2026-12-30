/**
 * The rules the model obeys, in millimetres and radians. Everything engraved on the lens is true:
 * the opening is 50 mm / N across, each stop halves the light, and the metre marks sit where a
 * focusing thread would really put them.
 */
const TAU = Math.PI * 2;
const rad = (deg) => (deg / 360) * TAU;

export const FOCAL = 50;
export const STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
export const METRES = [0.45, 0.5, 0.6, 0.7, 0.8, 1, 1.2, 1.5, 2, 3, 5, 10, Infinity];

/** How far the aperture ring turns for one stop, and the focus ring for one millimetre of travel. */
export const RING_PER_STOP = rad(13);
export const RING_PER_MM = rad(26);

/** The engraved stops are roundings of the powers of √2. 0 is f/1.4, 8 is f/22. */
export const fNumber = (stop) => Math.SQRT2 ** (stop + 1);
export const openingAt = (stop) => FOCAL / fNumber(stop) / 2;

/** A thin lens focused at `metres` stands f² / (d − f) in front of its infinity position. */
export const extension = (metres) => (metres === Infinity ? 0 : FOCAL ** 2 / (metres * 1000 - FOCAL));
export const NEAREST = METRES[0];
export const FOCUS_TRAVEL = extension(NEAREST) * RING_PER_MM;

/** Half the depth of field at f/N, as a turn of the focus ring, for a 0.03 mm circle of confusion. */
export const depthMark = (n) => n * 0.03 * RING_PER_MM;

/**
 * Nine blades. Each is a strip of a wide ring: inner edge `arc`, `width` across, running from angle
 * `from` to `to` measured at the arc's centre, starting at its pivot. Turning a blade about its pivot
 * carries that centre 2·pivot·sin(turn/2) off the axis, and the opening shrinks by exactly as much.
 * With these numbers there is no gap at any stop, both ends stay under the housing ring (`bore`),
 * and the opening keeps nine clean sides.
 */
export const BLADES = 9;
export const BLADE = { arc: 35, width: 13, pivot: 24.9, bore: 22.8, from: 0.1, to: 1.95 };
export const SHUT = -0.6;
export const bladeTurn = (opening) => 2 * Math.asin((BLADE.arc - opening) / (2 * BLADE.pivot));
