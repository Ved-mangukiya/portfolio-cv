import { useState } from "react";
import { asset, links, webScreens } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { playTap } from "../../utils/feedbackEngine";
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

  return (
    <section id="lab" className="act lab" data-tone="dark" style={{ "--bg": "var(--slate)" }}>
      <div className="lab__light" aria-hidden="true" />
      <div className="wrap lab__room">
        <h3 className="lab__title">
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
          <GithubLog />
          <div className="chest__foot" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
