import { cut } from "../../stage/cut";
import { playZoomIn, playZoomOut } from "../../utils/feedbackEngine";
import "./flight.css";

/**
 * The picture somebody clicks comes off the wall and flies into the viewer, and it flies back when the viewer closes.
 *
 *   takeOff(button, id)              in the click, before the viewer is asked for. The picture is lifted at once and waits.
 *   moveIn({ id, art, dialog })      the viewer is on the page: fly onto `art`
 *   arrive(slowly)                   be there now, because something else is happening
 *   moveOut({ id, art, dialog })     the viewer leaves the page, whoever closed it: fly home, or bow out calmly
 *
 * What flies is a copy on a layer of its own. At any moment it lies on four corners of the screen, so a print that hangs
 * crooked, or a cover seen from the side, leaves the wall exactly as it hung there. `k` says how far it is: 0 is on the wall,
 * 1 is in the viewer. Both ends are read again in every frame, so the page may scroll and the print may still be swinging.
 */

const IN = 820;
const HOME = 700;
/** How far the eye is from the screen, in pixels, for the small tilt on the way. */
const EYE = 1500;
/** Nobody waits longer than this with a picture in the hand. */
const PATIENCE = 7000;

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const soft = (lo, hi, v) => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};
/** A slow start, because it is heavy, and a long way down to a standstill. */
const glide = (t) => 1 - (1 - t * t * (3 - 2 * t)) ** 1.8;

/** Whether pictures fly here at all. Where not, the viewer simply fades in and out. */
export const canFly = () => "showPopover" in HTMLElement.prototype && !matchMedia("(prefers-reduced-motion: reduce)").matches;

let coming = null;
let opener = null;
const airborne = new Set();

/* ---------- Corners ---------- */

/** The transform that lays a box of w by h exactly on four corners, clockwise from the top left, perspective included. */
function laidOn([a, b, c, d], w, h) {
  const sx = a[0] - b[0] + c[0] - d[0];
  const sy = a[1] - b[1] + c[1] - d[1];
  const [ux, uy, vx, vy] = [b[0] - c[0], b[1] - c[1], d[0] - c[0], d[1] - c[1]];
  const det = ux * vy - vx * uy || 1e-6;
  const g = (sx * vy - vx * sy) / det;
  const q = (ux * sy - sx * uy) / det;
  const m = [(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + q * d[0]) / h, (d[1] - a[1] + q * d[1]) / h, 0, q / h, 0, 0, 1, 0, a[0], a[1], 0, 1];
  return `matrix3d(${m.join(",")})`;
}

const SIDES = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
const plain = ({ x, y, w, h, turn }) => SIDES.map(([i, j]) => [x + i * w * Math.cos(turn) - j * h * Math.sin(turn), y + i * w * Math.sin(turn) + j * h * Math.cos(turn)]);

/** Four corners as middle, width, height and angle, and what is left over when it is seen from the side. */
function poseOf(quad) {
  const [a, b, c, d] = quad;
  const top = [(b[0] - a[0] + c[0] - d[0]) / 2, (b[1] - a[1] + c[1] - d[1]) / 2];
  const side = [(d[0] - a[0] + c[0] - b[0]) / 2, (d[1] - a[1] + c[1] - b[1]) / 2];
  const w = Math.max(1, Math.hypot(...top));
  const pose = {
    x: (a[0] + b[0] + c[0] + d[0]) / 4,
    y: (a[1] + b[1] + c[1] + d[1]) / 4,
    w,
    h: Math.max(1, Math.abs(top[0] * side[1] - top[1] * side[0]) / w),
    turn: Math.atan2(top[1], top[0]),
  };
  const flat = plain(pose);
  return { ...pose, rest: quad.map((p, i) => [p[0] - flat[i][0], p[1] - flat[i][1]]) };
}
const poseIn = ({ left, top, width, height }) => ({ x: left + width / 2, y: top + height / 2, w: width, h: height, turn: 0, rest: null });
/** The same place for a picture of another shape: as large as fits. */
const fit = (pose, ratio) => {
  const w = Math.min(pose.w, pose.h * ratio);
  return { ...pose, w, h: w / ratio, rest: null };
};

