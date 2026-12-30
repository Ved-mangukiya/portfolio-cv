import { use, useEffect, useRef } from "react";
import {
  aiIdes,
  aiTools,
  asset,
  driveFolder,
  driveView,
  education,
  experience,
  githubRepoCount,
  githubRepos,
  learning,
  links,
  loadAllPosts,
  profile,
  tools,
  videos,
} from "../../config/portfolioData";
import { QR } from "../print/qr";
import "../../styles/print.css";

/**
 * The CV on paper: exactly four A4 sheets. Mounted only while printing (see `print` in App.jsx),
 * hidden on screen, laid out by styles/print.css.
 *
 *   1  the résumé        2  client work        3  three brochures        4  concepts and the vault
 *
 * Pictures come from public/portfolio/print/, made by tools/design-studio/build-data.mjs.
 */
const designs = loadAllPosts();
const plain = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const SITE = plain(links.site);

/** "portfolio/posts/name.webp" on the web is "portfolio/print/name.jpg" on paper. */
const onPaper = (src) => asset(src.replace(/^.*\/(.+)\.webp$/, "portfolio/print/$1.jpg"));

const Qr = ({ code, label }) => (
  <svg className="cv-qr" viewBox={`0 0 ${QR[code].size} ${QR[code].size}`} role="img" aria-label={label} shapeRendering="crispEdges">
    <path d={QR[code].d} />
  </svg>
);

const Pic = ({ src, alt = "", className }) => <img className={className} src={onPaper(src)} alt={alt} />;

const Swatches = ({ colours }) => (
  <p className="cv-swatches" aria-hidden="true">
    {colours.map((c) => (
      <i key={c.hex} style={{ background: c.hex }} />
    ))}
  </p>
);

/** Typeface names only: "Archivo (700 display) · Space Mono (400 data)" becomes "Archivo, Space Mono". */
const faces = (text = "") =>
  text
    .split("·")
    .map((part) => part.replace(/\(.*?\)/g, "").trim())
    .filter(Boolean)
    .join(", ");

