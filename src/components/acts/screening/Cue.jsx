import { useStage } from "../../../stage/StageContext";
import "./Cue.css";

const NAMES = { 2: ["Reel two", "રીલ બે"], 3: ["Reel three", "રીલ ત્રણ"] };

/** The changeover. A projectionist watches the top right corner for a scratched dot, and starts the next reel on it. */
export function Cue({ reel, count }) {
  const { t } = useStage();
  return (
    <div className="cue">
      <svg className="cue__dot" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M31.5 2.2C49 1.6 61.8 10.5 61.6 21.8 61.4 33.5 48.5 42.3 31.2 41.9 14 41.6 1.9 33 2.3 21.4 2.7 10 14.8 2.8 31.5 2.2Z" />
      </svg>
      <p className="cue__name">
        <b className="cue__reel">{t(NAMES[reel][0], NAMES[reel][1])}</b>
        <span>{t(`${count} works`, `${count} કામ`)}</span>
      </p>
    </div>
  );
}
