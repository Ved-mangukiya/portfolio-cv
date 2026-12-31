import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { mix, span, useScrub } from "../../../stage/scrub";
import { playPaperSlide, playStampPress, playUnwrap } from "../../../utils/feedbackEngine";
import { clamp } from "../../stage/craft";
import { QAStamp } from "../../stage/QAStamp";
import paper from "./img/five-top.webp";
import back from "./img/five-back.webp";
import tray from "./img/five-tray.webp";
import parcel from "./img/five.webp";
import { place } from "./shapes";
import { ITEMS } from "./ShipItems";
import { drawString } from "./shipString";
import { Address } from "./Shipped";
import "./ShipScene.css";

/** All lengths of the parcel are font units, as in shapes.js: its picture shows x from -60 to 730 and y from -75 to 825. */
const VIEW = { x: -60, y: -75, w: 790, h: 900 };
const TALL = 857 / 790;

/**
 * The wrapping, cut along its creases. Each piece turns around the edge of the 5 it was folded over:
 * `hinge` is that edge. They open one after another, the way they were folded.
 *
 * The bowl is cut into darts. Its two edges, seen from the middle of it, every 8 degrees from -112 on:
 */
const INNER = [108, 106, 105, 105, 105, 106, 107, 107, 108, 107, 106, 105, 104, 103, 103, 103, 103, 104, 104, 104, 104, 103, 102, 101, 100, 100, 100, 102, 103, 105, 107, 109, 110, 111, 111, 111, 110];
const OUTER = [208, 214, 221, 229, 236, 245, 255, 266, 277, 287, 294, 298, 300, 300, 300, 299, 296, 292, 285, 277, 269, 261, 253, 246, 241, 238, 238, 240, 245, 251, 259, 267, 275, 281, 285, 286, 286];
const CENTRE = [325, 474];
const rim = (k, r) => {
  const angle = ((k === 36 ? 180.2 : k * 8 - 112) * Math.PI) / 180;
  return [CENTRE[0] + Math.cos(angle) * r, CENTRE[1] + Math.sin(angle) * r];
};
const DARTS = Array.from({ length: 9 }, (_, n) => {
  const cuts = [0, 1, 2, 3, 4].map((k) => n * 4 + k);
  return {
    poly: [...cuts.map((k) => rim(k, OUTER[k] + 4)), ...cuts.toReversed().map((k) => rim(k, INNER[k] - 4))],
    hinge: [rim(cuts[0], OUTER[cuts[0]]), rim(cuts[4], OUTER[cuts[4]])],
  };
});
const FLAPS = [
  { poly: [[418, 8], [578, 8], [578, 186], [418, 186]], hinge: [[574, 12], [574, 182]] },
  { poly: [[240, 8], [420, 8], [420, 186], [240, 186]], hinge: [[240, 12], [420, 12]] },
  { poly: [[94, 8], [242, 8], [242, 186], [251, 186], [249, 216], [79, 216]], hinge: [[97, 12], [82, 216]] },
  { poly: [[79, 215], [249, 215], [244, 282], [248, 281], [286, 378], [258, 392], [241, 409], [229, 424], [65, 401]], hinge: [[82, 216], [69, 397]] },
  ...DARTS,
].map(({ poly, hinge: [a, b] }, i, all) => {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const box = { x: Math.max(VIEW.x, Math.min(...xs)), y: Math.max(VIEW.y, Math.min(...ys)) };
  box.w = Math.min(VIEW.x + VIEW.w, Math.max(...xs)) - box.x;
  box.h = Math.min(VIEW.y + VIEW.h, Math.max(...ys)) - box.y;
  const share = (v, from, size) => `${(((v - from) / size) * 100).toFixed(2)}%`;
  const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const heart = [xs.reduce((s, v) => s + v, 0) / xs.length, ys.reduce((s, v) => s + v, 0) / ys.length];
  // The axis runs along the hinge, in the direction that lifts the paper towards the eye.
  const [ax, ay] = [b[0] - a[0], b[1] - a[1]];
  const up = ax * (heart[1] - middle[1]) - ay * (heart[0] - middle[0]) > 0 ? 1 : -1;
  const l = Math.hypot(ax, ay);
  return {
    axis: `${((up * ax) / l).toFixed(4)}, ${((up * ay) / l).toFixed(4)}, 0`,
    wait: (i / all.length) * 0.55,
    far: 158 + ((i * 7) % 13),
    style: { ...place(box.x, box.y, box.w, box.h), transformOrigin: `${share(middle[0], box.x, box.w)} ${share(middle[1], box.y, box.h)}` },
    face: {
      clipPath: `polygon(${poly.map(([x, y]) => `${share(x, box.x, box.w)} ${share(y, box.y, box.h)}`).join(", ")})`,
      backgroundSize: `${((VIEW.w / box.w) * 100).toFixed(2)}% ${((VIEW.h / box.h) * 100).toFixed(2)}%`,
      backgroundPosition: `${(((box.x - VIEW.x) / (VIEW.w - box.w)) * 100).toFixed(2)}% ${(((box.y - VIEW.y) / (VIEW.h - box.h)) * 100).toFixed(2)}%`,
    },
  };
});

