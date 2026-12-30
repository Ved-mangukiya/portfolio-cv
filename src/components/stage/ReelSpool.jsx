import { useRef } from "react";
import { videos } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { playReelSpin } from "../../utils/feedbackEngine";
import { seeded } from "./craft";
import "./ReelSpool.css";

/** Radii, with 100 as half the width of the drawing. The wound film reaches 80: the reel act counts on that. */
const EDGE = 99;
const OPEN = { from: 36, to: 87 };
const WOUND = { from: 43, to: 80 };
const SPOKES = [0, 120, 240];

const degrees = (radians) => (radians * 180) / Math.PI;
/** The point at radius r, so many degrees clockwise from the top. */
const at = (r, angle) => [r * Math.sin((angle * Math.PI) / 180), -r * Math.cos((angle * Math.PI) / 180)];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const say = (p) => (Array.isArray(p) ? p.map((v) => v.toFixed(2)).join(" ") : (p ?? ""));
/** Path data with points written straight into it. */
const path = (parts, ...points) => parts.reduce((d, part, i) => d + part + say(points[i]), "");
const ring = (r) => `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`;

/** One side of the spoke at the top, from the hub to the rim: 12 from the middle, then 7.5, rounded into both. */
function flank(side) {
  const { from, to } = OPEN;
  const [low, high] = [degrees(Math.asin(12 / from)), degrees(Math.asin(7.5 / to))];
  const [a, b] = [at(from, side * low), at(to, side * high)];
  const [foot, head] = [low + degrees(8 / from), high + degrees(11 / to)].map((angle) => side * angle);
  return { a, b, foot, head, low: mix(a, b, 8 / (to - from)), high: mix(b, a, 11 / (to - from)) };
}
const [LEFT, RIGHT] = [flank(-1), flank(1)];
const FLANKS = [LEFT, RIGHT].map((f) => path`M${at(OPEN.from, f.foot)}Q${f.a} ${f.low}L${f.high}Q${f.b} ${at(OPEN.to, f.head)}`).join("");
/** The whole spoke. `into` is how far it goes on into the hub and the rim. */
const spoke = (into) => {
  const [hub, rim] = [OPEN.from - into, OPEN.to + into];
  return path`M${at(hub, RIGHT.foot)}L${at(OPEN.from, RIGHT.foot)}Q${RIGHT.a} ${RIGHT.low}L${RIGHT.high}Q${RIGHT.b} ${at(OPEN.to, RIGHT.head)}L${at(rim, RIGHT.head)}A${rim} ${rim} 0 0 0 ${at(rim, LEFT.head)}L${at(OPEN.to, LEFT.head)}Q${LEFT.b} ${LEFT.high}L${LEFT.low}Q${LEFT.a} ${at(OPEN.from, LEFT.foot)}L${at(hub, LEFT.foot)}A${hub} ${hub} 0 0 1 ${at(hub, RIGHT.foot)}Z`;
};
const RIM = ring(EDGE) + ring(OPEN.to);
/** The bush in the middle, with the square hole and its key. */
const BUSH = ring(12) + "M-4.8-4.8H-1.4V-7.6H1.4V-4.8H4.8V4.8H-4.8Z";

/**
 * The films on the reel are the six on the page. The first is outermost, and each takes the room its
 * frames would take: the area of its ring is in proportion to its length.
 */
const FILMS = (() => {
  const frames = videos.map((film) => film.seconds * film.fps);
  const all = frames.reduce((a, b) => a + b, 0);
  const room = WOUND.to ** 2 - WOUND.from ** 2;
  let left = all;
  return frames.map((count) => {
    const to = Math.sqrt(WOUND.from ** 2 + (room * left) / all);
    left -= count;
    return { from: Math.sqrt(WOUND.from ** 2 + (room * left) / all), to };
  });
})();

const rand = seeded(35);
const between = (lo, hi) => lo + rand() * (hi - lo);
const list = (count, make) => Array.from({ length: count }, (_, i) => make(i));

const arc = (r, start, sweep) => path`M${at(r, start)}A${r.toFixed(2)} ${r.toFixed(2)} 0 ${sweep > 180 ? 1 : 0} 1 ${at(r, start + sweep)}`;
const speck = (r, angle) => path`M${at(r, angle)}h0`;
/** Turning marks, everywhere but across the screws. */
const rings = (count) => list(count, () => ring(+between(32.2, 93.5).toFixed(2))).join("");

