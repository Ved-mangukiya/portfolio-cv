import { aiIdes, aiTools, asset, githubRepoCount, posts, tools, videos } from "../../config/portfolioData";
import { HairlineDraw } from "../scene/CinemaMotion";
import { playPuckHover } from "../../utils/feedbackEngine";

/**
 * Scene 03 — "About & Instrument Index" (Archival Bone Paper).
 * Editorial pull-quote + hairline-ruled facts ledger + open brand index.
 * Zero rounded SaaS cards, zero fake proficiency bars.
 */
export function AboutLedgerScene({ lang }) {
  const isGu = lang === "gu";

  const facts = [
    { val: "7+", label: isGu ? "વર્ષ રોજિંદો કમ્પ્યુટર અનુભવ" : "Years on a computer daily" },
    { val: "~70", label: isGu ? "WPM ટાઇપિંગ સ્પીડ" : "WPM typing accuracy" },
    { val: "95.31", label: isGu ? "PR · 12મું કોમર્સ (GSEB)" : "PR · 12th Commerce (GSEB)" },
    { val: `${posts.length + videos.length}`, label: isGu ? "વેરિફાઇડ ડિઝાઇન અને વિડિયો" : "Verified designs & 60fps reels" },
    { val: `${githubRepoCount}`, label: isGu ? "પબ્લિક GitHub રિપો" : "Public GitHub repositories" },
    { val: "EN / GU / HI", label: isGu ? "બોલાતી અને લખાતી ભાષાઓ" : "Working languages" },
  ];

  const columns = [
    {
      title: isGu ? "AI મોડલ્સ" : "AI Models",
      sub: isGu ? "રિસર્ચ અને QA વિચાર" : "Research & QA reasoning",
      items: aiTools.map((t) => ({ name: t.name, sub: t.company, file: `${t.slug}.svg` })),
    },
    {
      title: isGu ? "કોડ એડિટર્સ" : "Code Editors",
      sub: isGu ? "બિલ્ડ અને ઓટોમેશન" : "Build & automation",
      items: aiIdes.map((t) => ({ name: t.name, sub: t.company, file: `${t.slug}.svg` })),
    },
    {
      title: isGu ? "ઓફિસ, મીડિયા અને વેબ" : "Production Suite",
      sub: isGu ? "રોજના ટૂલ્સ" : "Daily execution",
      items: tools.map((t) => ({
        name: t.name,
        sub: t.category,
        file: t.file || `${t.slug}.svg`,
        dual: t.dual,
      })),
    },
  ];

  return (
    <section className="scene scene--paper about-scene" id="about">
      <div className="wrap">
        <div className="scene-kicker">
          <span className="idx">02</span>
          <span className="rule-short" aria-hidden="true" />
          <span>{isGu ? "અભિગમ અને ટૂલ્સ" : "APPROACH & INSTRUMENTS"}</span>
        </div>

        <div className="about-grid">
          <div className="about-statement">
            <h2 className="pull-quote">
              {isGu ? (
                <>
                  સાત વર્ષની પ્રૅક્ટિસે એક જ નિયમ શીખવ્યો: <em>ઝડપ ત્યારે જ ગણાય</em> જ્યારે બીજી તપાસમાં ભૂલ ન મળે.
                </>
              ) : (
                <>
                  Seven years behind a desktop taught me one rule: fast work only counts when the{" "}
                  <em>second check</em> passes.
                </>
              )}
            </h2>
            <p className="about-note">
              {isGu
                ? "હું 17 વર્ષનો છું, સુરતના કાતારગામથી. સ્પ્રેડશીટ ઓટોમેશન, ઈ-કોમર્સ ઓપરેશન્સ, 60fps રીલ્સ, બ્રાન્ડ બ્રોશર્સ અને ફ્રન્ટએન્ડ ટૂલ્સથી શરૂઆત કરીને આજે Invica Infotech માં QA ટેસ્ટર તરીકે સોફ્ટવેરની ગુણવત્તા તપાસું છું — સાથે GTU હેઠળ FY BBA ચાલુ છે."
                : "I’m 17, based in Katargam, Surat. Starting from desktop workflows, Excel sheets, e-commerce catalogs, brand brochures, 60fps edits, and browser utilities led directly to testing real software quality at Invica Infotech — alongside FY BBA under GTU."}
            </p>
          </div>

          <dl className="facts-ledger">
            {facts.map((f) => (
              <div key={f.label} className="facts-row">
                <dt className="tabular">{f.val}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <HairlineDraw />

        <div className="tool-ledger">
          {columns.map((col, ci) => (
            <div key={col.title} className={`tool-ledger__col ${ci === 2 ? "is-wide" : ""}`}>
              <div className="tool-ledger__head">
                <strong>{col.title}</strong>
                <span>{col.sub}</span>
              </div>
              <ul className="tool-rows">
                {col.items.map((item, idx) => (
                  <li
                    key={item.name}
                    className="tool-row"
                    onPointerEnter={() => playPuckHover(idx)}
                  >
                    <span className={`tool-row__mark ${item.dual ? "is-dual" : ""}`}>
                      {item.dual ? (
                        <>
                          <img src={asset(`logos/${item.dual[0]}`)} alt="" width="13" height="13" loading="eager" decoding="async" />
                          <img src={asset(`logos/${item.dual[1]}`)} alt="" width="13" height="13" loading="eager" decoding="async" />
                        </>
                      ) : (
                        <img src={asset(`logos/${item.file}`)} alt="" width="18" height="18" loading="eager" decoding="async" />
                      )}
                    </span>
                    <span className="tool-row__name">{item.name}</span>
                    <span className="tool-row__sub">{item.sub}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
