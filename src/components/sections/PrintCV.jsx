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
  githubUsername,
  links,
  posts,
  profile,
  skills,
  tools,
  videos,
} from "../../config/portfolioData";
import contribSnapshot from "../../config/githubContribSnapshot.json";
import { t } from "../../i18n";
import { VedSignature } from "../brand/VedSignature";

const cleanUrl = (url = "") => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** Resolve one or more official brand marks for a print list item. */
const logoFiles = (item = {}) => {
  if (Array.isArray(item.dual) && item.dual.length) return item.dual;
  if (item.file) return [item.file];
  if (item.slug) return [`${item.slug}.svg`];
  return [];
};

export function PrintCV({ lang = "en" }) {
  const contribData = contribSnapshot;

  const totalCommits = Object.values(contribData?.total || {}).reduce(
    (sum, n) => sum + Number(n || 0),
    0
  );

  const mergedStack = [];
  const seen = new Set();
  for (const item of [...aiTools, ...aiIdes, ...tools]) {
    if (!item?.name || seen.has(item.name)) continue;
    seen.add(item.name);
    mergedStack.push(item);
  }

  const locationText =
    typeof profile.location === "string"
      ? profile.location
      : profile.location?.[lang] || profile.location?.en || "Surat, Gujarat";
  const availabilityText = profile.availability?.[lang] || profile.availability?.en || "";
  const languagesText = profile.languages?.[lang] || profile.languages?.en || "";
  const isGu = lang === "gu";

  const generatedLabel = new Date().toLocaleDateString(isGu ? "gu-IN" : "en-IN", {
    month: "short",
    year: "numeric",
  });

  const metricItems = [
    {
      value: "7+",
      label: t("metric.years", lang),
    },
    {
      value: "~70",
      label: t("metric.wpm", lang),
    },
    {
      value: "95.31",
      label: t("metric.commerce", lang),
    },
    {
      value: `${githubRepoCount} · ${totalCommits}+`,
      label: isGu ? "GitHub રિપો · કમિટ્સ" : "GitHub Repos · Commits",
    },
  ];

  const codePosts = posts.filter((p) => p.codeBuilt);
  const clientPosts = posts.filter((p) => !p.codeBuilt);

  return (
    <div id="print-cv" className="print-cv" aria-hidden="true">
      {/* ==================== PAGE 1 : A4 RÉSUMÉ ==================== */}
      <article className="p-page p-page--one">
        <header className="p-head">
          <div className="p-head__main">
            <h1>{profile.name}</h1>
            <p className="p-role">{t("hero.role", lang)}</p>
          </div>
          <div className="p-head__contact">
            <p>{locationText}</p>
            <p>
              <a href={`mailto:${profile.email}`}>{profile.email}</a> ·{" "}
              <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
            </p>
            <p>
              <a href={links.linkedin}>{cleanUrl(links.linkedin)}</a> ·{" "}
              <a href={links.github}>{cleanUrl(links.github)}</a>
            </p>
            <p>
              <a href={links.instagram}>{cleanUrl(links.instagram)}</a> ·{" "}
              <a href={links.x}>{cleanUrl(links.x)}</a>
            </p>
          </div>
        </header>

        <div className="p-grid">
          <div className="p-col--main">
            <section className="p-section">
              <h2>{isGu ? "પ્રોફાઇલ" : "Profile"}</h2>
              <p className="p-copy">{t("hero.lead", lang)}</p>
            </section>

            <section className="p-section">
              <h2>{t("background.exp", lang)}</h2>
              {experience.map((exp) => (
                <div key={exp.id} className="p-edu p-exp-row">
                  <img
                    className="p-org-logo"
                    src={asset(exp.logo)}
                    alt={`${exp.company} logo`}
                    width="22"
                    height="22"
                    loading="eager"
                  />
                  <div>
                    <strong>
                      {exp.role?.[lang] || exp.role?.en} — {exp.company} ({exp.period?.[lang] || exp.period?.en})
                    </strong>
                    <span>
                      {exp.location?.[lang] || exp.location?.en} · {exp.summary?.[lang] || exp.summary?.en}
                    </span>
                  </div>
                </div>
              ))}
            </section>

            <section className="p-section">
              <h2>{isGu ? "મુખ્ય સ્કિલ્સ" : "Core Skills"}</h2>
              <div className="p-skills-grid">
                {skills.map((skill) => (
                  <div key={skill.id} className="p-skill">
                    <h3>{skill.title?.[lang] || skill.title?.en}</h3>
                    <ul>
                      {skill.items.slice(0, 3).map((item, idx) => (
                        <li key={idx}>{item?.[lang] || item?.en}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-section">
              <h2>{t("projects.eyebrow", lang)} — {t("projects.title", lang)}</h2>
              <div className="p-project">
                <strong>Docs Formify — {t("projects.docs.role", lang)}</strong>
                <span>
                  {t("projects.docs.desc", lang)}{" "}
                  <a href={links.docsFormify}>{cleanUrl(links.docsFormify)}</a>
                </span>
              </div>

              <div className="p-repogrid">
                {githubRepos.map((repo) => (
                  <div key={repo.name} className="p-repo">
                    <div className="p-repo__top">
                      <strong>{repo.name}</strong>
                      <span>{repo.tag?.[lang] || repo.tag?.en}</span>
                    </div>
                    <p>{repo.description?.[lang] || repo.description?.en}</p>
                    <a href={repo.live || repo.url}>{cleanUrl(repo.live || repo.url)}</a>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-section">
              <h2>{t("background.edu", lang)}</h2>
              {education.map((edu) => (
                <div key={edu.id} className="p-edu p-edu-row">
                  {edu.universityLogo ? (
                    <img
                      className="p-org-logo"
                      src={asset(edu.universityLogo)}
                      alt="Gujarat Technological University logo"
                      width="20"
                      height="24"
                      loading="eager"
                    />
                  ) : null}
                  <div>
                    <strong>
                      {edu.degree?.[lang] || edu.degree?.en} ({edu.detail?.[lang] || edu.detail?.en})
                    </strong>
                    <span>{edu.school?.[lang] || edu.school?.en}</span>
                  </div>
                </div>
              ))}
            </section>
          </div>

          <aside className="p-col--side">
            <section className="p-section">
              <h2>{isGu ? "વ્યક્તિગત વિગતો" : "Personal Details"}</h2>
              <dl className="p-details">
                <div>
                  <dt>{t("idcard.based", lang)}</dt>
                  <dd>{locationText}</dd>
                </div>
                <div>
                  <dt>{t("idcard.age", lang)}</dt>
                  <dd>
                    {profile.age} {t("idcard.years", lang)}
                  </dd>
                </div>
                <div>
                  <dt>{t("idcard.languages", lang)}</dt>
                  <dd>{languagesText}</dd>
                </div>
                <div>
                  <dt>{t("idcard.availability", lang)}</dt>
                  <dd>{availabilityText}</dd>
                </div>
              </dl>
            </section>

            <section className="p-section">
              <h2>{isGu ? "મુખ્ય આંકડા" : "Key Numbers"}</h2>
              <div className="p-metrics">
                {metricItems.map((m) => (
                  <div key={m.label}>
                    <strong>{m.value}</strong>
                    <span>{m.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-section">
              <h2>{t("ai.label", lang)}</h2>
              <ul className="p-ailist">
                {mergedStack.map((item) => (
                  <li key={item.name}>
                    {logoFiles(item).map((file) => (
                      <img
                        key={file}
                        src={asset(`logos/${file}`)}
                        alt=""
                        width="10"
                        height="10"
                        loading="eager"
                        decoding="async"
                      />
                    ))}
                    <span>{item.name}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="p-section">
              <h2>{t("background.style", lang)}</h2>
              <ul className="p-style">
                <li>{t("background.style1", lang)}</li>
                <li>{t("background.style2", lang)}</li>
                <li>{t("background.style3", lang)}</li>
              </ul>
            </section>

            <section className="p-section">
              <h2>{t("contact.social", lang)}</h2>
              <ul className="p-linklist">
                <li>
                  <a href={links.drive}>{t("contact.drive", lang)}</a>
                </li>
                <li>
                  <a href={links.docsFormify}>Docs Formify — {cleanUrl(links.docsFormify)}</a>
                </li>
                <li>
                  <a href={links.github}>GitHub — github.com/{githubUsername}</a>
                </li>
                <li>
                  <a href={links.projectHub}>Project Hub — {cleanUrl(links.projectHub)}</a>
                </li>
              </ul>
            </section>
          </aside>
        </div>

        <footer className="p-foot">
          <span className="p-foot__sig">
            <VedSignature compact />
            <span>
              {profile.name} · <a href={profile.phoneHref}>{profile.phoneDisplay}</a> ·{" "}
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </span>
          </span>
          <span>
            {locationText} · {generatedLabel}
          </span>
        </footer>
      </article>

      {/* ==================== PAGE 2 : CLIENT WORK SAMPLES ==================== */}
      <article className="p-page p-page--two">
        <header className="p-pagehead">
          <div>
            <p className="p-kicker">{t("work.eyebrow", lang)} — {profile.name}</p>
            <h2>
              {t("work.title", lang)} ({videos.length}{" "}
              {isGu ? "વિડિયો" : "Videos"} · {posts.length} {isGu ? "ડિઝાઇન્સ" : "Designs"})
            </h2>
          </div>
          <p>
            {profile.name} · <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
            <br />
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </header>

        <section className="p-sec">
          <h3 className="p-h3">
            {t("nav.videos", lang)} <span>{String(videos.length).padStart(2, "0")}</span>
          </h3>
          <ol className="p-videos">
            {videos.map((v, i) => {
              const title = v.title?.[lang] || v.title?.en;
              const category = v.category?.[lang] || v.category?.en;
              const summary = v.summary?.[lang] || v.summary?.en;
              return (
                <li key={v.id} className="p-video">
                  <span className="p-video__num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="p-video__body">
                    <strong>{title}</strong>
                    <span className="p-video__meta">
                      {v.client} · {category} · {v.duration} ({v.fps}fps) — {summary}
                    </span>
                    <a href={driveView(v.driveId)}>{driveView(v.driveId)}</a>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="p-folder">
            {t("contact.drive", lang)}:{" "}
            <a href={driveFolder}>{cleanUrl(driveFolder)}</a>
          </p>
        </section>

        <section className="p-sec">
          <h3 className="p-h3">
            {isGu ? "ક્લાયન્ટ પોસ્ટ્સ અને સર્ટિફિકેટ" : "Client Posts & Certificate"}{" "}
            <span>{String(clientPosts.length).padStart(2, "0")}</span>
          </h3>
          <div className="p-postgrid">
            {clientPosts.map((p) => {
              const title = p.title?.[lang] || p.title?.en;
              const category = p.category?.[lang] || p.category?.en;
              return (
                <figure key={p.id} className="p-post">
                  <div className="p-post__frame">
                    <img
                      className="print-portfolio-img"
                      src={asset(p.thumb || p.image)}
                      alt={title}
                      loading="eager"
                    />
                  </div>
                  <figcaption>
                    <strong>{title}</strong>
                    <span>{category}</span>
                    {p.driveId ? (
                      <a href={driveView(p.driveId)}>
                        {isGu ? "Drive માં જુઓ" : "View in Drive"}
                      </a>
                    ) : null}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <footer className="p-foot">
          <span className="p-foot__sig">
            <VedSignature compact />
            <span>
              {t("contact.drive", lang)}:{" "}
              <a href={links.drive}>{cleanUrl(links.drive)}</a>
            </span>
          </span>
          <span>
            {profile.name} · {locationText}
          </span>
        </footer>
      </article>

      {/* ==================== PAGE 3 : MULTI-PAGE INDUSTRY BROCHURES (6P + 4P + 4P) ==================== */}
      {codePosts.length > 0 ? (
        <article className="p-page p-page--three">
          <header className="p-pagehead">
            <div>
              <p className="p-kicker">
                {isGu
                  ? "02 / મલ્ટિ-પેજ A4 કોર્પોરેટ બ્રોશર્સ · સેલ્ફ-ઇનિશિએટેડ કોન્સેપ્ટ્સ"
                  : "02 / MULTI-PAGE A4 BROCHURE SYSTEMS · SELF-INITIATED CONCEPTS"}
              </p>
              <h2>
                {isGu
                  ? "ફાર્મા (6p), આર્કિટેક્ચર (4p) અને IT કોર્પોરેટ (4p) બ્રોશર્સ"
                  : "Pharma (6p), Architecture (4p) & IT Corporate (4p) Brochures"}
              </h2>
            </div>
            <p>
              Complete Multi-Page Publications (Cover, About, Operations &amp; Contact)
              <br />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </header>

          {["aurex-brochure", "vastu-brochure", "nexa-brochure"]
            .map((id) => codePosts.find((p) => p.id === id))
            .filter(Boolean)
            .map((bro) => {
              const cs = bro.caseStudy;
              const pages = bro.gallery.slice(1);
              return (
                <section key={bro.id} className="p-cs-block p-cs-block--brochure">
                  <div className="p-cs-split p-cs-split--bro">
                    <img
                      className="print-portfolio-img p-cs-heroimg p-cs-heroimg--bro"
                      src={asset(bro.image)}
                      alt={bro.title.en}
                      loading="eager"
                    />
                    <div className="p-cs-info">
                      <span className="p-cs-tag">{bro.projectType.en} · {bro.badge.en}</span>
                      <h3>{bro.title[lang] || bro.title.en}</h3>
                      <p>{cs.concept}</p>
                      <p className="p-cs-meta"><strong>Fonts:</strong> {cs.typography}</p>
                      <div className="p-cs-swatches">
                        {cs.palette.map((c) => (
                          <span key={c.hex} className="p-cs-chip">
                            <i style={{ background: c.hex }} />
                            {c.hex}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className={pages.length === 6 ? "p-strip-6" : "p-strip-4"}>
                    {pages.map((g) => (
                      <figure key={g.image} className="p-mini p-mini--bro">
                        <img className="print-portfolio-img" src={asset(g.image)} alt={g.label} loading="eager" />
                        <figcaption>{g.label}</figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              );
            })}

          <footer className="p-foot">
            <span className="p-foot__sig">
              <VedSignature compact />
              <span>All 14 A4 brochure pages coded deterministically in HTML/CSS/SVG + 4K stock photo compositing</span>
            </span>
            <span>{profile.name} · Page 3 of 4</span>
          </footer>
        </article>
      ) : null}

      {/* ==================== PAGE 4 : CAROUSEL, PACKAGING, EDITORIAL & POSTERS ==================== */}
      {codePosts.length > 0 ? (
        <article className="p-page p-page--four">
          <header className="p-pagehead">
            <div>
              <p className="p-kicker">03 / CAROUSELS, PACKAGING &amp; ART DIRECTION · SELF-INITIATED CONCEPTS</p>
              <h2>
                {isGu
                  ? "5-સ્લાઇડ કેરોસેલ, પેકેજિંગ, એડિટોરિયલ અને 3D પોસ્ટર્સ"
                  : "5-Slide Carousel, Front/Back Packaging, Editorial & Posters"}
              </h2>
            </div>
            <p>
              Distinct Typography, HEX Tokens &amp; Grid Rationale
              <br />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </header>

          {(() => {
            const vf = codePosts.find((p) => p.id === "veriflow-carousel");
            if (!vf) return null;
            const cs = vf.caseStudy;
            return (
              <section className="p-cs-block p-cs-block--tight">
                <div className="p-cs-rowhead">
                  <div>
                    <span className="p-cs-tag">{vf.projectType.en} · {vf.badge.en}</span>
                    <h3>{vf.title[lang] || vf.title.en}</h3>
                  </div>
                  <div className="p-cs-swatches">
                    {cs.palette.map((c) => (
                      <span key={c.hex} className="p-cs-chip"><i style={{ background: c.hex }} />{c.hex}</span>
                    ))}
                  </div>
                </div>
                <p className="p-cs-line"><strong>Type &amp; Grid:</strong> {cs.typography} — {cs.concept}</p>
                <div className="p-strip-5">
                  {vf.gallery.map((g) => (
                    <figure key={g.image} className="p-mini p-mini--sq">
                      <img className="print-portfolio-img" src={asset(g.image)} alt={g.label} loading="eager" />
                      <figcaption>{g.label}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            );
          })()}

          {(() => {
            const terra = codePosts.find((p) => p.id === "terra-packaging");
            if (!terra) return null;
            const cs = terra.caseStudy;
            return (
              <section className="p-cs-block p-cs-block--tight">
                <div className="p-cs-split p-cs-split--compact">
                  <img className="print-portfolio-img p-cs-heroimg p-cs-heroimg--xs" src={asset(terra.image)} alt={terra.title.en} loading="eager" />
                  <div className="p-cs-info">
                    <span className="p-cs-tag">{terra.projectType.en} · {terra.badge.en}</span>
                    <h3>{terra.title[lang] || terra.title.en}</h3>
                    <p>{cs.concept}</p>
                    <p className="p-cs-meta"><strong>Fonts:</strong> {cs.typography}</p>
                    <div className="p-cs-swatches">
                      {cs.palette.map((c) => (
                        <span key={c.hex} className="p-cs-chip"><i style={{ background: c.hex }} />{c.hex}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}

          <div className="p-casegrid p-casegrid--compact">
            {["solea-editorial", "swiss-poster", "aura-campaign", "monolith-3d-poster"]
              .map((id) => codePosts.find((p) => p.id === id))
              .filter(Boolean)
              .map((p) => {
                const cs = p.caseStudy;
                return (
                  <figure key={p.id} className="p-casecard p-casecard--compact">
                    <div className="p-casecard__frame">
                      <img className="print-portfolio-img" src={asset(p.thumb || p.image)} alt={p.title.en} loading="eager" />
                    </div>
                    <figcaption>
                      <span className="p-cs-tag">{p.projectType.en} · {p.badge.en}</span>
                      <strong>{p.title[lang] || p.title.en}</strong>
                      <p>{cs.concept}</p>
                      <div className="p-cs-meta"><strong>Type:</strong> {cs.typography}</div>
                      <div className="p-cs-swatches">
                        {cs.palette.map((c) => (
                          <span key={c.hex} className="p-cs-chip"><i style={{ background: c.hex }} />{c.hex}</span>
                        ))}
                      </div>
                    </figcaption>
                  </figure>
                );
              })}
          </div>

          <footer className="p-foot">
            <span className="p-foot__sig">
              <VedSignature compact />
              <span>Interactive multi-page brochures, 3-look lookbook &amp; full case studies available on the portfolio website</span>
            </span>
            <span>{profile.name} · Page 4 of 4</span>
          </footer>
        </article>
      ) : null}
    </div>
  );
}