/** The way from one pose to the other: a bow, a little towards the eye in the middle, leaning into the turn. */
function between(from, to, k) {
  const swell = Math.sin(Math.PI * k);
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const far = Math.hypot(dx, dy) || 1;
  const bow = Math.min(far * 0.17, 110) * swell * (dx < 0 ? -1 : 1);
  const pose = {
    x: mix(from.x, to.x, k) + (dy / far) * bow,
    y: mix(from.y, to.y, k) - (dx / far) * bow,
    w: Math.exp(mix(Math.log(from.w), Math.log(to.w), k)) * (1 + 0.055 * swell),
    h: Math.exp(mix(Math.log(from.h), Math.log(to.h), k)) * (1 + 0.055 * swell),
    turn: mix(from.turn, to.turn, k),
  };
  const yaw = clamp(dx / 800, -1, 1) * 0.3 * swell;
  const pitch = (clamp(dy / 600, -1, 1) * -0.2 - 0.06) * swell;
  return plain(pose).map(([px, py], i) => {
    const [x, y] = [px - pose.x, py - pose.y];
    const z = -x * Math.sin(yaw) + y * Math.sin(pitch);
    const near = EYE / (EYE - z);
    const over = [0, 1].map((n) => (from.rest?.[i][n] || 0) * (1 - k) + (to.rest?.[i][n] || 0) * k);
    return [pose.x + x * Math.cos(yaw) * near + over[0], pose.y + y * Math.cos(pitch) * near + over[1]];
  });
}

/* ---------- Finding the picture ---------- */

/** Reads the four corners of a picture as the screen shows them. Four pins without a size stand on them, in the same parent. */
function follow(img) {
  const pins = SIDES.map(() => document.createElement("flight-pin"));
  let was = "";
  const stand = () => {
    const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = img;
    if (was === (was = `${x} ${y} ${w} ${h}`)) return;
    pins.forEach((pin, i) => {
      pin.style.cssText = `position:absolute;display:block;width:0;height:0;margin:0;pointer-events:none;visibility:hidden;left:${x + (SIDES[i][0] + 0.5) * w}px;top:${y + (SIDES[i][1] + 0.5) * h}px`;
    });
  };
  stand();
  img.parentNode.append(...pins);
  let last;
  return {
    corners() {
      if (!img.isConnected) return last;
      stand();
      const box = img.getBoundingClientRect();
      const quad = pins.map((pin) => pin.getBoundingClientRect()).map((r) => [r.left, r.top]);
      const [l, t] = [0, 1].map((n) => Math.min(...quad.map((p) => p[n])));
      const [w, h] = [0, 1].map((n) => Math.max(...quad.map((p) => p[n])) - (n ? t : l));
      // Offsets are whole pixels, the picture is not. Its own box puts that right.
      last = quad.map(([x, y]) => [box.left + (w > 1 ? ((x - l) * box.width) / w : 0), box.top + (h > 1 ? ((y - t) * box.height) / h : 0)]);
      return last;
    },
    stop: () => pins.forEach((pin) => pin.remove()),
  };
}

const area = (q) => q.reduce((sum, [x, y], i) => sum + (x * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * y) / 2, 0);

/** Some pieces are one picture, others a fan of pages. Take the board itself, or else its cover, or else what lies in front. */
function pictureOf(button) {
  let all = [...button.querySelectorAll("img")];
  if (!all.length) all = [...button.parentElement.querySelectorAll("img")];
  const rank = (img) => (img.closest("[data-front]") ? 0 : /-p1\.webp$/.test(img.src) ? 2 : /-(p|s)\d+\.webp$/.test(img.src) ? 3 : 1);
  all = all.filter((img) => img.complete && img.naturalWidth && img.offsetParent).sort((a, b) => rank(a) - rank(b));
  for (const img of all) {
    const pins = follow(img);
    const corners = pins.corners();
    pins.stop();
    // Seen from behind, the corners run the other way round.
    if (area(corners) > 300) return { img, corners };
  }
  return null;
}

