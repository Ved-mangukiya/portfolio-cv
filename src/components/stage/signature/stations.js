import { clamp } from "../craft";

/**
 * Where the loupe goes. Every station holds for a stretch of the scroll and hangs on something that is really on the
 * page: a heading, a drawing, the monitor. If that is missing, the station is left out. Between two stations the
 * loupe travels from the one pose to the other.
 *
 *   from, to    the stretch of the scroll, in pixels from the top of the page
 *   x, y        the middle of the glass, [at the start, at the end]. On the screen, or with `page` on the page.
 *   size        how wide the ring is
 *   yaw, pitch, roll   degrees, [start, end]
 *   slot        what it hangs behind. None: it floats above everything.
 *   hand        how far on the way to this station it changes from one layer to the other: where it touches no letters
 *   out         it is out of the picture
 *   jump        it is out of the picture at both ends, so it may come in from another side
 *   read        a heading it enlarges, on this ground
 *   direct      it may come straight from another layer, without leaving the picture
 *   calm        how much of the pointer and the drift reaches it
 */

const every = (selector) => [...document.querySelectorAll(selector)];

/** Where something stands on the page. Null if it is not there. */
export function box(target) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  const r = el?.getBoundingClientRect();
  if (!r?.width) return null;
  return { el, x: r.left, y: r.top + scrollY, w: r.width, h: r.height, right: r.right, end: r.bottom + scrollY };
}

/** The same for the letters themselves, not for the line they stand in. */
function ink(target) {
  const place = box(target);
  if (!place) return null;
  const range = document.createRange();
  range.selectNodeContents(place.el);
  const r = range.getBoundingClientRect();
  return r.width ? { ...place, x: r.left, w: r.width, right: r.right } : place;
}

/** The corner of the 4 that hangs 2 px too low, in the units of the drawing (process/shapes.js, process/Inspected.jsx). */
const DRAWING = { x: -60, y: -75, w: 790, h: 857 };
const CORNER = { x: 645, y: 412 };
function corner() {
  const board = document.querySelector(".process__board");
  const four = board?.querySelectorAll(".process__numeral")[3];
  if (!four?.offsetWidth) return null;
  const w = four.offsetWidth;
  const h = (w * DRAWING.h) / DRAWING.w;
  return {
    x: board.getBoundingClientRect().left + board.offsetWidth / 2 + ((CORNER.x - DRAWING.x) / DRAWING.w - 0.5) * w,
    y: (Number.parseFloat(getComputedStyle(board).top) || 0) + board.offsetHeight / 2 + ((CORNER.y - DRAWING.y) / DRAWING.h - 0.5) * h,
  };
}

