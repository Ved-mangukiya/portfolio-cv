import { useStage } from "../../../stage/StageContext";
import { FOUR_BAR, FOUR_REST } from "./shapes";

/**
 * What a finished piece of work travels with. Every thing is made of paper and says only what the site already says.
 * `--go` runs from 0 to 1 while somebody looks at it, so each can fill itself in. The rows are plain examples.
 */

function Folders() {
  const { t } = useStage();
  const tabs = [
    ["01", t("Files", "ફાઇલ")],
    ["02", t("Notes", "નોટ્સ")],
    ["03", t("Report", "રિપોર્ટ")],
  ];
  return (
    <div className="pfold">
      {tabs.map(([n, name], i) => (
        <div key={n} className="pfold__one" style={{ "--i": i }}>
          <i className="pfold__sheet" />
          <span className="pfold__tab">
            <b>{n}</b> {name}
          </span>
          <i className="pfold__front" />
        </div>
      ))}
      <p className="pfold__to">
        <span>{t("To", "કોને")}</span> {t("you", "તમને")}
        <br />
        <span>{t("From", "મોકલનાર")}</span> {t("Ved, Surat", "વેદ, સુરત")}
      </p>
    </div>
  );
}

function Naming() {
  const { t } = useStage();
  const parts = [
    ["dispatch-sheet", t("what it is", "શું છે")],
    ["2026-12-31", t("which day", "કયો દિવસ")],
    ["v2", t("which version", "કયું વર્ઝન")],
  ];
  return (
    <div className="pname">
      <i className="pname__tape" />
      <p className="pname__no">
        final final (2).xlsx
        <svg viewBox="0 0 240 28" preserveAspectRatio="none">
          <path d="M3 17C52 9 98 20 144 13S212 11 237 15" pathLength="1" />
          <path d="M234 8C182 17 124 9 72 17S22 20 5 11" pathLength="1" />
        </svg>
      </p>
      <p className="pname__yes">
        {parts.map(([word, means], i) => (
          <span key={word} style={{ "--i": i }}>
            <b>
              {i > 0 && "_"}
              {word}
              {i === 2 && ".xlsx"}
            </b>
            <i />
            <small>{means}</small>
          </span>
        ))}
      </p>
    </div>
  );
}

const ROWS = [
  ["A", 40, 12],
  ["B", 18, 18],
  ["C", 65, 20],
  ["D", 9, 4],
];