/** How much of it is on the screen. */
function onScreen(quad) {
  const [xs, ys] = [0, 1].map((n) => quad.map((p) => p[n]));
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return (Math.max(0, Math.min(r, innerWidth) - Math.max(l, 0)) * Math.max(0, Math.min(b, innerHeight) - Math.max(t, 0))) / Math.max(1, (r - l) * (b - t));
}

/** Where the picture of a design is now: in the vault if that is open, or else on the wall. Null if nobody can see it there. */
function homeOf(id) {
  const room = [...document.querySelectorAll("dialog[open]")].findLast((d) => d.matches(".vault")) || document.getElementById("main");
  const known = opener?.id === id && opener.button.isConnected && room.contains(opener.button);
  const button = known ? opener.button : room.querySelector(`li[data-id="${id}"] button, #work-${id} .scr-piece`);
  const found = button && pictureOf(button);
  return found && onScreen(found.corners) > 0.4 ? { ...found, button } : null;
}

/* ---------- The wall ---------- */

/** Everything on the screen beside the picture makes room for it: away from it, and a step back. */
function neighbours(button) {
  if (!("composite" in KeyframeEffect.prototype)) return [];
  const room = button.closest("dialog, section");
  // The light table is one piece: film, frames and headline step back together, and the picture comes home to a moving table.
  const table = room?.querySelector(".vault__ground");
  if (table) {
    const r = table.getBoundingClientRect();
    return [{ el: table, away: `translate(${(innerWidth / 2 - r.left - r.width / 2) * 0.045}px, ${(innerHeight / 2 - r.top - r.height / 2) * 0.045}px) scale(0.955)` }];
  }
  const box = button.getBoundingClientRect();
  const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
  const found = [];
  for (let at = button; at && at !== room && at.parentElement; at = at.parentElement) {
    for (const el of at.parentElement.children) {
      if (el === at || el.localName === "flight-pin") continue;
      const r = el.getBoundingClientRect();
      const seen = r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      if (!seen || r.width * r.height > innerWidth * innerHeight * 0.8) continue;
      const [ex, ey] = [clamp(r.left + r.width / 2, 0, innerWidth), clamp(r.top + r.height / 2, 0, innerHeight)];
      found.push({ el, far: Math.hypot(ex - x, ey - y), dx: ex - x, dy: ey - y, bx: innerWidth / 2 - ex, by: innerHeight / 2 - ey });
    }
  }
  return found
    .sort((a, b) => a.far - b.far)
    .slice(0, 16)
    .map(({ el, far, dx, dy, bx, by }) => {
      const push = (16 + 30 * Math.exp(-far / 420)) / Math.max(60, far);
      return { el, away: `translate(${dx * push + bx * 0.035}px, ${dy * push + by * 0.035}px) scale(0.965)` };
    });
}
const REST = "translate(0px, 0px) scale(1)";
const drift = (list, home) =>
  list.map(({ el, away }) =>
    el.animate(home ? [{ transform: away }, { transform: REST }] : [{ transform: REST }, { transform: away }], {
      duration: home ? 640 : 720,
      easing: "cubic-bezier(0.22, 0.8, 0.3, 1)",
      fill: home ? "backwards" : "forwards",
      composite: "add",
    })
  );

/* ---------- The flight ---------- */

