import { useRef, useState } from "react";
import { profile } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { playEnvelopeClose, playEnvelopeOpen, playWaxBreak } from "../../../utils/feedbackEngine";
import inside from "./surfaces/inside.webp";
import pocket from "./surfaces/pocket.webp";
import flap from "./surfaces/flap.webp";
import flapInside from "./surfaces/flap-inside.webp";
import flapShadow from "./surfaces/flap-shadow.webp";
import paper from "./surfaces/card-back.webp";
import seal from "./surfaces/seal.webp";
import sealFlap from "./surfaces/seal-flap.webp";
import sealPocket from "./surfaces/seal-pocket.webp";
import shadow from "./surfaces/shadow.webp";
import { useReel } from "./useReel";

const Surface = ({ src, w, h, className }) => (
  <img src={src} width={w} height={h} className={className} alt="" loading="lazy" decoding="async" draggable="false" />
);
const mm = (v) => `calc(${v} * var(--mm))`;
const OUT = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const SWING = "cubic-bezier(0.5, 0.04, 0.62, 0.92)";

/** Crumbs of wax: [how far across, how far down, turn, size], in millimetres and degrees. */
const CRUMBS = [[-15, 7, 200, 1.7], [-9, 13, -160, 1.2], [4, 16, 240, 1.5], [12, 11, -210, 1.1], [17, 4, 150, 1.6], [8, -5, -120, 0.9], [-12, -3, 170, 1]];

/**
 * A linen envelope, 112 × 81 mm. Wax breaks once: after the first opening the seal stays in two pieces,
 * half on the flap and half on the pocket. A click opens it or closes it and does nothing else.
 */
