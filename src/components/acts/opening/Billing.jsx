import { asset, designCounts, githubRepoCount, videos } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";

/**
 * The billing block of a film poster. The two names that have a logo are links to their half of the folio.
 * Pointing at one lights its logo and prints what stands behind the name.
 */
export function Billing() {
  const { t, lang, tier, dayCount, goTo } = useStage();
  const credits = [
    { mark: "invica", to: "#journey", role: t(`QA tester, day ${dayCount}, at`, `QA ટેસ્ટર, દિવસ ${dayCount}`), name: "Invica Infotech" },
    // On a phone the two halves of the folio lie one below the other.
    { mark: "gtu", to: tier.isMobile ? ".parallel-folio__leaf--study" : "#journey", role: t("first-year BBA student under", "FY BBA સ્ટુડન્ટ"), name: tier.isMobile ? "GTU" : "Gujarat Technological University" },
    { role: t("designed", "ડિઝાઇન"), name: t(`${designCounts.total} pieces`, `${designCounts.total} પીસ`) },
    { role: t("edited", "એડિટ"), name: t(`${videos.length} films`, `${videos.length} ફિલ્મ`) },
    { role: t("published", "પબ્લિક"), name: t(`${githubRepoCount} repositories`, `${githubRepoCount} રિપોઝિટરી`) },
    { role: t("on location in", "લોકેશન"), name: t("Surat, Gujarat", "સુરત, ગુજરાત") },
  ];

  return (
    <div className="opening__billing" lang={lang}>
      <ul>
        {credits.map(({ mark, to, role, name }) => (
          <li key={name}>
            <small>{role}</small>{" "}
            {mark ? (
              <a
                href="#journey"
                data-credit={mark}
                aria-describedby={`credit-${mark}`}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(to);
                }}
              >
                {name}
              </a>
            ) : (
              name
            )}
          </li>
        ))}
      </ul>
      <div className="opening__marks">
        <figure data-mark="invica">
          <img src={asset("logos/small/invica-infotech.webp")} width="320" height="320" alt="Invica Infotech" />
          <figcaption id="credit-invica">
            {t("First day: 16 December 2026", "પ્રથમ દિવસ: 16 ડિસેમ્બર 2026")}
            <br />
            {t("Silver Business Point, Uttran, Surat", "સિલ્વર બિઝનેસ પોઇન્ટ, ઉત્રાણ, સુરત")}
          </figcaption>
        </figure>
        <figure data-mark="gtu">
          <img src={asset("logos/small/gtu-logo.webp")} width="116" height="140" alt="Gujarat Technological University" />
          <figcaption id="credit-gtu">
            {t("Ahmedabad, established 2007", "અમદાવાદ, સ્થાપના 2007")}
            <br />
            {t("My college: SSASIT, Surat", "મારી કોલેજ: SSASIT, સુરત")}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