function makeCard(layer, src) {
  const el = document.createElement("div");
  el.className = "flight__card";
  const shadow = el.appendChild(document.createElement("i"));
  shadow.className = "flight__shadow";
  const picture = (from) => Object.assign(new Image(), { alt: "", decoding: "sync", draggable: false, src: from });
  const first = el.appendChild(picture(src));
  layer.append(el);
  let [w, h] = [0, 0];
  return {
    el,
    src: first.src,
    /** Width by height, or 0 while the file has not said so. */
    ratio: () => first.naturalWidth / first.naturalHeight || 0,
    /** Laid out at the size it will have when it is largest, so it is painted once and stays sharp. */
    size(width, height) {
      if (Math.abs(width - w) < 1 && Math.abs(height - h) < 1) return;
      [w, h] = [Math.round(width), Math.round(height)];
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
    },
    /** The large file goes on top of the small one as soon as it can be painted. */
    sharpen(large) {
      if (large === first.src) return;
      const big = picture(large);
      big.decode().then(
        () => el.append(big),
        () => {}
      );
    },
    put(corners, opacity, shade) {
      el.style.transform = laidOn(corners, w, h);
      el.style.opacity = opacity;
      shadow.style.opacity = shade;
    },
  };
}

function createFlight(id, button, img) {
  const layer = document.createElement("div");
  layer.className = "flight";
  layer.popover = "manual";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);
  layer.showPopover();
  const pins = img && follow(img);
  const flight = { id, button, img, layer, k: 0, lift: 0, wall: pins && poseOf(pins.corners()), stage: null, art: null, one: null, two: null, moved: [] };
  let frame = 0;
  let step = 0;
  airborne.add(flight);

  Object.assign(flight, {
    draw() {
      const { k, lift, art, one, two } = flight;
      if (pins) flight.wall = poseOf(pins.corners());
      if (art?.isConnected) flight.stage = poseIn(art.getBoundingClientRect());
      const { wall, stage } = flight;
      const up = lift * (1 - k);
      const from = { ...wall, y: wall.y - 7 * up, w: wall.w * (1 + 0.045 * up), h: wall.h * (1 + 0.045 * up) };
      const shade = clamp(Math.max(up, Math.sin(Math.PI * k) * 1.5));
      if (!stage) one.put(plain(from).map((p, i) => [p[0] + from.rest[i][0], p[1] + from.rest[i][1]]), 1, shade);
      else if (!two) one.put(between(from, stage, k), 1, shade);
      else {
        // Two different pictures: each keeps its own shape, and one gives way to the other half way.
        two.put(between(fit(from, stage.w / stage.h), stage, k), soft(0.08, 0.42, k), shade);
        one.put(between(from, fit(stage, one.ratio() || wall.w / wall.h), k), 1 - soft(0.4, 0.78, k), shade);
      }
    },
    /** Runs `paint` from 0 to 1. A late frame makes the flight longer instead of making it jump. */
    run(time, paint, done) {
      cancelAnimationFrame(frame);
      let t = 0;
      let last = 0;
      const turn = ++step;
      const tick = (now) => {
        t = Math.min(1, t + (last ? Math.min(34, now - last) : 0) / time);
        last = now;
        paint(t);
        flight.draw();
        if (turn !== step) return;
        if (t < 1) frame = requestAnimationFrame(tick);
        else done?.();
      };
      paint(0);
      flight.draw();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      step += 1;
      cancelAnimationFrame(frame);
    },
    /** Above a dialog that was opened after it. */
    raise() {
      layer.hidePopover();
      layer.showPopover();
    },
    hide: () => img && (img.style.visibility = "hidden"),
    /** The wall is as it was. */
    restore() {
      if (img) img.style.visibility = "";
      pins?.stop();
      flight.moved.forEach((a) => a.cancel());
      flight.moved = [];
    },
    /** The real picture is in its place. The copy fades off it, so nobody sees the two being exchanged. */
    end(slowly = true) {
      flight.stop();
      flight.restore();
      clearTimeout(flight.patience);
      airborne.delete(flight);
      if (coming === flight) coming = null;
      const gone = () => layer.remove();
      if (slowly) layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: "ease-in", fill: "forwards" }).finished.then(gone, gone);
      else gone();
    },
  });
  return flight;
}

