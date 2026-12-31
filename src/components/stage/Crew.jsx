import { useEffect, useRef } from "react";
import { asset } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { scrub, span } from "../../stage/scrub";
import { reducedMotion } from "./craft";
import "./Crew.css";

/**
 * Miniature workers out of a model railway, 1:87, who keep the page in repair. Every figure was photographed in
 * tools/render3d (scenes/crew*.js): twelve frames of work, four of looking up and waving, and for some eight of a walk.
 * They stand on real edges: the top of a letter, the line a word stands on, the edge of a card.
 *
 *   <Crew at="entrance" />      `at` is a key of PLACES. The list there says who works where.
 */

/** A metre of their world on a sheet, how high the ground lies above its lower edge, and the length of a double step. */
const UNIT = 88;
const GROUND = 23;
const STRIDE = 0.96;
const COLS = 8;

const run = (from, to, each = 1) => Array.from({ length: (to - from + 1) * each }, (_, i) => from + Math.floor(i / each));
const hold = (frame, n) => Array(n).fill(frame);

/** foot: where the feet are on the sheet, from the left. loop: the frames of work, twelve a second, with the pauses a person makes. */
const SHEETS = {
  hammer: { w: 200, h: 220, rows: 2, foot: 100, loop: [...run(0, 11), ...hold(0, 3)] },
  spanner: { w: 200, h: 220, rows: 2, foot: 116, loop: [...run(0, 11), ...hold(0, 2), ...run(0, 11), ...hold(0, 8)] },
  level: { w: 200, h: 220, rows: 2, foot: 89, loop: [...hold(0, 18), 5, 6, 7, 8, 9, 10, 9, 8, 9, 10, 9, 8, 11] },
  paint: { w: 200, h: 304, rows: 2, foot: 88, loop: run(0, 11, 2) },
  polish: { w: 200, h: 220, rows: 3, foot: 100, loop: [...run(0, 11), ...run(0, 11), ...run(0, 11), ...hold(0, 7)] },
  rope: { w: 200, h: 220, rows: 3, foot: 96, loop: [...run(0, 3, 2), ...run(4, 7), ...run(4, 7), ...run(8, 11, 2)] },
  wire: { w: 200, h: 220, rows: 3, foot: 100, loop: [...run(0, 11), ...run(0, 11), ...hold(0, 6)] },
};
const WAVE = [12, 13, 13, 14, 14, 13, 13, 14, 14, 15, 12];

/* ---------- One clock for all of them ---------- */

const awake = new Set();
let clock = 0;
/** Twelve pictures a second, as in stop motion. Nobody moves in a hidden tab or behind an open sheet. */
function beat() {
  if (document.hidden || document.querySelector("dialog[open]")) return;
  awake.forEach((crew) => crew.tick());
}
function wake(crew) {
  awake.add(crew);
  clock ||= setInterval(beat, 1000 / 12);
}
function rest(crew) {
  awake.delete(crew);
  if (awake.size) return;
  clearInterval(clock);
  clock = 0;
}

/* ---------- Where the edges are ---------- */

let pen;
/** The letters of an element: their size, and how far they reach above the line they stand on. */
function lettersOf(el) {
  const css = getComputedStyle(el);
  const size = Number.parseFloat(css.fontSize);
  pen ||= document.createElement("canvas").getContext("2d");
  pen.font = `${css.fontWeight} ${size}px ${css.fontFamily}`;
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText("H");
  const leading = Number.parseFloat(css.lineHeight) || size * 1.2;
  return {
    size,
    leading,
    /** From the top of a line box to the line the letters stand on. */
    line: (leading - up - down) / 2 + up,
    tall: (text) => pen.measureText(text).actualBoundingBoxAscent,
  };
}

const place = (el) => {
  let x = 0;
  let y = 0;
  for (let e = el; e; e = e.offsetParent) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y };
};
/** An element's own box in the co-ordinates of the crew. Transforms do not count, so nothing has to stand still for it. */
function boxOf(el, crew) {
  const a = place(el);
  const b = place(crew.offsetParent || document.body);
  return { x: a.x - b.x, y: a.y - b.y, w: el.offsetWidth, h: el.offsetHeight };
}
/** The lines of a text: left and right edge, from the left edge of its element. */
function linesOf(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const { left } = el.getBoundingClientRect();
  const lines = [];
  for (const r of range.getClientRects()) {
    const last = lines.at(-1);
    if (last && Math.abs(last.top - r.top) < r.height * 0.4) {
      last.left = Math.min(last.left, r.left - left);
      last.right = Math.max(last.right, r.right - left);
    } else if (r.width > 1) lines.push({ top: r.top, left: r.left - left, right: r.right - left });
  }
  return lines;
}

const degrees = (el) => Number.parseFloat(getComputedStyle(el).rotate) || 0;

