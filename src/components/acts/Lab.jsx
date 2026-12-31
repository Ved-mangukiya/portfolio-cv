import { useRef, useState } from "react";
import { asset, links, webScreens } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { mix, span, useScrub } from "../../stage/scrub";
import { playTap } from "../../utils/feedbackEngine";
import { Crew } from "../stage/Crew";
import GithubLog from "./GithubLog";
import { Monitor } from "./process/Monitor";
import { ScreenStrip } from "./process/ScreenStrip";
import { MOST, SizeRule } from "./process/SizeRule";
import { useSqueeze, weightOf } from "./process/useSqueeze";
import "./process/Chest.css";
import "./Lab.css";

const SCREENSHOT = asset(webScreens[0].image);

export default function Lab() {
  const { t } = useStage();
  const { result, squeeze } = useSqueeze(SCREENSHOT);
  const [kb, setKb] = useState(MOST);
  const [loaded, setLoaded] = useState(null);
  const room = useRef(null);
  const veil = useRef(null);
  const title = useRef(null);
  const well = useRef(null);
  const pull = useRef(null);
  const log = useRef(null);
  const feed = useRef(null);

  // The lamp comes up as you walk in, and the two halves of the sentence meet in front of it. What fades is a plain dark
  // sheet over the light: the light itself is a large masked picture, and a processor should paint it only once.
  useScrub(
    room,
    (at) => {
      const dark = 0.92 * (1 - span(at, 0.3, 1));
      veil.current.style.cssText = dark ? `opacity: ${dark.toFixed(3)}; will-change: opacity` : "display: none";
      [...title.current.children].forEach((line, i) => {
        const k = span(at, 0.22 + i * 0.12, 0.8 + i * 0.12);
        line.style.transform = k === 1 ? "" : `translate3d(${mix(i ? 8 : -6, 0, k).toFixed(2)}vw, 0, 0)`;
        line.style.opacity = k === 1 ? "" : k.toFixed(3);
      });
    },
    { range: (top, height, screen) => (screen - top) / (screen * 0.78) }
  );

  // Pulling a drawer out pushes everything under it down, so a drawer that is still closed holds everything under it up.
  // The page keeps its length: the chest is only drawn shorter until its drawers are out.
  useScrub(
    well,
    (at) => {
      const screen = document.documentElement.clientHeight;
      const come = at * (screen + well.current.offsetHeight);
      const second = log.current.parentElement.offsetTop; // where the drawer with the tape begins
      const slide = (el, from) => {
        const out = span(come - from, screen * 0.06, screen * 0.58);
        const deep = el.querySelector(".drawer__inside").offsetHeight;
        el.style.transform = out === 1 ? "" : `translate3d(0, ${Math.round(-deep * (1 - out))}px, 0)`;
      };
      slide(pull.current, 0);
      slide(log.current, second);
      feed.current?.(span(come - second, screen * 0.1, screen * 0.95));
    },
    { range: "pass", weight: 110 }
  );

  return (
    <section id="lab" className="act lab" data-tone="dark" style={{ "--bg": "var(--slate)" }}>
      <div className="lab__light" aria-hidden="true" />
      <div ref={veil} className="lab__veil" aria-hidden="true" />
      <div ref={room} className="wrap lab__room">
        <h3 ref={title} className="lab__title">
          <span>{t("The form says 30 KB.", "ફોર્મ કહે છે 30 KB.")}</span> <span>{t("Your phone disagrees.", "ફોન માનતો નથી.")}</span>
        </h3>

        <div className="lab__bench">
          <div className="lab__copy">
            <p>
              {t(
                "So I built Docs Formify. Give it a photo or a signature and it comes back at the exact size the form asks for. It compresses PDFs too, and finds 2,000+ forms with their official links.",
                "એટલે મેં Docs Formify બનાવ્યું. ફોટો કે સહી આપો, ફોર્મ માગે બરાબર એ સાઇઝમાં પાછી મળે. PDF પણ કમ્પ્રેસ થાય, અને 2,000+ ફોર્મ ઓફિશિયલ લિંક સાથે મળે."
              )}
            </p>
            <p>{t("It all happens in your browser. Your papers stay with you.", "બધું તમારા બ્રાઉઝરમાં જ થાય છે. તમારા કાગળ તમારી પાસે જ રહે છે.")}</p>
            <div className="lab__actions">
              <a className="btn btn--solid" href={links.docsFormify} target="_blank" rel="noopener" onClick={playTap}>
                {t("Open the live site", "લાઇવ સાઇટ ખોલો")}
              </a>
            </div>
          </div>
          <div className="lab__table" aria-hidden="true" />
          <Crew at="lab" />
          <Monitor src={result?.url ?? SCREENSHOT} onLoad={(e) => !result && setLoaded(weightOf(e.currentTarget))} />
        </div>

        <div className="chest">
          <div className="chest__edge">
            <SizeRule
              kb={kb}
              jpg={result?.bytes}
              original={loaded}
              onChange={(next) => {
                setKb(next);
                squeeze(next);
              }}
            />
          </div>
          <div ref={well} className="chest__well">
            <div ref={pull}>
              <div className="drawer drawer--open">
                <div className="drawer__face lab__face">
                  <h4 className="plate">
                    <span className="plate__card">{t("Docs Formify, six screens", "Docs Formify, છ સ્ક્રીન")}</span>
                  </h4>
                  <p>{t("Open a frame to see it full size.", "ફ્રેમ ખોલો, આખી સાઇઝમાં દેખાશે.")}</p>
                </div>
                <div className="drawer__inside lab__inside">
                  <ScreenStrip />
                </div>
              </div>
              <div className="chest__well">
                <div ref={log}>
                  <GithubLog feed={feed} />
                  <div className="chest__foot" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
