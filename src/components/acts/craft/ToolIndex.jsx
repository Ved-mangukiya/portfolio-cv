import { aiIdes, aiTools, tools } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { playPuckHover } from "../../../utils/feedbackEngine";
import { BrandLogo } from "../../icons/TechIcons";
import "./ToolIndex.css";

/** What each one is used for, by the category it has in portfolioData. */
const USES = {
  Spreadsheets: { en: "Spreadsheets", gu: "સ્પ્રેડશીટ" },
  "Cloud Sheets": { en: "Shared sheets", gu: "ઓનલાઇન શીટ" },
  Documents: { en: "Documents", gu: "ડોક્યુમેન્ટ" },
  Decks: { en: "Decks", gu: "પ્રેઝન્ટેશન" },
  "Cloud Files": { en: "Files", gu: "ફાઇલો" },
  "Brand Design": { en: "Brand design", gu: "બ્રાન્ડ ડિઝાઇન" },
  Marketplace: { en: "Marketplace", gu: "માર્કેટપ્લેસ" },
  "AI Voice": { en: "Voiceovers", gu: "વોઇસઓવર" },
  "Google Flow": { en: "Video in Google Flow", gu: "Google Flow માં વિડિયો" },
  Frontend: { en: "Frontend", gu: "ફ્રન્ટએન્ડ" },
  "UI Apps": { en: "Interfaces", gu: "ઇન્ટરફેસ" },
  "Cloud Deploy": { en: "Data and hosting", gu: "ડેટા અને હોસ્ટિંગ" },
};

/** Some logo files carry a wide margin. This brings the marks to one visual size. */
const SCALE = { openai: 1.36, perplexity: 1.12, "google-sheets": 1.08, vercel: 0.82, elevenlabs: 0.82, antigravity: 0.96 };

function List({ items }) {
  const { lang } = useStage();
  const follow = (event) => {
    const row = event.target.closest("li");
    const list = event.currentTarget;
    if (!row || event.pointerType === "touch") return;
    const at = [...list.children].indexOf(row);
    if (list.dataset.at === String(at)) return;
    list.dataset.at = at;
    list.style.setProperty("--at", at);
    playPuckHover(at);
  };
  return (
    <ul className="craft-tools__list" onPointerOver={follow} onPointerLeave={(e) => delete e.currentTarget.dataset.at}>
      {items.map((tool) => (
        <li key={tool.name}>
          <span>
            <b>{tool.name}</b>
            <small>{tool.company || USES[tool.category]?.[lang] || tool.category}</small>
          </span>
          <span className="craft-tools__logos">
            {(tool.dual || [tool.file || `${tool.slug}.svg`]).map((file) => (
              <span key={file} style={{ "--scale": SCALE[file.split(".")[0]] }}>
                <BrandLogo file={file} size={28} className="craft-tools__logo" />
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ToolIndex() {
  const { t } = useStage();
  const half = Math.ceil(tools.length / 2);
  return (
    <div className="craft-tools">
      <div className="craft-tools__group">
        <h3>{t("Models I think with", "જેની સાથે વિચારું છું")}</h3>
        <List items={aiTools} />
      </div>
      <div className="craft-tools__group">
        <h3>{t("Editors I build in", "જેમાં બનાવું છું")}</h3>
        <List items={aiIdes} />
      </div>
      <div className="craft-tools__group craft-tools__group--pair">
        <h3>{t("The office and studio bench", "ઓફિસ અને સ્ટુડિયોનું કામ")}</h3>
        <List items={tools.slice(0, half)} />
        <List items={tools.slice(half)} />
      </div>
    </div>
  );
}
