import { useRef, useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { playPaperSlide } from "../../../utils/feedbackEngine";
import { Plate } from "../../Plate";
import { Label, Note, Open } from "./parts";
import { anchorOf, pageOf } from "./works";
import "./LightTable.css";

const TABS = [
  ["Cover", "કવર"],
  ["About", "પરિચય"],
  ["Products", "પ્રોડક્ટ"],
  ["QA workflow", "QA વર્કફ્લો"],
  ["Storage", "સ્ટોરેજ"],
  ["Back cover", "છેલ્લું પેજ"],
];

/** Six loose A4 sheets on a lit opal table. A tab pulls its sheet out of the fan and lays it on top. */
export function LightTable({ post }) {
  const { t, tier } = useStage();
  const [front, setFront] = useState(0);
  const sheets = useRef([]);

  const lift = (i) => {
    if (i === front) return;
    const el = sheets.current[i];
    const from = getComputedStyle(el).transform;
    setFront(i);
    playPaperSlide();
    if (tier.reduceMotion) return;
    // Up and out of the stack first, still behind its neighbours, then down on top of them.
    requestAnimationFrame(() => {
      const at = new DOMMatrix(from);
      const out = new DOMMatrix().translate(at.e, at.f - el.offsetHeight * 0.34).rotate((Math.atan2(at.b, at.a) * 90) / Math.PI);
      el.animate([{ transform: from }, { transform: out.toString(), offset: 0.42 }], { duration: 620, easing: "cubic-bezier(.4,.1,.2,1)" });
      el.animate([{ zIndex: 9 - i }, { zIndex: 9 - i, offset: 0.42 }, { zIndex: 20, offset: 0.421 }, { zIndex: 20 }], { duration: 620 });
    });
  };

  return (
    <article id={anchorOf(post)} className="ltable">
      <div className="ltable__frame" data-tone="paper">
        <div className="ltable__glass" data-reveal="lamp" />
        <div className="ltable__fan">
          <Open post={post} className="ltable__open" />
          {TABS.map(([en, gu], i) => (
            <div
              key={en}
              ref={(el) => {
                sheets.current[i] = el;
              }}
              className="ltable__sheet"
              data-front={(front === i && i > 0) || undefined}
              style={{ "--i": i }}
            >
              <Plate post={post} page={pageOf(post, i + 1, t(en, gu))} sizes="(min-width: 768px) 25vw, 75vw" />
              <button
                type="button"
                className="ltable__tab"
                aria-pressed={front === i}
                aria-label={t(`Page ${i + 1}, ${en}: bring to the front`, `પેજ ${i + 1}, ${gu}: આગળ લાવો`)}
                onPointerEnter={(e) => e.pointerType === "mouse" && lift(i)}
                onFocus={() => lift(i)}
                onClick={() => lift(i)}
              >
                {t(en, gu)}
              </button>
            </div>
          ))}
        </div>
        <Note post={post} shape="arrow" seed={4} className="ltable__note" />
      </div>
      <Label post={post} className="ltable__label" />
    </article>
  );
}