/** The camera goes in here: the widest part of the bowl. */
const DIVE = [527, 462];
/** The film of the scene. Every number is a share of the way. */
const CUE = { string: [0.13, 0.225], open: [0.185, 0.315], dive: [0.3, 0.395], back: [0.865, 0.925], shut: [0.9, 0.948], tie: [0.935, 0.965], stamp: 0.968, leave: [0.974, 1] };
const FIRST = 0.35;
const PITCH = 0.103;
const LONG = 0.158;

const easeOut = (t) => 1 - (1 - t) ** 3;
/** How far away a thing is while the camera passes it: out of the depth, a long look, and past the lens. */
const depth = (q, last) => {
  if (q < 0.3) return mix(-2600, -80, easeOut(q / 0.3));
  if (q < 0.72) return mix(-80, 46, (q - 0.3) / 0.42);
  const t = (q - 0.72) / 0.28;
  return last ? mix(46, -900, t * t) : mix(46, 940, t * t);
};

/**
 * Step five. The parcel from the board is opened by the scroll, the camera goes into it, and what a parcel of work holds
 * comes past one thing after another. Then everything goes back in order, is tied, stamped and sent.
 *
 * On wide screens the stage lies over the end of the steps and is pinned before the parcel moves, so it can take over the
 * 5 from the board without anybody seeing the cut.
 */
