import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { asset, webScreens } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { playModalClose, playModalOpen, playProjectorClick } from "../../utils/feedbackEngine";
import { ActionIcon } from "../icons/TechIcons";
import Sheet from "./Sheet";
import "./ScreensViewer.css";

/** What each screen shows. */
const SCREENS = [
  { en: "The home page", gu: "હોમ પેજ" },
  { en: "The form directory", gu: "ફોર્મની ડિરેક્ટરી" },
  { en: "One form, and the files it asks for", gu: "એક ફોર્મ, અને એને જોઈતી ફાઇલો" },
  { en: "All eight files ready to download", gu: "આઠેય ફાઇલ ડાઉનલોડ માટે તૈયાર" },
  { en: "How it compares with other tools", gu: "બીજાં ટૂલ સાથે સરખામણી" },
  { en: "Two pages on one PDF sheet", gu: "એક PDF શીટ પર બે પેજ" },
];

/** The six Docs Formify screens side by side, up to the 1280px they have in a browser. On a phone one under the other. */
export default function ScreensViewer({ index = 0, onClose }) {
  const { lang, t, tier } = useStage();
  const sheet = useRef(null);
  const strip = useRef(null);
  // The number may come from a link somebody typed.
  const first = webScreens[index] ? index : 0;
  const [at, setAt] = useState(first);
  useEffect(() => playModalOpen(), []);

  const bring = (i, behavior) => {
    const el = strip.current;
    const li = el.children[i];
    el.scrollTo({ left: li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2, top: li.offsetTop, behavior });
  };
  const sideways = () => strip.current.scrollWidth > strip.current.clientWidth;
  useLayoutEffect(() => {
    const el = strip.current;
    bring(first, "instant");
    const io = new IntersectionObserver((seen) => seen.forEach((s) => s.isIntersecting && setAt([...el.children].indexOf(s.target))), {
      root: el,
      threshold: 0.75,
    });
    [...el.children].forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  const go = (by) => {
    const next = Math.min(webScreens.length - 1, Math.max(0, at + by));
    if (next === at) return;
    playProjectorClick();
    setAt(next);
    bring(next, tier.reduceMotion ? "instant" : "smooth");
  };
  const close = () => {
    playModalClose();
    sheet.current.close();
  };

  return (
    <Sheet
      ref={sheet}
      className="screens"
      labelledBy="screens-title"
      onClose={onClose}
      onKey={(e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        e.stopPropagation();
        go(by);
      }}
    >
      <header className="screens__bar">
        <h2 id="screens-title">Docs Formify</h2>
        <button type="button" onClick={close}>
          {t("Close", "બંધ કરો")}
          <ActionIcon name="x" size={18} />
        </button>
      </header>
      <ul ref={strip} className="screens__strip">
        {webScreens.map((s, i) => (
          <li key={s.id} data-on={i === at || undefined} onClick={() => i !== at && sideways() && go(i - at)}>
            <img
              src={asset(s.image)}
              width="1600"
              height="1046"
              alt={`${s.alt[lang]}: ${SCREENS[i]?.[lang] || ""}`}
              loading={Math.abs(i - first) < 2 ? "eager" : "lazy"}
              decoding="async"
              draggable="false"
            />
            <p>{SCREENS[i]?.[lang]}</p>
          </li>
        ))}
      </ul>
      <footer className="screens__foot">
        <button type="button" onClick={() => go(-1)} disabled={at === 0} aria-label={t("Previous screen", "પાછલી સ્ક્રીન")}>
          <ActionIcon name="chevronLeft" size={22} />
        </button>
        <p aria-live="polite">
          {SCREENS[at]?.[lang]}
          <span className="tabular">{t(`${at + 1} of ${webScreens.length}`, `${webScreens.length} માંથી ${at + 1}`)}</span>
        </p>
        <button type="button" onClick={() => go(1)} disabled={at === webScreens.length - 1} aria-label={t("Next screen", "આગલી સ્ક્રીન")}>
          <ActionIcon name="chevronRight" size={22} />
        </button>
      </footer>
    </Sheet>
  );
}
