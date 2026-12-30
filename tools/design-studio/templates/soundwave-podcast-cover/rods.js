/**
 * The lettering, drawn on a grid of 64 columns and 64 rows.
 * One column is one pixel of a 64 px thumbnail, and half a minute of the show.
 * A letter is a list of columns; a column is a list of [top, bottom] runs, and every run becomes one rod.
 */
const GRID = 64;
const AXIS = 32.5; // middle of row 32

const times = (n, runs) => Array.from({ length: n }, () => runs);

/** The quiet word: single rods and studs, seven rows high. */
const SMALL = {
  Q: [[[1, 6]], [[0, 1], [6, 7]], [[0, 1], [4, 5], [6, 7]], [[0, 1], [5, 6]], [[1, 5], [6, 7]]],
  U: [[[0, 6]], [[6, 7]], [[6, 7]], [[0, 6]]],
  I: [[[0, 7]]],
  E: [[[0, 7]], [[0, 1], [3, 4], [6, 7]], [[0, 1], [3, 4], [6, 7]], [[0, 1], [6, 7]]],
  T: [[[0, 1]], [[0, 1]], [[0, 7]], [[0, 1]], [[0, 1]]],
};

/** The loud word: stems three rods wide, two dark columns inside and between the letters. */
const LOUD = {
  B: (h, t) => { const m = Math.round(h * 0.46); return [
    ...times(3, [[0, h]]), ...times(2, [[0, t], [m - Math.floor(t / 2), m + Math.ceil(t / 2)], [h - t, h]]),
    [[0, h]], [[0, h]], [[1, m - 1], [m + 1, h - 1]]]; },
  U: (h, t) => [[[0, h - 2]], [[0, h - 1]], [[0, h]], ...times(2, [[h - t, h]]), [[0, h]], [[0, h - 1]], [[0, h - 2]]],
  I: (h) => times(3, [[0, h]]),
  L: (h, t) => [...times(3, [[0, h]]), ...times(4, [[h - t, h]])],
  D: (h, t) => [...times(3, [[0, h]]), ...times(2, [[0, t], [h - t, h]]), [[0, h]], [[1, h - 1]], [[3, h - 3]]],
  S: (h, t) => { const m = Math.round(h / 2); const k = Math.floor(t / 2); const a = Math.round(h * 0.26); return [
    [[3, m - 1], [h - a, h - 3]], [[1, m + k - 1], [h - a, h - 1]], [[0, m + k], [h - a, h]],
    [[0, t], [m - k, m + k + 1], [h - t, h]], [[0, t], [m - k - 1, m + k], [h - t, h]],
    [[0, a], [m - k - 1, h]], [[1, a], [m - k, h - 1]], [[3, a], [m + 1, h - 3]]]; },
  H: (h, t) => { const m = (h - t) / 2; return [...times(3, [[0, h]]), ...times(2, [[Math.floor(m), Math.floor(m) + t]]), ...times(3, [[0, h]])]; },
  N: (h) => [...times(3, [[0, h]]), [[Math.round(h * 0.2), Math.round(h * 0.58)]], [[Math.round(h * 0.42), Math.round(h * 0.8)]], ...times(3, [[0, h]])],
  G: (h, t) => { const m = Math.floor(h / 2); const a = Math.max(t + 1, Math.round(h * 0.3)); return [
    [[2, h - 2]], [[1, h - 1]], [[0, h]], [[0, t], [h - t, h]], [[0, t], [m, m + t], [h - t, h]],
    [[0, a], [m, h]], [[1, a], [m, h]], [[2, a], [m, h]]]; },
  E: (h, t) => { const m = Math.floor((h - t) / 2); return [...times(3, [[0, h]]), ...times(3, [[0, t], [m, m + t], [h - t, h]]), [[0, t], [h - t, h]]]; },
  K: (h) => { const r = (a, b) => [Math.round(h * a), Math.round(h * b)]; return [...times(3, [[0, h]]),
    [r(0.36, 0.64)], [r(0.25, 0.52), r(0.5, 0.75)], [r(0.13, 0.42), r(0.58, 0.87)], [r(0.02, 0.32), r(0.68, 0.98)], [r(0, 0.2), r(0.8, 1)]]; },
};

/** word -> rods. `heights` and `heat` have one value per letter. */
function loudWord(word, start, heights, heat) {
  const rods = []; let col = start; const taken = new Set();
  [...word].forEach((ch, n) => {
    const h = heights[n]; const t = Math.max(2, Math.round(h * 0.105));
    LOUD[ch](h, t).forEach((runs) => {
      runs.forEach(([a, b]) => { if (b > a) rods.push({ col, y0: AXIS - h / 2 + a, y1: AXIS - h / 2 + b, heat: heat[n], metal: "copper", len: h }); });
      taken.add(col); col += 1;
    });
    col += 2;
  });
  return { rods, taken, end: col - 2 };
}

function quietWord(word, col, row) {
  const rods = [];
  for (const ch of word) { SMALL[ch].forEach((runs) => { runs.forEach(([a, b]) => rods.push({ col, y0: row + a, y1: row + b, heat: 0, metal: "steel", len: b - a })); col += 1; }); col += 1; }
  return rods;
}

/** A stud on the axis for every column with nothing to say. */
function pauses(taken, skip = () => false) {
  const rods = [];
  for (let c = 0; c < GRID; c += 1) if (!taken.has(c) && !skip(c)) rods.push({ col: c, y0: AXIS - 0.5, y1: AXIS + 0.5, heat: 0, metal: "steel", len: 1, stud: true });
  return rods;
}