export function layStations(vw, vh) {
  const list = [];
  const phone = vw < 768;
  const k = clamp(vw / 1440, 0.6, 1.3);
  const put = (station) => station && list.push(station);
  /** Out of the picture on the right. It stays in its layer until it is gone. */
  const leave = (from, to, y = 0.4) => put({ from, to: Math.max(from, to), out: true, hand: 1, x: vw + 200 * k, y: vh * y, size: 170 * k, yaw: 50, pitch: 0, roll: 10 });

  const next = box("#journey");
  const lens = box(".opening__lens");
  const name = box(".opening__name");
  const pinned = lens && getComputedStyle(document.getElementById("top")).position === "sticky";
  if (!phone && pinned && name && next) {
    // The front element is taken out of the lens, slides in between the two lines of the name, and leaves over the glass.
    const top = (place) => place.y - scrollY;
    const run = next.y;
    put({ from: 0, to: run * 0.03, x: lens.x + lens.w / 2, y: top(lens) + lens.h / 2, size: 120 * k, yaw: -20, pitch: 8, roll: -230, alpha: 0, slot: "name" });
    put({ from: run * 0.2, to: run * 0.36, x: [vw * 0.7, vw * 0.665], y: top(name) + name.h * 0.47, size: 220 * k, yaw: [-34, -8], pitch: [10, 3], roll: [-34, -18], slot: "name" });
    put({ from: run * 0.5, to: run * 0.62, x: [vw * 0.8, vw * 0.85], y: vh * 0.2, size: 186 * k, yaw: [22, -10], pitch: 12, roll: [-104, -112], hand: 0.86, direct: true });
    // Whoever lands on the next act reads its headline first: the loupe waits in the margin beside it.
    put({ from: run * 0.92, to: run * 1.05, x: vw - 116 * k, y: [vh * 0.34, vh * 0.3], size: 112 * k, yaw: [-30, 14], pitch: 8, roll: [-172, -180], direct: true, calm: 0.4 });
  } else leave(0, vh * 0.3);

  // The day count: it passes over the number and makes it larger. The handle lies level, clear of the list below.
  const day = ink(".parallel-folio__day b");
  if (day && !phone) {
    const mid = day.y + day.h / 2;
    put({
      from: mid - vh * 0.68, to: mid - vh * 0.36, page: true, hand: 0,
      x: [day.x + day.w * 0.92, day.x + day.w * 0.44], y: [day.y + day.h * 0.3, day.y + day.h * 0.64],
      size: 236 * k, yaw: [18, -14], pitch: [9, 3], roll: [-66, -88], calm: 0.4, read: day.el, ground: "#f7f3ea", power: 1.42,
    });
    leave(mid + vh * 0.02, mid + vh * 0.1, 0.32);
  }

  // The sentence goes by in front of it.
  const say = box(".craft-say__line");
  if (say) {
    leave(say.y - vh * 1.4, say.y - vh * 0.6);
    put({
      from: say.y - vh * 0.3, to: say.end - vh * 0.42, slot: "about", hand: 0,
      x: [vw * 0.88, vw * 0.36], y: [vh * 0.44, vh * 0.55], size: (phone ? 150 : 310) * (phone ? 1 : k), yaw: [-42, 40], pitch: [-10, 14], roll: [-30, 26],
    });
  }
  const spread = box(".craft__spread");
  if (spread && !phone) {
    const y = spread.y + spread.h * 0.84;
    put({ from: y - vh * 0.72, to: y - vh * 0.42, page: true, slot: "about", x: vw * 0.77, y, size: 190 * k, yaw: [34, -22], pitch: [16, 2], roll: [48, 22] });
    leave(y + vh * 0.05, y + vh * 0.15);
  } else if (say) leave(say.end + vh * 0.1, say.end + vh * 0.2);

  // The title of the wall, cut from the wall colour: the loupe hangs behind the letters.
  const wall = box(".entrance__title");
  if (wall) {
    leave(wall.y - vh * 1.3, wall.y - vh * 0.78);
    put({
      from: wall.y - vh * 0.46, to: wall.end - vh * 0.36, slot: "work", hand: 0,
      x: [vw * 0.84, vw * 0.4], y: [vh * 0.55, vh * 0.46], size: (phone ? 140 : 300) * (phone ? 1 : k), yaw: [44, -34], pitch: [12, -6], roll: [28, -20],
    });
    leave(wall.end - vh * 0.02, wall.end + vh * 0.1);
  }
  // Between two reels the wall is empty.
  for (const cue of every(".cue").map(box)) {
    if (!cue) continue;
    const y = cue.y - (phone ? 56 : 112 * k);
    leave(cue.y - vh * 1.3, cue.y - vh * 1.1);
    put({ from: y - vh * 0.74, to: y - vh * 0.36, page: true, slot: "work", hand: 0, x: [vw * 0.64, vw * 0.55], y, size: phone ? 84 : 176 * k, yaw: [-46, 26], pitch: [18, 4], roll: [-26, -64] });
    leave(y + vh * 0.02, y + vh * 0.1);
  }

  // The films are for looking at: it stays out of their way.
  const film = box(".reels__table");
  if (film) leave(film.y - vh * 1.1, film.y + vh * 0.2, 0.2);

  // "Nothing leaves my desk after one look." The words it lives by, so it reads them.
  const rule = ink(".process__open h2");
  if (rule) {
    leave(rule.y - vh * 1.3, rule.y - vh * 0.8, 0.6);
    if (phone) put({ from: rule.y - vh * 0.7, to: rule.y - vh * 0.3, page: true, hand: 0, x: [vw * 0.84, vw * 0.8], y: rule.y - 46, size: 74, yaw: [30, -20], pitch: 10, roll: [-96, -80] });
    else
      put({
        // It has read them, and is on its way out, when somebody lands on the act.
        from: rule.y + rule.h * 0.2 - vh * 0.88, to: rule.y + rule.h * 0.84 - vh * 0.72, page: true, hand: 0,
        x: [rule.x + rule.w * 0.16, rule.x + rule.w * 0.62], y: [rule.y + rule.h * 0.16, rule.y + rule.h * 0.84],
        size: 212 * k, yaw: [-16, 12], pitch: [9, 3], roll: [-122, -58], calm: 0.4, read: rule.el, ground: "#eceae4", power: 1.42,
      });
    leave(phone ? rule.end + vh * 0.06 : rule.y - vh * 0.28, phone ? rule.end + vh * 0.12 : rule.y - vh * 0.2, 0.2);
  }

  // Step four: it goes over the corner of the 4 that the red pencil has circled.
  const inspect = box(".process__step[data-step='3']");
  const spot = inspect && corner();
  if (spot) {
    const half = inspect.y - vh * 0.5;
    const below = { x: spot.x - 40 * k, y: vh + 260 * k, size: 180 * k, yaw: 40, pitch: 10, roll: -30 };
    put({ ...below, from: half - vh * 0.1, to: half, out: true, jump: true });
    put({ from: half + inspect.h * 0.24, to: half + inspect.h * 0.78, hand: 0, x: spot.x, y: spot.y, size: 172 * k, yaw: [24, -14], pitch: [14, 5], roll: [-26, -10] });
    put({ ...below, from: half + inspect.h * 1.02, to: half + inspect.h * 1.06, out: true });
  }

  // The lab: behind its title, then on the table beside the monitor, turned towards the screen.
  const lab = box(".lab__title");
  if (lab) {
    const letters = Math.max(...[...lab.el.children].map((line) => ink(line)?.right || 0)) || lab.right;
    put({ from: lab.y - vh * 1.2, to: lab.y - vh * 0.98, out: true, jump: true, x: vw + 200 * k, y: vh * 0.5, size: 170 * k, yaw: 50, pitch: 0, roll: 10, slot: "lab" });
    put({
      from: lab.y - vh * 0.58, to: lab.end - vh * 0.38, page: true, slot: "lab", hand: 0,
      x: [Math.min(letters + 140 * k, vw * 0.86), letters - 170 * k], y: phone ? lab.y + lab.h * 0.28 : [lab.y + lab.h * 0.7, lab.y + lab.h * 0.5], size: phone ? 104 : 214 * k, yaw: [-40, 16], pitch: [12, 2], roll: [-40, 14],
    });
    leave(lab.end - vh * 0.16, lab.end - vh * 0.15, 0.2);
  }
  const screen = box(".monitor");
  if (screen && !phone && screen.x > 240) {
    const x = screen.x - 112 * k;
    const y = screen.end - 158 * k;
    const after = Math.max(y - vh * 1.4, lab ? lab.end - vh * 0.13 : 0); // the title is still on the screen, so it comes up from below
    put({ from: after, to: after + 1, out: true, jump: true, x, y: vh + 280 * k, size: 166 * k, yaw: 60, pitch: 14, roll: 34 });
    put({ from: after + vh * 0.32, to: y + vh * 0.2, page: true, hand: 0, x, y: [y + 26 * k, y - 10 * k], size: 166 * k, yaw: [62, 36], pitch: [16, 8], roll: [40, 28] });
  }

  // Past the last lamps, and down to the desk. That is where it stays, half under the last line.
  const desk = box(".desk");
  if (desk) {
    const dim = every(".scurtain").map(box).filter(Boolean).at(-1);
    if (dim && !phone && dim.end > desk.y - vh) {
      put({ from: dim.y - vh * 0.9, to: dim.y - vh * 0.7, out: true, jump: true, x: -200 * k, y: vh * 0.6, size: 150 * k, yaw: -60, pitch: 0, roll: 30 });
      put({ from: dim.y - vh * 0.2, to: dim.end - vh * 0.75, hand: 0, x: [vw * 0.3, vw * 0.62], y: [vh * 0.52, vh * 0.4], size: 156 * k, yaw: [-50, 64], pitch: [8, -8], roll: [26, -34] });
    } else leave(desk.y - vh * 1.2, desk.y - vh);
    // Below 1024 px the card lies where the loupe would, so it hangs in the right margin under the desk.
    const narrow = vw < 1024;
    put({
      from: desk.y - vh * 0.16, to: Infinity, page: true, slot: "desk", direct: true, calm: 0.22, near: true,
      x: desk.x + desk.w * (phone ? 0.87 : narrow ? 0.9 : 0.39), y: desk.y + desk.h * (narrow ? 0.93 : 0.82), size: narrow ? 84 : 152 * k, yaw: -4, pitch: -10, roll: narrow ? 12 : 66,
    });
  }

  return inOrder(list, vh, k);
}

