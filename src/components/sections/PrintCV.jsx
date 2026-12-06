import {
  aiIdes,
  aiTools,
  asset,
  driveView,
  links,
  posts,
  profile,
  skills,
  toolNames,
  videos,
} from "../../config/portfolioData";
import { VedSignature } from "../brand/VedSignature";

export function PrintCV() {
  const year = new Date().getFullYear();
  const seenAi = new Set();
  const mergedAi = [...aiTools, ...aiIdes].filter((tool) => {
    const key = `${tool.slug}-${tool.name}`;
    if (seenAi.has(key)) return false;
    seenAi.add(key);
    return true;
  });

  return (
    <div className="print-cv" id="print-cv" aria-hidden="true">
      <article className="p-page p-page--one">
        <header className="p-head">
          <div className="p-head__main">
            <h1>Ved Mangukiya</h1>
            <p className="p-role">{profile.headline}</p>
          </div>
          <div className="p-head__contact">
            <p>Katargam, Surat, Gujarat · 17 years</p>
            <p>
              <a href={`mailto:${profile.email}`}>{profile.email}</a> ·{" "}
              <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
            </p>
            <p>
              <a href={links.linkedin}>linkedin.com/in/ved-mangukiya</a> ·{" "}
              <a href={links.github}>github.com/ved-mangukiya</a>
              <br />
              <a href={links.instagram}>instagram.com/ved_mangukiya08</a> ·{" "}
              <a href={links.x}>x.com/Mangukiya_Ved01</a>
            </p>
          </div>
        </header>

        <div className="p-grid">
          <div className="p-main">
            <section className="p-section">
              <h2>Profile</h2>
              <p className="p-copy">
                17-year-old BBA first-year student in Surat with 7+ years of hands-on computer experience. Fast, accurate
                data entry (~70 WPM), clean Excel / Google Sheets reporting and reliable e-commerce back-office support.
                Also edits programmatic 60fps promo reels, e-commerce product images and social / print brand graphics.
              </p>
              <p className="p-copy p-copy--tight">
                Uses Cursor, Claude Code &amp; AI spreadsheet helpers to move faster on deadlines — every formula, graphic
                and file is reviewed manually before sending.
              </p>
            </section>

            <section className="p-section">
              <h2>Capabilities</h2>
              <div className="p-skills-grid">
                {skills.map((skill) => (
                  <div className="p-skill" key={skill.title.en}>
                    <h3>{skill.title.en}</h3>
                    <ul>
                      {skill.items.slice(0, 2).map((item) => (
                        <li key={item.en}>{item.en}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-section">
              <h2>Selected projects</h2>
              <div className="p-project">
                <strong>Docs Formify — Creator &amp; frontend developer</strong>
                <p>
                  Client-side document platform: 2,000+ application forms, in-browser photo / signature resizing and PDF
                  compression. <a href={links.docsFormify}>docs-formify.vercel.app</a>
                </p>
              </div>
              <div className="p-project">
                <strong>Landing pages &amp; AI automation</strong>
                <p>
                  Fast website landing pages for local businesses; AI workflows for document sorting, PDF batch processing
                  and Excel / Sheets reporting.
                </p>
              </div>
            </section>

            <section className="p-section">
              <h2>Education</h2>
              <div className="p-edu">
                <strong>Bachelor of Business Administration (BBA) — 1st year, pursuing</strong>
                <span>Shree Swami Aatmanand Saraswati Institute of Technology (SSASIT), Surat · GTU</span>
              </div>
              <div className="p-edu">
                <strong>12th Commerce (H.S.C.) — GSEB · 95.31 Percentile Rank (PR)</strong>
                <span>Completed full schooling in English medium</span>
              </div>
            </section>
          </div>

          <aside className="p-side">
            <section className="p-section">
              <h2>Details</h2>
              <dl className="p-details">
                <div>
                  <dt>Age</dt>
                  <dd>17</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>Katargam, Surat, Gujarat</dd>
                </div>
                <div>
                  <dt>Availability</dt>
                  <dd>Part-time schedule · full-time output · Surat (office)</dd>
                </div>
                <div>
                  <dt>Languages</dt>
                  <dd>
                    English (fluent, school language)
                    <br />
                    Gujarati (native)
                    <br />
                    Hindi (fluent)
                  </dd>
                </div>
              </dl>
            </section>

            <section className="p-section">
              <h2>Core metrics</h2>
              <div className="p-metrics">
                <div>
                  <strong>7+</strong>
                  <span>years of computer experience</span>
                </div>
                <div>
                  <strong>~70</strong>
                  <span>WPM typing speed</span>
                </div>
                <div>
                  <strong>95.31</strong>
                  <span>12th percentile rank (PR)</span>
                </div>
                <div>
                  <strong>{videos.length}</strong>
                  <span>edited videos</span>
                </div>
              </div>
            </section>

            <section className="p-section">
              <h2>Tools</h2>
              <p className="p-copy p-copy--tight">{toolNames.join(" · ")}</p>
            </section>

            <section className="p-section">
              <h2>AI stack &amp; IDEs</h2>
              <ul className="p-ailist">
                {mergedAi.map((tool) => (
                  <li key={`${tool.slug}-${tool.name}`}>
                    <img
                      data-src={asset(`logos/${tool.slug}.svg`)}
                      width="12"
                      height="12"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                    {tool.name}
                  </li>
                ))}
              </ul>
              <p className="p-copy p-copy--tight">
                Daily hands-on workflow with Cursor, Claude Code, Antigravity &amp; ChatGPT — every output is tested manually.
              </p>
            </section>

            <section className="p-section">
              <h2>Portfolio links</h2>
              <ul className="p-linklist">
                <li>
                  <a href={links.drive}>Full edited-work folder (Google Drive)</a>
                </li>
                <li>
                  <a href={links.docsFormify}>docs-formify.vercel.app</a>
                </li>
                <li>
                  <a href={links.projectHub}>unifyxproject.netlify.app</a>
                </li>
              </ul>
            </section>

            <section className="p-section">
              <h2>Work style</h2>
              <ul className="p-style">
                <li>Explain the process once — then I handle it regularly and responsibly.</li>
                <li>Clean files and Excel sheets, so there is no repeat or recheck work.</li>
                <li>Full-time output on a part-time schedule — fast work reviewed manually before delivery.</li>
                <li>On-time delivery with full attention to quality.</li>
              </ul>
            </section>
          </aside>
        </div>

        <footer className="p-foot">
          <span>
            Ved Mangukiya · <a href={profile.phoneHref}>{profile.phoneDisplay}</a> ·{" "}
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </span>
          <span className="p-foot__sig">
            <VedSignature compact />
            <span>Portfolio CV · {year}</span>
          </span>
        </footer>
      </article>

      <article className="p-page p-page--two">
        <header className="p-pagehead">
          <div>
            <span className="p-kicker">Portfolio</span>
            <h2>Verified Video Edits &amp; Design Portfolio</h2>
          </div>
          <p>
            Ved Mangukiya · <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
            <br />
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
        </header>

        <section className="p-sec">
          <h3 className="p-h3">
            Selected edited videos <span>{videos.length}</span>
          </h3>
          <ol className="p-videos">
            {videos.map((video, index) => {
              const url = driveView(video.driveId);
              return (
                <li className="p-video" key={video.id}>
                  <span className="p-video__num">{String(index + 1).padStart(2, "0")}</span>
                  <div className="p-video__body">
                    <strong>{video.title.en}</strong>
                    <span className="p-video__meta">
                      {video.client} · {video.duration} · {video.fps}fps · {video.category.en}
                    </span>
                    <a href={url}>{url.replace("https://", "")}</a>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="p-folder">
            Full folder: <a href={links.drive}>{links.drive.replace("https://", "")}</a>
          </p>
        </section>

        <section className="p-sec">
          <h3 className="p-h3">Edited posts, photos &amp; certificate</h3>
          <div className="p-postgrid">
            {posts.map((post) => {
              const url = driveView(post.driveId);
              return (
                <figure className="p-post" key={post.id}>
                  <div className="p-post__frame">
                    <img
                      className="print-portfolio-img"
                      data-src={asset(post.image)}
                      alt={post.title.en}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <figcaption>
                    <strong>{post.title.en}</strong>
                    <span>{post.category.en}</span>
                    <a href={url}>Open in Drive ↗</a>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <footer className="p-foot">
          <span>All links are clickable in this PDF.</span>
          <span>Ved Mangukiya · Katargam, Surat · {year}</span>
        </footer>
      </article>
    </div>
  );
}
