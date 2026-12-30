import { useEffect, useRef, useState } from "react";
import { playTap } from "../../utils/feedbackEngine";

const FIELDS = [
  ["brief", "Brief", "બ્રીફ"],
  ["objective", "Objective", "હેતુ"],
  ["audience", "Audience", "કોના માટે"],
  ["concept", "Concept", "કોન્સેપ્ટ"],
  ["typography", "Typography", "ટાઇપોગ્રાફી"],
  ["composition", "Composition", "કમ્પોઝિશન"],
  ["techniques", "Techniques", "ટેકનિક"],
  ["tools", "Tools", "ટૂલ્સ"],
];

/** Black or white, whichever reads better on a colour. One of them always reaches 4.5:1. */
function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000" : "#fff";
}

/** A Commons file name is not a title: drop the extension and the upload tags. */
const photoTitle = (s) => s.replace(/\.(jpe?g|png|tiff?|webp)$/i, "").replace(/\s*\((Unsplash|\d{4,})\)$/i, "").replace(/_/g, " ");
/** Unsplash credits on Commons end with the account name after the real one. */
const photographer = (c) => (/unsplash/i.test(c.source) ? c.author.replace(/^(\S+ \S.*?) [a-z0-9_.]+$/, "$1") : c.author);

function Palette({ colours, notesIn, t }) {
  const [copied, setCopied] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = (hex) => {
    playTap();
    navigator.clipboard?.writeText(hex).then(() => {
      setCopied(hex);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 1600);
    }, () => {});
  };
  return (
    <ul className="palette">
      {colours.map((c) => (
        <li key={c.hex + c.role}>
          <button type="button" style={{ backgroundColor: c.hex, color: inkOn(c.hex) }} onClick={() => copy(c.hex)}>
            <span className="palette__hex">{copied === c.hex ? t("Copied", "કોપી થયો") : c.hex.toUpperCase()}</span>
            <span lang={notesIn}>{c.role}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The panel at rest: the case study, the colours and who took the photographs. */
export default function CaseNotes({ post, lang, t }) {
  const { caseStudy: study, notesIn = "en" } = post;
  return (
    <div className="notes">
      {study && (
        <dl className="notes__study">
          {FIELDS.filter(([key]) => study[key]).map(([key, en, gu]) => (
            <div key={key}>
              <dt>{t(en, gu)}</dt>
              <dd lang={notesIn}>{study[key]}</dd>
            </div>
          ))}
        </dl>
      )}
      {study?.palette?.length > 0 && (
        <>
          <h3>{t("Colours", "રંગો")}</h3>
          <Palette colours={study.palette} notesIn={notesIn} t={t} />
        </>
      )}
      {post.stockCredit?.length > 0 && (
        <>
          <h3>{t("Photographs", "ફોટા")}</h3>
          <ul className="notes__credits">
            {post.stockCredit.map((c) => (
              <li key={c.url}>
                <a href={c.url} target="_blank" rel="noopener">
                  {photoTitle(c.title || c.source)}
                </a>
                <span>
                  {photographer(c)}, {c.license}, {c.source}
                  {c.note && `. ${c.note[lang]}`}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