export function PrintCV({ lang = "en", onReady }) {
  const posts = use(designs);
  const root = useRef(null);
  const announced = useRef(false);
  const t = (en, gu) => (lang === "gu" ? gu : en);
  const pick = (value) => value?.[lang] || value?.en || value || "";
  const post = (id) => posts.find((p) => p.id === id);
  // Titles are "Name — what it is". On paper the two halves sit on two lines.
  const halves = (p) => pick(p.title).split(/\s+—\s+/);
  const shortTitle = (p) => halves(p)[0];
  const kind = (p) => halves(p)[1] || pick(p.category);

  useEffect(() => {
    if (announced.current) return;
    announced.current = true;
    onReady?.(root.current);
  }, [onReady]);

  const job = experience[0];
  const [bba, hsc] = education;
  const today = new Date().toLocaleDateString(lang === "gu" ? "gu-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
  const clients = posts.filter((p) => p.projectType.en === "Client Work").sort((a, b) => a.number - b.number);
  const wideClients = clients.filter((p) => p.size[0] / p.size[1] > 1.2);
  const clientRow = [...clients.filter((p) => !wideClients.includes(p)), ...wideClients];
  const vaultCount = posts.filter((p) => p.archiveTier === "vault").length;

  const sheet = (no, title, note, body) => (
    <article className="cv-sheet" key={no}>
      {title && (
        <header className="cv-top">
          <p className="cv-name cv-name--small">
            <span>Ved</span> <span>Mangukiya</span>
          </p>
          <h2>{title}</h2>
          <p>{note}</p>
        </header>
      )}
      {body}
      <footer className="cv-foot">
        <span>{profile.name}</span>
        <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={links.site}>{SITE}</a>
        <span>{today}</span>
        <b>{t(`Sheet ${no} of 4`, `પેજ ${no} / 4`)}</b>
      </footer>
    </article>
  );

  const skills = [
    [
      t("QA and testing", "QA અને ટેસ્ટિંગ"),
      t(
        "Functional testing, edge cases, regression checks. Layouts on phone, laptop and desktop, in several browsers. Bug reports with steps, expected and actual result, and a screenshot.",
        "ફંક્શનલ ટેસ્ટિંગ, એજ-કેસ, રિગ્રેશન ચેક. ફોન, લેપટોપ અને ડેસ્કટોપ પર અલગ અલગ બ્રાઉઝરમાં લેઆઉટ. બગ રિપોર્ટમાં ચોક્કસ સ્ટેપ, શું થવું જોઈતું હતું, શું થયું, અને સ્ક્રીનશોટ."
      ),
    ],
    [
      t("Office and data", "ઓફિસ અને ડેટા"),
      t(
        "Excel and Google Sheets: formulas, VLOOKUP, filters, reports. Word, PowerPoint, invoices and forms. Data entry at about 70 words a minute.",
        "Excel અને Google Sheets: ફોર્મ્યુલા, VLOOKUP, ફિલ્ટર, રિપોર્ટ. Word, PowerPoint, બિલ અને ફોર્મ. મિનિટના આશરે 70 શબ્દોની ઝડપે ડેટા એન્ટ્રી."
      ),
    ],
    [
      t("Shops and social", "ઓનલાઇન સેલિંગ અને સોશિયલ"),
      t(
        "Product listings on Amazon, Flipkart and Meesho. Orders, stock and dispatch sheets. Posts, captions and scheduling for Instagram and Facebook.",
        "Amazon, Flipkart અને Meesho પર પ્રોડક્ટ લિસ્ટિંગ. ઓર્ડર, સ્ટોક અને ડિસ્પેચ શીટ. Instagram અને Facebook માટે પોસ્ટ, કેપ્શન અને શેડ્યૂલિંગ."
      ),
    ],
    [
      t("Design", "ડિઝાઇન"),
      t(
        "Brochures, posters, packaging, carousels, social posts and certificates. Built in HTML, CSS and SVG or in Canva. Product photo clean-up.",
        "બ્રોશર, પોસ્ટર, પેકેજિંગ, કેરોસેલ, સોશિયલ પોસ્ટ અને સર્ટિફિકેટ. HTML, CSS અને SVG માં કે Canva માં. પ્રોડક્ટ ફોટો ક્લીન-અપ."
      ),
    ],
    [
      t("Film", "ફિલ્મ"),
      t(
        "Promo reels up to 60 frames a second, moving type, cuts on the beat. Voiceovers with ElevenLabs, shots with Veo 3 and Flow.",
        "60 fps સુધીની પ્રોમો રીલ્સ, મોશન ટાઇપોગ્રાફી, બીટ પર કટ. ElevenLabs થી વોઇસઓવર, Veo 3 અને Flow થી શોટ્સ."
      ),
    ],
    [
      t("Web", "વેબ"),
      t(
        "HTML, CSS, JavaScript and React. Small tools that run in the browser, interfaces in English and Gujarati, live on Vercel and Firebase.",
        "HTML, CSS, JavaScript અને React. બ્રાઉઝરમાં ચાલતાં નાનાં ટૂલ્સ, ઇંગ્લિશ અને ગુજરાતી ઇન્ટરફેસ, Vercel અને Firebase પર લાઇવ."
      ),
    ],
    [
      t("AI at work", "કામમાં AI"),
      t(
        "Claude Code, Cursor and Antigravity for code. ChatGPT and Gemini for research. Sheet and PDF chores automated, every result checked by hand.",
        "કોડ માટે Claude Code, Cursor અને Antigravity. રિસર્ચ માટે ChatGPT અને Gemini. શીટ અને PDF નાં કામ ઓટોમેટિક, દરેક પરિણામ હાથે ચેક."
      ),
    ],
  ];

  const repo = (name) => {
    const found = githubRepos.find((r) => r.name === name);
    return found?.live || found?.url || links.github;
  };
  const built = [
    ["Docs Formify", links.docsFormify, t("resizes photos and signatures, shrinks PDFs", "ફોટો-સહી રિસાઇઝ, PDF નાની કરે")],
    ["TheTradingFLoor", repo("TheTradingFLoor"), t("a stock market contest over a local network", "લોકલ નેટવર્ક પર સ્ટોક માર્કેટ સ્પર્ધા")],
    ["Apex-Tuition-ERP", repo("Apex-Tuition-ERP"), t("result cards for coaching classes, Excel to PDF", "કોચિંગ ક્લાસ માટે રિઝલ્ટ કાર્ડ, Excel થી PDF")],
    ["ProjectUnifyX", repo("ProjectUnifyX"), t("browser tools for students and offices", "સ્ટુડન્ટ્સ અને ઓફિસ માટે બ્રાઉઝર ટૂલ્સ")],
    ["dentaverse-web", repo("dentaverse-web"), t("page for VR therapy at the dentist", "ડેન્ટલ VR થેરાપી માટે વેબ પેજ")],
  ];

  const numbers = [
    ["7+", t("years on a computer, daily", "વર્ષથી રોજ કમ્પ્યુટર પર")],
    ["~70", t("words a minute", "શબ્દો એક મિનિટમાં")],
    ["95.31", t("percentile, 12th Commerce", "પર્સેન્ટાઇલ, 12મું કોમર્સ")],
    [String(githubRepoCount), t("public repositories", "પબ્લિક રિપોઝિટરી")],
  ];

  const seen = new Set();
  const kit = [...aiTools, ...aiIdes, ...tools].filter((x) => !seen.has(x.name) && seen.add(x.name));

  const row = (title, when, body) => (
    <section className="cv-row">
      <div>
        <h2>{title}</h2>
        {when && <p className="cv-mono">{when}</p>}
      </div>
      <div>{body}</div>
    </section>
  );

  const brochure = (id, pages) => {
    const p = post(id);
    if (!p) return null;
    const files = Array.from({ length: pages }, (_, i) => `portfolio/posts/${id}-p${i + 1}.webp`);
    return (
      <section className={`cv-brochure cv-brochure--${pages}`} key={id}>
        <Pic className="cv-brochure__cover" src={files[0]} alt={`${shortTitle(p)}, ${t("cover", "કવર")}`} />
        <div className="cv-brochure__text">
          <h3>{shortTitle(p)}</h3>
          <p className="cv-mono">{t(`A4, ${pages} pages`, `A4, ${pages} પેજ`)}</p>
          <p>{pick(p.summary)}</p>
          <p className="cv-faces">{faces(p.caseStudy?.typography)}</p>
          <Swatches colours={p.caseStudy?.palette || []} />
        </div>
        <div className="cv-brochure__pages">
          {files.slice(1).map((src, i) => (
            <Pic key={src} src={src} alt={t(`page ${i + 2}`, `પેજ ${i + 2}`)} />
          ))}
        </div>
      </section>
    );
  };

  const work = (id) => {
    const p = post(id);
    if (!p) return null;
    return (
      <figure key={id} style={{ flexGrow: p.size[0] / p.size[1] }} className="cv-work">
        <Pic src={p.image} alt={pick(p.title)} />
        <figcaption>
          <b>{shortTitle(p)}</b>
          {kind(p)}
        </figcaption>
      </figure>
    );
  };

  return (
    <div className="print-cv" id="print-cv" ref={root} lang={lang}>
      {sheet(
        1,
        null,
        null,
        <>
          <header className="cv-head">
            <h1 className="cv-name">
              <span>Ved</span> <span>Mangukiya</span>
            </h1>
            <p className="cv-role">
              {t("QA tester. First-year BBA student. Designer, film editor and builder.", "QA ટેસ્ટર. FY BBA સ્ટુડન્ટ. ડિઝાઇનર, ફિલ્મ એડિટર અને વેબ ડેવલપર.")}
            </p>
            <ul className="cv-contact">
              <li>
                <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
                <span>{t(profile.location, "કતારગામ, સુરત, ગુજરાત")}</span>
              </li>
              <li>
                <a href={links.linkedin}>{plain(links.linkedin)}</a>
                <a href={links.github}>{plain(links.github)}</a>
                <a href={links.site}>{SITE}</a>
              </li>
            </ul>
          </header>

          <div className="cv-body">
            <div>
              {row(
                t("Profile", "પરિચય"),
                null,
                <p className="cv-lead">
                  {t(
                    "I test web and mobile software at Invica Infotech and study business under GTU at the same time. Outside that I design, cut films and build small tools for the browser. I pick up new software quickly, and I look at my work twice before anyone else sees it once.",
                    "Invica Infotech માં વેબ અને મોબાઇલ સોફ્ટવેર ટેસ્ટ કરું છું અને સાથે GTU હેઠળ BBA ભણું છું. એ સિવાય ડિઝાઇન કરું છું, ફિલ્મ એડિટ કરું છું અને બ્રાઉઝર માટે નાનાં ટૂલ્સ બનાવું છું. નવું સોફ્ટવેર ઝડપથી શીખી લઉં છું, અને કોઈ એક વાર જુએ એ પહેલાં મારું કામ હું બે વાર જોઈ લઉં છું."
                  )}
                </p>
              )}
              {row(
                t("Experience", "અનુભવ"),
                pick(job.period),
                <div className="cv-org">
                  <div>
                    <h3>
                      {pick(job.role)}, {job.company}
                    </h3>
                    <p className="cv-quiet">{pick(job.location)}</p>
                    <p>
                      {t(
                        "Software, web and mobile app company. I run functional checks before release, inspect layouts across screen sizes and browsers, write bug reports that can be repeated step by step, and test again after the fix.",
                        "સોફ્ટવેર, વેબ અને મોબાઇલ એપ કંપની. રિલીઝ પહેલાં ફંક્શનલ ચેક કરું છું, અલગ અલગ સ્ક્રીન અને બ્રાઉઝરમાં લેઆઉટ તપાસું છું, સ્ટેપ-બાય-સ્ટેપ ફરી કરી શકાય એવા બગ રિપોર્ટ લખું છું અને ફિક્સ પછી ફરી ટેસ્ટ કરું છું."
                      )}
                    </p>
                  </div>
                  <img src={asset(job.logo)} alt="Invica Infotech" />
                </div>
              )}
              {row(
                t("Education", "અભ્યાસ"),
                "2026 – 2030",
                <>
                  <div className="cv-org">
                    <div>
                      <h3>{pick(bba.degree)}</h3>
                      <p>
                        {t(
                          "First year, alongside the job. SSASIT, Surat, affiliated with Gujarat Technological University (GTU).",
                          "પહેલું વર્ષ, જોબની સાથે. SSASIT, સુરત. ગુજરાત ટેક્નોલોજીકલ યુનિવર્સિટી (GTU) સંલગ્ન."
                        )}
                      </p>
                    </div>
                    <img src={asset(bba.universityLogo)} alt="Gujarat Technological University" />
                  </div>
                  <h3>{pick(hsc.degree)}</h3>
                  <p>{t("GSEB, 95.31 percentile rank. Whole schooling in English medium.", "GSEB, 95.31 પર્સેન્ટાઇલ રેન્ક. આખું સ્કૂલિંગ ઇંગ્લિશ મીડિયમમાં.")}</p>
                </>
              )}
              {row(
                t("Course", "કોર્સ"),
                t("Nov 2026 – Apr 2027", "નવે 2026 – એપ્રિલ 2027"),
                <>
                  <h3>
                    {learning.name}, {pick(learning.title)}
                  </h3>
                  <p className="cv-quiet">{learning.by}</p>
                  <p>
                    {t(
                      `Weeks 1 to ${learning.weeksDone} finished on ${pick(learning.asOf)}. I am building ${learning.project.name}, a placement portal, through the first twelve weeks. In round 2 of ${learning.quiz.name}: ${learning.quiz.correct} of ${learning.quiz.questions} right in ${learning.quiz.seconds} seconds, 2nd in college, 35th in Surat, 80th in India.`,
                      `${pick(learning.asOf)} સુધીમાં પહેલાં ${learning.weeksDone} અઠવાડિયાં પૂરાં. શરૂઆતનાં બાર અઠવાડિયાંમાં ${learning.project.name} નામનું પ્લેસમેન્ટ પોર્ટલ બનાવું છું. ${learning.quiz.name} રાઉન્ડ 2: ${learning.quiz.seconds} સેકન્ડમાં ${learning.quiz.questions} માંથી ${learning.quiz.correct} સાચા, કોલેજમાં 2જો, સુરતમાં 35મો, ભારતમાં 80મો.`
                    )}
                  </p>
                </>
              )}
              {row(
                t("Built", "બનાવેલું"),
                t("live or open source", "લાઇવ કે ઓપન સોર્સ"),
                <ul className="cv-built">
                  {built.map(([name, url, text]) => (
                    <li key={name}>
                      <a href={url}>{name}</a>
                      {text}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside>
              <dl className="cv-numbers">
                {numbers.map(([n, label]) => (
                  <div key={label}>
                    <dt>{n}</dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
              <section>
                <h2>{t("Details", "વિગતો")}</h2>
                <p>
                  {t("Age", "ઉંમર")} {profile.age}
                  <br />
                  {t("English, Gujarati, Hindi", "ઇંગ્લિશ, ગુજરાતી, હિન્દી")}
                </p>
              </section>
              <section className="cv-scan">
                <Qr code="site" label={SITE} />
                <p>{t("Everything on these four sheets, moving: films, zoom, 50 designs.", "આ ચાર પેજનું બધું જ, હલતું-ચાલતું: ફિલ્મો, ઝૂમ, 50 ડિઝાઇન.")}</p>
              </section>
            </aside>
          </div>

          <section className="cv-skills">
            {skills.map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </section>
          <ul className="cv-kit" aria-label={t("Tools", "ટૂલ્સ")}>
            {kit.map((x) => (
              <li key={x.name}>
                {(x.dual || [x.file || `${x.slug}.svg`]).map((file) => (
                  <img key={file} src={asset(`logos/${file}`)} alt="" />
                ))}
                {x.name}
              </li>
            ))}
          </ul>
        </>
      )}

      {sheet(
        2,
        t("Client work", "ક્લાયન્ટનું કામ"),
        t("Six films and six designs, made for and delivered to clients. The films play on the site and on Drive.", "ક્લાયન્ટ માટે બનાવેલી અને આપેલી છ ફિલ્મો અને છ ડિઝાઇન. ફિલ્મો સાઇટ પર અને Drive માં જોઈ શકાય."),
        <>
          <ol className="cv-films">
            {videos.map((v) => (
              <li key={v.id}>
                <Pic src={v.poster} alt="" />
                <div>
                  <h3>
                    <a href={driveView(v.driveId)}>
                      {halves(v)[0]}
                      <br />
                      {halves(v)[1]}
                    </a>
                  </h3>
                  <p className="cv-mono">
                    {v.duration} · {v.fps} fps
                  </p>
                  <p className="cv-quiet">{v.client}</p>
                  <p>{pick(v.summary)}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="cv-drive">
            {t("Every finished file:", "બધી ફાઇનલ ફાઇલ્સ:")} <a href={driveFolder}>{t("Google Drive folder", "Google Drive ફોલ્ડર")}</a>
          </p>
          <div className="cv-shelf">{clientRow.slice(0, 3).map((p) => work(p.id))}</div>
          <div className="cv-shelf cv-shelf--last">{clientRow.slice(3).map((p) => work(p.id))}</div>
        </>
      )}

      {sheet(
        3,
        t("Three brochures", "ત્રણ બ્રોશર"),
        t(
          "Self-initiated concepts. The companies are invented. All 14 pages were laid out in HTML, CSS and SVG and rendered at print size.",
          "સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ. કંપનીઓ કાલ્પનિક છે. બધાં 14 પેજ HTML, CSS અને SVG માં લેઆઉટ કરીને પ્રિન્ટ સાઇઝમાં રેન્ડર કરેલાં છે."
        ),
        <>
          {brochure("aurex-brochure", 6)}
          {brochure("vastu-brochure", 4)}
          {brochure("nexa-brochure", 4)}
        </>
      )}

      {sheet(
        4,
        t("Posters, packs, covers", "પોસ્ટર, પેક, કવર"),
        t("Self-initiated concepts for invented brands, each in a style of its own.", "કાલ્પનિક બ્રાન્ડ્સ માટે સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ, દરેક પોતાની અલગ સ્ટાઇલમાં."),
        <>
          <div className="cv-shelf">{["ignis-cinema-poster", "swiss-poster", "monolith-3d-poster", "midnight-comic-issue", "solea-editorial"].map((id) => work(id))}</div>
          <div className="cv-shelf">{["nocturne-vinyl-sleeve", "terra-packaging", "aura-campaign", "surat-sticker-sheet"].map((id) => work(id))}</div>
          {post("veriflow-carousel") && (
            <figure className="cv-strip">
              <div>
                {["carousel", "s2", "s3", "s4", "s5"].map((slide) => (
                  <Pic key={slide} src={`portfolio/posts/veriflow-${slide}.webp`} alt="" />
                ))}
              </div>
              <figcaption className="cv-work__text">
                <b>{shortTitle(post("veriflow-carousel"))}</b>
                {kind(post("veriflow-carousel"))}
              </figcaption>
            </figure>
          )}
          <section className="cv-vault">
            <Pic src="portfolio/posts/vault.webp" alt="" />
            <div>
              <Qr code="vault" label={`${SITE}/#vault`} />
              <div>
                <h3>{t(`${vaultCount} more in the vault`, `વોલ્ટમાં બીજી ${vaultCount}`)}</h3>
                <p>
                  {t(
                    `All ${posts.length} designs are on the site, each with its grid, its colours, its type and where its photos come from. Scan, or type `,
                    `બધી ${posts.length} ડિઝાઇન સાઇટ પર છે, દરેક સાથે એની ગ્રિડ, રંગો, ફોન્ટ અને ફોટા ક્યાંથી આવ્યા એ. સ્કેન કરો, અથવા `
                  )}
                  <span className="cv-site">{SITE}</span>
                  {t(" and press V.", " ખોલીને V દબાવો.")}
                </p>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default PrintCV;