/* ---------- Who works where ---------- */

/**
 *   on      the element they stand on
 *   men     job, walk (metres he comes from the left), at(edge) => { x, y, k } where his feet go, or null for nobody here
 *   line    a rope or a wire that the page draws from his hands: (edge, men) => points
 */
const PLACES = {
  // The electrician joins the two leaves of the folio.
  journey: {
    on: ".parallel-folio",
    men: [
      {
        job: "wire",
        walk: 2.8,
        // On a tablet the headline hangs low over the folio, so he pulls from the free corner beside it.
        at: ({ box, phone }) => ({
          x: box.x + (phone ? box.w * 0.38 : box.w < 1000 ? box.w * 0.075 : box.w * 0.5 - Math.max(88, box.w * 0.082)),
          y: box.y + 1,
          k: phone ? 0.4 : box.w < 1000 ? 0.44 : 0.5,
        }),
      },
    ],
    end: ({ box, phone }) => ({ x: phone ? box.x + box.w * 0.72 : box.x + box.w * 0.5 + Math.max(54, box.w * 0.056), y: box.y - 7 }),
  },
  // The last word: one keeps it black, one drives its first letter home.
  craft: {
    on: ".craft-say__ink--last",
    men: [
      { job: "paint", at: ({ box, type, gu, phone }) => ({ x: box.x + box.w * (gu ? 0.66 : 0.785), y: box.y + type.line, k: phone ? 0.27 : Math.min(0.56, type.size / 960) }) },
      { job: "hammer", at: ({ box, type, gu, phone }) => (phone ? null : { x: box.x + type.size * (gu ? 0.45 : 0.12), y: box.y + type.line - type.tall(gu ? "પ" : "x") * (gu ? 0.985 : 1), k: Math.min(0.44, type.size / 1180) }) },
    ],
  },
  // The sign has slipped off its right-hand nail.
  entrance: {
    on: ".entrance__sign",
    tilts: true,
    men: [
      { job: "paint", at: ({ type, gu, phone }) => ({ x: type.size * (gu ? 1.99 : 1.09), y: type.line, k: phone ? 0.27 : Math.min(0.5, type.size / 560) }) },
      { job: "rope", walk: 1.5, at: ({ box, type, gu, phone }) => (phone ? null : { x: box.w - type.size * (gu ? 0.62 : 0.94), y: type.line - type.tall(gu ? "ર" : "L"), k: Math.min(0.46, type.size / 620) }) },
      { job: "hammer", at: ({ box, type, gu, phone }) => (phone ? null : { x: box.w - type.size * (gu ? 0.88 : 0.5), y: type.line - type.tall(gu ? "પ" : "L"), k: Math.min(0.46, type.size / 620) }) },
    ],
  },
  // Is the headline level?
  process: {
    on: ".process__open h2",
    men: [
      {
        job: "level",
        at: ({ box, type, gu, phone, lines }) => ({ x: box.x + lines[0].left + (lines[0].right - lines[0].left) * (gu ? 0.6 : 0.62), y: box.y + type.line - type.tall(gu ? "ર" : "N"), k: phone ? 0.42 : 0.5 }),
      },
    ],
  },
  // One wipes the screen, one tightens the stand.
  lab: {
    on: ".monitor",
    men: [
      { job: "polish", walk: 2.2, at: ({ box, phone }) => ({ x: box.x + box.w * 0.17, y: box.y + box.w * 0.742, k: phone ? 0.34 : 0.52 }) },
      { job: "spanner", at: ({ box, phone }) => ({ x: box.x + box.w * 0.612 + (phone ? 17 : 27), y: box.y + box.w * 0.742, k: phone ? 0.34 : 0.52 }) },
    ],
  },
  // The full stop is his scaffold. He is there once the last word stands.
  epilogue: {
    on: ".ep__line",
    waits: true,
    men: [
      {
        job: "spanner",
        at: ({ end, type, gu, phone }) => ({ x: end.x + end.w - type.size * (gu ? 0.13 : 0.088), y: end.y + type.line - type.size * (gu ? 0.12 : 0.105), k: phone ? 0.34 : Math.min(0.56, type.size / 300) }),
      },
    ],
  },
};

/** Where the rope leaves his front hand, and the wire his fingers: pixels from the middle of the sheet and above the ground. */
const HANDS = {
  rope: [22, 18, 9, 1, -3, -1, -3, -1, -3, 1, 9, 18].map((x) => [x, 95]),
  ropeWalk: [26, 89],
  wire: [54, 87],
  wireWalk: [57, 88],
};

