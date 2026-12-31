import { onProcessor } from "../../hooks/usePerformanceTier";
import { useEffect, useRef } from "react";
import { asset } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { onCut } from "../../stage/cut";
import { clamp, whenIdle } from "./craft";
import { layStations, whereAt } from "./signature/stations";
import "./Signature.css";

/** What tools/render3d/scenes/loupe.js photographed: a grid of angles, and where the middle of the glass is in a cell. */
const CELL = [300, 330];
const YAWS = 11;
const PITCHES = 5;
const YAW_STEP = 12;
const PITCH_STEP = 15;
const RING = 190; // the ring is this wide in a cell
const GLASS = 0.735; // and the glass is this much of the ring
const EDGE = 0.148; // how thick the ring is, against how wide

const DEG = Math.PI / 180;
/** How wide a thick ring looks from the side. */
const breadth = (angle) => Math.abs(Math.cos(angle * DEG)) + EDGE * Math.abs(Math.sin(angle * DEG));

/** Draws any angle out of the photographs around it. Each of them is first brought to the width the ring has at that angle, so nothing ghosts. */
function makeView(picture) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = CELL;
  canvas.className = "sig__view";
  const cast = document.createElement("canvas");
  [cast.width, cast.height] = CELL.map((v) => v / 6);
  cast.className = "sig__cast";
  const ctx = canvas.getContext("2d");
  const shade = cast.getContext("2d");
  const w = picture.width / YAWS;
  const h = picture.height / PITCHES;
  let drawn = "";
  const turnTo = (yaw, pitch) => {
    // From behind it looks as it does from the front, so half a turn is a whole one.
    const turn = Math.round((((((yaw + 90) % 180) + 180) % 180) - 90) * 4) / 4;
    const nod = Math.round(clamp(pitch, -34, 34) * 4) / 4;
    const key = `${turn},${nod}`;
    if (key === drawn) return;
    drawn = key;
    const col = clamp(turn / YAW_STEP + (YAWS - 1) / 2, 0, YAWS - 1);
    const row = clamp(nod / PITCH_STEP + (PITCHES - 1) / 2, 0, PITCHES - 1);
    ctx.clearRect(0, 0, ...CELL);
    ctx.globalCompositeOperation = "lighter";
    for (const c of new Set([Math.floor(col), Math.ceil(col)]))
      for (const r of new Set([Math.floor(row), Math.ceil(row)])) {
        const share = (1 - Math.abs(col - c)) * (1 - Math.abs(row - r));
        if (share < 0.02) continue;
        const wide = breadth(turn) / breadth((c - (YAWS - 1) / 2) * YAW_STEP);
        const tall = breadth(nod) / breadth((r - (PITCHES - 1) / 2) * PITCH_STEP);
        ctx.globalAlpha = share;
        ctx.drawImage(picture, c * w, r * h, w, h, 150 * (1 - wide), 101.4 * (1 - tall), CELL[0] * wide, CELL[1] * tall);
      }
    // Its shadow is the same outline, six times smaller: blown up again it comes out soft.
    shade.globalCompositeOperation = "copy";
    shade.drawImage(canvas, 0, 0, cast.width, cast.height);
    shade.globalCompositeOperation = "source-in";
    shade.fillStyle = "#0b0703";
    shade.fillRect(0, 0, cast.width, cast.height);
  };
  return { canvas, cast, turnTo };
}

/** Boxes inside the acts that lie under the letters and stay on the screen while the act goes by. */
const SLOTS = {
  name: { host: ".opening__lockup", before: ".opening__name" },
  about: { host: "#about", pane: true },
  work: { host: "#work", pane: true },
  lab: { host: "#lab", pane: true },
  desk: { host: ".ep__frame" },
};
function makeSlots() {
  const made = new Map();
  return {
    get(name) {
      if (made.get(name)?.root.isConnected) return made.get(name);
      const { host, before, pane } = SLOTS[name];
      const act = document.querySelector(host);
      if (!act) return null;
      const root = document.createElement("div");
      root.className = `sig-slot sig-slot--${name}`;
      root.setAttribute("aria-hidden", "true");
      const inner = pane ? root.appendChild(document.createElement("div")) : root;
      if (pane) inner.className = "sig-slot__pane";
      const mark = before && act.querySelector(before);
      act.insertBefore(root, mark?.parentNode === act ? mark : null);
      const slot = { root, inner, pane, pinned: false, left: 0, top: 0, height: 0 };
      made.set(name, slot);
      this.measure();
      return slot;
    },
    measure() {
      for (const slot of made.values()) {
        const r = slot.root.getBoundingClientRect();
        slot.pinned = slot.root.closest(".opening") && getComputedStyle(slot.root.closest(".opening")).position === "sticky";
        slot.left = r.left;
        slot.top = r.top + (slot.pinned ? 0 : scrollY);
        slot.height = r.height;
      }
    },
    /** Where the inner corner of the slot is on the screen. */
    corner(slot, vh) {
      if (slot.pinned) return [slot.left, slot.top];
      const top = slot.top - scrollY;
      if (!slot.pane) return [slot.left, top];
      return [slot.left, Math.max(top, Math.min(0, top + slot.height - vh))];
    },
    clear: () => made.forEach(({ root }) => root.remove()),
  };
}

