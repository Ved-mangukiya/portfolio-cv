import { learning } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { ActionIcon } from "../../icons/TechIcons";
import "./CourseFilm.css";

/* 35mm film in its real millimetres: a 36 × 24 picture, 38 from frame to frame, a perforation every 4.75. */
const FRAME = 38;
const HEIGHT = 35;
const CUT = 6;

/* The course project is one web page that gains a piece every week. Each exposed frame shows it that week. */
const PIECES = [
  [4, 8.5, 28, 2.6],
  [4, 13, 12, 2.4],
  [4, 17, 12, 2],
  [17.4, 17, 4.6, 2],
  [4, 20.8, 18, 1.5],
  [4, 23.2, 18, 1.5],
  [4, 25.6, 18, 1.5],
  [24, 13, 8, 6],
  [24, 24.1, 2, 3],
  [27, 22.6, 2, 4.5],
  [30, 20.6, 2, 6.5],
  [17.4, 13, 4.6, 2.4],
];

function Picture({ week }) {
  return PIECES.slice(0, week).map(([x, y, w, h], i) => (
    <rect key={i} x={x} y={y} width={w} height={h} className={i === week - 1 ? "is-new" : undefined} />
  ));
}

/** One cut of the strip. Longer strips are several cuts lying end to end, so a phone can stack them. */
function Cut({ from, to, done }) {
  const count = to - from + 1;
  const id = `course-perf-${from}`;
  return (
    <svg className="parallel-film__cut" viewBox={`0 0 ${count * FRAME} ${HEIGHT}`} style={{ "--n": count }}>
      <pattern id={id} width="4.75" height={HEIGHT} patternUnits="userSpaceOnUse">
        <rect x="1.38" y="1.9" width="1.98" height="2.8" rx="0.5" />
        <rect x="1.38" y={HEIGHT - 4.7} width="1.98" height="2.8" rx="0.5" />
      </pattern>
      <rect className="parallel-film__base" width="100%" height="100%" />
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      {Array.from({ length: count }, (_, i) => {
        const week = from + i;
        return (
          <g key={week} transform={`translate(${i * FRAME} 0)`}>
            <rect className={week <= done ? "parallel-film__lit" : "parallel-film__blank"} x="1" y="5.5" width="36" height="24" />
            {week <= done && <Picture week={week} />}
          </g>
        );
      })}
    </svg>
  );
}

function Strip({ weeks: [from, to], done }) {
  const cuts = [];
  for (let w = from; w <= to; w += CUT) cuts.push([w, Math.min(to, w + CUT - 1)]);
  return (
    <div className="parallel-film__strip" style={{ "--n": to - from + 1 }} aria-hidden="true">
      {cuts.map(([a, b]) => (
        <Cut key={a} from={a} to={b} done={done} />
      ))}
    </div>
  );
}

const ordinal = (n) => `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || "th"}`;
const ordinalGu = (n) => `${n}${{ 1: "લો", 2: "જો", 3: "જો", 4: "થો", 6: "ઠ્ઠો" }[n] || "મો"}`;

export function CourseFilm() {
  const { t, lang } = useStage();
  const { parts, quiz, project, weeksDone, weeksTotal, asOf } = learning;
  return (
    <article className="parallel-film" aria-labelledby="film-course">
      <div className="parallel-film__course">
        <h3 id="film-course">{learning.name}</h3>
        <p>
          {t(
            `A 20-week practical AI course by ${learning.by}, on the ${learning.track.en}. On ${asOf.en}, ${weeksDone} of the ${weeksTotal} weeks were done.`,
            `${learning.by} નો 20 અઠવાડિયાનો પ્રેક્ટિકલ AI કોર્સ, ${learning.track.gu}. ${asOf.gu} સુધીમાં ${weeksTotal} માંથી ${weeksDone} અઠવાડિયાં પૂરાં.`
          )}
        </p>
        <a className="link" href={learning.url} target="_blank" rel="noopener">
          {t("See the course", "કોર્સ જુઓ")}
          <ActionIcon name="arrow" size={16} />
        </a>
      </div>
      {parts.map((part, i) => (
        <figure key={part.weeks[0]} className={`parallel-film__part parallel-film__part--${i + 1}`}>
          <Strip weeks={part.weeks} done={weeksDone} />
          <figcaption>
            <b>{t(`Weeks ${part.weeks.join("–")}`, `અઠવાડિયાં ${part.weeks.join("–")}`)}</b>
            <span>{part.title[lang]}</span>
            <span>{part.period[lang]}</span>
          </figcaption>
        </figure>
      ))}

      <div className="parallel-film__side">
        <h4>{project.name}</h4>
        <p>{project.detail[lang]}.</p>
      </div>
      <div className="parallel-film__side parallel-film__side--quiz">
        <h4>{quiz.name}</h4>
        <p>
          {t(
            `${quiz.correct} of ${quiz.questions} right in ${quiz.seconds} seconds. ${quiz.round.en}.`,
            `${quiz.seconds} સેકન્ડમાં ${quiz.questions} માંથી ${quiz.correct} સાચા. ${quiz.round.gu}.`
          )}
        </p>
        <ul>
          {quiz.ranks.map((rank) => (
            <li key={rank.place}>
              <b>{lang === "gu" ? ordinalGu(rank.place) : ordinal(rank.place)}</b> {rank.of[lang]}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