const byFrom = (a, b) => a.from - b.from;
const ends = (value) => [value].flat();

/**
 * Puts the stations in a row. What is there to be looked at comes first; the ways out fill the room between them. The
 * further it has to go, the more scroll it gets, and a station that is left without room is not visited.
 */
function inOrder(list, vh, k) {
  const outs = list.filter((s) => s.out).sort(byFrom);
  const way = (a, b) => (b.jump ? 1 : Math.max(vh * 0.24, Math.abs(ends(b.x)[0] - ends(a.x).at(-1)) * 0.32));
  const path = [];
  for (const stop of list.filter((s) => !s.out).sort(byFrom)) {
    const before = path.at(-1);
    const middle = (out) => (out.from + out.to) / 2;
    const legs = [];
    for (const out of outs) {
      if (middle(out) <= (before?.to ?? -1) || middle(out) >= stop.from) continue;
      if (legs.length && !out.jump) legs.at(-1).to = Math.max(legs.at(-1).to, out.to);
      else legs.push({ ...out });
    }
    // It never changes its layer in the open.
    if (before && !legs.length && before.slot !== stop.slot && !stop.direct) legs.push({ ...outs[0], from: 0, to: 0 });
    let last = before;
    for (const leg of legs) {
      // Whatever is fixed to the page has to be scrolled out of it before it can turn up somewhere else.
      const gone = last?.page && leg.jump ? ends(last.y).at(-1) + 340 * k : 0;
      if (last) leg.from = Math.max(leg.from, last.to + way(last, leg), gone);
      leg.to = Math.max(leg.from, Math.min(leg.to, stop.from - way(leg, stop)));
      last = leg;
    }
    const from = last ? Math.max(stop.from, last.to + way(last, stop)) : stop.from;
    if (from > stop.to + vh * 0.1) continue;
    path.push(...legs, { ...stop, from, to: Math.max(from, stop.to) });
  }
  return path.length ? path : outs.slice(0, 1);
}

