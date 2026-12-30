import { useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { Plate } from "../../Plate";
import { Tape } from "../../stage/DeskBits";
import { Label, Marks, Note, Open } from "./parts";
import { anchorOf, pageOf } from "./works";
import "./Pair.css";

/** A comic you want to pick up, and next to it a look taped to the wall. One loud and huge, one pale and small. */
export function Pair({ comic, look }) {
  const { t } = useStage();
  // The page under the cover is a large file that most visitors never see, so it is fetched when the cover starts to lift.
  const [lifted, setLifted] = useState(false);
  return (
    <div className="pair">
      <article id={anchorOf(comic)} className="comic">
        <Open post={comic} className="comic__book" onPointerEnter={(e) => e.pointerType === "mouse" && setLifted(true)} onFocus={() => setLifted(true)}>
          <span className="comic__page">
            {lifted && <Plate post={comic} page={pageOf(comic, 1, t("page 1", "પેજ 1"), comic.size)} sizes="(min-width: 768px) 40vw, 84vw" alt="" eager />}
          </span>
          <span className="comic__cover">
            <Plate post={comic} sizes="(min-width: 768px) 44vw, 84vw" />
          </span>
          <Marks post={comic} />
        </Open>
        <Label post={comic} className="comic__label" />
        <Note post={comic} shape="arrow" seed={11} className="comic__note" />
      </article>

      <article id={anchorOf(look)} className="look">
        <Label post={look} className="look__label" />
        <Open post={look} className="look__print">
          <Plate post={look} sizes="(min-width: 768px) 24vw, 62vw" />
          <Tape angle={-4} width={92} className="look__tape" />
          <Marks post={look} />
        </Open>
        <Note post={look} shape="underline" seed={6} className="look__note" />
      </article>
    </div>
  );
}
