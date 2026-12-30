/**
 * Finds a place for every label on the X-Ray where it touches nothing: no other label, no point,
 * not the edge of the artwork. Works in screen px, so the answer is right at every size and zoom.
 * A label that has no free place is left out; the panel beside the artwork lists all of them.
 */

let pen;
const widths = new Map();
function measure(text, font) {
  const key = font + text;
  if (!widths.has(key)) {
    pen ??= document.createElement("canvas").getContext("2d");
    pen.font = font;
    widths.set(key, Math.ceil(pen.measureText(text).width));
  }
  return widths.get(key);
}

export const POINT = 11;
const HEIGHT = 21;
const PAD = 6;
const EDGE = 5;

const touches = (a, b, air = 3) => a.x < b.x + b.w + air && b.x < a.x + a.w + air && a.y < b.y + b.h + air && b.y < a.y + a.h + air;

/** Places to try around a point, nearest and easiest to read first. */
function around(x, y, w) {
  const spots = [];
  for (const far of [6, 18, 34]) {
    const r = POINT + far;
    spots.push(
      [x + r, y - HEIGHT / 2],
      [x - r - w, y - HEIGHT / 2],
      [x - w / 2, y + r],
      [x - w / 2, y - r - HEIGHT],
      [x + r * 0.6, y + r * 0.8],
      [x + r * 0.6, y - r * 0.8 - HEIGHT],
      [x - r * 0.6 - w, y + r * 0.8],
      [x - r * 0.6 - w, y - r * 0.8 - HEIGHT]
    );
  }
  return spots;
}

/** Places to try for a note that belongs to a line: where it was drawn, then sliding along it. */
function beside(x, y, w) {
  const top = y - HEIGHT + 5;
  const spots = [[x, top]];
  for (let k = 1; k <= 6; k += 1) spots.push([x, top + k * (HEIGHT + 4)], [x, top - k * (HEIGHT + 4)]);
  for (let k = 0; k <= 4; k += 1) spots.push([x - w - 10, top + k * (HEIGHT + 4)]);
  return spots;
}

const RANK = { signal: 0, brass: 1, faint: 2 };

export function placeLabels(shapes, width, height, unit) {
  const W = width / unit;
  const H = height / unit;
  const taken = shapes
    .filter((s) => s.k === "node")
    .map((s) => ({ x: s.x / unit - POINT, y: s.y / unit - POINT, w: POINT * 2, h: POINT * 2 }));

  const wanted = shapes
    .filter((s) => (s.k === "node" && s.label) || (s.k === "text" && s.text))
    .map((s) => {
      const text = String(s.label || s.text);
      const data = s.k === "text" || /[φ\d]/.test(text);
      const font = data ? '400 13px "IBM Plex Mono", "Noto Sans Gujarati", Menlo, monospace' : '600 13px Archivo, "Noto Sans Gujarati", Arial, sans-serif';
      return { s, text, data, w: measure(text, font) + PAD * 2, rank: s.k === "node" ? -1 : RANK[s.tone] ?? 1 };
    })
    .sort((a, b) => a.rank - b.rank);

  const placed = [];
  for (const { s, text, data, w } of wanted) {
    const x = s.x / unit;
    const y = s.y / unit;
    const centred = s.anchor === "middle";
    const spots = s.k === "node" ? around(x, y, w) : centred ? [[x - w / 2, y - HEIGHT / 2]] : beside(x, y, w);
    for (const [sx, sy] of spots) {
      const box = { x: sx, y: sy, w, h: HEIGHT };
      // A note may slide in from the edge; a label on a point keeps its place or takes the next one.
      if (s.k === "text" && !centred) {
        box.x = Math.min(W - w - EDGE, Math.max(EDGE, box.x));
        box.y = Math.min(H - HEIGHT - EDGE, Math.max(EDGE, box.y));
      }
      if (box.x < EDGE - 0.5 || box.y < EDGE - 0.5 || box.x + w > W - EDGE + 0.5 || box.y + HEIGHT > H - EDGE + 0.5) continue;
      if (taken.some((t) => touches(box, t))) continue;
      taken.push(box);
      placed.push({ ...box, text, data, tone: s.tone, plain: centred, step: s.n });
      break;
    }
  }
  return placed;
}