function Ledger() {
  const { t } = useStage();
  const heads = [t("Order", "ઓર્ડર"), t("Item", "આઇટમ"), t("In stock", "સ્ટોક"), t("To send", "મોકલવાનું"), t("Left", "બાકી")];
  return (
    <div className="pgrid">
      <p className="pgrid__bar">
        <b>C2</b>
        <span>=VLOOKUP(B2, Stock!A:B, 2, 0)</span>
        <small>{t("Example rows", "ઉદાહરણ")}</small>
      </p>
      <table>
        <thead>
          <tr>
            <th />
            {["A", "B", "C", "D", "E"].map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
          <tr className="pgrid__heads">
            <th>1</th>
            {heads.map((h) => (
              <td key={h}>{h}</td>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([item, stock, send], r) => (
            <tr key={item} style={{ "--r": r }}>
              <th>{r + 2}</th>
              <td>{r + 1}</td>
              <td>{t("Item", "આઇટમ")} {item}</td>
              <td>{stock}</td>
              <td>{send}</td>
              <td data-none={stock === send || undefined}>{stock - send}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="pgrid__tabs">
        <span>{t("Orders", "ઓર્ડર")}</span>
        <span>{t("Stock", "સ્ટોક")}</span>
        <span data-on="">{t("Dispatch", "ડિસ્પેચ")}</span>
      </p>
    </div>
  );
}

function Week() {
  const { t } = useStage();
  const days = t("Mon Tue Wed Thu Fri Sat Sun", "સોમ મંગળ બુધ ગુરુ શુક્ર શનિ રવિ").split(" ");
  const post = t("Post", "પોસ્ટ");
  const story = t("Story", "સ્ટોરી");
  // [row, day, slip, paper]
  const slips = [
    [0, 0, post, "a"], [0, 2, story, "b"], [0, 4, post, "a"], [0, 6, t("Banner", "બેનર"), "c"],
    [1, 1, post, "a"], [1, 4, t("Offer", "ઓફર"), "c"],
    [2, 3, t("Stock", "સ્ટોક"), "d"], [2, 5, t("Dispatch", "ડિસ્પેચ"), "d"],
  ];
  return (
    <div className="pweek">
      <div className="pweek__head">
        <span />
        {days.map((d) => (
          <b key={d}>{d}</b>
        ))}
      </div>
      {["Instagram", "Facebook", t("Godown", "ગોડાઉન")].map((row, r) => (
        <div key={row} className="pweek__row">
          <span>{row}</span>
          {days.map((d, k) => {
            const n = slips.findIndex(([a, b]) => a === r && b === k);
            return (
              <span key={d} className="pweek__cell">
                {n >= 0 && (
                  <span className={`pweek__slip pweek__slip--${slips[n][3]}`} style={{ "--n": n }}>
                    {slips[n][2]}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      ))}
      <small className="pweek__eg">{t("Example week", "ઉદાહરણ")}</small>
    </div>
  );
}

function Report() {
  const { t } = useStage();
  const lines = [
    [t("Steps", "સ્ટેપ"), t("Open step four. Look at the bar of the 4.", "ચોથું સ્ટેપ ખોલો. 4 ની આડી પટ્ટી જુઓ.")],
    [t("Should be", "હોવું જોઈએ"), t("On its line.", "એની લાઇન પર.")],
    [t("Was", "હતું"), t("2 px too low.", "2 px નીચે.")],
    [t("Now", "હવે"), t("Fixed, and checked again.", "સુધાર્યું, અને ફરી ચેક કર્યું.")],
  ];
  return (
    <div className="prep">
      <i className="prep__clip" />
      <div className="prep__page">
        <h4>{t("Report", "રિપોર્ટ")}</h4>
        <dl>
          {lines.map(([k, v], i) => (
            <div key={k} style={{ "--i": i }}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <svg viewBox="-20 -20 700 760">
          <path d={FOUR_REST} />
          <rect {...FOUR_BAR} />
          <path className="prep__mark" d="M-10 412H660" />
        </svg>
      </div>
    </div>
  );
}

export const ITEMS = [
  {
    id: "folders",
    Thing: Folders,
    line: ["Folders in order.", "ફોલ્ડર ગોઠવેલાં."],
    more: ["Files, notes, report. What the label said is what you find.", "ફાઇલ, નોટ્સ, રિપોર્ટ. લેબલ પર જે લખ્યું હતું એ જ અંદર મળે."],
  },
  {
    id: "names",
    Thing: Naming,
    line: ["Files named so you can find them.", "ફાઇલનાં નામ એવાં કે તરત મળે."],
    more: ["What it is, which day, which version.", "શું છે, કયા દિવસની, કયું વર્ઝન."],
  },
  {
    id: "ledger",
    Thing: Ledger,
    line: ["Orders tracked, stock updated, the godown knows what to send.", "ઓર્ડર ટ્રેક, સ્ટોક અપડેટ, શું મોકલવું એ ગોડાઉનને ખબર."],
    more: [
      "Excel and Google Sheets: formulas, VLOOKUP, sorting, filters. What it costs, I learn in class.",
      "Excel અને Google Sheets: ફોર્મ્યુલા, VLOOKUP, સોર્ટિંગ, ફિલ્ટર. કેટલામાં પડે, એ ક્લાસમાં શીખું છું.",
    ],
  },
  {
    id: "week",
    Thing: Week,
    line: ["The week on one board.", "આખું અઠવાડિયું એક બોર્ડ પર."],
    more: ["Posts, captions and scheduling for Instagram and Facebook, dispatch in between.", "Instagram અને Facebook ની પોસ્ટ, કેપ્શન, શેડ્યૂલિંગ, અને વચ્ચે ડિસ્પેચ."],
  },
  {
    id: "report",
    Thing: Report,
    line: ["A report anyone can repeat.", "કોઈ પણ ફરી ચકાસી શકે એવો રિપોર્ટ."],
    more: ["The exact steps, what should have happened, what did, and a screenshot.", "ચોક્કસ સ્ટેપ, શું થવું જોઈતું હતું, શું થયું, અને સ્ક્રીનશોટ."],
  },
];
