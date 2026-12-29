import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { asset, driveView, links, posts, videos } from "../../config/portfolioData";
import { ActionIcon } from "../icons/TechIcons";
import { ClipWipeReveal, HairlineDraw, HorizontalDriftType, PlateParallaxFrame } from "../scene/CinemaMotion";
import { playHover, playModalOpen, playSwitch } from "../../utils/feedbackEngine";

const POST_FILTERS = [
  { id: "all", label: { en: "All", gu: "બધા" } },
  { id: "brochures", label: { en: "Brochures", gu: "બ્રોશર" } },
  { id: "carousels", label: { en: "Carousels", gu: "કેરોસેલ" } },
  { id: "posters", label: { en: "Posters & Ads", gu: "પોસ્ટર્સ" } },
  { id: "branding", label: { en: "Packaging", gu: "પેકેજિંગ" } },
  { id: "client", label: { en: "Client Work", gu: "ક્લાયન્ટ" } },
];

const FEATURE_IDS = ["aurex-brochure", "vastu-brochure"];
const DIPTYCH_IDS = ["veriflow-carousel", "solea-editorial"];

/**
 * Scene 04 — "Project Cinema" (Full-Bleed Matte Darkroom #111110).
 * Asymmetric editorial showcase plates + screening-room contact sheet archive.
 */
