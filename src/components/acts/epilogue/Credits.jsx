import { designCounts, links, profile, studioDriveFolder, videos } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { playPaperSlide } from "../../../utils/feedbackEngine";
import "./Credits.css";

const handle = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "").split("/").pop();
const Out = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener">
    {children}
  </a>
);

/** Everything after the picture hangs on one centre line, the way end titles do: what on the left, who on the right. */
export function Credits() {
  const { t, copyEmail, openVault } = useStage();

  const cast = [
    [t("QA tester", "QA ટેસ્ટર"), profile.name],
    [t("Student", "સ્ટુડન્ટ"), "FY BBA, SSASIT, GTU"],
    [t("Designs", "ડિઝાઇન"), t(`${designCounts.total}, of which ${designCounts.client} are client work`, `${designCounts.total}, એમાંથી ${designCounts.client} ક્લાયન્ટ કામ`)],
    [t("Films edited", "એડિટ કરેલી ફિલ્મ"), t(["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][videos.length] || String(videos.length), String(videos.length))],
    [t("Set in", "ફોન્ટ"), t("Archivo by Omnibus-Type", "Archivo, Omnibus-Type"), "IBM Plex Mono", "Noto Sans Gujarati"],
    [
      t("Photographs", "ફોટા"),
      <button
        key="vault"
        type="button"
        onClick={() => {
          playPaperSlide();
          openVault("all");
        }}
      >
        {t("Credited in the vault", "ક્રેડિટ વોલ્ટમાં છે")}
      </button>,
    ],
    [t("Walnut and linen", "વોલનટ અને લિનન"), "Poly Haven"],
    [t("Shot on location in", "લોકેશન"), t("Surat, Gujarat", "સુરત, ગુજરાત")],
  ];
  const keys = [
    ["1–7", t("acts", "એક્ટ")],
    ["V", t("vault", "વોલ્ટ")],
    ["M", t("movie mode", "ફિલ્મ મોડ")],
    ["L", t("lamp", "લેમ્પ")],
    ["G", t("language", "ભાષા")],
    ["S", t("sound", "અવાજ")],
    ["P", t("print", "પ્રિન્ટ")],
  ];

  return (
    <div className="roll">
      <div className="roll__lead">
        <h3>{t("Tell me what you are making, and what worries you about it.", "તમે શું બનાવો છો, અને એમાં શેની ચિંતા છે, એ મને લખો.")}</h3>
        <a className="btn btn--solid" href={profile.whatsapp} target="_blank" rel="noopener">
          {t("Message me on WhatsApp", "WhatsApp પર મેસેજ કરો")}
        </a>
      </div>

      <dl className="roll__reach">
        <div>
          <dt>{t("Write to", "ઈમેલ")}</dt>
          <dd>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <button type="button" className="roll__copy" onClick={copyEmail}>
              {t("Copy", "કોપી કરો")}
            </button>
          </dd>
        </div>
        <div>
          <dt>{t("Call", "ફોન")}</dt>
          <dd>
            <a href={profile.phoneHref} className="tabular">
              {profile.phoneDisplay}
            </a>
          </dd>
        </div>
        <div>
          <dt>{t("Find me in", "સરનામું")}</dt>
          <dd>{t("Katargam, Surat", "કતારગામ, સુરત")}</dd>
        </div>
      </dl>

      <dl className="roll__links">
        {[
          ["LinkedIn", links.linkedin],
          ["GitHub", links.github],
          ["Instagram", links.instagram],
          ["X", links.x],
          ["Docs Formify", links.docsFormify],
          ["ProjectUnifyX", links.projectHub],
        ].map(([name, href]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <Out href={href}>{handle(href)}</Out>
            </dd>
          </div>
        ))}
        <div>
          <dt>{t("Archive", "આર્કાઇવ")}</dt>
          <dd>
            <Out href={studioDriveFolder}>{t("Google Drive folder", "Google Drive ફોલ્ડર")}</Out>
          </dd>
        </div>
      </dl>

      <div className="roll__credits">
        <h3 className="sr-only">{t("Credits", "ક્રેડિટ્સ")}</h3>
        <dl>
          {cast.map(([role, ...names]) => (
            <div key={role}>
              <dt>{role}</dt>
              {names.map((name, i) => (
                <dd key={i}>{name}</dd>
              ))}
            </div>
          ))}
        </dl>
        <p className="roll__keys">
          {keys.map(([key, what]) => (
            <span key={key}>
              <kbd>{key}</kbd> {what}
            </span>
          ))}
        </p>
        <p className="roll__last">© 2026 Ved Mangukiya</p>
      </div>
    </div>
  );
}