function setUp(root, plan, { gu, phone, calm }) {
  const target = root.parentElement?.closest(".act, section, header")?.querySelector(plan.on) || document.querySelector(plan.on);
  if (!target) return undefined;
  const els = [...root.querySelectorAll(".crew__man")];
  const path = root.querySelector(".crew__line");
  const knot = root.querySelector(".crew__knot");
  const crew = { men: [], tick, greet };
  let edge = null;
  let slope = 0;
  let at = calm ? 1 : 0;
  let stop = null;
  let count = 0;

  els.forEach((el, i) => crew.men.push({ ...plan.men[i], el, picture: el.firstElementChild, sheet: SHEETS[plan.men[i].job], frame: -1, wave: -1, beat: i * 5, x: 0, y: 0, k: 0.5 }));

  const show = (man, frame) => {
    if (frame === man.frame) return;
    man.frame = frame;
    const { w, h } = man.sheet;
    man.picture.style.backgroundPosition = `${-(frame % COLS) * w * man.k}px ${-Math.floor(frame / COLS) * h * man.k}px`;
  };

  /** Everybody to their edge. Also hangs the line in its two ends. */
  function arrange() {
    const type = lettersOf(target);
    edge = { box: boxOf(target, root), end: boxOf(target.lastElementChild || target, root), type, gu, phone, lines: linesOf(target) };
    if (!edge.box.w || !edge.lines.length) return; // not laid out yet
    if (plan.tilts) {
      Object.assign(root.style, { left: `${edge.box.x}px`, top: `${edge.box.y}px`, fontSize: `${type.size}px` });
      const level = root.parentElement.querySelector(".entrance__level");
      const nail = level ? boxOf(level, root) : { x: edge.box.x, y: edge.box.y, w: edge.box.w };
      edge.nail = { x: nail.x + nail.w - edge.box.x, y: nail.y - edge.box.y };
      slope = degrees(target);
      root.style.setProperty("--sign", `${target.offsetHeight}px`);
    }
    for (const man of crew.men) {
      const spot = man.at(edge);
      man.el.hidden = !spot;
      if (!spot) continue;
      const { w, h, rows, foot } = man.sheet;
      Object.assign(man, { k: 0.5 }, spot);
      Object.assign(man.el.style, { width: `${w * man.k}px`, height: `${h * man.k}px`, left: `${Math.round(man.x - foot * man.k)}px`, top: `${Math.round(man.y - (h - GROUND) * man.k)}px` });
      man.picture.style.backgroundSize = `${COLS * w * man.k}px ${rows * h * man.k}px`;
      const { frame } = man;
      man.frame = -1;
      show(man, Math.max(0, frame));
    }
    walk(at);
  }

  /** The scroll brings them in. Their feet are where the ground has gone by, so nobody slides. */
  function walk(next) {
    at = next;
    for (const man of crew.men) {
      if (!man.walk || man.el.hidden) continue;
      const left = (1 - span(at, 0, 1, false)) * man.walk;
      man.away = left > 0.01;
      man.el.style.transform = left ? `translate3d(${-Math.round(left * UNIT * man.k)}px, 0, 0)` : "";
      if (man.away) show(man, 16 + ((Math.floor((-left / STRIDE) * 8) % 8) + 8) % 8);
      else if (man.frame >= 16) show(man, 0);
    }
    if (plan.waits) root.toggleAttribute("data-out", at < 0.08);
    // The rope is made fast once the sign has nearly stood up; before that its end would miss the nail.
    if (plan.tilts) root.toggleAttribute("data-loose", at < 0.55);
    drawLine();
  }

  function tick() {
    count += 1;
    for (const man of crew.men) {
      if (man.el.hidden || man.away) continue;
      if (man.wave >= 0) {
        show(man, WAVE[man.wave]);
        man.wave = man.wave + 1 < WAVE.length ? man.wave + 1 : -1;
      } else if (at > 0.55) {
        man.beat += 1;
        show(man, man.sheet.loop[man.beat % man.sheet.loop.length]);
      }
    }
    drawLine();
  }

  function greet(i) {
    const man = crew.men[i];
    if (man && man.wave < 0 && !man.away) man.wave = 0;
  }

  function drawLine() {
    if (!path || !edge) return;
    const man = crew.men.find((m) => m.job === (plan.tilts ? "rope" : "wire"));
    if (man.el.hidden) return void path.setAttribute("d", "");
    const [hx, hy] = plan.tilts ? (man.away ? HANDS.ropeWalk : HANDS.rope[Math.min(11, Math.max(0, man.frame))]) : man.away ? HANDS.wireWalk : HANDS.wire;
    const shift = man.away ? -Math.round((1 - at) * man.walk * UNIT * man.k) : 0;
    const middle = man.sheet.w / 2 - man.sheet.foot;
    const from = { x: man.x + shift + (middle + hx) * man.k, y: man.y - hy * man.k };
    let to;
    let sag;
    if (plan.tilts) {
      // The nail is in the wall and the crew stands on the sign, so its place is turned back by the slope of the sign.
      const origin = 0.03 * edge.type.size;
      const [dx, dy] = [edge.nail.x - origin, edge.nail.y];
      const [cos, sin] = [Math.cos((slope * Math.PI) / 180), Math.sin((slope * Math.PI) / 180)];
      to = { x: origin + dx * cos + dy * sin, y: dy * cos - dx * sin };
      sag = man.away ? 16 : [9, 5, 2, 0, 0, 0, 0, 0, 2, 5, 8, 10][Math.min(11, man.frame)] ?? 8;
    } else {
      to = plan.end(edge);
      sag = 3 + (to.x - from.x) * 0.034 + (man.away ? 4 : Math.sin(count * 0.5) * 1.6);
      knot?.setAttribute("transform", `translate(${to.x.toFixed(1)} ${to.y.toFixed(1)})`);
      if (knot) knot.dataset.live = !man.away && count % 34 < 2 ? "" : "off";
    }
    path.setAttribute("d", `M${from.x.toFixed(1)} ${from.y.toFixed(1)}Q${((from.x + to.x) / 2).toFixed(1)} ${((from.y + to.y) / 2 + sag * 2).toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`);
  }

  const size = new ResizeObserver(arrange);
  size.observe(target);
  if (root.offsetParent) size.observe(root.offsetParent);
  document.fonts.ready.then(arrange);

  // The pictures are asked for one screen ahead.
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      for (const man of crew.men) {
        const picture = new Image();
        picture.src = asset(`portfolio/stage/crew-${man.job}.webp`);
        picture.decode().then(() => {
          man.picture.style.backgroundImage = `url("${picture.src}")`;
          root.dataset.here = "";
        }, () => {});
      }
    },
    { rootMargin: "100% 0px" }
  );
  near.observe(target);

  if (calm) {
    return {
      crew,
      stop() {
        size.disconnect();
        near.disconnect();
      },
    };
  }

  const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? wake(crew) : rest(crew)), { rootMargin: "8% 0px" });
  seen.observe(target);
  // They set out when their edge comes into the picture and are at work when it is a little above the middle.
  const ground = () => (plan.on === ".monitor" ? 0.7 : plan.tilts ? 0.2 : plan.on === ".parallel-folio" ? 0 : 0.5);
  stop = scrub(target, (next) => walk(next), { range: (top, height, screen) => (screen * 0.96 - top - Math.min(height, screen) * ground()) / (screen * 0.4), weight: 60 });

  // Straighten the sign, or knock it loose, and they ride along with the swing.
  let ride = 0;
  let riding = null;
  if (plan.tilts) {
    const follow = () => {
      slope = degrees(target);
      drawLine();
      const swinging = target.getAnimations().some((move) => move.transitionProperty);
      root.style.rotate = swinging ? `${slope}deg` : "";
      if (swinging) ride = requestAnimationFrame(follow);
    };
    riding = new MutationObserver(() => {
      cancelAnimationFrame(ride);
      follow();
    });
    riding.observe(target.closest(".entrance"), { attributes: true, attributeFilter: ["style"] });
  }

  return {
    crew,
    stop() {
      stop?.();
      rest(crew);
      size.disconnect();
      near.disconnect();
      seen.disconnect();
      riding?.disconnect();
      cancelAnimationFrame(ride);
    },
  };
}