export function ProjectCinemaScene({ lang, workTab, onTabChange, onOpenPost, onOpenCinema }) {
  const [filter, setFilter] = useState("all");
  const isGu = lang === "gu";

  const featured = useMemo(
    () => FEATURE_IDS.map((id) => posts.find((p) => p.id === id)).filter(Boolean),
    []
  );
  const diptych = useMemo(
    () => DIPTYCH_IDS.map((id) => posts.find((p) => p.id === id)).filter(Boolean),
    []
  );
  const filtered = useMemo(
    () => (filter === "all" ? posts : posts.filter((p) => p.filterGroup === filter)),
    [filter]
  );

  const openPostById = (id) => {
    const idx = posts.findIndex((p) => p.id === id);
    if (idx >= 0) {
      playModalOpen();
      onOpenPost(idx);
    }
  };

  return (
    <section className="scene scene--dark cinema-scene" id="work">
      <HorizontalDriftType text="ARCHIVE · 2026" direction={-1} className="is-dark" />

      <div className="wrap">
        <div className="scene-kicker is-dark">
          <span className="idx">03</span>
          <span className="rule-short" aria-hidden="true" />
          <span>{isGu ? "સિલેક્ટેડ વર્ક · કેસ સ્ટડીઝ" : "SELECTED WORK · PROJECT CINEMA"}</span>
        </div>

        <div className="cinema-head">
          <h2 className="display-lg is-light">
            {isGu ? (
              <>
                ડિઝાઇન, પ્રિન્ટ અને <em>60fps રીલ્સ.</em>
              </>
            ) : (
              <>
                Print systems, campaigns &amp; <em>60fps reels.</em>
              </>
            )}
          </h2>
          <p className="editorial-lead is-dark">
            {isGu
              ? "15 વેરિફાઇડ ડિઝાઇન્સ (મલ્ટિ-પેજ A4 બ્રોશર, કેરોસેલ, પોસ્ટર્સ અને ક્લાયન્ટ કામ) અને 6 ક્લાયન્ટ 60fps વિડિયો રીલ્સ. કોઈપણ પ્લેટ પર ક્લિક કરી ફુલ-ક્વોલિટી PNG અને કેસ સ્ટડી જુઓ."
              : "15 verified publications, campaigns, and client graphics alongside 6 client 60fps reels. Open any plate to inspect multi-page spreads, HEX tokens, typography specs, and lossless PNG masters."}
          </p>
        </div>

        {/* FULL-WIDTH ASYMMETRIC FEATURE PLATES */}
        <div className="feature-plates">
          {featured.map((item, i) => {
            const reverse = i % 2 === 1;
            const cs = item.caseStudy;
            return (
              <article
                key={item.id}
                className={`feature-plate ${reverse ? "is-reversed" : ""}`}
              >
                <div className="feature-plate__visual">
                  <button
                    type="button"
                    className="plate-trigger"
                    data-cursor="Inspect"
                    aria-label={`Inspect ${item.title[lang]}`}
                    onPointerEnter={playHover}
                    onClick={() => openPostById(item.id)}
                  >
                    <ClipWipeReveal direction={reverse ? "right" : "left"}>
                      <PlateParallaxFrame>
                        <img
                          src={asset(item.image)}
                          alt={item.title.en}
                          width="1200"
                          height="848"
                          loading="lazy"
                        />
                      </PlateParallaxFrame>
                    </ClipWipeReveal>
                  </button>
                </div>

                <div className="feature-plate__copy">
                  <div className="plate-meta">
                    <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                    <span>{item.badge?.[lang] || item.badge?.en}</span>
                    <span>{item.projectType?.[lang] || item.projectType?.en}</span>
                  </div>
                  <h3>{item.title[lang]}</h3>
                  <p>{item.summary[lang]}</p>
                  {cs ? (
                    <div className="plate-tokens">
                      <span className="plate-type">{cs.typography}</span>
                      <div className="plate-swatches" aria-label="Color palette">
                        {cs.palette.map((c) => (
                          <i key={c.hex} style={{ background: c.hex }} title={`${c.hex} · ${c.role}`} />
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    className="ink-link is-light"
                    data-cursor="Inspect"
                    onClick={() => openPostById(item.id)}
                  >
                    <span>{isGu ? "કેસ સ્ટડી અને પેજ જુઓ" : "Inspect full publication"}</span>
                    <ActionIcon name="arrow" size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* OFFSET EDITORIAL DIPTYCH */}
        <div className="diptych">
          {diptych.map((item, i) => (
            <article key={item.id} className={`diptych__item ${i === 1 ? "is-offset" : ""}`}>
              <button
                type="button"
                className="plate-trigger"
                data-cursor="Inspect"
                aria-label={`Inspect ${item.title[lang]}`}
                onPointerEnter={playHover}
                onClick={() => openPostById(item.id)}
              >
                <ClipWipeReveal direction="up" delay={i * 0.1}>
                  <div className="diptych__frame">
                    <img
                      src={asset(item.image)}
                      alt={item.title.en}
                      width="900"
                      height="900"
                      loading="lazy"
                    />
                  </div>
                </ClipWipeReveal>
              </button>
              <div className="diptych__caption">
                <div>
                  <span className="plate-sub">{item.category[lang]}</span>
                  <h3>{item.title[lang]}</h3>
                </div>
                <span className="plate-badge-line">{item.badge?.[lang]}</span>
              </div>
            </article>
          ))}
        </div>

        <HairlineDraw className="is-dark" />

        {/* UNDERLINED ARCHIVE SWITCHER */}
        <div className="archive-bar">
          <div className="archive-tabs" role="tablist" aria-label="Archive view">
            <button
              type="button"
              role="tab"
              aria-selected={workTab === "posts"}
              className={`archive-tab ${workTab === "posts" ? "is-active" : ""}`}
              onClick={() => {
                if (workTab !== "posts") {
                  playSwitch();
                  onTabChange("posts");
                }
              }}
            >
              <span>{isGu ? "બધી ડિઝાઇન્સ" : "All Designs"}</span>
              <sup>{posts.length}</sup>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workTab === "videos"}
              className={`archive-tab ${workTab === "videos" ? "is-active" : ""}`}
              onClick={() => {
                if (workTab !== "videos") {
                  playSwitch();
                  onTabChange("videos");
                }
              }}
            >
              <span>{isGu ? "60fps વિડિયો રીલ્સ" : "60fps Film Reels"}</span>
              <sup>{videos.length}</sup>
            </button>
          </div>

          <a href={links.drive} target="_blank" rel="noopener" className="ink-link is-light is-subtle">
            <span>{isGu ? "Google Drive આર્કાઇવ" : "Full Drive Archive"}</span>
            <ActionIcon name="arrow" size={13} />
          </a>
        </div>

        <AnimatePresence mode="wait">
          {workTab === "posts" ? (
            <motion.div
              key="archive-posts"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="filter-line" role="group" aria-label="Filter designs">
                {POST_FILTERS.map((f) => {
                  const count =
                    f.id === "all"
                      ? posts.length
                      : posts.filter((p) => p.filterGroup === f.id).length;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      className={`filter-btn ${filter === f.id ? "is-active" : ""}`}
                      aria-pressed={filter === f.id}
                      onClick={() => {
                        playSwitch();
                        setFilter(f.id);
                      }}
                    >
                      {f.label[lang]} <span>{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="contact-sheet">
                {filtered.map((post, idx) => (
                  <article key={post.id} className="sheet-item">
                    <button
                      type="button"
                      className={`sheet-item__media ${post.fit === "contain" ? "is-contain" : ""}`}
                      data-cursor="Inspect"
                      aria-label={`Open ${post.title[lang]}`}
                      onPointerEnter={playHover}
                      onClick={() => openPostById(post.id)}
                    >
                      <img
                        src={asset(post.thumb)}
                        alt={post.title.en}
                        width="600"
                        height={post.ratio === "landscape" ? 424 : 600}
                        loading={idx < 6 ? "eager" : "lazy"}
                      />
                    </button>
                    <div className="sheet-item__meta">
                      <span className="sheet-item__idx">{String(idx + 1).padStart(2, "0")}</span>
                      <div>
                        <h4>{post.title[lang]}</h4>
                        <p>{post.category[lang]}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="archive-videos"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="film-strip"
            >
              {videos.map((v, idx) => (
                <article key={v.id} className="film-frame">
                  <button
                    type="button"
                    className="film-frame__poster"
                    data-cursor="Play"
                    aria-label={`Play ${v.title[lang]}`}
                    onPointerEnter={playHover}
                    onClick={() => {
                      playModalOpen();
                      onOpenCinema(v.id);
                    }}
                  >
                    <img
                      src={asset(v.poster)}
                      alt={v.title.en}
                      width="720"
                      height="1280"
                      loading="lazy"
                    />
                    <span className="film-frame__play" aria-hidden="true">
                      <ActionIcon name="play" size={18} />
                    </span>
                    <span className="film-frame__time">
                      {v.duration} · {v.fps}FPS
                    </span>
                  </button>
                  <div className="film-frame__meta">
                    <span className="sheet-item__idx">R{String(idx + 1).padStart(2, "0")}</span>
                    <div>
                      <h4>{v.title[lang]}</h4>
                      <p>{v.client}</p>
                      <a
                        href={driveView(v.driveId)}
                        target="_blank"
                        rel="noopener"
                        className="film-frame__drive"
                      >
                        Drive ↗
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
