import { Slate, useStage } from "../../stage/StageContext";
import { CourseFilm } from "./parallel/CourseFilm";
import { Folio } from "./parallel/Folio";
import "./Parallel.css";

/** Act II. One folio, two leaves: the job on the left, the degree on the right. */
export default function Parallel() {
  const { t } = useStage();
  return (
    <section id="journey" className="act parallel" data-tone="paper" style={{ "--bg": "var(--linen)" }} aria-labelledby="journey-title">
      <Slate id="journey" />
      <div className="parallel__table">
        <h2 id="journey-title" className="parallel__title">
          <span>{t("At work I find what breaks.", "જોબ પર શોધું છું કે ભૂલ ક્યાં છે.")}</span>{" "}
          <span>{t("In class I learn what it costs.", "ક્લાસમાં શીખું છું કે એ કેટલામાં પડે છે.")}</span>
        </h2>
        <Folio />
        <CourseFilm />
      </div>
    </section>
  );
}