/** One by one: the short form of `font` is empty as soon as a width like 82% is in it. */
const LETTERS = ["font-family", "font-size", "font-weight", "font-stretch", "line-height", "letter-spacing", "word-spacing", "text-transform", "text-align", "text-wrap", "white-space", "color"];
/** The letters under the glass, larger. A copy of the heading that is cut round and follows the loupe. */
function makeReader({ read, ground, power }) {
  const disc = document.createElement("div");
  disc.className = "sig__glass";
  disc.style.background = ground;
  const copy = document.createElement("div");
  copy.append(...[...read.cloneNode(true).childNodes]);
  copy.querySelectorAll("[id], [data-reveal]").forEach((el) => {
    el.removeAttribute("id");
    el.removeAttribute("data-reveal");
  });
  const css = getComputedStyle(read);
  for (const key of LETTERS) copy.style.setProperty(key, css.getPropertyValue(key));
  copy.style.width = `${read.offsetWidth}px`;
  disc.append(copy);
  const home = read.getBoundingClientRect();
  const [left, top] = [home.left, home.top + scrollY];
  return {
    disc,
    follow(x, y, r, yaw, pitch, opacity) {
      disc.style.width = disc.style.height = `${(r * 2).toFixed(1)}px`;
      disc.style.transform = `translate3d(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px, 0) scale(${breadth(yaw).toFixed(3)}, ${breadth(pitch).toFixed(3)})`;
      disc.style.opacity = opacity.toFixed(2);
      copy.style.transform = `translate(${(r - (x - left) * power).toFixed(1)}px, ${(r - (y - top + scrollY) * power).toFixed(1)}px) scale(${power})`;
    },
  };
}

const ease = (t) => 1 - (1 - t) ** 3;
/** What a cut does to it, from the first moment (0) to the last (1). */
const CUTS = {
  open: { ms: 620, at: (t) => ({ grow: 1 + 2.1 * t * t, fade: 1 - clamp((t - 0.45) / 0.5), turn: 150 * t * t, pull: 0.45 * t * t }) },
  close: { ms: 760, at: (t) => ({ grow: 1 + 1.9 * (1 - ease(t)), fade: clamp(t * 2.4), turn: -170 * (1 - ease(t)), pull: 0.4 * (1 - ease(t)) }) },
  wipe: { ms: 1000, at: (t) => ({ grow: 1 + 0.34 * Math.sin(Math.PI * t), fade: 1, turn: 360 * (t * t * (3 - 2 * t)), pull: 0 }) },
};
const STILL = { grow: 1, fade: 1, turn: 0, pull: 0 };

