/**
 * Where every frame and every print lies. Sizes in, plain boxes out, so a change of filter or view
 * can be animated from numbers, without measuring the page.
 *
 * A box is the picture itself: { x, y, w, h, turn }, turn in degrees around its own centre. On the wall it also
 * has a note: { left, top, width }, the free stretch under it, measured from the corner of its cell.
 */

const RAD = Math.PI / 180;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** 0…1, always the same number for the same design. */
export function chance(id, salt = 0) {
  let h = 2166136261 ^ Math.imul(salt + 1, 374761393);
  for (let i = 0; i < id.length; i += 1) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 13), 1540483477);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** Cuts the sequence where the strips come out most even, the way a paragraph is set. */
function cut(widths, room, gap) {
  const best = [0];
  const from = [0];
  for (let end = 1; end <= widths.length; end += 1) {
    best[end] = Infinity;
    let used = gap;
    for (let start = end - 1; start >= 0; start -= 1) {
      used += widths[start] + gap;
      if (used > room && start < end - 1) break;
      const slack = Math.max(0, room - used) / room;
      const cost = best[start] + slack * slack * (end === widths.length ? 0.3 : 1);
      if (cost < best[end]) [best[end], from[end]] = [cost, start];
    }
  }
  const rows = [];
  for (let end = widths.length; end > 0; end = from[end]) rows.unshift([from[end], end]);
  return { rows, cost: best[widths.length] };
}

/** How far each strip was nudged when it was put down. */
const NUDGE = [6, 0, 16, 3, 22, 9, 1, 18, 12, 5];
const TURN = [-0.16, 0.12, -0.07, 0.2, -0.13, 0.06, 0.17, -0.2, 0.1, -0.05];

/**
 * The contact sheet on a wide screen: 35mm strips lying across the table. The film is one width
 * everywhere, so every picture has the same height and takes the length its proportions need.
 */
export function filmAcross(posts, width, { caption = 0 } = {}) {
  const few = posts.length <= 3 ? 1.55 : posts.length <= 8 ? 1.3 : 1;
  // Where the title is printed there is no loupe, so the pictures themselves are larger.
  const base = (caption ? clamp(width * 0.16, 150, 248) : clamp(width * 0.143, 132, 248)) * few;
  const gap = 11;
  const room = width - 24;

  let pick = null;
  for (let s = 0.93; s <= 1.075; s += 0.0125) {
    const h = Math.round(base * s);
    const widths = posts.map((p) => Math.round((h * p.size[0]) / p.size[1]));
    const { rows, cost } = cut(widths, room, gap);
    if (!pick || cost < pick.cost) pick = { h, widths, rows, cost };
  }

  const { h, widths, rows } = pick;
  const edge = 40;
  const filmHeight = h + edge * 2 + caption;
  const boxes = new Map();
  const strips = rows.map(([start, end], row) => {
    const n = end - start;
    const sum = widths.slice(start, end).reduce((a, b) => a + b, 0);
    const nudge = NUDGE[row % NUDGE.length];
    // An old camera winds on unevenly: spare length goes between the frames, up to a point.
    const spare = clamp((room - nudge * 0.6 - sum) / (n + 1), gap, 30);
    const strip = { x: nudge, y: row * (filmHeight + 20), w: Math.round(sum + spare * (n + 1)), h: filmHeight, turn: TURN[row % TURN.length] };
    const [cx, cy] = [strip.x + strip.w / 2, strip.y + strip.h / 2];
    const [cos, sin] = [Math.cos(strip.turn * RAD), Math.sin(strip.turn * RAD)];
    let x = strip.x + spare;
    for (let i = start; i < end; i += 1) {
      const dx = x + widths[i] / 2 - cx;
      const dy = strip.y + edge + h / 2 - cy;
      boxes.set(posts[i].id, {
        x: cx + dx * cos - dy * sin - widths[i] / 2,
        y: cy + dx * sin + dy * cos - h / 2,
        w: widths[i],
        h,
        turn: strip.turn,
        strip: row,
      });
      x += widths[i] + spare;
    }
    return strip;
  });
  return { boxes, strips, pad: [edge, spareSide(gap), edge + caption, spareSide(gap)], height: strips.length * (filmHeight + 20) };
}
const spareSide = (gap) => Math.floor(gap / 2);

/**
 * The contact sheet on a narrow screen: the film hangs the other way, two strips side by side,
 * so scrolling runs along the film. Titles sit under the frames.
 */
