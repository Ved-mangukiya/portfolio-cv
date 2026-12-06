import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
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
import { usePerformanceTier } from "../../hooks/usePerformanceTier";
import { ActionIcon } from "../icons/TechIcons";
import { LiquidGlassSurface } from "../glass/LiquidGlassSurface";
import { CinemaShutter, ScrollChapterHeader } from "../motion/ScrollStack";
import { HandDoodle } from "../motion/HandDoodle";
import { playCarouselSnap, playHover, playModalOpen, playSwitch, playTap } from "../../utils/feedbackEngine";

function getVideoUrl(driveId) {
  const base = driveEmbed(driveId);
  return `${base}${base.includes("?") ? "&" : "?"}autoplay=1`;
}

/**
 * Kills the old 2.8s .js-fade delay and infinite shimmer loop by immediately tracking img decode/load.
 */
function SmartImage({
  src,
  srcSet,
  sizes,
  driveId,
  driveSize,
  width,
  height,
  alt,
  className = "",
  priority = false,
}) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [fallbackTried, setFallbackTried] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  const handleError = (e) => {
    if (!fallbackTried && driveId) {
      setFallbackTried(true);
      e.currentTarget.removeAttribute("srcset");
      e.currentTarget.src = driveThumb(driveId, driveSize);
      return;
    }
    setFailed(true);
    setLoaded(true);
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
    <div className={`media-frame ${loaded ? "is-loaded" : "is-loading"}`}>
      <img
        ref={imgRef}
        src={src}
        srcSet={fallbackTried ? undefined : srcSet}
        sizes={fallbackTried ? undefined : sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={`${className} ${loaded ? "is-img-ready" : "is-img-loading"}`.trim()}
        onLoad={() => setLoaded(true)}
        onError={handleError}
      />
    </div>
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
  const { isTouch, isMobile, reduceMotion } = usePerformanceTier();
  const [activeVideoDot, setActiveVideoDot] = useState(0);
  const [activePostDot, setActivePostDot] = useState(0);
  const [loadedVideoId, setLoadedVideoId] = useState(null);
  const videoGridRef = useRef(null);
  const postGridRef = useRef(null);
  const sectionRef = useRef(null);
  const frameTimerRef = useRef(0);
  const scrollRafRef = useRef(0);

  const { scrollYProgress: workScroll } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const topRowDriftX = useTransform(workScroll, [0, 1], [-14, 14]);
  const botRowDriftX = useTransform(workScroll, [0, 1], [14, -14]);

  useEffect(() => {
    return () => {
      window.clearTimeout(frameTimerRef.current);
      cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && activePlayingId) {
          window.clearTimeout(frameTimerRef.current);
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
      window.clearTimeout(frameTimerRef.current);
      setActivePlayingId(null);
      setLoadedVideoId(null);
    }
  }, [activeTab, activePlayingId, setActivePlayingId]);

  const scrollRail = (ref, dir) => {
    const el = ref.current;
    if (!el) return;
    playCarouselSnap();
    const step = (el.firstElementChild?.offsetWidth || 280) + 16;
    el.scrollBy({ left: dir * step * (window.innerWidth >= 900 ? 2 : 1), behavior: "smooth" });
  };

  const handleRailScroll = (ref, count, setter) => {
    cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const step = (el.firstElementChild?.offsetWidth || 260) + 16;
      const idx = Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / step)));
      setter((prev) => {
        if (prev !== idx) playCarouselSnap();
        return idx;
      });
    });
  };

  const startVideo = (id) => {
    // On mobile/touch devices, open the sleek bounded Cinema Modal directly (1 tap, zero inline scroll trapping)
    if (isTouch || isMobile) {
      playModalOpen();
      onOpenCinema(id);
      return;
    }
    playTap();
    window.clearTimeout(frameTimerRef.current);
    setActivePlayingId(id);
    setLoadedVideoId(null);
    frameTimerRef.current = window.setTimeout(() => {
      setLoadedVideoId((curr) => (curr === null ? id : curr));
    }, 1500);
  };

  const stopInlineVideo = () => {
    window.clearTimeout(frameTimerRef.current);
    setActivePlayingId(null);
    setLoadedVideoId(null);
  };

  return (
    <section className="section" id="work" ref={sectionRef}>
      <div className="container">
        <ScrollChapterHeader
          eyebrow={t("work.eyebrow", lang)}
          title={t("work.title", lang)}
          sub={t("work.sub", lang)}
          titleExtra={<HandDoodle variant="wave" color="var(--accent)" className="work-title-wave" />}
        />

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
              onClick={() => {
                if (activeTab !== "videos") {
                  playSwitch();
                  onTabChange("videos");
                }
              }}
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
              onClick={() => {
                if (activeTab !== "posts") {
                  playSwitch();
                  onTabChange("posts");
                }
              }}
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

        <AnimatePresence mode="wait">
          {activeTab === "videos" ? (
            <motion.div
              key="panel-videos"
              className="tabpanel"
              id="panel-videos"
              role="tabpanel"
              aria-labelledby="tab-videos"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rail-filmhead">
                <div className="rail-sprockets" aria-hidden="true" />
                <div className="rail-filmhead__meta">
                  <span className="mono rail-reel-counter">
                    REEL 0{activeVideoDot + 1} / 0{videos.length} · 60FPS
                  </span>
                  <HandDoodle
                    variant="arrow"
                    label={
                      lang === "gu"
                        ? "રિયલ ક્લાયન્ટ એડિટ્સ — ચલાવવા ટેપ કરો"
                        : "real client cuts · 60fps"
                    }
                    className="rail-filmhead__doodle"
                  />
                </div>
              </div>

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
                  const isActiveRail = index === activeVideoDot;

                  return (
                    <motion.article
                      key={video.id}
                      className={`video-card lg-surface lg-surface--card ${isActiveRail ? "is-focused" : ""}`}
                      data-id={video.id}
                      whileTap={{ scale: 0.985 }}
                    >
                      <CinemaShutter
                        className="video-media"
                        radius={14}
                        initialInset="4%"
                        initialOpacity={0.85}
                        viewportAmount={0.04}
                      >
                        <div
                          className={`video-player-box ${isLoaded ? "is-frame-ready" : ""}`}
                          data-player={video.id}
                          data-state={isPlaying ? "playing" : "poster"}
                          data-cursor={isPlaying ? "" : "Play"}
                          onClick={(e) => {
                            if (!isPlaying && !e.target.closest("a, button")) {
                              startVideo(video.id);
                            }
                          }}
                        >
                          <SmartImage
                            src={asset(video.poster)}
                            driveId={video.driveId}
                            driveSize={720}
                            width={720}
                            height={1280}
                            priority={index < 2}
                            alt={`Video poster — ${video.title.en}`}
                            className="poster"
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
                                startVideo(video.id);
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
                      </CinemaShutter>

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
                              playModalOpen();
                              onOpenCinema(video.id);
                            }}
                            onPointerEnter={playHover}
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

              <div className="video-carousel-meta" id="video-carousel-meta">
                <div className="video-dots" aria-hidden="true">
                  {videos.map((v, i) => (
                    <span key={v.id} className={i === activeVideoDot ? "is-on" : ""} />
                  ))}
                </div>
                <button
                  type="button"
                  className="work-peek-link"
                  onClick={() => {
                    playSwitch();
                    onTabChange("posts");
                  }}
                >
                  <span>
                    {lang === "gu"
                      ? `બધા ${posts.length} પોસ્ટર અને ડિઝાઇન જુઓ`
                      : `Also see ${posts.length} Posts & Graphics`}
                  </span>
                  <ActionIcon name="arrow" size={13} />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="panel-posts"
              className="tabpanel"
              id="panel-posts"
              role="tabpanel"
              aria-labelledby="tab-posts"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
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
                  const rowDrift = !reduceMotion && !isMobile ? (index < 3 ? topRowDriftX : botRowDriftX) : undefined;
                  return (
                    <motion.article
                      key={post.id}
                      className="post-card lg-surface lg-surface--card"
                      style={rowDrift ? { x: rowDrift } : undefined}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      whileTap={{ scale: 0.98 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{
                        duration: 0.38,
                        delay: (index % 3) * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <button
                        className={`post-card__media ${post.fit === "contain" ? "is-contain" : ""}`}
                        type="button"
                        data-cursor="Zoom"
                        aria-label={`${t("work.tapPost", lang)} — ${title}`}
                        onPointerEnter={playHover}
                        onClick={() => {
                          playModalOpen();
                          onOpenPost(index);
                        }}
                      >
                        <SmartImage
                          src={asset(post.thumb)}
                          srcSet={`${asset(post.thumb)} 600w, ${asset(post.image)} 1200w`}
                          sizes="(min-width: 900px) 30vw, 66vw"
                          driveId={post.driveId}
                          driveSize={600}
                          width={600}
                          height={isLandscape ? 424 : 600}
                          alt={post.title.en}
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
