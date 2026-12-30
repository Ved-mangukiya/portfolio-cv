import { useRef, useState } from "react";
import { profile } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { playPaperSlide } from "../../../utils/feedbackEngine";
import { VedSignature } from "../../brand/VedSignature";
import cottonA from "./surfaces/card-a.webp";
import cottonB from "./surfaces/card-b.webp";
import cottonBack from "./surfaces/card-back.webp";
import dark from "./surfaces/shadow.webp";

const TURN = 940;
const STEPS = Array.from({ length: 13 }, (_, i) => (Math.PI * i) / 12);

/**
 * The calling card: 88 × 52 mm of cotton with a crimson edge. It goes over its long side, near edge first,
 * lifted just high enough to clear the desk.
 */
export function Card() {
  const { t, tier } = useStage();
  const [back, setBack] = useState(false);
  const [take, setTake] = useState(0);
  const body = useRef(null);
  const shadow = useRef(null);
  const front = useRef(null);
  const sign = useRef(null);
  const pen = useRef(0);

  const turn = () => {
    const next = !back;
    setBack(next);
    playPaperSlide();
    clearTimeout(pen.current);
    if (next) pen.current = setTimeout(() => setTake((n) => n + 1), tier.reduceMotion ? 0 : TURN * 0.8);
    requestAnimationFrame(() => (next ? sign : front).current?.focus({ preventScroll: true }));
    if (tier.reduceMotion) return;

    const from = next ? 0 : 180;
    const timing = { duration: TURN, easing: "cubic-bezier(0.42, 0.02, 0.2, 1)" };
    body.current.animate(
      STEPS.map((a) => ({ transform: `translateZ(calc(${(30 * Math.sin(a)).toFixed(1)} * var(--mm))) rotateX(${from + (a * 180) / Math.PI}deg)` })),
      timing
    );
    shadow.current.animate(
      STEPS.map((a) => ({
        transform: `translate(calc(${(11 * Math.sin(a)).toFixed(1)} * var(--mm)), calc(${(14 * Math.sin(a)).toFixed(1)} * var(--mm))) scaleY(${Math.max(0.08, Math.abs(Math.cos(a))).toFixed(3)})`,
        opacity: 1 - 0.55 * Math.sin(a),
      })),
      timing
    );
  };

  return (
    <div className="card" data-back={back || undefined} data-take={take}>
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
            <button ref={sign} type="button" className="card__sign" onClick={() => setTake((n) => n + 1)} aria-label={t("Ved's signature. Write it again.", "વેદની સહી. ફરી સહી કરો.")}>
              <VedSignature take={take} />
              <span>{t("Write it again", "ફરી સહી કરો")}</span>
            </button>
            <button type="button" className="card__turn" onClick={turn}>
              {t("Turn it back", "પાછું ફેરવો")}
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
