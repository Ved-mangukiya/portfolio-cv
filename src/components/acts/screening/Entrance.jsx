import { useEffect, useRef, useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { playProjectorClick } from "../../../utils/feedbackEngine";
import { PushPin } from "../../stage/DeskBits";
import { REELS, anchorOf, nameOf } from "./works";
import "./Entrance.css";

const TILT = 2.3;
const REEL_NAMES = [
  ["Reel one", "રીલ એક"],
  ["Reel two", "રીલ બે"],
  ["Reel three", "રીલ ત્રણ"],
];

/** A sign on one nail: it drops past level, swings, and comes to rest where the second nail holds it (or does not). */
function swing(el, from, to) {
  const frames = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    return { rotate: `${to + (from - to) * Math.exp(-5.2 * t) * Math.cos(t * 13)}deg` };
  });
  el.animate(frames, { duration: 1150, easing: "linear" });
}

export function Entrance() {
  const { t, lang, tier } = useStage();
  const sign = useRef(null);
  const [low, setLow] = useState(0);
  const [level, setLevel] = useState(false);

  // How far the loose corner really hangs below the line, on this screen.
  useEffect(() => {
    const ro = new ResizeObserver(() => setLow(Math.round(Math.sin((TILT * Math.PI) / 180) * sign.current.offsetWidth)));
    ro.observe(sign.current);
    return () => ro.disconnect();
  }, []);

  const touch = () => {
    playProjectorClick();
    if (!tier.reduceMotion) swing(sign.current, level ? 0 : TILT, level ? TILT : 0);
    setLevel(!level);
  };

  return (
    <header className="entrance" style={{ "--tilt": `${level ? 0 : TILT}deg`, "--low": `${level ? 0 : low}px` }}>
      <h2 className="entrance__title">
        <span className="entrance__count">
          {lang === "gu" ? (
            "પંદર કામ"
          ) : (
            <>
              Fi<span className="entrance__kern">f</span>teen
            </>
          )}
        </span>{" "}
        <span ref={sign} className="entrance__sign">
          {lang === "gu" ? (
            "દીવાલ પર."
          ) : (
            <>
              on the <span className="entrance__last">wall.</span>
            </>
          )}
        </span>
      </h2>

      <div className="entrance__level" aria-hidden="true">
        <PushPin className="entrance__pin" />
        <PushPin className="entrance__pin entrance__pin--right" />
        <span className="entrance__gauge">
          <b>{level ? 0 : low} px</b>
        </span>
      </div>

      <div className="entrance__foot">
        <p className="entrance__intro">
          {t(
            "Thirteen are for clients I made up. Two are for a real one. Each label says which.",
            "તેર કામ એવા ક્લાયન્ટ માટે છે, જે મેં જાતે વિચાર્યા. બે કામ એક અસલી ક્લાયન્ટનાં છે. કયું કોનું છે એ લેબલ પર લખ્યું છે."
          )}
        </p>
        <nav className="entrance__list" aria-label={t("List of works", "કામનું લિસ્ટ")}>
          {REELS.map((posts, i) => (
            <div key={posts[0].id}>
              <span>{t(...REEL_NAMES[i])}</span>
              {posts.map((post) => (
                <a key={post.id} href={`#${anchorOf(post)}`}>
                  {nameOf(post, lang)}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <p className="entrance__fix">
          {level ? t("Level now.", "હવે સીધું છે.") : t(`This side hangs ${low} px low.`, `આ બાજુ ${low} px નીચે લટકે છે.`)}
          <button type="button" className="link" onClick={touch}>
            {level ? t("Knock it loose again", "પાછું ત્રાંસું કરો") : t("Straighten it", "સીધું કરો")}
          </button>
        </p>
      </div>
    </header>
  );
}