/** The loupe on its way. It has one clock, which stops a few seconds after the last thing that moved. */
function travel(home, picture) {
  const view = makeView(picture);
  const thing = document.createElement("div");
  thing.className = "sig__thing";
  thing.append(view.cast, view.canvas);
  home.append(thing);
  const slots = makeSlots();
  const hand = { x: 0, y: 0, to: [0, 0], speed: [0, 0] };
  let path = [];
  let vw = 0;
  let vh = 0;
  let reader = null;
  let readFrom = null;
  let frame = 0;
  let last = 0;
  let place = scrollY;
  let turning = 0;
  let turnSpeed = 0;
  let clock = 0;
  let awake = 0;
  let drift = 0;
  let mouse = null;
  let act = null; // a cut that is running
  let away = false; // it has left through the front, a design is open
  let layer = null;

  const lay = () => {
    vw = document.documentElement.clientWidth;
    vh = document.documentElement.clientHeight;
    path = layStations(vw, vh);
    slots.measure();
    reader?.disc.remove();
    reader = readFrom = null;
    wake();
  };

  const wake = () => {
    awake = performance.now();
    frame ||= requestAnimationFrame(tick);
  };

  function tick(now) {
    frame = 0;
    const step = Math.min(50, last ? now - last : 16.7);
    last = now;
    if (document.hidden || !path.length) return void (last = 0);
    const was = place;
    // It has some weight: it comes after the page. After a jump it is already there.
    place = Math.abs(scrollY - place) > vh * 2.5 ? scrollY : place + (scrollY - place) * (1 - Math.exp(-step / 120));
    if (Math.abs(scrollY - place) < 0.3) place = scrollY;

    // The faster the page goes, the further it swings round, and back again when the page rests.
    const rush = clamp(((place - was) / vh / step) * 1000 * 30, -80, 80);
    turnSpeed += ((rush - turning) * 46 - turnSpeed * 9) * (step / 1000);
    turning += turnSpeed * (step / 1000);

    const pose = whereAt(path, place);
    const cut = act ? Math.min(1, (now - act.since) / act.ms) : 1;
    const flight = act ? act.at(cut) : away ? { ...STILL, fade: 0 } : STILL;
    if (act && cut === 1) {
      away = act.kind === "open";
      act = null;
    }

    // Drifting, for as long as somebody has just been here.
    const idle = now - awake > 3500 || onProcessor() ? 0 : 1;
    drift += (idle - drift) * (1 - Math.exp(-step / 500));
    if (drift < 0.01 && !idle) drift = 0;
    clock += (step / 1000) * (drift > 0 ? 1 : 0);
    // On the desk it hardly stirs, and over a heading it holds its breath.
    const { calm } = pose;

    // It looks where the pointer is, with a little swing.
    if (mouse) hand.to = [clamp((mouse[0] - pose.x) / vw, -1, 1), clamp((mouse[1] - pose.y) / vh, -1, 1)];
    for (const [i, axis] of ["x", "y"].entries()) {
      hand.speed[i] += ((hand.to[i] - hand[axis]) * 58 - hand.speed[i] * 10.5) * (step / 1000);
      hand[axis] += hand.speed[i] * (step / 1000);
    }

    const sway = (rate, from, by) => Math.sin(clock * rate + from) * by * drift;
    const x = pose.x + (hand.x * 20 + sway(0.62, 0, 5)) * calm + (vw / 2 - pose.x) * flight.pull;
    const y = pose.y + (hand.y * 14 + sway(0.84, 1, 6)) * calm + (vh / 2 - pose.y) * flight.pull;
    const yaw = pose.yaw + (hand.x * 38 + sway(0.7, 2, 5) + turning) * calm + flight.turn;
    const pitch = pose.pitch + (hand.y * 24 + sway(0.55, 0, 3)) * calm;
    const roll = pose.roll + (sway(0.47, 4, 1.8) - turning * 0.1) * calm;
    const scale = (pose.size / RING) * flight.grow;
    const alpha = clamp(pose.alpha * flight.fade);
    const reach = 340 * scale;
    const seen = alpha > 0.01 && x > -reach && x < vw + reach && y > -reach && y < vh + reach;

    if (seen) {
      // Behind the letters or above everything. The same canvas moves house, so it never exists twice.
      const slot = pose.slot && act?.kind !== "open" && !away ? slots.get(pose.slot) : null;
      const room = slot?.inner || home;
      if (layer !== room) {
        room.append(thing);
        layer = room;
      }
      const [left, top] = slot ? slots.corner(slot, vh) : [0, 0];
      view.turnTo(yaw, pitch);
      const lift = pose.station.near ? 0.35 : 1;
      thing.style.transform = `translate3d(${(x - left).toFixed(1)}px, ${(y - top).toFixed(1)}px, 0)`;
      view.canvas.style.transform = `rotate(${roll.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      view.cast.style.transform = `translate(${(pose.size * 0.085 * lift).toFixed(1)}px, ${(pose.size * 0.14 * lift).toFixed(1)}px) rotate(${roll.toFixed(2)}deg) scale(${(scale * 1.02).toFixed(3)})`;
      thing.style.opacity = alpha.toFixed(2);

      // Over a heading it really enlarges.
      const { read } = pose.station;
      if (read !== readFrom) {
        reader?.disc.remove();
        readFrom = read;
        reader = read ? makeReader(pose.station) : null;
        if (reader) home.prepend(reader.disc);
      }
      reader?.follow(x, y, (RING * GLASS * scale) / 2, yaw, pitch, act || away ? 0 : pose.held ? 1 : pose.reading * alpha);
    }
    if (thing.hidden === seen) thing.hidden = !seen;
    if (reader && reader.disc.hidden === seen) reader.disc.hidden = !seen;

    const settled =
      place === scrollY && !act && drift === 0 && Math.abs(turning) < 0.05 && Math.abs(turnSpeed) < 0.05 && [0, 1].every((i) => Math.abs(hand.speed[i]) < 0.001) && Math.abs(hand.to[0] - hand.x) < 0.001;
    // Out of sight there is nothing to drift.
    if (!settled && (seen || place !== scrollY || act || Math.abs(turnSpeed) > 0.5)) frame = requestAnimationFrame(tick);
    else last = 0;
  }

  const over = new AbortController();
  const { signal } = over;
  addEventListener("scroll", wake, { passive: true, signal });
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mouse = [e.clientX, e.clientY];
    wake();
  }, { passive: true, signal });
  document.documentElement.addEventListener("pointerleave", () => {
    mouse = null;
    hand.to = [0, 0];
    wake();
  }, { signal });
  document.addEventListener("visibilitychange", wake, { signal });

  const play = (kind) => {
    if (!CUTS[kind] || (kind === "open" && away) || (kind === "close" && !away)) return;
    act = { kind, since: performance.now(), ...CUTS[kind] };
    if (kind === "close") away = false;
    wake();
  };
  const deaf = onCut(play);
  // A window covers it. It is gone by then, or goes now, and it comes back when the last window closes.
  const windows = new MutationObserver(() => {
    const open = document.documentElement.classList.contains("modal-open");
    if (open && !away && act?.kind !== "open") play("open");
    if (!open && (away || act?.kind === "open")) {
      away = true;
      act = null;
      play("close");
    }
  });
  windows.observe(document.documentElement, { attributeFilter: ["class"] });

  let queued = 0;
  const page = new ResizeObserver(() => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(lay);
  });
  page.observe(document.body);
  addEventListener("resize", lay, { passive: true, signal });
  lay();

  return () => {
    over.abort();
    deaf();
    windows.disconnect();
    page.disconnect();
    cancelAnimationFrame(queued);
    cancelAnimationFrame(frame);
    reader?.disc.remove();
    thing.remove();
    slots.clear();
  };
}

/** For whoever asked for a calm page: it lies in three places, and nothing moves. */
function rest(picture) {
  const slots = makeSlots();
  const put = () => {
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const path = layStations(vw, vh);
    for (const name of ["about", "lab", "desk"]) {
      const station = path.find((s) => s.slot === name && s.page) || path.find((s) => s.slot === name);
      const slot = station && slots.get(name);
      if (!slot) continue;
      const mid = Number.isFinite(station.to) ? (station.from + station.to) / 2 : station.from;
      const pose = whereAt(path, mid);
      if (!slot.view) {
        slot.view = makeView(picture);
        slot.thing = document.createElement("div");
        slot.thing.className = "sig__thing";
        slot.thing.append(slot.view.cast, slot.view.canvas);
        slot.root.append(slot.thing);
      }
      const scale = pose.size / RING;
      slot.view.turnTo(pose.yaw, pose.pitch);
      slot.thing.style.transform = `translate(${(pose.x - slot.left).toFixed(1)}px, ${(pose.y + mid - slot.top).toFixed(1)}px)`;
      slot.view.canvas.style.transform = slot.view.cast.style.transform = `rotate(${pose.roll}deg) scale(${scale})`;
    }
  };
  let queued = 0;
  const page = new ResizeObserver(() => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => [slots.measure(), put()]);
  });
  page.observe(document.body);
  return () => {
    page.disconnect();
    cancelAnimationFrame(queued);
    slots.clear();
  };
}

/**
 * The front element of the hero lens, taken out and given a handle: the tester's second look. It goes through the whole
 * film with the visitor, sometimes in front of the type, sometimes behind it.
 */
export function Signature() {
  const { lang, tier } = useStage();
  const home = useRef(null);
  const { reduceMotion } = tier;

  useEffect(() => {
    let stop = () => {};
    let live = true;
    // Asked for once the first screen has settled. It is not on that screen.
    const forget = whenIdle(async () => {
      try {
        const get = async (sheet) => {
          const answer = await fetch(asset(`portfolio/stage/${sheet}.webp`));
          return answer.ok && createImageBitmap(await answer.blob());
        };
        // Phones take the small sheet. The large one does as well when the small one is not there.
        const small = innerWidth < 768 || navigator.connection?.saveData;
        const picture = (small && (await get("loupe-s").catch(() => null))) || (await get("loupe"));
        if (!picture || !live) return;
        stop = reduceMotion ? rest(picture) : travel(home.current, picture);
      } catch {
        // Without its pictures the page is complete all the same.
      }
    }, 2500);
    return () => {
      live = false;
      forget();
      stop();
    };
  }, [lang, reduceMotion]);

  return <div ref={home} className="sig" aria-hidden="true" />;
}
