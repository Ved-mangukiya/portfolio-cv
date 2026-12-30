import { useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { playPaperSlide } from "../../../utils/feedbackEngine";
import { Plate } from "../../Plate";
import { Label, Marks, Note, Open } from "./parts";
import { anchorOf, pageOf } from "./works";
import "./FoldedSheet.css";

/** Four A4 pages are one A3 sheet: back and front cover on the outside, the spread on the inside. */
export function FoldedSheet({ post }) {
  const { t } = useStage();
  const [inside, setInside] = useState(false);
  // The inside, and the third dimension, are only there once somebody reaches for the button.
  const [near, setNear] = useState(false);
  const approach = () => setNear(true);
  const [width, height] = pageOf(post, 1).size;
  const page = (n, en, gu) => <Plate post={post} page={pageOf(post, n, t(en, gu))} sizes="(min-width: 1024px) 29vw, 47vw" />;

  return (
    <article id={anchorOf(post)} className="fold">
      <div className="fold__wall">
        <Open post={post} className="fold__piece">
          <span className="fold__sheet" data-near={near || undefined} data-inside={inside || undefined}>
            <span className="fold__side">
              {page(4, "back cover", "છેલ્લું પેજ")}
              {page(1, "front cover", "કવર")}
            </span>
            {near && (
              <span className="fold__side fold__side--in">
                {page(2, "page 2", "પેજ 2")}
                {page(3, "page 3", "પેજ 3")}
              </span>
            )}
          </span>
          <Marks post={post} size={[width * 2, height]} note="A3, 420 × 297 mm" />
        </Open>
        <span className="fold__lamp" aria-hidden="true" />
      </div>
      <div className="fold__words">
        <Label post={post} className="fold__label">
          <button
            type="button"
            className="link fold__turn"
            onPointerEnter={approach}
            onFocus={approach}
            onClick={() => {
              playPaperSlide();
              approach();
              setInside(!inside);
            }}
          >
            {inside ? t("Turn it back", "પાછી ફેરવો") : t("Turn the sheet over", "શીટ ફેરવીને જુઓ")}
          </button>
        </Label>
        <Note post={post} shape="bracket" seed={5} className="fold__note" />
      </div>
    </article>
  );
}
