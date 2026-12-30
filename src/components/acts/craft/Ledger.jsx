import { designCounts, githubRepoCount, links, profile, videos } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { GreasePencil } from "../../stage/GreasePencil";
import "./Ledger.css";

/**
 * Six facts, kept like an account: what it is, how you can check it, and the figure. Whole figures line up
 * on their units, the way rupees do, and whatever follows them stands in a column of its own.
 */
export function Ledger() {
  const { t, goTo } = useStage();
  const entries = [
    { what: t("Years on a computer, every day", "રોજ કમ્પ્યુટર પર, આટલાં વર્ષથી"), proof: t("My word for it", "મારી જુબાની"), whole: "7", after: "+" },
    { what: t("Words typed a minute", "મિનિટે આટલા શબ્દ ટાઇપ"), proof: t("Ask me for a test", "ટેસ્ટ લઈ જુઓ"), before: "~", whole: "70" },
    { what: t("Percentile rank, 12th Commerce", "પર્સેન્ટાઇલ રેન્ક, 12મું કોમર્સ"), proof: t("H.S.C. result, GSEB", "H.S.C. રિઝલ્ટ, GSEB"), whole: "95", after: ".31" },
    {
      what: t("Designs, and films edited", "ડિઝાઇન, અને એડિટ કરેલી ફિલ્મો"),
      proof: (
        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            goTo("#work");
          }}
        >
          {t("Acts IV and V, further down", "નીચે Act IV અને V માં")}
        </a>
      ),
      whole: String(designCounts.total),
      plus: String(videos.length),
    },
    {
      what: t("Public repos", "પબ્લિક રેપો"),
      proof: (
        <a href={links.github} target="_blank" rel="noopener">
          {links.github.replace("https://", "")}
        </a>
      ),
      whole: String(githubRepoCount),
    },
    { what: t("Languages", "ભાષા"), proof: t(profile.languages.en, profile.languages.gu), whole: "3" },
  ];
  return (
    <div className="craft-ledger">
      <h3 id="craft-ledger">{t("The account so far", "અત્યાર સુધીનો હિસાબ")}</h3>
      <table aria-labelledby="craft-ledger">
        <thead>
          <tr>
            <th scope="col">{t("Particulars and proof", "વિગત અને પુરાવો")}</th>
            <th scope="col">{t("Figure", "આંકડો")}</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ what, proof, before = "", whole, after = "", plus }, i) => (
            <tr key={i}>
              <th scope="row">
                {what}
                <small>{proof}</small>
              </th>
              <td>
                <span className="craft-ledger__whole">
                  {before}
                  {whole}
                </span>
                {after}
                {plus && <span className="craft-ledger__sum">+</span>}
                {plus && <span className="craft-ledger__sum">{plus}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* The small print of every Indian bill book. A tester does not get to use it. */}
      <p className="craft-ledger__foot">
        <s>{t("Errors and omissions excepted", "ભૂલચૂક લેવી દેવી")}</s>
        <GreasePencil shape="underline" seed={5} delay={0.4} weight={2.2} className="craft-ledger__strike" />
      </p>
    </div>
  );
}
