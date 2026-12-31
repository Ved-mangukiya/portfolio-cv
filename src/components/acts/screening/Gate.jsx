import { asset, designCounts } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import "./Gate.css";

const PEEK = asset("portfolio/archive-peek.webp");
/** What is not on the wall. */
const REST = designCounts.total - designCounts.home;
const count = (...disciplines) => disciplines.reduce((sum, name) => sum + (designCounts.byDiscipline[name] || 0), 0);

const DOORS = [
  { to: "print", n: count("brochures", "editorial"), en: "Brochures and editorial", gu: "બ્રોશર અને એડિટોરિયલ" },
  { to: "posters", n: count("posters", "regional"), en: "Posters and art", gu: "પોસ્ટર અને આર્ટ" },
  { to: "identity", n: count("packaging", "branding"), en: "Packaging and identity", gu: "પેકેજિંગ અને આઇડેન્ટિટી" },
  { to: "digital", n: count("digital", "campaigns", "typography"), en: "Digital and carousels", gu: "ડિજિટલ અને કેરોસેલ" },
  { to: "client", n: designCounts.client, en: "Real client work", gu: "અસલી ક્લાયન્ટનું કામ" },
];

const Sheet = ({ className, style }) => (
  <img src={PEEK} width={1688} height={320} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable="false" className={className} style={style} />
);

/**
 * A sliding door of smoked glass. The number is cut out of the smoke, so the other works show through it in colour.
 * The room behind is one blurred sheet of all of them. Scrolling past opens the door by a hand's width.
 */
export function Gate() {
  const { t, openVault } = useStage();
  return (
    <div className="gate" id="work-vault">
      <div className="gate__wall">
        <div className="gate__room" aria-hidden="true">
          <Sheet className="gate__sheet" />
        </div>
        <div className="gate__pane" aria-hidden="true" />
        <div className="gate__door" aria-hidden="true">
          <svg className="gate__glass" width="100%" height="100%">
            <defs>
              <mask id="gate-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                <rect width="100%" height="100%" fill="#fff" />
                <text className="gate__number" fill="#000">
                  {REST}
                </text>
              </mask>
            </defs>
            <rect className="gate__smoke" width="100%" height="100%" mask="url(#gate-cut)" />
            <text className="gate__number gate__number--edge">{REST}</text>
          </svg>
          <i className="gate__pull" />
        </div>

        <div className="gate__words">
          <h3 className="gate__title">
            <span className="sr-only">{REST} </span>
            {t("more are in the dark.", "હજી અંધારામાં છે.")}
          </h3>
          <button type="button" className="btn btn--solid gate__open" onClick={() => openVault("all")}>
            {t(`Open the full ${designCounts.total}-design vault`, `બધી ${designCounts.total} ડિઝાઇનનો વોલ્ટ ખોલો`)}
          </button>
        </div>
      </div>

      <div className="gate__row" role="group" aria-label={t("Open the vault already sorted", "વોલ્ટ વિભાગ પ્રમાણે ખોલો")}>
        {DOORS.map((door, i) => (
          <button key={door.to} type="button" className="gate__small" style={{ "--n": door.n }} onClick={() => openVault(door.to)}>
            <span className="gate__box" aria-hidden="true">
              <Sheet className="gate__peep" style={{ objectPosition: `${i * 25}% 50%` }} />
              <span className="gate__leaf" />
            </span>
            <span className="gate__name">
              {t(door.en, door.gu)} <b>{door.n}</b>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
