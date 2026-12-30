import { asset, education, experience } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { GreasePencil } from "../../stage/GreasePencil";
import { PencilNote } from "./PencilNote";
import "./Folio.css";

const job = experience[0];
const [bba] = education;
const TERMS = [1, 2, 3, 4];
const POSTS = [2026, 2027, 2028, 2029, 2030];

function Row({ label, children, className = "" }) {
  return (
    <div className={`parallel-folio__row ${className}`}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Clip() {
  return (
    <svg className="parallel-folio__clip" viewBox="0 0 30 78" aria-hidden="true">
      <path className="parallel-folio__wire-shadow" d="M9 20v38a7 7 0 0 0 14 0V15" transform="translate(2 2.4)" />
      <path className="parallel-folio__wire" d="M9 20V13a7.5 7.5 0 0 1 15 0v43a10 10 0 0 1-20 0V20" />
      <path className="parallel-folio__wire" d="M9 18v38a5 5 0 0 0 10 0V22" />
      <path className="parallel-folio__glint" d="M9 20V13a7.5 7.5 0 0 1 15 0v43a10 10 0 0 1-20 0V20" />
      <path className="parallel-folio__glint" d="M9 18v38a5 5 0 0 0 10 0V22" />
    </svg>
  );
}

export function Folio() {
  const { t, lang, dayCount, tier } = useStage();
  const day = String(Math.max(1, dayCount));
  return (
    <div className="parallel-folio__spot">
      <span className="parallel-folio__cast" aria-hidden="true" />
      <div className="parallel-folio">
        <article className="parallel-folio__leaf parallel-folio__leaf--work" aria-labelledby="folio-work">
          <div className="parallel-folio__head">
            <span className="parallel-folio__mark">
              <img src={asset(job.logo)} alt="" width="512" height="512" decoding="async" />
            </span>
            <span className="parallel-folio__firm">{job.company}</span>
          </div>
          <div className="parallel-folio__line">
            <h3 id="folio-work">{job.role[lang]}</h3>
            <p>{job.period[lang]}</p>
          </div>
          <p className="parallel-folio__day" data-digits={day.length}>
            <span>{t("Day", "દિવસ")}</span> <b>{day}</b>
            <GreasePencil shape="circle" seed={3} delay={0.35} weight={tier.isMobile ? 5 : undefined} className="parallel-folio__ring" />
          </p>
          <dl className="parallel-folio__form">
            <Row label={t("The work", "કામ")} className="parallel-folio__row--list">
              <ul>
                {job.focusTags.map((tag) => (
                  <li key={tag.en}>{tag[lang]}</li>
                ))}
              </ul>
            </Row>
            <Row label={t("Where", "ક્યાં")}>{t("Silver Business Point, Uttran, Surat", "સિલ્વર બિઝનેસ પોઇન્ટ, ઉત્રાણ, સુરત")}</Row>
            <Row label={t("Website", "વેબસાઇટ")}>
              <a href={job.website} target="_blank" rel="noopener">
                invicainfotech.com
              </a>
            </Row>
          </dl>
          {/* Half of the cloth hinge. It belongs to its leaf, so the thread turns with the card it holds. */}
          <span className="parallel-folio__hinge" aria-hidden="true" />
          <span className="parallel-folio__shade" aria-hidden="true" />
        </article>

        <article className="parallel-folio__leaf parallel-folio__leaf--study" aria-labelledby="folio-study">
          <div className="parallel-folio__head">
            <img className="parallel-folio__lockup" src={asset(bba.universityLockup)} alt={bba.university} width="540" height="215" decoding="async" />
          </div>
          <div className="parallel-folio__line">
            <h3 id="folio-study">FY BBA</h3>
            <p>2026–2030</p>
          </div>
          <div className="parallel-folio__years">
            <p className="sr-only">{t("Four years, 2026 to 2030. The first one has begun.", "ચાર વર્ષ, 2026 થી 2030. પહેલું શરૂ થઈ ગયું છે.")}</p>
            <div className="parallel-folio__terms" aria-hidden="true">
              {TERMS.map((n) => (
                <b key={n} className={n === 1 ? undefined : "is-blind"}>
                  {n}
                </b>
              ))}
            </div>
            <div className="parallel-folio__posts" aria-hidden="true">
              {POSTS.map((year) => (
                <span key={year}>{year}</span>
              ))}
            </div>
          </div>
          <dl className="parallel-folio__form">
            <Row label={t("Degree", "ડિગ્રી")}>{t("Bachelor of Business Administration", "બેચલર ઓફ બિઝનેસ એડમિનિસ્ટ્રેશન")}</Row>
            <Row label={t("Institute", "કોલેજ")}>{t("SSASIT, Surat", "SSASIT, સુરત")}</Row>
            <Row label={t("University", "યુનિવર્સિટી")}>
              <a href={bba.universityUrl} target="_blank" rel="noopener">
                {t("Gujarat Technological University", "ગુજરાત ટેક્નોલોજીકલ યુનિવર્સિટી")}
              </a>
            </Row>
            <Row label={t("Remarks", "નોંધ")} className="parallel-folio__row--note">
              <PencilNote />
            </Row>
          </dl>
          <p className="parallel-folio__slip">
            <span>{t("12th Commerce, GSEB", "12મું કોમર્સ, GSEB")}</span>
            <b>95.31 PR</b>
            <Clip />
          </p>
          <span className="parallel-folio__hinge" aria-hidden="true" />
          <span className="parallel-folio__shade" aria-hidden="true" />
        </article>
      </div>
    </div>
  );
}