export function filmDown(posts, width, { caption = 58 } = {}) {
  const gap = 10;
  const stripWidth = Math.floor((width - gap) / 2);
  const side = 17;
  const w = stripWidth - side * 2;
  const piece = 6;
  const ends = [0, 14];
  const counts = [0, 0];
  const boxes = new Map();
  const strips = [];
  const running = [null, null];
  for (const post of posts) {
    const col = ends[0] <= ends[1] ? 0 : 1;
    if (counts[col] % piece === 0) {
      if (running[col]) ends[col] += 14;
      running[col] = { x: col * (stripWidth + gap) + [0, 2, -1, 1][(strips.length * 3) % 4], y: ends[col], w: stripWidth, h: 12, turn: 0, down: true };
      strips.push(running[col]);
      ends[col] += 12;
    }
    const h = Math.round((w * post.size[1]) / post.size[0]);
    boxes.set(post.id, { x: running[col].x + side, y: ends[col], w, h, turn: 0, strip: strips.indexOf(running[col]) });
    ends[col] += h + caption;
    running[col].h = ends[col] - running[col].y;
    counts[col] += 1;
  }
  return { boxes, strips, pad: [6, side - 4, caption, side - 4], height: Math.max(...ends) };
}

/**
 * The pinboard: real columns, but nobody measured when they put these up. A few prints are twice the
 * width of the rest, a few are small, edges overlap a little, and each one hangs at its own angle.
 */
export function board(posts, width) {
  const cols = width >= 1640 ? 6 : width >= 1180 ? 5 : width >= 860 ? 4 : width >= 560 ? 3 : 2;
  const col = width / cols;
  // Bare wall between two rows, for the note. In narrow columns a name needs two lines.
  const foot = width < 700 ? 56 : 36;
  const ends = Array.from({ length: cols }, (_, i) => chance(`column ${i}`, cols) * (cols > 2 ? 46 : 18) - 26);
  const boxes = new Map();
  let sinceBig = 4;
  for (const post of posts) {
    const ratio = post.size[0] / post.size[1];
    const [a, b, c] = [chance(post.id, 1), chance(post.id, 2), chance(post.id, 3)];
    sinceBig += 1;
    let at = 0;
    let big = cols > 3 && posts.length > cols && sinceBig > 5 && post.archiveTier === "flagship";
    if (big) {
      const step = (i) => Math.abs(ends[i] - ends[i + 1]);
      const cost = (i) => Math.max(ends[i], ends[i + 1]) + step(i);
      for (let i = 1; i < cols - 1; i += 1) if (cost(i) < cost(at)) at = i;
      // It needs two columns that end at about the same height. If there are none it would hang under a hole, so the next one gets the honour.
      big = step(at) < 80;
    }
    if (big) sinceBig = 0;
    else at = ends.indexOf(Math.min(...ends));
    const span = big ? 2 : 1;
    const share = big ? (ratio > 1.1 ? 0.97 : 0.84) : a < 0.2 && cols > 2 ? 0.66 : ratio < 0.9 ? 0.82 + b * 0.2 : 0.9 + b * 0.2;
    const w = Math.round(col * span * share);
    const h = Math.round(w / ratio);
    const loose = col * span - w;
    const x = clamp(at * col + loose / 2 + (c - 0.5) * (Math.abs(loose) + 12), 4, width - w - 4);
    const y = Math.max(...ends.slice(at, at + span)) + foot + 4 + chance(post.id, 5) * 12;
    for (let i = at; i < at + span; i += 1) ends[i] = y + h;
    boxes.set(post.id, { x, y, w, h, turn: Math.round((-1.5 + chance(post.id, 4) * 3.3) * 100) / 100 });
  }
  const prints = [...boxes.values()];
  for (const b of prints) {
    const [from, to] = bareWall(b, prints, foot);
    b.note = { left: 26 + from, top: 26 + b.h + 8, width: to - from };
  }
  return { boxes, strips: [], pad: [26, 26, foot + 10, 26], height: Math.max(0, ...ends) + foot + 14 };
}

/** Where a neighbour hangs over the wall under a print, the note starts further along or ends sooner. In px from the left edge of the print. */
function bareWall(b, prints, foot) {
  const under = b.y + b.h;
  let from = 22;
  let to = b.w + 16;
  for (const o of prints) {
    if (o === b || o.y > under + foot || o.y + o.h < under + 2) continue;
    const left = o.x - b.x;
    if (left + o.w / 2 < b.w / 2) from = Math.max(from, left + o.w + 18);
    else to = Math.min(to, left - 8);
  }
  return [Math.min(from, to - 44), to];
}
