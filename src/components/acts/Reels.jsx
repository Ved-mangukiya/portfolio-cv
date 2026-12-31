import { useEffect, useRef } from "react";
import { videos } from "../../config/portfolioData";
import { Slate, useStage } from "../../stage/StageContext";
import { mix, span, useScrub } from "../../stage/scrub";
import { playReelSpin } from "../../utils/feedbackEngine";
import { FilmEdge } from "../stage/FilmEdge";
import { ReelSpool } from "../stage/ReelSpool";
import { Film } from "./reels/Film";
import { usePull } from "./reels/usePull";
import { useRun } from "./reels/useRun";
import "./Reels.css";

/** Lengths are rounded to the second, so the sum is only good to the nearest thousand. */
const FRAMES = (Math.round(videos.reduce((sum, v) => sum + v.seconds * v.fps, 0) / 1000) * 1000).toLocaleString("en-IN");

/**
 * One piece of film, six frames long, coming off a reel on the right. All sizes are in millimetres of real 35mm film
 * (half-frame: a 16 by 24 picture every four perforations), so the strip keeps its proportions at any height.
 */
export default function Reels() {
  const { t, tier } = useStage();
  const act = useRef(null);
  const table = useRef(null);
  const beam = useRef(null);
  const strip = useRef(null);
  const spool = useRef(null);
  const aim = useRef({ left: 0, until: 0 });
  usePull(strip);
  const run = useRun(table, strip);

  // How far the reel has to turn to let go of the whole strip: length over the radius of the wound film.
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const length = strip.current.scrollWidth - strip.current.clientWidth;
      table.current.style.setProperty("--turn", `${(-length / (spool.current.offsetWidth * 0.4)).toFixed(3)}rad`);
      run();
    });
    ro.observe(strip.current);
    return () => ro.disconnect();
  }, [run]);

  // The table comes up out of the dark, still tilted, while the last hand's length of film runs off the reel. Then it lies
  // flat and holds still, because now it belongs to whoever wants to pull the strip. The beam goes on across the room.
  useScrub(
    act,
    (at) => {
      const flat = span(at, 0.1, 0.42);
      const feed = innerWidth * 0.16 * (1 - flat);
      table.current.style.transform =
        flat === 1 ? "" : `perspective(1500px) translate3d(0, ${mix(110, 0, flat).toFixed(1)}px, 0) rotateX(${mix(30, 0, flat).toFixed(2)}deg) rotateY(${mix(-10, 0, flat).toFixed(2)}deg) scale(${mix(0.92, 1, flat).toFixed(4)})`;
      strip.current.style.transform = flat === 1 ? "" : `translate3d(${feed.toFixed(1)}px, 0, 0)`;
      spool.current.style.setProperty("--feed", `${(feed / (spool.current.offsetWidth * 0.4)).toFixed(4)}rad`);
      const seen = span(at, 0.06, 0.24) * (1 - span(at, 0.62, 0.94));
      beam.current.style.opacity = (seen * 0.9).toFixed(3);
      beam.current.style.transform = `rotate(${mix(17, -15, at).toFixed(2)}deg)`;
    },
    { range: "pass", weight: 120 }
  );

  const step = (dir) => {
    const el = strip.current;
    const edge = Number.parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const end = el.scrollWidth - el.clientWidth;
    const films = [...el.querySelectorAll(".reels__film")].map((film) => film.offsetLeft - edge);
    const stops = [0, ...films.filter((s) => s < end), end];
    // A second press while the strip is still moving counts from where it is going, not from half way.
    const now = performance.now();
    const from = now < aim.current.until ? aim.current.left : el.scrollLeft;
    const left = dir > 0 ? stops.find((s) => s > from + 8) : stops.findLast((s) => s < from - 8);
    if (left === undefined) return;
    playReelSpin();
    aim.current = { left, until: now + 800 };
    el.scrollTo({ left, behavior: tier.reduceMotion ? "auto" : "smooth" });
  };

  // To a browser a film under the reel is still in view, so the keyboard has to bring each one out into the light.
  const uncover = ({ target }) => {
    if (target.matches(":focus-visible")) target.scrollIntoView({ block: "nearest", inline: "center", behavior: tier.reduceMotion ? "auto" : "smooth" });
  };

  return (
    <section ref={act} id="reels" className="act reels" data-tone="dark" style={{ "--bg": "var(--projector)" }}>
      <i ref={beam} className="reels__beam" aria-hidden="true" />
      <Slate id="reels" />
      <div ref={table} className="reels__table" data-reveal="film">
        <div ref={strip} className="reels__strip" onPointerDown={run} onScroll={run} onFocus={uncover}>
          <header className="reels__title">
            <FilmEdge frames={["", "", ""]} text="" />
            <div className="reels__card">
              <h2>{t(`Six films, about ${FRAMES} frames.`, `છ ફિલ્મ, આશરે ${FRAMES} ફ્રેમ.`)}</h2>
              <p>
                {t(
                  "Five run at 60 frames a second, one\u00a0at\u00a030. Pull the strip to the left.",
                  "પાંચ ફિલ્મ સેકન્ડે 60 ફ્રેમ પર ચાલે છે, એક\u00a030\u00a0પર. પટ્ટીને ડાબી બાજુ ખેંચો."
                )}
              </p>
            </div>
            <FilmEdge frames={["", "", ""]} text="" side="bottom" />
          </header>
          <ol className="reels__films">
            {videos.map((film, i) => (
              <Film key={film.id} film={film} n={i + 1} />
            ))}
          </ol>
          <div className="reels__tail" aria-hidden="true">
            <FilmEdge text="" />
            <div />
            <FilmEdge text="" side="bottom" />
          </div>
        </div>
        <div ref={spool} className="reels__spool" aria-hidden="true">
          <ReelSpool />
        </div>
      </div>
      <div className="reels__keys" onPointerEnter={run} onFocus={run}>
        <button type="button" className="reels__key" onClick={() => step(-1)} aria-label={t("Back one frame", "એક ફ્રેમ પાછળ")}>
          <svg viewBox="0 0 17 19" aria-hidden="true">
            <path d="M16 1.5V17.5L1 9.5Z" />
          </svg>
        </button>
        <button type="button" className="reels__key" onClick={() => step(1)} aria-label={t("Forward one frame", "એક ફ્રેમ આગળ")}>
          <svg viewBox="0 0 17 19" aria-hidden="true">
            <path d="M1 1.5V17.5L16 9.5Z" />
          </svg>
        </button>
      </div>
    </section>
  );
}
