import { useCallback, useEffect, useRef, useState } from "react";
import { githubRepoCount, githubRepos, links } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { playHover, playSwitch, playTap } from "../../utils/feedbackEngine";
import { PunchedTape } from "./process/PunchedTape";
import { useContributions } from "./process/useContributions";
import "./process/Chest.css";
import "./GithubLog.css";

/** The same facts as in portfolioData, in fewer words. */
const NOTES = {
  TheTradingFLoor: [
    "A stock market championship that runs over a LAN, without internet. Orders match live, and circuit breakers stop trading when it gets wild.",
    "ઇન્ટરનેટ વગર LAN પર ચાલતી શેરબજારની ચેમ્પિયનશિપ. ઓર્ડર લાઇવ મેચ થાય, અને બજાર બહુ ભાગે ત્યારે સર્કિટ બ્રેકર રોકે.",
  ],
  "Apex-Tuition-ERP": [
    "Result cards for coaching classes. An Excel sheet goes in, a PDF comes out, in one of six templates.",
    "કોચિંગ ક્લાસનાં રિઝલ્ટ કાર્ડ. Excel શીટ નાખો, છમાંથી એક ટેમ્પલેટમાં PDF નીકળે.",
  ],
  ProjectUnifyX: ["Browser tools for students and offices, gathered on one page.", "સ્ટુડન્ટ અને ઓફિસ માટેનાં બ્રાઉઝર ટૂલ્સ, એક જ પેજ પર."],
  "dentaverse-web": [
    "A landing page for dental VR: a headset that takes the patient's mind off the drill. No dependencies.",
    "ડેન્ટલ VR માટેનું લેન્ડિંગ પેજ: હેડસેટ દર્દીનું ધ્યાન ડ્રિલ પરથી હટાવે. એક પણ ડિપેન્ડન્સી નહીં.",
  ],
};

function useNear(ref) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "500px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return near;
}

/** `feed` receives a function that runs the tape into its drawer: 0 is on its way in, 1 is where it rests. */
export default function GithubLog({ feed }) {
  const { t, lang } = useStage();
  const root = useRef(null);
  const log = useContributions(useNear(root));
  const { years, busiest } = log;
  const [year, setYear] = useState(years.at(-1).year);
  const [goTo, setGoTo] = useState(null);
  const [chosen, setChosen] = useState(null);
  const [playing, setPlaying] = useState(null);
  const picked = chosen ? (log.days.find((d) => d.date === chosen) ?? busiest) : busiest;
  const onYear = useCallback((next) => setYear(next), []);
  const onPick = useCallback((day) => setChosen(day.date), []);
  const onStop = useCallback(() => setPlaying(null), []);

  const longDate = (iso) =>
    new Intl.DateTimeFormat(lang === "gu" ? "gu-IN" : "en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.parse(`${iso}T00:00:00Z`));
  const amount = (n) => {
    if (!n) return t("nothing punched", "કંઈ નહીં");
    return n === 1 ? t("1 contribution", "1 કોન્ટ્રિબ્યુશન") : t(`${n} contributions`, `${n} કોન્ટ્રિબ્યુશન`);
  };
  const reading = `${amount(picked.count)}${picked === busiest ? t(", my busiest day", ", સૌથી વધુ આ દિવસે") : ""}`;
  const span = [years[0].year, years.at(-1).year];
  const rest = githubRepoCount - githubRepos.length;

  return (
    <div className="gh" ref={root}>
      <div className="drawer drawer--open">
        <div className="drawer__face gh__face">
          <h3 className="plate">
            <span className="plate__card">
              {t(`${log.total} contributions on GitHub, ${span[0]} to ${span[1]}`, `GitHub પર ${log.total} કોન્ટ્રિબ્યુશન, ${span[0]} થી ${span[1]}`)}
            </span>
          </h3>
          <div className="gh__say">
            <p className="gh__day">
              <b>{longDate(picked.date)}:</b> {reading}
            </p>
            <button type="button" className="btn" onClick={() => setPlaying(playing ? null : year)}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                <path d={playing ? "M1 1H11V11H1Z" : "M2 .5L11.5 6 2 11.5Z"} />
              </svg>
              {playing ? t("Stop", "રોકો") : t(`Play ${year}`, `${year} વગાડો`)}
              {!playing && <span className="sr-only">{t(" as a tune", ", ધૂન તરીકે")}</span>}
            </button>
          </div>
          <p className="sr-only">
            {years.map((y) => t(`${y.year}: ${amount(y.total)}. `, `${y.year}: ${amount(y.total)}. `)).join("")}
            {t(`The busiest day was ${longDate(busiest.date)}.`, `સૌથી વધુ કામ ${longDate(busiest.date)} ના દિવસે થયું.`)}
          </p>
        </div>
        <div className="drawer__inside gh__inside">
          <div className="gh__years" role="group" aria-label={t("Year", "વર્ષ")}>
            {years.map((y) => (
              <button
                key={y.year}
                type="button"
                aria-pressed={y.year === year}
                onClick={() => {
                  playSwitch();
                  setPlaying(null);
                  setYear(y.year);
                  setGoTo({ week: y.from });
                }}
              >
                <b>{y.year}</b> <span>{y.total}</span>
              </button>
            ))}
          </div>
          <PunchedTape
            feed={feed}
            log={log}
            picked={picked}
            onPick={onPick}
            onYear={onYear}
            goTo={goTo}
            playing={playing}
            onStop={onStop}
            label={t("Days on the tape. Arrow keys move between the days with work on them.", "ટેપ પરના દિવસો. એરો કીથી કામવાળા દિવસો વચ્ચે ફરો.")}
            valueText={`${longDate(picked.date)}: ${reading}`}
          />
        </div>
      </div>

      <ul className="gh__repos">
        {githubRepos.map((repo) => (
          <li key={repo.name} className="drawer gh__repo">
            <div className="drawer__face">
              <h4 className="plate">
                <span className="plate__card">{repo.name}</span>
              </h4>
              <p>{NOTES[repo.name] ? t(...NOTES[repo.name]) : repo.description[lang]}</p>
              <p className="gh__links">
                <a className="link" href={repo.url} target="_blank" rel="noopener" onPointerEnter={playHover} onClick={playTap}>
                  {t("Code", "કોડ")}
                  <span className="sr-only">, {repo.name}</span>
                </a>
                {repo.live && (
                  <a className="link" href={repo.live} target="_blank" rel="noopener" onPointerEnter={playHover} onClick={playTap}>
                    {t("Live", "લાઇવ")}
                    <span className="sr-only">, {repo.name}</span>
                  </a>
                )}
              </p>
            </div>
          </li>
        ))}
        <li className="drawer gh__rest">
          <a className="drawer__face" href={links.github} target="_blank" rel="noopener" onPointerEnter={playHover} onClick={playTap}>
            <span className="link">{t(`${rest} more repositories on GitHub`, `GitHub પર બીજી ${rest} રિપોઝિટરી`)}</span>
          </a>
        </li>
      </ul>
    </div>
  );
}
