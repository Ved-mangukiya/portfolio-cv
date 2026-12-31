import { asset } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { ActionIcon } from "../../icons/TechIcons";
import { FilmEdge } from "../../stage/FilmEdge";
import "./Film.css";

/** One film: its still between the perforations, its number, speed and length printed on the edge, its details below. */
export function Film({ film, n }) {
  const { t, lang, openReel } = useStage();
  const [who, what] = film.title[lang].split(" — ");
  // Most titles begin with the client. Then the client is named once, in full.
  const same = film.client.startsWith(who);
  return (
    <li className="reels__film">
      <FilmEdge frames={[String(n), `${film.fps} fps`]} text="" />
      <button
        type="button"
        className="reels__frame"
        aria-label={t(`Play ${who}, ${what}. ${film.duration}`, `${who}, ${what} ચલાવો. ${film.duration}`)}
        onClick={() => openReel(film.id)}
      >
        <span className="reels__still">
          <img src={asset(film.poster)} width={720} height={1080} alt="" loading="lazy" decoding="async" draggable="false" />
        </span>
      </button>
      <FilmEdge frames={[film.duration, ""]} text="" side="bottom" />
      <div className="reels__label">
        <h3>
          {same ? film.client : who} <b>{what}</b>
        </h3>
        <p>
          {same ? null : <span>{film.client}</span>}
          {film.category[lang]}
        </p>
        <p className="reels__run tabular">
          <ActionIcon name="play" size={13} />
          {film.duration}
          <span>{film.fps} fps</span>
        </p>
      </div>
    </li>
  );
}
