import { useEffect, useState } from "react";
import {
  aiIdes,
  aiTools,
  asset,
  driveFolder,
  driveView,
  education,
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

export default function PrintCV({ lang = "en" }) {
  const [contribData, setContribData] = useState(contribSnapshot);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubUsername}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.total && Array.isArray(data?.contributions)) {
          setContribData(data);
        }
      })
      .catch(() => {
        // Fallback silently to bundled snapshot for offline print safety
      });
    return () => controller.abort();
  }, []);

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
                <div key={edu.id} className="p-edu">
                  <strong>
                    {edu.degree?.[lang] || edu.degree?.en} ({edu.detail?.[lang] || edu.detail?.en})
                  </strong>
                  <span>{edu.school?.[lang] || edu.school?.en}</span>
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
                    {item.logo ? <img src={asset(item.logo)} alt="" /> : null}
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
            {t("nav.posts", lang)} <span>{String(posts.length).padStart(2, "0")}</span>
          </h3>
          <div className="p-postgrid">
            {posts.map((p) => {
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
                    <a href={driveView(p.driveId)}>
                      {isGu ? "Drive માં જુઓ" : "View in Drive"}
                    </a>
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
    </div>
  );
}