export function takeOff(button, id) {
  if (!canFly()) return;
  opener = { button, id };
  if (coming?.id === id) return; // the second half of a double click
  coming?.end(false);
  const found = pictureOf(button);
  if (!found) return;
  // It is still on its way home: catch it in the air.
  let flight = [...airborne].find((f) => f.img === found.img);
  if (flight) {
    flight.stop();
    flight.moved.forEach((a) => a.cancel());
    flight.id = id;
  } else {
    flight = createFlight(id, button, found.img);
    flight.one = makeCard(flight.layer, found.img.currentSrc || found.img.src);
    flight.one.size(flight.wall.w, flight.wall.h);
    if (!/-(p|s)\d+\.webp$/.test(found.img.src)) flight.one.sharpen(found.img.src);
  }
  coming = flight;
  flight.hide();
  flight.moved = drift(neighbours(button));
  const [k, lift] = [flight.k, flight.lift];
  flight.run(190, (t) => {
    flight.lift = mix(lift, 1, 1 - (1 - t) ** 3);
    flight.k = k;
  });
  // The viewer did not come, or was called off before it was there: hang the picture up again.
  const putBack = () => coming === flight && !flight.art && home(flight);
  flight.patience = setTimeout(putBack, PATIENCE);
  addEventListener("popstate", () => setTimeout(putBack, 60), { once: true });
}

/** Whether a picture is in the air for this design, and how dark the page has become while it waited. */
export function expecting(id) {
  if (coming?.id !== id) return null;
  const veil = document.querySelector(".fetching");
  return { dark: veil ? Number(getComputedStyle(veil).opacity) : 0 };
}

const VELVET = "cubic-bezier(0.22, 1, 0.36, 1)";
const words = (dialog) => [...dialog.querySelectorAll(".viewer__bar, .viewer__panel > *, .viewer__dock")];

