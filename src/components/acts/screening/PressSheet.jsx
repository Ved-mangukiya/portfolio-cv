import { useStage } from "../../../stage/StageContext";
import { Plate } from "../../Plate";
import { Label, Marks, Note, Open } from "./parts";
import { anchorOf, pageOf } from "./works";
import "./PressSheet.css";

/** The sheet as it leaves the press: back and front cover side by side, then the inside spread, not yet cut or folded. */
export function PressSheet({ post }) {
  const { t } = useStage();
  const flats = [
    { name: t("outside, 4 | 1", "બહાર, 4 | 1"), pages: [[4, t("back cover", "છેલ્લું પેજ")], [1, t("front cover", "કવર")]] },
    { name: t("inside, 2 | 3", "અંદર, 2 | 3"), pages: [[2, t("page 2", "પેજ 2")], [3, t("page 3", "પેજ 3")]] },
  ];
  return (
    <article id={anchorOf(post)} className="press">
      <div className="press__sheet" data-tone="paper">
        <Open post={post} className="press__flats">
          {flats.map((flat) => (
            <span key={flat.name} className="press__flat" data-name={flat.name}>
              {flat.pages.map(([n, label]) => (
                <Plate key={n} post={post} page={pageOf(post, n, label)} sizes="(min-width: 768px) 22vw, 42vw" />
              ))}
              <i className="press__crop" aria-hidden="true" />
              <i className="press__folds" aria-hidden="true" />
            </span>
          ))}
        </Open>
        <div className="press__slug">
          <Label post={post} className="press__label" />
          <ul className="press__inks" aria-label={t("Colours on the sheet", "શીટ પરના રંગ")}>
            {(post.palette || []).map((ink) => (
              <li key={ink.hex}>
                <i style={{ background: ink.hex }} />
                {ink.hex.toUpperCase()}
              </li>
            ))}
          </ul>
          <Note post={post} shape="circle" seed={9} className="press__note" />
        </div>
      </div>
      <Marks post={post} />
    </article>
  );
}
