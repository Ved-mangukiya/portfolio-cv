import { Fragment, useRef } from "react";
import { Slate, useStage } from "../../stage/StageContext";
import { mix, span, useScrub } from "../../stage/scrub";
import { Crew } from "../stage/Crew";
import { Credits } from "./epilogue/Credits";
import { Desk } from "./epilogue/Desk";
import "./Epilogue.css";

/** The last light. One picture, one line, then the credits. */
export default function Epilogue() {
  const { t } = useStage();
  const line = useRef(null);
  const words = t("Ready for the next frame.", "હવે પછીની ફ્રેમ માટે તૈયાર.").split(" ");

  // The words stand up one after another, like the leaves of a flap board, while the line comes in. Down again on the way back.
  useScrub(
    line,
    (at) => {
      [...line.current.children].forEach((word, i) => {
        const up = span(at, i * 0.09, 0.62 + i * 0.09);
        word.style.cssText =
          up === 1 ? "" : `transform: translate3d(0, ${mix(0.62, 0, up).toFixed(3)}em, 0) rotateX(${mix(-82, 0, up).toFixed(2)}deg); opacity: ${up.toFixed(3)}; will-change: transform, opacity`;
      });
    },
    { range: (top, height) => (document.documentElement.clientHeight - top) / (height * 0.94), weight: 170 }
  );

  return (
    <section id="contact" className="ep" data-tone="dark" style={{ "--bg": "var(--bronze)" }} aria-labelledby="contact-title">
      <Slate id="contact" />
      <div className="ep__frame">
        <h2 ref={line} id="contact-title" className="ep__line">
          {words.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="ep__word">{word}</span>
            </Fragment>
          ))}
        </h2>
        <Crew at="epilogue" />
        <Desk />
      </div>
      <Credits />
    </section>
  );
}