export function ShipScene({ board, wide }) {
  const { t, tier } = useStage();
  const calm = tier.reduceMotion;
  const track = useRef(null);
  const stage = useRef(null);
  const world = useRef(null);
  const rig = useRef(null);
  const closed = useRef(null);
  const label = useRef(null);
  const string = useRef(null);
  const stamp = useRef(null);
  const words = useRef(null);
  const hint = useRef(null);
  const flaps = useRef([]);
  const things = useRef([]);
  const says = useRef([]);
  const size = useRef(null);
  const was = useRef({ at: 0, pinned: 0 });
  const [near, setNear] = useState(false);

  // Where the parcel lies at the start: on the board, or in the middle of a small screen.
  const measure = () => {
    const box = stage.current.getBoundingClientRect();
    const w = box.width;
    const h = stage.current.offsetHeight;
    const nav = 56;
    let wide5 = Math.min(w * 0.86, 560, ((h - nav) * 0.74) / TALL);
    let from = [w / 2, nav + (h - nav) * 0.48];
    if (wide && board.current) {
      const desk = board.current.getBoundingClientRect();
      wide5 = board.current.lastElementChild.offsetWidth;
      from = [desk.left - box.left + desk.width / 2, nav + (h - nav) / 2];
    }
    size.current = { w, h, five: wide5, tall: wide5 * TALL, from, middle: [w / 2, nav + (h - nav) * 0.5] };
    rig.current.style.width = `${wide5}px`;
  };
  // A new size is a new picture, also while nobody scrolls.
  const refit = useEffectEvent(() => {
    measure();
    paint(was.current.pinned);
  });
  useEffect(() => {
    if (calm) return undefined;
    const ro = new ResizeObserver(() => refit());
    ro.observe(stage.current);
    return () => ro.disconnect();
  }, [calm, wide]);

  // The pictures are asked for, and unpacked, when the parcel is about two screens away.
  useEffect(() => {
    if (calm || near) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        Promise.all(
          [parcel, tray, paper, back].map((src) => {
            const picture = new Image();
            picture.src = src;
            return picture.decode().catch(() => {});
          })
        ).then(() => setNear(true));
      },
      { rootMargin: "200% 0px" }
    );
    io.observe(track.current);
    return () => io.disconnect();
  }, [calm, near]);

  const paint = (pinned) => {
    was.current.pinned = pinned;
    if (!size.current) measure();
    const { w, h, five, tall, from, middle } = size.current;
    // The first screen of the pinned way belongs to the last step.
    const room = track.current.offsetHeight / h - 1;
    const lead = wide ? 1 / room : 0;
    const at = clamp((pinned - lead) / (1 - lead));
    const here = !wide || pinned > lead * 0.8;
    if (board.current) board.current.toggleAttribute("data-taken", here);

    const loose = span(at, ...CUE.string, false) * (1 - span(at, ...CUE.tie, false));
    const open = span(at, ...CUE.open, false) * (1 - span(at, ...CUE.shut, false));
    const dive = span(at, ...CUE.dive) * (1 - span(at, ...CUE.back));
    const leave = span(at, ...CUE.leave);

    // The camera.
    const move = span(at, wide ? 0.05 : 0, 0.155);
    const close = span(at, 0.02, 0.17);
    const snug = Math.min(1.08, ((h - 56) * 1.02) / tall, (w * 0.94) / five);
    const spread = mix(1, w < 900 ? 0.62 : 0.7, span(at, 0.16, 0.27) * (1 - span(at, 0.91, 0.95)));
    const still = mix(1, snug, close) * spread * mix(1, 0.5, leave);
    const deep = Math.max(7.5, (w / (five * 0.235)) * 1.05);
    const scale = still * Math.exp(dive * Math.log(deep / still));
    const u = mix(five * 0.5, ((DIVE[0] - VIEW.x) / VIEW.w) * five, Math.min(1, dive * 1.6));
    const v = mix(tall * 0.5, ((DIVE[1] - VIEW.y) / VIEW.w) * five, Math.min(1, dive * 1.6));
    const x = mix(from[0], middle[0], move) + leave * w * (w < 900 ? 0.12 : 0.24);
    const y = mix(from[1], middle[1], move) + leave * h * 0.2;
    const tilt = close * (1 - dive) * (1 - leave * 0.6);
    rig.current.style.transform =
      `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateX(${(tilt * 15).toFixed(3)}deg) rotateY(${(tilt * mix(-13, 9, span(at, 0.1, 0.34))).toFixed(3)}deg) rotateZ(${(tilt * -1.6 + leave * 7).toFixed(3)}deg) scale(${scale.toFixed(4)}) translate(${(-u).toFixed(2)}px, ${(-v).toFixed(2)}px)`;

    // The parcel.
    const whole = loose === 0 && open === 0;
    closed.current.style.visibility = whole && here ? "visible" : "hidden";
    rig.current.toggleAttribute("data-open", !whole);
    if (!whole) {
      const inside = scale > 3.2;
      flaps.current.forEach((flap, i) => {
        const { axis, wait, far } = FLAPS[i];
        const turn = span(open, wait, wait + 0.45);
        flap.style.visibility = inside ? "hidden" : "inherit";
        flap.style.transform = turn ? `rotate3d(${axis}, ${(turn * far).toFixed(2)}deg)` : "none";
        flap.style.setProperty("--front", (turn * 0.75).toFixed(3));
        flap.style.setProperty("--back", turn < 0.4 ? 0 : mix(0.62, 0.06, span(turn, 0.5, 1)).toFixed(3));
      });
      const off = span(open, 0, 0.3);
      label.current.style.transform = off ? `translate3d(${off * five * 0.5}px, ${-off * five * 0.34}px, ${off * 160}px) rotateY(${off * 64}deg) rotateZ(${off * 22}deg)` : "none";
      label.current.style.opacity = 1 - span(off, 0.55, 1);
      drawString(string.current, loose);
    }

    // What is in it.
    const seen = span(dive, 0.64, 0.92);
    world.current.style.visibility = seen > 0 ? "visible" : "hidden";
    rig.current.style.visibility = here && seen < 1 ? "visible" : "hidden";
    world.current.style.opacity = seen;
    const small = w < 900;
    ITEMS.forEach((item, i) => {
      const thing = things.current[i];
      const say = says.current[i];
      const q = (at - FIRST - i * PITCH) / LONG;
      const last = i === ITEMS.length - 1;
      const on = seen > 0 && q > 0 && q < 1;
      thing.style.visibility = say.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      const side = i % 2 ? 1 : -1;
      const z = depth(q, last);
      const swing = mix(1, -0.25, clamp(q / 0.72));
      const show = Math.min(span(q, 0, 0.14), last ? 1 - span(q, 0.84, 1) : 1 - span(z, 110, 460));
      const tx = small ? 0 : side * w * 0.2;
      const ty = small ? h * -0.12 : h * 0.02;
      thing.style.opacity = show;
      thing.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${z.toFixed(1)}px) translate(-50%, -50%) rotateY(${(-side * 17 * swing).toFixed(2)}deg) rotateX(${(7 * swing).toFixed(2)}deg)`;
      // The words are nearer than the thing: they arrive later, move less and are gone first.
      const read = span(q, 0.2, 0.34) * (1 - span(q, 0.72, 0.86));
      say.style.opacity = read;
      const drift = mix(40, -40, clamp((q - 0.2) / 0.66));
      say.style.transform = small
        ? `translate3d(0, ${(h * 0.27 + drift * 0.5).toFixed(1)}px, 0) translate(-50%, -50%)`
        : `translate3d(${(-side * w * 0.235).toFixed(1)}px, ${(h * 0.02 + drift).toFixed(1)}px, 0) translate(-50%, -50%)`;
      // In small steps: every one of them is a new picture of the paper.
      thing.style.setProperty("--go", (Math.round(clamp((q - 0.2) / 0.32) * 48) / 48).toFixed(3));
    });

    hint.current.style.opacity = span(at, wide ? 0.1 : 0.02, wide ? 0.14 : 0.06) * (1 - span(at, 0.2, 0.25));
    words.current.style.opacity = span(at, 0.95, 0.968);

    // The stamp comes down, and the sounds play when their moment is crossed on the way down.
    const press = span(at, CUE.stamp - 0.008, CUE.stamp);
    stamp.current.style.visibility = press > 0 && here ? "visible" : "hidden";
    stamp.current.style.opacity = press;
    // Drawn for one size, and set on the paper below the hole of the 5.
    stamp.current.style.transform = `translate(-50%, -50%) rotate(-4deg) scale(${((five / 940) * mix(1.5, 1, press)).toFixed(3)})`;
    // A jump over the whole scene makes no sound.
    const before = was.current.at;
    if (before < CUE.stamp && at >= CUE.stamp && before > 0.8) playStampPress();
    if (before < CUE.string[0] && at >= CUE.string[0] && at < 0.4) playUnwrap();
    ITEMS.forEach((_, i) => {
      const cue = FIRST + i * PITCH + LONG * 0.2;
      if (before < cue && at >= cue && at < cue + LONG) playPaperSlide();
    });
    was.current.at = at;
  };

  useScrub(track, paint, { range: "pin", on: !calm });

  if (calm) return <Spread />;

  return (
    <div ref={track} className={`shipin${wide ? " shipin--wide" : ""}`}>
      <div ref={stage} className="shipin__stage" aria-hidden="true">
        <div ref={world} className="shipin__world">
          <Box />
          {ITEMS.map(({ id, Thing, line, more }, i) => (
            <div key={id} className="shipin__pair">
              <div
                ref={(el) => {
                  things.current[i] = el;
                }}
                className={`shipin__thing shipin__thing--${id}`}
              >
                <Thing />
              </div>
              <div
                ref={(el) => {
                  says.current[i] = el;
                }}
                className="shipin__say"
              >
                <p className="shipin__line">{t(...line)}</p>
                <p className="shipin__more">{t(...more)}</p>
              </div>
            </div>
          ))}
        </div>

        <div ref={rig} className="shipin__rig">
          <img className="shipin__tray" src={tray} style={place(-60, -75, 790, 900)} width="1343" height="1530" alt="" loading="lazy" decoding="async" draggable="false" />
          {FLAPS.map(({ style, face }, i) => (
            <div
              key={i}
              ref={(el) => {
                flaps.current[i] = el;
              }}
              className="shipin__flap"
              style={style}
            >
              <i className="shipin__back" style={{ ...face, backgroundImage: near ? `url(${back})` : "none" }} />
              <i className="shipin__front" style={{ ...face, backgroundImage: near ? `url(${paper})` : "none" }} />
            </div>
          ))}
          <div ref={label} className="shipin__label">
            <Address paper />
          </div>
          <canvas ref={string} className="shipin__string" width="1100" height="1160" />
          <div ref={closed} className="shipin__closed">
            <img src={parcel} style={place(-60, -75, 790, 900)} width="1343" height="1530" alt="" loading="lazy" decoding="async" draggable="false" />
            <Address />
          </div>
          <div ref={stamp} className="shipin__stamp">
            <QAStamp label={t("SENT", "મોકલ્યું")} subline="VED M. · SURAT" triggered />
          </div>
        </div>

        <p ref={hint} className="shipin__hint">
          {t("Scroll to open it.", "ખોલવા માટે સ્ક્રોલ કરો.")}
        </p>
        <p ref={words} className="shipin__gone">
          {t("Then it leaves my desk.", "પછી એ મારા ડેસ્ક પરથી જાય.")}
        </p>
      </div>
      <Listed />
    </div>
  );
}

/** The inside of a carton, seen from its open end. Painted once; the things in it do the moving. */
function Box() {
  return (
    <svg className="shipin__box" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="shipin-floor" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#7a5a34" />
          <stop offset="1" stopColor="#3f2b17" />
        </linearGradient>
        <linearGradient id="shipin-right" x1="1" x2="0" y1="0.3" y2="0.6">
          <stop offset="0" stopColor="#80603a" />
          <stop offset="1" stopColor="#45301a" />
        </linearGradient>
        <linearGradient id="shipin-left" x1="0" x2="1">
          <stop offset="0" stopColor="#3a2816" />
          <stop offset="1" stopColor="#24180d" />
        </linearGradient>
        <linearGradient id="shipin-top" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#33230f" />
          <stop offset="1" stopColor="#1f140a" />
        </linearGradient>
      </defs>
      <path fill="#2a1c0f" d="M0 0H100V100H0Z" />
      <path fill="url(#shipin-top)" d="M0 0H100L66 34H34Z" />
      <path fill="url(#shipin-left)" d="M0 0 34 34V66L0 100Z" />
      <path fill="url(#shipin-right)" d="M100 0 66 34V66L100 100Z" />
      <path fill="url(#shipin-floor)" d="M0 100 34 66H66L100 100Z" />
      <path className="shipin__seam" d="M0 0 34 34H66L100 0M0 100 34 66V34M34 66H66V34M66 66 100 100M50 66V100" />
    </svg>
  );
}

/** The same content for those who hear the page. */
function Listed() {
  const { t } = useStage();
  return (
    <div className="sr-only">
      <h3>{t("What is in the parcel", "પાર્સલમાં શું છે")}</h3>
      <ul>
        {ITEMS.map(({ id, line, more }) => (
          <li key={id}>
            {t(...line)} {t(...more)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Without the film: the parcel, and everything that was in it laid out on the desk. */
function Spread() {
  const { t } = useStage();
  return (
    <div className="wrap spread">
      <h3 className="spread__title">{t("What is in the parcel", "પાર્સલમાં શું છે")}</h3>
      <div className="spread__desk">
        {ITEMS.map(({ id, Thing, line, more }) => (
          <figure key={id} className={`spread__item spread__item--${id}`}>
            <div className="spread__thing" aria-hidden="true" style={{ "--go": 1 }}>
              <Thing />
            </div>
            <figcaption>
              <b>{t(...line)}</b> {t(...more)}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
