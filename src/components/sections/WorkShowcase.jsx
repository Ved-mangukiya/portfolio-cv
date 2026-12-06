import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  asset,
  driveEmbed,
  driveThumb,
  driveView,
  links,
  posts,
  videos,
} from "../../config/portfolioData";
import { t } from "../../i18n";
import { ActionIcon } from "../icons/TechIcons";
import { LiquidGlassSurface } from "../glass/LiquidGlassSurface";

function getVideoUrl(driveId) {
  const base = driveEmbed(driveId);
  return `${base}${base.includes("?") ? "&" : "?"}autoplay=1`;
}

function ImageWithDriveFallback({ src, srcSet, sizes, driveId, driveSize, width, height, alt, className }) {
  const [fallbackTried, setFallbackTried] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleError = (e) => {
    if (!fallbackTried && driveId) {
      setFallbackTried(true);
      e.currentTarget.removeAttribute("srcset");
      e.currentTarget.src = driveThumb(driveId, driveSize);
      return;
    }
    setFailed(true);
  };

  if (failed) {
    return (
      <div className="media-fallback">
        <span>{alt}</span>
        {driveId ? (
          <a href={driveView(driveId)} target="_blank" rel="noopener">
            Open in Drive ↗
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      srcSet={fallbackTried ? undefined : srcSet}
      sizes={fallbackTried ? undefined : sizes}
      width={width}
      height={height}
      alt={alt}
      className={`${className || ""} is-ready`.trim()}
      loading="lazy"
      decoding="async"
      onError={handleError}
    />
  );
}

export function WorkShowcase({
  lang,
  activeTab,
  onTabChange,
  onOpenCinema,
  onOpenPost,
  activePlayingId,
  setActivePlayingId,
}) {
  const [activeVideoDot, setActiveVideoDot] = useState(0);
  const [activePostDot, setActivePostDot] = useState(0);
  const [loadedVideoId, setLoadedVideoId] = useState(null);
  const videoGridRef = useRef(null);
  const postGridRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && activePlayingId) {
          setActivePlayingId(null);
          setLoadedVideoId(null);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [activePlayingId, setActivePlayingId]);

  useEffect(() => {
    if (activeTab !== "videos" && activePlayingId) {
      setActivePlayingId(null);
      setLoadedVideoId(null);
    }
  }, [activeTab, activePlayingId, setActivePlayingId]);

  const scrollRail = (ref, dir) => {
    const el = ref.current;
    if (!el) return;
    const step = (el.firstElementChild?.offsetWidth || 280) + 16;
    el.scrollBy({ left: dir * step * (window.innerWidth >= 900 ? 2 : 1), behavior: "smooth" });
  };

  const handleRailScroll = (ref, count, setter) => {
    const el = ref.current;
    if (!el) return;
    const step = (el.firstElementChild?.offsetWidth || 260) + 16;
    const idx = Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / step)));
    setter(idx);
  };

  const startInlineVideo = (id) => {
    setActivePlayingId(id);
    setLoadedVideoId(null);
    window.setTimeout(() => {
      setLoadedVideoId((curr) => (curr === null ? id : curr));
    }, 1500);
  };

  const stopInlineVideo = () => {
    setActivePlayingId(null);
    setLoadedVideoId(null);
  };

  return (
    <section className="section" id="work" ref={sectionRef}>
      <div className="container">
        <header className="section__head">
          <p className="eyebrow">
            <span>{t("work.eyebrow", lang)}</span>
          </p>
          <div className="section__headrow">
            <h2>{t("work.title", lang)}</h2>
            <p className="section__sub">{t("work.sub", lang)}</p>
          </div>
        </header>

        <div className="work-controls-row">
          <LiquidGlassSurface
            variant="pill"
            iframeSafe
            className="tabs glass-surface"
            role="tablist"
            aria-label="Portfolio sections"
            data-active={activeTab}
          >
            <button
              className={`tab ${activeTab === "videos" ? "is-active" : ""}`}
              id="tab-videos"
              type="button"
              role="tab"
              aria-selected={activeTab === "videos"}
              aria-controls="panel-videos"
              onClick={() => onTabChange("videos")}
            >
              {activeTab === "videos" ? (
                <motion.span
                  layoutId="work-tab-pill"
                  className="tabs__pill tabs__pill--motion"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  aria-hidden="true"
                />
              ) : null}
              <ActionIcon name="clapperboard" size={16} />
              <span>{t("work.tabVideos", lang)}</span>
              <span className="tab__count">{videos.length}</span>
            </button>
            <button
              className={`tab ${activeTab === "posts" ? "is-active" : ""}`}
              id="tab-posts"
              type="button"
              role="tab"
              aria-selected={activeTab === "posts"}
              aria-controls="panel-posts"
              tabIndex={activeTab === "posts" ? 0 : -1}
              onClick={() => onTabChange("posts")}
            >
              {activeTab === "posts" ? (
                <motion.span
                  layoutId="work-tab-pill"
                  className="tabs__pill tabs__pill--motion"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  aria-hidden="true"
                />
              ) : null}
              <ActionIcon name="images" size={16} />
              <span>{t("work.tabPosts", lang)}</span>
              <span className="tab__count">{posts.length}</span>
            </button>
          </LiquidGlassSurface>

          <div className={`rail-arrows ${activeTab === "posts" ? "rail-arrows--mobile-only" : ""}`} aria-label="Scroll items">
            <button
              type="button"
              className="icon-btn rail-arrow"
              aria-label={t("modal.prev", lang)}
              onClick={() => scrollRail(activeTab === "videos" ? videoGridRef : postGridRef, -1)}
            >
              <ActionIcon name="chevronLeft" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn rail-arrow"
              aria-label={t("modal.next", lang)}
              onClick={() => scrollRail(activeTab === "videos" ? videoGridRef : postGridRef, 1)}
            >
              <ActionIcon name="chevronRight" size={16} />
            </button>
            <a className="text-link rail-drive" href={links.drive} target="_blank" rel="noopener">
              <span>{t("work.openDrive", lang)}</span>
              <ActionIcon name="arrow" size={14} />
            </a>
          </div>
        </div>

        {/* Single compact horizontal filmstrip row for Videos (saves ~800px height while keeping all 6!) */}
        <div
          className="tabpanel"
          id="panel-videos"
          role="tabpanel"
          aria-labelledby="tab-videos"
          hidden={activeTab !== "videos"}
        >
          <div
            className="video-grid video-grid--rail"
            id="video-grid"
            ref={videoGridRef}
            onScroll={() => handleRailScroll(videoGridRef, videos.length, setActiveVideoDot)}
          >
            {videos.map((video, index) => {
              const title = video.title[lang] || video.title.en;
              const isPlaying = activePlayingId === video.id;
              const isLoaded = isPlaying && loadedVideoId === video.id;

              return (
                <motion.article
                  key={video.id}
                  className="video-card lg-surface lg-surface--card"
                  data-id={video.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.38,
                    delay: Math.min(index * 0.04, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <div className="video-media">
                    <div
                      className={`video-player-box ${isLoaded ? "is-frame-ready" : ""}`}
                      data-player={video.id}
                      data-state={isPlaying ? "playing" : "poster"}
                      data-cursor={isPlaying ? "" : "Play"}
                      onClick={(e) => {
                        if (!isPlaying && !e.target.closest("a, button")) {
                          startInlineVideo(video.id);
                        }
                      }}
                    >
                      <ImageWithDriveFallback
                        src={asset(video.poster)}
                        driveId={video.driveId}
                        driveSize={720}
                        width={720}
                        height={1280}
                        alt={`Video poster — ${video.title.en}`}
                        className="poster js-fade"
                      />
                      <span className="scrim" aria-hidden="true" />

                      {isPlaying ? (
                        <iframe
                          className={`video-iframe ${isLoaded ? "is-loaded" : ""}`}
                          src={getVideoUrl(video.driveId)}
                          title={video.title.en}
                          allow="autoplay; fullscreen; encrypted-media"
                          allowFullScreen
                          referrerPolicy="strict-origin-when-cross-origin"
                          onLoad={() => setLoadedVideoId(video.id)}
                        />
                      ) : null}

                      {!isPlaying ? (
                        <button
                          type="button"
                          className="play-overlay"
                          aria-label={`${t("work.play", lang)} — ${title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            startInlineVideo(video.id);
                          }}
                        >
                          <span className="play-btn" aria-hidden="true">
                            <ActionIcon name="play" size={20} />
                          </span>
                          <span className="play-caption">
                            <strong>{t("work.play", lang)}</strong>
                            <span>
                              {video.duration} · {video.fps}fps
                            </span>
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="player-close"
                          aria-label={t("work.closePlayer", lang)}
                          onClick={(e) => {
                            e.stopPropagation();
                            stopInlineVideo();
                          }}
                        >
                          <ActionIcon name="x" size={16} />
                        </button>
                      )}

                      {isPlaying && !isLoaded ? (
                        <div className="player-loading">{t("load.video", lang)}</div>
                      ) : null}
                    </div>
                  </div>

                  <div className="video-body">
                    <div className="video-meta-row">
                      <span className="video-cat">{video.category[lang] || video.category.en}</span>
                      <span className="video-duration-pill">
                        {video.duration} · {video.fps}fps
                      </span>
                    </div>
                    <h3 className="video-title">{title}</h3>
                    <p className="video-client">{video.client}</p>
                    <p className="video-summary">{video.summary[lang] || video.summary.en}</p>

                    <div className="video-actions">
                      <button
                        className="mini-btn"
                        type="button"
                        data-cursor="Watch"
                        aria-label={`${t("work.watchLarger", lang)} — ${title}`}
                        onClick={() => {
                          stopInlineVideo();
                          onOpenCinema(video.id);
                        }}
                      >
                        <ActionIcon name="expand" size={14} />
                        <span>{t("work.watchLarger", lang)}</span>
                      </button>
                      <a
                        className="video-drive-link"
                        href={driveView(video.driveId)}
                        target="_blank"
                        rel="noopener"
                        aria-label={`${t("work.openDrive", lang)} — ${title}`}
                      >
                        <span>{t("work.openDrive", lang)}</span>
                        <ActionIcon name="arrow" size={13} />
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <div className="video-carousel-meta" id="video-carousel-meta" aria-hidden="true">
            <div className="video-dots">
              {videos.map((v, i) => (
                <span key={v.id} className={i === activeVideoDot ? "is-on" : ""} />
              ))}
            </div>
            <span className="video-swipe-hint">{t("work.swipe", lang)}</span>
          </div>
        </div>

        {/* Single compact horizontal filmstrip row for Posts */}
        <div
          className="tabpanel"
          id="panel-posts"
          role="tabpanel"
          aria-labelledby="tab-posts"
          hidden={activeTab !== "posts"}
        >
          <div
            className="post-grid post-grid--rail"
            id="post-grid"
            ref={postGridRef}
            onScroll={() => handleRailScroll(postGridRef, posts.length, setActivePostDot)}
          >
            {posts.map((post, index) => {
              const title = post.title[lang] || post.title.en;
              const isLandscape = post.ratio === "landscape";
              return (
                <motion.article
                  key={post.id}
                  className="post-card lg-surface lg-surface--card"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.36,
                    delay: Math.min(index * 0.04, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <button
                    className={`post-card__media ${post.fit === "contain" ? "is-contain" : ""}`}
                    type="button"
                    data-cursor="Zoom"
                    aria-label={`${t("work.tapPost", lang)} — ${title}`}
                    onClick={() => onOpenPost(index)}
                  >
                    <ImageWithDriveFallback
                      src={asset(post.thumb)}
                      srcSet={`${asset(post.thumb)} 600w, ${asset(post.image)} 1200w`}
                      sizes="(min-width: 900px) 30vw, 66vw"
                      driveId={post.driveId}
                      driveSize={600}
                      width={600}
                      height={isLandscape ? 424 : 600}
                      alt={post.title.en}
                      className="js-fade"
                    />
                    <span className="post-card__zoom" aria-hidden="true">
                      <ActionIcon name="expand" size={14} />
                    </span>
                  </button>
                  <div className="post-card__body">
                    <span className="post-card__cat">{post.category[lang] || post.category.en}</span>
                    <h3 className="post-card__title">{title}</h3>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <div className="video-carousel-meta video-carousel-meta--mobile-only" aria-hidden="true">
            <div className="video-dots">
              {posts.map((p, i) => (
                <span key={p.id} className={i === activePostDot ? "is-on" : ""} />
              ))}
            </div>
            <span className="video-swipe-hint">{t("work.swipe", lang)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