/** Nobody winds film perfectly: the outermost turns wander, and here and there one stands a little proud. */
const wander = (r, sway, shift) =>
  `M${list(120, (i) => {
    const w = (i * Math.PI) / 60;
    return say(at(r + sway * (0.6 * Math.sin(w + shift) + 0.3 * Math.sin(3 * w + 2 * shift) + 0.14 * Math.sin(11 * w + shift)), i * 3));
  }).join("L")}Z`;
const UNEVEN = wander(WOUND.to - 0.2, 1, 1.3);
const LOOSE = [wander(WOUND.to - 1.2, 0.7, 3.9), wander(WOUND.to - 0.5, 0.95, 1.1)].join("");
const PROUD = list(11, () => arc(between(WOUND.from + 2, WOUND.to - 3), between(0, 360), between(25, 140))).join("");

/** V and M, as a hand writes them, and the streaks: [x, y, width, dashes, strength]. */
const INITIALS = "M-7.9-4.6Q-5.6-.4-4.4 4.9-3.4.6-.7-5.6M1 5.2Q1.9.6 2.5-5.1 3.6-1.6 5.3 2.7 6.1-1.2 8.3-5.6 7.8-.6 9.2 4.9";
const PENCIL = [
  [0, 0, 0.62, "9 .7 14 .9 5 .8", 0.72],
  [0.36, -0.1, 0.42, "4 1.2 7 1 2.5 .9", 0.62],
  [-0.34, 0.12, 0.38, "6 1.1 3 1.3 8 1", 0.58],
  [0.14, 0.4, 0.26, "2 1.4 5 1.7", 0.5],
];

/** Marks of use on every spoke and on the rim around it: scratches, which always run along the turn, and dust. */
const reach = (r) => (r > OPEN.to ? 11.5 : degrees(Math.asin(6.8 / r)));
const somewhere = () => (rand() < 0.5 ? between(88.5, 98) : between(25, 85));
const WORN = SPOKES.map(() => {
  const scratch = () => {
    const r = somewhere();
    const start = between(-reach(r), reach(r) * 0.4);
    return arc(r, start, between(0.1, 0.9) * (reach(r) - start));
  };
  const dust = (count) => list(count, () => {
    const r = somewhere();
    return speck(r, between(-1, 1) * reach(r));
  }).join("");
  return { scratches: [[list(9, scratch).join(""), 0.14, 0.26], [list(4, scratch).join(""), 0.22, 0.12]], dust: [[dust(22), 0.22, 0.24], [dust(6), 0.38, 0.34], [dust(1), 0.72, 0.4]] };
});
const TURNED = [["#fff", rings(14), 0.14, 0.09], ["#fff", rings(7), 0.5, 0.045], ["#000", rings(14), 0.2, 0.3], ["#000", rings(6), 0.8, 0.12]];

/**
 * Light on something turned or wound shows as a fan: bright towards the lamp and on the far side.
 * Each lamp is [clock angle, width, near strength, far strength, colour].
 */
function fan(lamps) {
  const stops = list(73, (i) => {
    const angle = i * 5;
    let sum = [0, 0, 0, 0];
    for (const [where, width, near, far, colour] of lamps) {
      const off = Math.abs(((angle - where + 540) % 360) - 180);
      const s = near * Math.exp(-((off / width) ** 2)) + far * Math.exp(-(((180 - off) / width) ** 2));
      sum = [...colour.map((c, k) => sum[k] + c * s), sum[3] + s];
    }
    const [r, g, b, a] = sum;
    return `rgba(${[r, g, b].map((c) => Math.round(a ? c / a : 255))},${Math.min(1, a).toFixed(3)}) ${angle}deg`;
  });
  return `conic-gradient(${stops.join(",")})`;
}
const WARM = [255, 233, 204];
const COOL = [222, 230, 238];
const masked = (mask) => ({ WebkitMaskImage: mask, maskImage: mask });

