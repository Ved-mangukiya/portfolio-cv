import { useEffect, useState } from "react";
import { designCounts } from "../../config/portfolioData";
import { ACTS, timecode, useStage } from "../../stage/StageContext";
import { useRunningOrder } from "../../stage/useRunningOrder";
import { isSfxEnabled, playHover, playTap, setSfxEnabled, subscribeSfx } from "../../utils/feedbackEngine";
import { ActionIcon } from "../icons/TechIcons";
import { BrassLampChain } from "../stage/BrassLampChain";
import "./Nav.css";

const LINKS = [
  { id: "journey", en: "Now", gu: "હાલ" },
  { id: "about", en: "Craft", gu: "હુન્નર" },
  { id: "work", en: "Work", gu: "કામ" },
  { id: "reels", en: "Reels", gu: "રીલ્સ" },
  { id: "process", en: "Process", gu: "પ્રોસેસ" },
  { id: "contact", en: "Contact", gu: "સંપર્ક" },
];

/** The top bar, the film's timeline under it, the lamp chain and, on phones, the dock. */
export function Nav({ setLang, printing }) {
  const { t, lang, lamp, toggleLamp, goTo, openVault, print, playExperience } = useStage();
  const { stops, current } = useRunningOrder();
  const [sound, setSound] = useState(isSfxEnabled);
  useEffect(() => subscribeSfx(setSound), []);

  const link = ({ id, en, gu }) => (
    <a
      key={id}
      href={`#${id}`}
      aria-current={current === id ? "true" : undefined}
      onPointerEnter={playHover}
      onClick={(e) => {
        e.preventDefault();
        playTap();
        goTo(`#${id}`);
      }}
    >
      {t(en, gu)}
    </a>
  );
  const vault = (
    <button type="button" className="nav__vault" onPointerEnter={playHover} onClick={() => openVault("all")}>
      {t("Vault", "વોલ્ટ")} <span className="tabular">{designCounts.total}</span>
    </button>
  );

  return (
    <>
      <header className="nav" data-tone="dark">
        <a
          href="#top"
          className="nav__name"
          aria-label={t("Ved Mangukiya, back to the start", "Ved Mangukiya, શરૂઆતમાં જાઓ")}
          onClick={(e) => {
            e.preventDefault();
            goTo("#top");
          }}
        >
          <b>Ved</b>
          <span>Mangukiya</span>
        </a>
        <nav className="nav__acts" aria-label={t("Sections", "વિભાગો")}>
          {LINKS.map(link)}
          {vault}
        </nav>
        <button type="button" className="nav__play" title={t("Play Experience (M)", "ફિલ્મ ચલાવો (M)")} aria-label={t("Play Experience", "ફિલ્મ ચલાવો")} onPointerEnter={playHover} onClick={playExperience}>
          <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
            <path d="M1.2 1.1v11.8L11 7z" fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
          <span>{t("Play Experience", "ફિલ્મ ચલાવો")}</span>
        </button>
        <div className="nav__tools">
          <button
            type="button"
            className="nav__tool nav__tool--lamp"
            aria-pressed={lamp === "full"}
            title={t("Room lights (L)", "રૂમની લાઇટ (L)")}
            onClick={toggleLamp}
          >
            <PendantLamp lit={lamp === "full"} />
            <span className="sr-only">{t("Room lights", "રૂમની લાઇટ")}</span>
          </button>
          <button
            type="button"
            className="nav__tool"
            aria-pressed={sound}
            title={t("Sound (S)", "અવાજ (S)")}
            onClick={() => setSfxEnabled(!sound)}
          >
            <ActionIcon name={sound ? "volumeOn" : "volumeOff"} size={17} />
            <span className="sr-only">{t("Sound", "અવાજ")}</span>
          </button>
          <button
            type="button"
            className="nav__tool nav__lang"
            lang={lang === "gu" ? "en" : "gu"}
            title={t("Language (G)", "ભાષા (G)")}
            onClick={() => {
              playTap();
              setLang(lang === "gu" ? "en" : "gu");
            }}
          >
            {lang === "gu" ? "English" : "ગુજરાતી"}
          </button>
          <button type="button" className="nav__tool nav__cv" disabled={printing} title={t("CV as PDF (P)", "CV, PDF માં (P)")} onClick={print}>
            {t("CV", "CV")}
            <span className="sr-only">{t(", save as PDF", ", PDF સેવ કરો")}</span>
          </button>
        </div>
        <Timeline stops={stops} current={current} lang={lang} />
      </header>

      <div className="nav__chain">
        <BrassLampChain lightsUp={lamp === "full"} onToggle={toggleLamp} />
      </div>

      <nav className="dock" data-tone="dark" aria-label={t("Quick links", "ઝડપી લિંક્સ")}>
        {[LINKS[0], LINKS[2]].map(link)}
        {vault}
        {[LINKS[3], LINKS[5]].map(link)}
      </nav>
    </>
  );
}

const PendantLamp = ({ lit }) => (
  <svg className="nav__lamp" data-lit={lit || undefined} width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M10 0v4.5M7.2 12.5a2.8 2.8 0 0 0 5.6 0" />
    <path d="M8 4.5h4l4.5 8h-13z" strokeLinejoin="round" />
    <path className="nav__rays" d="M4.2 15.6 3 18M10 17v2.6M15.8 15.6 17 18" strokeLinecap="round" />
  </svg>
);

/** Three minutes of film as one thin line. The acts are cuts on it, the brass mark is where you are. */
function Timeline({ stops, current, lang }) {
  return (
    <div className="timeline" aria-hidden="true">
      {stops.map(({ id, at }) => {
        const act = ACTS.find((a) => a.id === id);
        return (
          <span key={id} className="timeline__cut" data-on={current === id || undefined} style={{ left: `${at * 100}%` }}>
            <i>
              {timecode(act.start)} {act.title[lang]}
            </i>
          </span>
        );
      })}
      <span className="timeline__head" />
    </div>
  );
}
