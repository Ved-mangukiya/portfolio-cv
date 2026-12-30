import { useRef, useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { playLoupeFocus } from "../../../utils/feedbackEngine";
import { GreasePencil } from "../../stage/GreasePencil";

/** One last thing for the inspector: a hair caught in the film gate, thrown onto the desk with the light. */
export function Hair() {
  const { t, tier } = useStage();
  const [clean, setClean] = useState(false);
  const hair = useRef(null);

  const pick = () => {
    if (clean) return;
    playLoupeFocus();
    setClean(true);
    if (tier.reduceMotion) return;
    hair.current.animate(
      [
        { opacity: 1, transform: "none", offset: 0 },
        { opacity: 1, transform: "translate(-6%, 9%) rotate(-7deg)", offset: 0.3, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" },
        { opacity: 0, transform: "translate(60%, -150%) rotate(48deg)", offset: 1 },
      ],
      { duration: 620, easing: "ease-out" }
    );
  };

  return (
    <div className="hair" data-clean={clean || undefined}>
      <svg ref={hair} className="hair__strand" viewBox="0 0 60 60" aria-hidden="true">
        <defs>
          <linearGradient id="hair-ink" gradientUnits="userSpaceOnUse" x1="0" y1="-12" x2="0" y2="6">
            <stop offset="0" stopColor="#100a06" stopOpacity="0" />
            <stop offset="1" stopColor="#100a06" />
          </linearGradient>
        </defs>
        <path className="hair__soft" d="M14 -22C13 -6 20 8 29 18C38 28 46 34 43 41C40 47 31 44 33 37" />
        <path d="M14 -22C13 -6 20 8 29 18C38 28 46 34 43 41C40 47 31 44 33 37" />
      </svg>
      <GreasePencil shape="circle" seed={7} delay={1.1} className="hair__ring" />
      <button type="button" className="hair__button" onClick={pick} aria-disabled={clean}>
        {clean ? (
          <span>{t("Gate's clean.", "ફ્રેમ સાફ છે.")}</span>
        ) : (
          <>
            <span>{t("Hair in the gate.", "ફ્રેમમાં વાળ છે.")}</span> <span>{t("Pick it out?", "કાઢી નાખશો?")}</span>
          </>
        )}
      </button>
    </div>
  );
}
