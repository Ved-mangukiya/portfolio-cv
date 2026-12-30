import { asset, webScreens } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { playHover, playPaperSlide } from "../../../utils/feedbackEngine";
import { FilmEdge } from "../../stage/FilmEdge";
import "./ScreenStrip.css";

const CAPTIONS = [
  ["Search for a form", "ફોર્મ શોધો"],
  ["The form directory", "ફોર્મની ડિરેક્ટરી"],
  ["What JEE Main asks for", "JEE Main શું માગે છે"],
  ["Every file ready", "બધી ફાઇલ તૈયાર"],
  ["Next to other converters", "બીજાં કન્વર્ટર સામે"],
  ["Two pages on one PDF", "બે પેજ, એક PDF"],
];

/** Six frames, because that is how negatives are cut and kept. Each opens the real screen; its button covers the whole frame. */
export function ScreenStrip() {
  const { t, openScreens } = useStage();
  return (
    <ul className="strip">
      {webScreens.map((screen, i) => (
        <li key={screen.id}>
          <FilmEdge side="top" frames={[`${i + 1}`, `${i + 1}A`]} text={i === 0 ? "VM 400" : ""} />
          <span className="strip__frame">
            <img src={asset(screen.thumb)} width="700" height="458" alt="" loading="lazy" decoding="async" />
          </span>
          <FilmEdge side="bottom" text="" />
          <button
            type="button"
            className="strip__caption"
            onPointerEnter={playHover}
            onClick={() => {
              playPaperSlide();
              openScreens(i);
            }}
          >
            {t(...CAPTIONS[i])}
          </button>
        </li>
      ))}
    </ul>
  );
}