/** Hundreds of turns of film: every one catches the light a little differently, every film has its own base. */
const winding = FILMS.toReversed().flatMap(({ from, to }, film) => {
  const base = [0.62, 0.9, 0.5, 0.8, 0.56, 0.95][film % 6];
  const count = Math.round((to - from) / 0.62);
  return list(count, (i) => {
    const [a, b] = [from + ((to - from) * i) / count, from + ((to - from) * (i + 1)) / count];
    const alpha = Math.max(0.1, base * between(0.45, 1.1)).toFixed(2);
    return `rgba(0,0,0,${alpha}) ${a.toFixed(2)}%,rgba(0,0,0,${alpha}) ${(b - 0.12).toFixed(2)}%`;
  });
});
/** The soft border of a shadow: [width, strength]. */
const EDGES = [[2, 0.3], [4.5, 0.2]];
const FILM_LIGHT = {
  background: fan([[316, 30, 0.62, 0.3, WARM], [84, 12, 0.3, 0.12, COOL]]),
  ...masked(`radial-gradient(closest-side,transparent ${WOUND.from}%,${winding.join(",")},transparent ${WOUND.to - 0.4}%)`),
};
const PLATE_LIGHT = {
  background: fan([[318, 26, 0.3, 0.12, WARM], [82, 10, 0.2, 0.06, COOL]]),
  ...masked("radial-gradient(closest-side,transparent 21%,#000 21.5%,#000 93%,transparent 94%)"),
};
const BEAD_LIGHT = {
  background: fan([[318, 5, 0.9, 0, [255, 250, 240]], [317, 34, 0.8, 0.2, WARM], [80, 20, 0.6, 0.1, COOL]]),
  ...masked("radial-gradient(closest-side,transparent 94.4%,rgba(0,0,0,.25) 95.4%,#000 96.8%,rgba(0,0,0,.2) 98.2%,transparent 98.9%)"),
};
/* The hub is turned from solid brass: an outer step, a shallow groove, and the bush that sits on the spindle. */
const POLISHED = fan([[318, 24, 0.9, 0.46, [255, 240, 208]], [80, 13, 0.55, 0.2, [255, 236, 205]], [225, 30, -0.1, -0.1, [0, 0, 0]]]);
const HUB_LIGHT = {
  background: [
    "radial-gradient(closest-side,rgba(20,11,2,.55) 56%,rgba(20,11,2,0) 60%,rgba(20,11,2,0) 70%,rgba(20,11,2,.5) 71%,rgba(255,238,200,.35) 73%,rgba(255,238,200,0) 76%,rgba(20,11,2,0) 91%,rgba(20,11,2,.55))",
    POLISHED,
    "#6d4f27",
  ].join(","),
};
const BUSH_LIGHT = { background: POLISHED };

const Layer = ({ className = "", children }) => (
  <svg className={`reel__layer ${className}`} viewBox="-100 -100 200 200">
    {children}
  </svg>
);
const Spoke = ({ turn, children }) => (
  <svg className="reel__spin reel__spoke" viewBox="-22 -99.5 44 79.5" style={{ transform: `rotate(${turn}deg)` }}>
    {children}
  </svg>
);
const Bush = ({ fill }) => (
  <svg className="reel__spin reel__key" viewBox="-13 -13 26 26">
    <path d={BUSH} fillRule="evenodd" fill={fill} />
  </svg>
);

/**
 * A 35mm film reel, lit from the top left.
 *
 * What turns is called `reel__spin` and may be rotated from outside with the `rotate` property: the three spokes and the
 * square hole. The rim, the hub and the wound film look the same from every side, so they stay where they are; a turning
 * picture is worked out again for every frame, and the spokes are only a sixth of the whole. The light does not turn
 * either. The bevels and shadows are copies of the metal moved by a fixed amount: a pale one up and left makes the lit
 * edges, a dark one down and right the shadow on the film. A click gives the reel a push.
 */
