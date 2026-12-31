import { useRef, useState } from "react";
import { profile } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { playCardFlip } from "../../../utils/feedbackEngine";
import { VedSignature } from "../../brand/VedSignature";
import cottonA from "./surfaces/card-a.webp";
import cottonB from "./surfaces/card-b.webp";
import cottonBack from "./surfaces/card-back.webp";
import dark from "./surfaces/shadow.webp";
import { useReel } from "./useReel";

const TURN = 980;
const SWIPE = 34; // px a finger has to travel sideways
const STEPS = Array.from({ length: 29 }, (_, i) => i / 28);
const mm = (v) => `calc(${v.toFixed(2)} * var(--mm))`;

/**
 * The calling card: 88 × 52 mm of cotton with a crimson edge. It goes over its long side, near edge first, lifted high
 * enough to clear the desk, and its shadow stays below. A click only ever turns it. Copying is the brass tab's job.
 */
export function Card() {
  const { t, tier } = useStage();
  const [back, setBack] = useState(false);
  const [take, setTake] = useState(0);
  const root = useRef(null);
  const body = useRef(null);
  const shadow = useRef(null);
  const front = useRef(null);
  const over = useRef(null);
  const pen = useRef(0);
  const finger = useRef(null);

  const run = useReel(
    () => {
      const turned = STEPS.map((t) => {
        const a = Math.PI * Math.min(1, t / 0.93);
        const rock = t > 0.93 ? Math.sin(((t - 0.93) / 0.07) * Math.PI) * 2.6 : 0; // it touches down and rocks once
        return { t, a, up: 34 * Math.sin(a) + rock * 0.4, roll: 5 * Math.sin(a) * Math.cos(a) - 3.4 * Math.sin(a), rock };
      });
      return [
        [
          body.current,
          turned.map(({ t, a, up, roll, rock }) => ({
            offset: t,
            transform: `translateZ(${mm(up)}) rotateZ(${roll.toFixed(2)}deg) rotateX(${((a * 180) / Math.PI - rock).toFixed(2)}deg)`,
          })),
        ],
        [
          shadow.current,
          turned.map(({ t, a, up }) => ({
            offset: t,
            transform: `translate(${mm(up * 0.42)}, ${mm(up * 0.52)}) scale(${(1 + up * 0.0035).toFixed(3)}, ${Math.max(0.1, Math.abs(Math.cos(a))).toFixed(3)})`,
            opacity: (1 - 0.016 * up).toFixed(3),
          })),
        ],
      ];
    },
    { duration: TURN, moving: root, easing: "cubic-bezier(0.42, 0.02, 0.2, 1)" }
  );

  const turn = () => {
    const next = !back;
    setBack(next);
    playCardFlip();
    clearTimeout(pen.current);
    if (next) pen.current = setTimeout(() => setTake((n) => n + 1), tier.reduceMotion ? 0 : TURN * 0.8);
    requestAnimationFrame(() => (next ? over : front).current?.focus({ preventScroll: true }));
    if (!tier.reduceMotion) run(next);
  };

  /* A finger may also flick it over sideways. Up and down still moves the page. */
  const down = (e) => {
    finger.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
  };
  const up = (e) => {
    const from = finger.current;
    finger.current = null;
    if (!from) return;
    const across = Math.abs(e.clientX - from.x);
    if (across > SWIPE && across > Math.abs(e.clientY - from.y) * 1.5) turn();
  };

  return (
    <div ref={root} className="card" data-back={back || undefined} data-take={take} onPointerDown={down} onPointerUp={up} onPointerCancel={() => (finger.current = null)}>
      <img ref={shadow} src={dark} width="236" height="176" alt="" loading="lazy" decoding="async" draggable="false" className="card__shadow" />
      <div className="card__tilt">
        <div ref={body} className="card__body">
          <button ref={front} type="button" className="card__face card__front" inert={back} onClick={turn} aria-label={t(`Calling card. ${profile.name}, QA Tester, Surat. Turn it over.`, `વિઝિટિંગ કાર્ડ. ${profile.name}, QA ટેસ્ટર, સુરત. ફેરવો.`)}>
            <img src={cottonA} width="968" height="572" alt="" loading="lazy" decoding="async" draggable="false" />
            <img src={cottonB} width="968" height="572" alt="" loading="lazy" decoding="async" draggable="false" className="card__lit" />
            <span className="card__print">
              <b>{profile.name}</b>
              <span>{t("QA Tester", "QA ટેસ્ટર")}</span>
              <span className="card__foot">
                <span>{t("Surat", "સુરત")}</span>
                <span>{profile.phoneDisplay}</span>
                <span>{profile.email}</span>
              </span>
            </span>
          </button>
          <div className="card__face card__back" inert={!back}>
            <img src={cottonBack} width="968" height="572" alt="" loading="lazy" decoding="async" draggable="false" />
            <button ref={over} type="button" className="card__over" onClick={turn} aria-label={t("Turn the card back. Ved's signature is on this side.", "કાર્ડ પાછું ફેરવો. આ બાજુ વેદની સહી છે.")}>
              <VedSignature take={take} />
              <span>{t("Turn it back", "પાછું ફેરવો")}</span>
            </button>
            <button type="button" className="card__again" onClick={() => setTake((n) => n + 1)}>
              {t("Write it again", "ફરી સહી કરો")}
            </button>
          </div>
          <i className="card__edge card__edge--near" aria-hidden="true" />
          <i className="card__edge card__edge--far" aria-hidden="true" />
          <i className="card__edge card__edge--left" aria-hidden="true" />
          <i className="card__edge card__edge--right" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