const at = (value, u) => (Array.isArray(value) ? value[0] + (value[1] - value[0]) * u : value);
const KEYS = ["x", "y", "size", "yaw", "pitch", "roll", "alpha", "calm"];
function pose(station, s) {
  const length = station.to - station.from;
  const u = Number.isFinite(length) && length > 0 ? clamp((s - station.from) / length) : 0;
  const out = {};
  for (const key of KEYS) out[key] = at(station[key] ?? 1, u);
  if (station.page) out.y -= s;
  return out;
}

/** The pose at a place of the scroll, and the station it belongs to. */
export function whereAt(path, s) {
  let i = path.findLastIndex((station) => station.from <= s);
  if (i < 0) i = 0;
  const here = path[i];
  const then = path[i + 1];
  if (s <= here.to || !then) return { ...pose(here, s), station: here, slot: here.slot, held: true };
  if (then.jump) return { ...pose(here, s), station: here, slot: here.slot };
  const t = clamp((s - here.to) / (then.from - here.to));
  const e = t * t * (3 - 2 * t);
  const [a, b] = [pose(here, s), pose(then, s)];
  const out = {};
  for (const key of KEYS) out[key] = a[key] + (b[key] - a[key]) * e;
  const over = e >= (then.hand ?? 0.5);
  return { ...out, station: e > 0.5 ? then : here, slot: over ? then.slot : here.slot, reading: e > 0.5 ? e * 2 - 1 : 1 - e * 2 };
}