export function ReelSpool({ className = "", size = "100%", style }) {
  const { tier } = useStage();
  const root = useRef(null);

  const push = () => {
    playReelSpin();
    if (tier.reduceMotion) return;
    for (const part of root.current.querySelectorAll(".reel__spin")) {
      part.animate({ transform: ["rotate(0deg)", "rotate(-720deg)"] }, { duration: 2400, easing: "cubic-bezier(0.12, 0.6, 0.2, 1)", composite: "add" });
    }
  };

  return (
    <div ref={root} className={`reel ${className}`} style={{ width: size, ...style }} aria-hidden="true" onClick={push}>
      <Layer>
        <circle r="98.4" fill="#0a0909" />
        <path d={UNEVEN} fill="#15100d" />
        <path d={LOOSE} fill="none" stroke="#a08a6c" strokeWidth="0.3" opacity="0.5" />
        <path d={PROUD} fill="none" stroke="#c9b08c" strokeWidth="0.32" opacity="0.26" />
        <circle r={WOUND.from} fill="#1a1816" />
      </Layer>
      <div className="reel__layer" style={FILM_LIGHT} />
      <Layer className="reel__leaders">
        {FILMS.slice(1).map(({ to }, i) => (
          <circle key={to} r={to} fill="none" stroke="#d8cfbd" strokeWidth={[0.7, 0.4, 0.55, 0.85, 0.45][i % 5]} opacity="0.5" />
        ))}
      </Layer>
      <div className="reel__layer reel__shadow">
        <Layer>
          <path d={RIM} fillRule="evenodd" opacity="0.62" />
          <circle r={OPEN.from} opacity="0.62" />
          {EDGES.map(([w, o]) => (
            <path key={w} d={ring(OPEN.from) + ring(OPEN.to)} fill="none" stroke="#000" strokeWidth={w} opacity={o} />
          ))}
        </Layer>
        {SPOKES.map((turn) => (
          <Spoke key={turn} turn={turn}>
            <path d={spoke(0)} opacity="0.62" />
            {EDGES.map(([w, o]) => (
              <path key={w} d={FLANKS} fill="none" stroke="#000" strokeWidth={w} opacity={o} />
            ))}
          </Spoke>
        ))}
      </div>
      <div className="reel__layer reel__bevel">
        {SPOKES.map((turn) => (
          <Spoke key={turn} turn={turn}>
            <path d={spoke(2)} fill="#a39c8f" />
          </Spoke>
        ))}
      </div>
      <Layer>
        <g transform="translate(-0.44 -0.6)" fill="#a39c8f">
          <path d={RIM} fillRule="evenodd" />
          <circle r={OPEN.from} />
        </g>
        <path d={RIM} fillRule="evenodd" fill="#1f1d1b" />
        <circle r={OPEN.from} fill="#1f1d1b" />
        <circle r="12" fill="#0a0909" />
      </Layer>
      <div className="reel__layer reel__bevel">
        <Bush fill="#f0d6a4" />
      </div>
      {SPOKES.map((turn, i) => (
        <Spoke key={turn} turn={turn}>
          <path d={spoke(2)} fill="#1f1d1b" />
          <path d={FLANKS} fill="none" stroke="#8f887b" strokeWidth="0.5" strokeDasharray="7 31 2 5 13 64 1 9 4 47 19 83" strokeDashoffset={i * 57} opacity="0.4" />
          {WORN[i].scratches.map(([d, w, o]) => (
            <path key={w} d={d} fill="none" stroke="#e8dfcf" strokeWidth={w} opacity={o} />
          ))}
          <g transform={`translate(0 -28.5) rotate(${[24, 141, 73][i]})`}>
            <circle r="3.1" fill="#0b0a09" />
            <circle r="2.5" fill="#8a6a3a" />
            <path d="M-2.5 0H2.5" stroke="#1d1408" strokeWidth="0.75" />
          </g>
          {/* Whose reel it is, in white pencil: a few waxy streaks side by side, each skipping somewhere else. */}
          {i === 2 && (
            <g transform="translate(0 -63) rotate(111)" fill="none" stroke="#ece4d2" strokeLinecap="round" strokeLinejoin="round">
              {PENCIL.map(([x, y, w, dash, o]) => (
                <path key={x} d={INITIALS} transform={`translate(${x} ${y})`} strokeWidth={w} strokeDasharray={dash} opacity={o} />
              ))}
            </g>
          )}
          {WORN[i].dust.map(([d, w, o]) => (
            <path key={w} d={d} fill="none" stroke="#efe6d6" strokeWidth={w} strokeLinecap="round" opacity={o} />
          ))}
        </Spoke>
      ))}
      <Bush fill="#7b5c30" />
      <Layer className="reel__turned">
        {TURNED.map(([colour, d, w, o]) => (
          <path key={colour + w} d={d} fill="none" stroke={colour} strokeWidth={w} opacity={o} />
        ))}
        <circle cx="0.8" cy="1.2" r="22.6" opacity="0.35" />
        <circle cx="1.7" cy="2.6" r="22.4" opacity="0.4" />
      </Layer>
      <div className="reel__layer" style={PLATE_LIGHT} />
      <div className="reel__layer" style={BEAD_LIGHT} />
      <div className="reel__hub" style={HUB_LIGHT} />
      <div className="reel__bush" style={BUSH_LIGHT} />
      <div className="reel__layer reel__falloff" />
    </div>
  );
}
