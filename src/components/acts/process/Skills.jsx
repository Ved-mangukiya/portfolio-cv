import { skills } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { playTap } from "../../../utils/feedbackEngine";
import { skillLines } from "./skillLines";
import "./Skills.css";

/** Seven titles you can read as one list. Each opens to what it means on an ordinary day. */
export function Skills() {
  const { t, lang } = useStage();
  return (
    <div className="wrap skills" id="skills">
      <h3>{t("What you can hand me", "તમે મને શું સોંપી શકો")}</h3>
      <div className="skills__index">
        {skills.map((skill, i) => (
          <details key={skill.id} className="skills__row" open={i === 0}>
            <summary onClick={playTap}>
              <h4>{skill.title[lang]}</h4>
              <span className="skills__sign" aria-hidden="true" />
            </summary>
            <ul>
              {(skillLines[skill.id]?.[lang] ?? skill.items.map((item) => item[lang])).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