export function Crew({ at }) {
  const { lang, tier } = useStage();
  const root = useRef(null);
  const team = useRef(null);
  const plan = PLACES[at];

  useEffect(() => {
    if (!root.current) return undefined;
    team.current = setUp(root.current, plan, { gu: lang === "gu", phone: tier.isMobile, calm: tier.reduceMotion || reducedMotion() });
    return () => {
      team.current?.stop();
      team.current = null;
    };
  }, [plan, lang, tier.isMobile, tier.reduceMotion]);

  if (!plan) return null;
  return (
    <div ref={root} className={`crew crew--${at}`} aria-hidden="true">
      {(plan.end || plan.tilts) && (
        <svg className="crew__string" width="1" height="1">
          <path className="crew__line" />
          {plan.end && (
            <g className="crew__knot">
              <path className="crew__post" d="M-5 8.5h10M-3.2 7h6.4M0 7V1.5" />
              <circle r="2.6" />
              <path className="crew__spark" d="M0-9.5V-5M6.7-6.7 3.6-3.6M-6.7-6.7-3.6-3.6M9.5 0H5M-9.5 0H-5" />
            </g>
          )}
        </svg>
      )}
      {plan.men.map(({ job }, i) => (
        <span key={`${job}${i}`} className="crew__man" data-job={job}>
          <i className="crew__sheet" />
          <b className="crew__reach" onPointerEnter={() => team.current?.crew.greet(i)} onPointerDown={() => team.current?.crew.greet(i)} />
        </span>
      ))}
    </div>
  );
}
