import { onProcessor } from "../../../hooks/usePerformanceTier";
import { useEffect, useRef, useState } from "react";
import { asset } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { useFilm } from "../../../stage/film";
import { span, useScrub } from "../../../stage/scrub";
import { playChisel, playStoneFall } from "../../../utils/feedbackEngine";
import { seeded } from "../../stage/craft";
import "./Mountain.css";

/** Made by tools/render3d/scenes/mountain.mjs: one set for wide screens, and the middle of it for upright ones. */
const FRAMES = 40;
const STILL = 31;
const SETS = {
  wide: { name: "mountain", size: [1040, 650] },
  tall: { name: "mountain-tall", size: [560, 760] },
};
const picture = ({ name }, i) => `portfolio/stage/${name}/${String(i).padStart(2, "0")}.webp`;

/** When the blocks come off, as in the pictures, and when each line is there to be read: [comes, is there, goes, is gone]. */
const CARVING = [0.24, 0.6];
const LINES = [
  { at: [-0.1, 0.0, 0.17, 0.22], en: "It starts as a rough block.", gu: "શરૂઆતમાં એ ફક્ત પથ્થર હોય છે." },
  {
    at: [0.25, 0.3, 0.52, 0.57],
    en: "Stone is cut from the top down. What comes off cannot be put back.",
    gu: "પથ્થર ઉપરથી નીચે કોતરાય છે. જે નીકળી ગયું, એ પાછું લગાડી શકાતું નથી.",
  },
  { at: [0.61, 0.66, 0.77, 0.81], en: "That is why there is a second check.", gu: "એટલે જ બીજું ચેકિંગ હોય છે." },
  { at: [0.88, 0.91, 0.945, 0.965], en: "Come in. The work is this way.", gu: "અંદર આવો. કામ આ બાજુ છે." },
];

/** Chips and dust in front of the picture. Where each one is depends on the scroll alone, so they rise again on the way back. */
const CHIPS = (() => {
  const rand = seeded(7);
  return Array.from({ length: 46 }, () => ({ x: rand(), from: 0.2 + rand() * 0.34, fall: 0.05 + rand() * 0.05, drift: rand() - 0.5, size: 1 + rand() ** 3 * 4.5, top: rand() * 0.4, near: rand() }));
})();

function drawChips(canvas, at) {
  const ctx = canvas.getContext("2d");
  const { width: w, height: h } = canvas;
  const falling = at >= 0.2 && at <= 0.66;
  canvas.style.visibility = falling ? "" : "hidden";
  if (!falling) return;
  ctx.clearRect(0, 0, w, h);
  for (const { x, from, fall, drift, size, top, near } of CHIPS) {
    const t = (at - from) / fall;
    if (t < 0 || t > 1) continue;
    const px = (0.24 + x * 0.52 + drift * 0.12 * t) * w;
    const py = (0.08 + top + (1 - top) * t * t) * h;
    ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 4) * (0.35 + near * 0.5);
    ctx.fillStyle = near > 0.5 ? "#6f604a" : "#a99676";
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * 9 * drift);
    ctx.fillRect(-size / 2, -size * 0.35, size * (0.6 + near), size * 0.7);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

