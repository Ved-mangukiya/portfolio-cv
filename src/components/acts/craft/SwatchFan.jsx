import { useEffect, useRef, useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { playPaperSlide } from "../../../utils/feedbackEngine";
import "./SwatchFan.css";

const PAPERS = [
  { hex: "#ECEAE4", name: { en: "Linen", gu: "લિનન" }, use: { en: "Act II, the table", gu: "Act II નું ટેબલ" } },
  { hex: "#E4E0D6", name: { en: "Rag", gu: "રેગ" }, use: { en: "This page", gu: "આ પાનું" } },
  { hex: "#141619", name: { en: "Graphite", gu: "ગ્રેફાઇટ" }, use: { en: "Screening room", gu: "સ્ક્રીનિંગ રૂમ" }, dark: true },
  { hex: "#171C22", name: { en: "Slate", gu: "સ્લેટ" }, use: { en: "The lab", gu: "લેબ" }, dark: true },
  { hex: "#12100E", name: { en: "Bronze", gu: "બ્રોન્ઝ" }, use: { en: "The last act", gu: "છેલ્લો એક્ટ" }, dark: true },
];

export function SwatchFan() {
  const { t, lang } = useStage();
  const [picked, setPicked] = useState({ at: null, note: "" });
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pick = async (hex, at) => {
    // The answer may come late, when another paper is already in front.
    const say = (note) => setPicked((now) => (now.at === at ? { at, note } : now));
    playPaperSlide();
    setPicked({ at, note: "" });
    try {
      await navigator.clipboard.writeText(hex);
      say(t("Copied", "કોપી થયો"));
    } catch {
      say(t("Not copied", "કોપી ન થયો"));
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(say, 1800, "");
  };

  return (
    <div className="craft-fan">
      <h3>{t("The papers this site is printed on", "આ સાઇટ આ કાગળો પર છપાઈ છે")}</h3>
      <p className="t-small muted">{t("Pick one to copy its colour.", "કલર કોપી કરવા કોઈ એક પસંદ કરો.")}</p>
      <div className="craft-fan__stack" data-reveal="fan" data-open={picked.at !== null || undefined}>
        {PAPERS.map(({ hex, name, use, dark }, i) => (
          // The whole strip answers a click, but only its label is the button: turned strips lie across each other, labels do not.
          <div
            key={hex}
            className="craft-fan__strip"
            data-tone={dark ? "dark" : "paper"}
            data-front={picked.at === i || undefined}
            style={{ "--i": i, "--paper": hex }}
            onClick={() => pick(hex, i)}
          >
            <button type="button" className="craft-fan__label" aria-describedby={`craft-paper-${i}`}>
              <b>{name[lang]}</b>
              <span className="craft-fan__hex">{(picked.at === i && picked.note) || hex}</span>
            </button>
            <span id={`craft-paper-${i}`} className="craft-fan__use">
              {use[lang]}
            </span>
          </div>
        ))}
        <svg className="craft-fan__screw" viewBox="0 0 40 40" aria-hidden="true">
          <defs>
            <radialGradient id="craft-brass" cx="0.32" cy="0.28" r="0.85">
              <stop offset="0" stopColor="#f6e6c0" />
              <stop offset="0.38" stopColor="#d4b483" />
              <stop offset="0.78" stopColor="#a47d43" />
              <stop offset="1" stopColor="#6f5024" />
            </radialGradient>
          </defs>
          <circle cx="22" cy="23" r="16" fill="rgba(0,0,0,.5)" />
          <circle cx="20" cy="20" r="16" fill="#5d4420" />
          <circle cx="19.6" cy="19.6" r="15" fill="url(#craft-brass)" />
          <circle cx="19.8" cy="19.8" r="11.4" fill="none" stroke="#8a6632" strokeWidth="0.7" />
          <g transform="rotate(-24 20 20)">
            <rect x="6.4" y="18" width="27" height="3.4" rx="0.6" fill="#3d2b12" />
            <rect x="6.4" y="21" width="27" height="0.8" fill="#f3dfb6" />
          </g>
        </svg>
        <span className="sr-only" role="status">
          {picked.note && `${picked.note}: ${PAPERS[picked.at].hex}`}
        </span>
      </div>
    </div>
  );
}
