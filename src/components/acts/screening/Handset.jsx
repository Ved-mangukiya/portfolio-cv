import { useRef } from "react";
import { useStage } from "../../../stage/StageContext";
import { playCarouselSnap } from "../../../utils/feedbackEngine";
import { ActionIcon } from "../../icons/TechIcons";
import { Plate } from "../../Plate";
import { Label, Note, Open } from "./parts";
import { anchorOf, pageOf } from "./works";
import "./Handset.css";

const SLIDES = [
  ["every swipe doubles your money", "દરેક સ્વાઇપે પૈસા ડબલ"],
  ["72 divided by the rate is the years to double", "72 ભાગ્યા દર એટલે ડબલ થવાનાં વર્ષ"],
  ["interest earns interest", "વ્યાજનું વ્યાજ"],
  ["the next slide pays more than all four", "આગળની સ્લાઇડ ચારેય કરતાં વધારે આપે"],
  ["start late and you lose this slide", "મોડા શરૂ કરો તો આ સ્લાઇડ ગઈ"],
];

/** A carousel lives in a hand. The five slides are one strip, and the phone is where you stop it. */
export function Handset({ post }) {
  const { t, tier } = useStage();
  const strip = useRef(null);
  const step = (dir) => {
    playCarouselSnap();
    strip.current.scrollBy({ left: dir * strip.current.querySelector("img").offsetWidth, behavior: tier.reduceMotion ? "auto" : "smooth" });
  };
  return (
    <article id={anchorOf(post)} className="hand">
      <div className="hand__body" aria-hidden="true" />
      <div ref={strip} className="hand__strip" tabIndex={0} role="group" aria-label={t("Five slides, scroll sideways", "પાંચ સ્લાઇડ, બાજુમાં સ્ક્રોલ કરો")}>
        <Open post={post} className="hand__slides">
          {SLIDES.map(([en, gu], i) => (
            <Plate key={en} post={post} page={pageOf(post, i + 1, `${t("slide", "સ્લાઇડ")} ${i + 1}, ${t(en, gu)}`, [1400, 1750])} sizes="(min-width: 1024px) 31vw, (min-width: 768px) 42vw, 86vw" />
          ))}
        </Open>
      </div>
      <div className="hand__bezel" aria-hidden="true" />
      <div className="hand__post">
        <div className="hand__bar">
          <button type="button" onClick={() => step(-1)} aria-label={t("Previous slide", "પાછલી સ્લાઇડ")}>
            <ActionIcon name="chevronLeft" size={20} />
          </button>
          <span className="hand__dots" aria-hidden="true">
            {SLIDES.map(([en]) => (
              <i key={en} />
            ))}
            <b />
          </span>
          <button type="button" onClick={() => step(1)} aria-label={t("Next slide", "આગળની સ્લાઇડ")}>
            <ActionIcon name="chevronRight" size={20} />
          </button>
        </div>
        <Label post={post} className="hand__label" />
      </div>
      <Note post={post} shape="arrow" seed={13} className="hand__note" />
    </article>
  );
}