/** The stage for one set of pictures. Everything on it is a function of the scroll, so the stone grows back when you return. */
function Carving({ set }) {
  const { lang, tier } = useStage();
  const track = useRef(null);
  const stage = useRef(null);
  const film = useRef(null);
  const chips = useRef(null);
  const words = useRef([]);
  const past = useRef({ at: 0, fell: false });
  const reel = useFilm(film, { files: (i) => picture(set, i), frames: FRAMES, blend: true, ahead: 6 });

  useScrub(
    track,
    (at, speed) => {
      // On the move two neighbours run into each other. As soon as the page rests it is one picture, and a sharp one.
      const frame = at * (FRAMES - 1);
      const still = Math.round(frame);
      reel.current?.show(still + (frame - still) * Math.min(1, Math.abs(speed) * 2.5));
      if (chips.current) drawChips(chips.current, at);
      stage.current.style.setProperty("--at", at.toFixed(4));
      stage.current.style.setProperty("--mist", (1 - span(at, 0.1, 0.42)).toFixed(3));
      LINES.forEach(({ at: [a, b, c, d] }, i) => {
        const seen = span(at, a, b) * (1 - span(at, c, d));
        const line = words.current[i];
        line.style.opacity = seen.toFixed(3);
        line.style.transform = `translate3d(0, ${((1 - span(at, a, b)) * 26 - span(at, c, d) * 18).toFixed(1)}px, 0)`;
        line.style.visibility = seen > 0.01 ? "visible" : "hidden";
      });
      // Heard on the way down only: a tap for every block, and the first big one far off. Nothing for whoever jumps past.
      const before = past.current.at;
      if (at > before && at > CARVING[0] && at < CARVING[1] && Math.floor(at * 60) !== Math.floor(before * 60)) playChisel();
      if (at > 0.3 && at < CARVING[1] && !past.current.fell) playStoneFall();
      past.current = { at, fell: at > 0.3 || (past.current.fell && at > 0.2) };
    },
    // The mountain already grows out of the page while its stage is still on the way up.
    { range: (top, height, screen) => (screen * 0.55 - top) / (height - screen * 0.45), weight: 130, lean: true }
  );

  // A camera on a tripod gives a little when you walk around it.
  useEffect(() => {
    if (tier.isTouch) return undefined;
    const el = track.current;
    const move = (e) => {
      stage.current.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3));
      stage.current.style.setProperty("--py", (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    el.addEventListener("pointermove", move, { passive: true });
    return () => el.removeEventListener("pointermove", move);
  }, [tier.isTouch]);

  return (
    <div ref={track} className="mount">
      <div ref={stage} className="mount__stage">
        <div className="mount__view" aria-hidden="true">
          <canvas ref={film} className="mount__film" width={set.size[0]} height={set.size[1]} />
        </div>
        <i className="mount__mist" aria-hidden="true" />
        {/* A second layer as large as the screen: too much where the processor paints the page. */}
        {!onProcessor() && <canvas ref={chips} className="mount__chips" width={set.size[0]} height={set.size[1]} aria-hidden="true" />}
        <i className="mount__sky" aria-hidden="true" />
        <div className="mount__words">
          {LINES.map((line, i) => (
            <p
              key={line.en}
              ref={(el) => {
                words.current[i] = el;
              }}
            >
              {line[lang]}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

const TALL = "(max-aspect-ratio: 1/1)";

/**
 * How anything here gets made: a rough mountain, cut from the top down until there is a front, an inscription and a door,
 * and behind the door the way to the work. The daylight at the far end is the paper of the page again.
 */
export function Mountain() {
  const { t, lang, tier } = useStage();
  const [tall, setTall] = useState(() => matchMedia(TALL).matches);
  useEffect(() => {
    const media = matchMedia(TALL);
    const turn = () => setTall(media.matches);
    media.addEventListener("change", turn);
    return () => media.removeEventListener("change", turn);
  }, []);
  const set = tall ? SETS.tall : SETS.wide;

  // For whoever wants less motion, or pays for every megabyte: the finished front, and the same words under it.
  if (tier.reduceMotion || navigator.connection?.saveData) {
    return (
      <figure className="mount-still">
        <img src={asset(picture(set, STILL))} width={set.size[0]} height={set.size[1]} alt={t("A temple front carved into a limestone mountain, with the words SECOND CHECK over the door", "ચૂનાના પથ્થરના પહાડમાં કોતરેલું મંદિર જેવું પ્રવેશદ્વાર, દરવાજા ઉપર SECOND CHECK લખેલું")} loading="lazy" decoding="async" />
        <figcaption>{LINES.map((line) => line[lang]).join(" ")}</figcaption>
      </figure>
    );
  }
  return <Carving key={set.name} set={set} />;
}
