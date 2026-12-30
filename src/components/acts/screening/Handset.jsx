import { useRef } from "react";
import { useStage } from "../../../stage/StageContext";
import { playCarouselSnap } from "../../../utils/feedbackEngine";
import { ActionIcon } from "../../icons/TechIcons";
import { Plate } from "../../Plate";
import { Label, Note, Open } from "./parts";
import { anchorOf, slideOf } from "./works";
import "./Handset.css";

const SLIDES = [
  ["the hook", "હૂક"],
  ["the 3 px leak", "3 px નું લીક"],
  ["three viewports", "ત્રણ સ્ક્રીન"],
  ["the check in code", "કોડમાં ચેક"],
  ["the checklist", "ચેકલિસ્ટ"],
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
            <Plate key={en} post={post} page={slideOf(i + 1, `${t("slide", "સ્લાઇડ")} ${i + 1}, ${t(en, gu)}`)} sizes="(min-width: 1024px) 31vw, (min-width: 768px) 42vw, 86vw" />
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
