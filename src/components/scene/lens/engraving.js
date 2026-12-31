import { FOCUS_TRAVEL, METRES, RING_PER_MM, RING_PER_STOP, STOPS, depthMark, extension, fNumber } from "./optics";

/**
 * Lettering for the rings, cut the way an engraving machine cuts it: one round-ended line per stroke.
 * Drawn here rather than set in a font, so the picture and the live scene can never differ.
 * Letters are 100 high, y runs down, the first value is the width.
 */
const GLYPHS = {
  0: [58, "M29 0C10 0 0 18 0 50S10 100 29 100 58 82 58 50 48 0 29 0Z"],
  1: [26, "M2 20L24 0V100"],
  2: [58, "M2 27C2 9 13 0 29 0S56 10 56 27C56 41 48 50 35 62L1 100H58"],
  3: [58, "M4 14C10 4 18 0 29 0 45 0 54 9 54 24S45 46 28 46M28 46C47 46 58 56 58 73S46 100 28 100C14 100 5 94 0 83"],
  4: [60, "M44 100V0L0 70H60"],
  5: [58, "M53 0H10L5 45C11 39 19 36 28 36 46 36 58 49 58 67S46 100 27 100C13 100 4 94 0 84"],
  6: [58, "M48 3C24 16 0 40 0 69 0 88 12 100 29 100S58 87 58 69 46 40 30 40C16 40 5 48 1 60"],
  7: [56, "M0 0H56L19 100"],
  8: [58, "M29 46C13 46 4 37 4 23S14 0 29 0 54 9 54 23 45 46 29 46C11 46 0 57 0 73S12 100 29 100 58 90 58 73 47 46 29 46Z"],
  ".": [4, "M2 100V100.1"],
  ":": [4, "M2 38V38.1M2 92V92.1"],
  m: [74, "M0 100V40M0 58C5 45 13 39 21 39 32 39 37 47 37 60V100M37 60C41 46 49 39 58 39 69 39 74 47 74 60V100"],
  V: [66, "M0 0L33 100 66 0"],
  M: [74, "M0 100V0L37 64 74 0V100"],
  S: [58, "M55 16C49 5 41 0 29 0 13 0 3 9 3 24 3 40 15 45 30 49 47 53 58 59 58 75S46 100 29 100C14 100 4 94 0 82"],
  U: [62, "M0 0V66C0 88 11 100 31 100S62 88 62 66V0"],
  R: [62, "M0 100V0H31C49 0 59 10 59 27S49 54 31 54H0M34 54L62 100"],
  A: [70, "M0 100L35 0 70 100M12 67H58"],
  T: [62, "M0 0H62M31 0V100"],
  "∞": [112, "M56 50C45 30 35 21 24 21 9 21 0 33 0 50S9 79 24 79C35 79 45 70 56 50 67 30 77 21 88 21 103 21 112 33 112 50S103 79 88 79C77 79 67 70 56 50Z"],
  " ": [34, ""],
};

/** One row of the picture per engraved ring: middle radius and width of the face, in millimetres. */
export const ROWS = {
  metres: { row: 0, radius: 39.8, width: 5.2 },
  index: { row: 1, radius: 36.25, width: 2.3 },
  stops: { row: 2, radius: 33.3, width: 4.4 },
  name: { row: 3, radius: 28.25, width: 3.2 },
};

/** White on black: how deep the cutter went. The shader fills it with paint. One ring after the other, with a pause between them. */
export async function drawEngraving(width, breathe) {
  // The worker that draws the lens on the processor has no document.
  const canvas = globalThis.document ? Object.assign(document.createElement("canvas"), { width, height: width / 8 }) : new OffscreenCanvas(width, width / 8);
  const c = canvas.getContext("2d");
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.strokeStyle = "#fff";
  c.lineJoin = "round";
  const rowHeight = canvas.height / 4;

  // `at` is the angle clockwise from the top of the lens; `v` runs from 0 at the inner rim to 1 at the outer.
  const place = (ring, at, v) => {
    const turn = at / (Math.PI * 2) + 0.5;
    c.setTransform(
      width / (Math.PI * 2 * ring.radius), 0, 0, rowHeight / ring.width,
      (turn - Math.floor(turn)) * width, canvas.height - (ring.row + v) * rowHeight
    );
  };
  const tick = (ring, at, from, to, weight) => {
    place(ring, at, 0);
    c.lineWidth = weight;
    c.lineCap = "butt";
    c.beginPath();
    c.moveTo(0, -from * ring.width);
    c.lineTo(0, -to * ring.width);
    c.stroke();
  };
  const text = (ring, string, at, v, height, weight, spacing = 24) => {
    const letters = [...string];
    const k = height / 100;
    let x = letters.reduce((sum, l) => sum + GLYPHS[l][0] + spacing, -spacing) / -2;
    c.lineCap = "round";
    c.lineWidth = weight / k;
    for (const letter of letters) {
      place(ring, at + (x * k) / ring.radius, v);
      c.scale(k, k);
      c.translate(0, -50);
      c.stroke(new Path2D(GLYPHS[letter][1]));
      x += GLYPHS[letter][0] + spacing;
    }
  };

  const { metres, index, stops, name } = ROWS;
  for (const d of METRES) {
    const at = extension(d) * RING_PER_MM - FOCUS_TRAVEL;
    tick(metres, at, 0.04, 0.2, 0.2);
    text(metres, d === Infinity ? "∞" : String(d), at, 0.58, 2.15, 0.3);
  }
  text(metres, "m", -FOCUS_TRAVEL - 0.2, 0.56, 2.15, 0.3);
  await breathe();

  STOPS.forEach((n, i) => {
    tick(stops, i * RING_PER_STOP, 0.82, 0.96, 0.22);
    text(stops, String(n), i * RING_PER_STOP, 0.44, 2.2, 0.32);
    if (i) tick(stops, (i - 0.5) * RING_PER_STOP, 0.89, 0.96, 0.16);
  });
  await breathe();

  for (const i of [3, 5, 6, 7, 8]) {
    for (const side of [-1, 1]) {
      tick(index, side * depthMark(fNumber(i)), 0.62, 0.95, 0.14);
      if (i > 3) text(index, String(STOPS[i]), side * depthMark(fNumber(i)), 0.32, 0.86, 0.14, 30);
    }
  }
  await breathe();

  text(name, "VM 50mm 1:1.4", 0.86, 0.52, 1.8, 0.26, 32);
  text(name, "SURAT", 2.45, 0.52, 1.8, 0.26, 50);
  return canvas;
}