export function moveIn({ id, art, dialog }) {
  const flight = coming;
  if (!flight || flight.id !== id) return false;
  flight.raise();
  if (flight.art === art) return true;
  clearTimeout(flight.patience);
  const target = art.querySelector("img");
  flight.art = art;
  flight.stage = poseIn(art.getBoundingClientRect());
  const { stage, one } = flight;
  if (target && target.src === flight.img.src) {
    flight.two?.el.remove();
    flight.two = null;
    one.size(stage.w, stage.h);
  } else if (target) {
    // The wall shows a page of it, the viewer its main board. The board is under way behind the page.
    if (flight.two?.src !== target.src) {
      flight.two?.el.remove();
      flight.two = makeCard(flight.layer, target.src);
      flight.two.el.style.background = art.style.background;
      flight.two.el.style.backgroundSize = "100% 100%";
      one.el.before(flight.two.el);
    }
    flight.two.size(stage.w, stage.h);
    const room = fit(stage, one.ratio() || flight.wall.w / flight.wall.h);
    one.size(room.w, room.h);
  }
  art.style.opacity = "0";
  cut("open");
  playZoomIn();
  words(dialog).forEach((el, i) =>
    el.animate([{ opacity: 0, transform: "translate3d(22px, 0, 0)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: 340 + i * 65, easing: VELVET, fill: "backwards" })
  );
  const from = flight.k;
  flight.run(
    IN * mix(0.5, 1, 1 - from),
    (t) => (flight.k = mix(from, 1, glide(t))),
    () => {
      // The real picture has the large file to unpack. It takes over when it can be painted, and not before.
      const sharp = Promise.race([target?.decode().catch(() => {}), new Promise((go) => setTimeout(go, 900))]);
      sharp.then(() => coming === flight && arrive());
    }
  );
  return true;
}

export function arrive(slowly = true) {
  const flight = coming;
  if (!flight?.art) return;
  flight.art.style.opacity = "";
  flight.k = 1;
  flight.draw();
  flight.end(slowly);
}

/** From wherever it is in the air, back to the wall. */
function home(flight) {
  if (coming === flight) coming = null;
  clearTimeout(flight.patience);
  flight.art = null;
  const [k, lift] = [flight.k, flight.lift];
  flight.moved.forEach((a) => a.cancel());
  flight.moved = drift(neighbours(flight.button), true);
  flight.hide();
  flight.run(
    Math.max(220, HOME * Math.max(k, 0.3)),
    (t) => {
      const way = glide(t);
      flight.k = k * (1 - way);
      flight.lift = lift * (1 - way);
    },
    () => flight.end()
  );
}

/** The viewer as it stood there, without life in it. It takes the place of the real one and fades. */
function shadeOf(dialog) {
  const still = dialog.cloneNode(true);
  const opacity = getComputedStyle(dialog).opacity;
  still.inert = true;
  still.removeAttribute("aria-labelledby");
  still.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  still.querySelectorAll("img").forEach((img) => (img.decoding = "sync"));
  const art = still.querySelector(".viewer__art");
  if (art) art.style.visibility = "hidden";
  const now = words(dialog).map((el) => getComputedStyle(el).opacity);
  words(still).forEach((el, i) => (el.style.opacity = now[i]));
  const rolled = [dialog.scrollTop, dialog.querySelector(".viewer__panel")?.scrollTop];
  return (layer) => {
    layer.prepend(still);
    still.scrollTop = rolled[0];
    const panel = still.querySelector(".viewer__panel");
    if (panel) panel.scrollTop = rolled[1];
    words(still).forEach((el) => el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: 190, easing: "ease-out", fill: "forwards" }));
    const fade = still.animate([{ opacity }, { opacity: 0 }], { duration: 470, easing: "cubic-bezier(0.4, 0, 0.5, 1)", fill: "forwards" });
    fade.finished.then(() => still.remove(), () => {});
  };
}

export function moveOut({ id, art, dialog }) {
  if (!canFly() || !dialog.open) return;
  const box = art.getBoundingClientRect();
  const picture = art.querySelector("img");
  // Closed before the large file was there: the small one that stands behind it will do.
  const small = /url\("(.+?)"\)/.exec(art.style.backgroundImage)?.[1];
  const source = picture?.complete && picture.naturalWidth ? picture.currentSrc : small;
  const large = picture?.src;
  const lay = shadeOf(dialog);
  queueMicrotask(() => {
    // In development React takes every component out once and puts it back, to see whether it minds.
    if (dialog.isConnected && dialog.open) return;
    cut("close");
    playZoomOut();
    if (coming?.art === art) {
      const flight = coming;
      flight.raise();
      lay(flight.layer);
      home(flight);
      return;
    }
    const seen = box.width && onScreen(plain(poseIn(box))) > 0.2;
    const place = seen && source ? homeOf(id) : null;
    const flight = createFlight(id, place?.button, place?.img);
    lay(flight.layer);
    flight.stage = poseIn(box);
    flight.k = 1;
    if (!place) {
      // Nowhere to go back to: a step away from the eye, and out.
      flight.one = source && makeCard(flight.layer, source);
      flight.one?.size(box.width, box.height);
      flight.draw = () => {
        const { k, stage } = flight;
        flight.one?.put(plain({ ...stage, w: stage.w * mix(0.9, 1, k), h: stage.h * mix(0.9, 1, k) }), k, 0);
      };
      flight.run(
        380,
        (t) => (flight.k = 1 - t * t * (3 - 2 * t)),
        () => flight.end(false)
      );
      return;
    }
    const same = place.img.src === large;
    flight.one = makeCard(flight.layer, same ? source : place.img.currentSrc || place.img.src);
    if (same) flight.one.size(box.width, box.height);
    else {
      const room = fit(flight.stage, flight.one.ratio() || flight.wall.w / flight.wall.h);
      flight.one.size(room.w, room.h);
      flight.two = makeCard(flight.layer, source);
      flight.two.size(box.width, box.height);
      flight.one.el.before(flight.two.el);
    }
    home(flight);
  });
}