export function Envelope({ open, onToggle }) {
  const { t, print, tier } = useStage();
  const [broken, setBroken] = useState(false);
  const root = useRef(null);
  const later = useRef(0);

  /* The flap turns on its fold, up through the light, and lands before the letter comes, or it would cut through it. */
  const run = useReel(
    () => {
      const part = (name) => root.current.querySelector(`.env__${name}`);
      const down = [
        { transform: "none", easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
        { offset: 0.5, transform: `translateY(${mm(6)})`, easing: OUT },
        { transform: `translateY(${mm(9)})` },
      ];
      return [
        [part("body"), down],
        [part("shadow"), down],
        [
          part("flap"),
          [
            { transform: "translateZ(4px) rotateX(0deg)", easing: "ease-in" },
            { offset: 0.07, transform: "translateZ(4px) rotateX(4deg)", easing: SWING },
            { offset: 0.42, transform: "translateZ(0.4px) rotateX(180deg)", easing: "ease-out" },
            { offset: 0.48, transform: "translateZ(0.4px) rotateX(173deg)", easing: "ease-in" },
            { offset: 0.54, transform: "translateZ(0.4px) rotateX(180deg)" },
            { transform: "translateZ(0.4px) rotateX(180deg)" },
          ],
        ],
        // The outside turns into the light, the inside comes up out of its own shade.
        [part("flapglow"), [{ opacity: 0 }, { offset: 0.07, opacity: 0 }, { offset: 0.2, opacity: 0.55 }, { offset: 0.3, opacity: 0 }, { opacity: 0 }]],
        [part("flapshade"), [{ opacity: 0.62 }, { offset: 0.24, opacity: 0.62 }, { offset: 0.42, opacity: 0.06 }, { offset: 0.48, opacity: 0.16 }, { offset: 0.54, opacity: 0 }, { opacity: 0 }]],
        [part("flapshadow"), [{ opacity: 1 }, { offset: 0.07, opacity: 1 }, { offset: 0.26, opacity: 0 }, { opacity: 0 }]],
        [part("seal--pocket"), [{ transform: "translateZ(4.4px)" }, { offset: 0.05, transform: `translateZ(4.4px) translate(${mm(0.5)}, ${mm(0.8)}) rotate(1.8deg)`, easing: OUT }, { transform: `translateZ(4.4px) translate(${mm(0.3)}, ${mm(0.6)}) rotate(1.2deg)` }]],
        [
          part("sheet"),
          [
            { transform: "translate3d(0, 0, 2px)" },
            { offset: 0.47, transform: "translate3d(0, 0, 2px)", easing: "cubic-bezier(0.3, 0.1, 0.2, 1)" },
            { offset: 0.86, transform: `translate3d(0, ${mm(-43.6)}, 2px)`, easing: "ease-in-out" },
            { transform: `translate3d(0, ${mm(-41)}, 2px)` },
          ],
        ],
      ];
    },
    { duration: 1560, moving: root }
  );

  const shatter = () => {
    const body = root.current.querySelector(".env__body");
    for (const [x, y, turn, size] of CRUMBS) {
      const crumb = body.appendChild(document.createElement("i"));
      crumb.className = "env__crumb";
      crumb.style.setProperty("--size", size);
      const from = `translateZ(9px) translate(${mm(x * 0.35)}, ${mm(y * 0.35)})`;
      crumb
        .animate(
          [
            { transform: from, opacity: 1, easing: "cubic-bezier(0.15, 0.6, 0.4, 1)" },
            { offset: 0.42, transform: `translateZ(${mm(7)}) translate(${mm(x)}, ${mm(y * 0.7)}) rotate(${turn * 0.7}deg)`, opacity: 1, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" },
            { offset: 0.7, transform: `translateZ(6px) translate(${mm(x * 1.5)}, ${mm(y * 1.25)}) rotate(${turn}deg)`, opacity: 1 },
            { transform: `translateZ(6px) translate(${mm(x * 1.5)}, ${mm(y * 1.25)}) rotate(${turn}deg)`, opacity: 0 },
          ],
          { duration: 900, delay: 20, fill: "backwards" }
        )
        .finished.then(() => crumb.remove(), () => crumb.remove());
    }
  };

  const toggle = () => {
    const next = !open;
    clearTimeout(later.current);
    if (!next) playEnvelopeClose();
    else if (broken) playEnvelopeOpen();
    else {
      playWaxBreak();
      later.current = setTimeout(playEnvelopeOpen, tier.reduceMotion ? 0 : 230);
      if (!tier.reduceMotion) shatter();
    }
    setBroken(true);
    onToggle(next);
    if (!tier.reduceMotion) run(next);
  };

  return (
    <div ref={root} className="env" data-open={open || undefined} data-broken={broken || undefined}>
      <Surface src={shadow} w={236} h={176} className="env__shadow" />
      <div className="env__tilt">
        <div className="env__body">
          <button
            type="button"
            className="env__button"
            aria-expanded={open}
            onClick={toggle}
            aria-label={open ? t("Close the envelope", "કવર બંધ કરો") : t("Open the envelope. My email address is inside.", "કવર ખોલો. અંદર મારું ઈમેલ એડ્રેસ છે.")}
          />
          <Surface src={inside} w={1053} h={442} className="env__inside" />
          <div className="env__sheet" inert={!open}>
            <Surface src={paper} w={968} h={572} className="env__paper" />
            <a href={`mailto:${profile.email}`} className="env__email">
              {profile.email}
            </a>
            <p>{t("Press the address to write to me.", "મને લખવા એડ્રેસ પર ક્લિક કરો.")}</p>
            <div className="env__actions">
              <button type="button" onClick={print}>
                {t("Save my CV as a PDF", "મારો CV PDF માં સેવ કરો")}
              </button>
            </div>
          </div>
          <Surface src={pocket} w={1053} h={775} className="env__pocket" />
          <Surface src={flapShadow} w={263} h={143} className="env__flapshadow" />
          <Surface src={sealPocket} w={342} h={342} className="env__seal env__seal--pocket" />
          <div className="env__flap">
            <Surface src={flap} w={1053} h={517} />
            <Surface src={flap} w={1053} h={517} className="env__flapglow" />
            <Surface src={sealFlap} w={342} h={342} className="env__seal env__seal--flap" />
            <Surface src={flapInside} w={1053} h={517} className="env__flapinside" />
            <Surface src={flapInside} w={1053} h={517} className="env__flapinside env__flapshade" />
          </div>
          <Surface src={seal} w={342} h={342} className="env__seal env__seal--whole" />
        </div>
      </div>
    </div>
  );
}
