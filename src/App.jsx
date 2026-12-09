import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  aiIdes,
  aiTools,
  asset,
  driveEmbed,
  driveView,
  education,
  links,
  masterAsset,
  posts,
  profile,
  skills,
  tools,
  videos,
  webScreens,
} from "./config/portfolioData";
import { t } from "./i18n";
import { usePerformanceTier } from "./hooks/usePerformanceTier";
import { ActionIcon, BrandLogo } from "./components/icons/TechIcons";
import { VedSignature } from "./components/brand/VedSignature";
import { ScrollRuler } from "./components/motion/ScrollRuler";
import {
  primeAudioOnGesture,
  playHover,
  playModalClose,
  playModalOpen,
  playPuckHover,
  playSuccess,
  playSwitch,
  playTap,
  initScrollSoundEngine,
  isSfxEnabled,
  setSfxEnabled,
  subscribeSfx,
} from "./utils/feedbackEngine";
import {
  MagneticWrap,
  ScrambleDecodeText,
  ScrollChapterHeader,
  ScrollInkRule,
  ScrollTiltStage,
} from "./components/motion/ScrollStack";
import { WorkShowcase } from "./components/sections/WorkShowcase";

const GithubShowcase = lazy(() =>
  import("./components/sections/GithubShowcase").then((m) => ({ default: m.GithubShowcase }))
);
// Mounted only for printing so the hidden CV's ~40 images never load on a normal visit.
const loadPrintCV = () => import("./components/sections/PrintCV").then((m) => ({ default: m.PrintCV || m.default }));
const PrintCV = lazy(loadPrintCV);

function readInitialLang() {
  if (typeof document !== "undefined" && document.documentElement.dataset.lang === "gu") {
    return "gu";
  }
  return "en";
}

function CountUpMetric({ target, prefix = "", suffix = "" }) {
  const { reduceMotion } = usePerformanceTier();
  const [val, setVal] = useState(reduceMotion ? target : 0);
  const completedRef = useRef(reduceMotion);
  const elRef = useRef(null);

  useEffect(() => {
    if (reduceMotion || completedRef.current) {
      setVal(target);
      return undefined;
    }
    const el = elRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVal(target);
      completedRef.current = true;
      return undefined;
    }

    let rafId = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !completedRef.current) {
          completedRef.current = true;
          io.disconnect();
          const start = performance.now();
          const duration = 900;
          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(eased * target));
            if (p < 1) rafId = requestAnimationFrame(step);
          };
          rafId = requestAnimationFrame(step);
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [target, reduceMotion]);

  return (
    <span className="metric__num" ref={elRef}>
      {prefix}
      {val}
      {suffix ? <span className="metric__plus">{suffix}</span> : null}
    </span>
  );
}

function ProgressiveLightboxImg({ thumbSrc, fullSrc, alt, onInspect }) {
  const [fullLoaded, setFullLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setFullLoaded(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setFullLoaded(true);
    }
  }, [fullSrc]);

  return (
    <div
      className={`lb-prog ${fullLoaded ? "is-hd" : "is-loading"}`}
      onClick={onInspect}
      role="button"
      tabIndex={0}
      aria-label="Inspect full-resolution artwork on site"
      data-cursor="Zoom"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspect?.();
        }
      }}
    >
      {thumbSrc && thumbSrc !== fullSrc && !fullLoaded ? (
        <img
          className="lb-prog__thumb"
          src={thumbSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
        />
      ) : null}
      <motion.img
        ref={imgRef}
        key={fullSrc}
        id="lightbox-img"
        className="lb-prog__full"
        src={fullSrc}
        alt={alt}
        width="1400"
        height="1400"
        decoding="async"
        onLoad={() => setFullLoaded(true)}
        initial={{ opacity: thumbSrc && thumbSrc !== fullSrc ? 0.01 : 0.4, scale: 0.985 }}
        animate={{ opacity: fullLoaded || thumbSrc === fullSrc ? 1 : 0.01, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      />
      <span className="lb-prog__hint" aria-hidden="true">
        {fullLoaded ? "Full PNG · Click to Zoom" : "Loading Full PNG…"}
      </span>
    </div>
  );
}

const CHAPTERS = [
  { id: "top", tag: "Overview" },
  { id: "work", tag: "Selected Work" },
  { id: "skills", tag: "Capabilities" },
  { id: "projects", tag: "Builds" },
  { id: "background", tag: "Background" },
  { id: "contact", tag: "Contact" },
];

/**
 * Moves focus into an open dialog, keeps Tab inside it, and restores the
 * trigger when it closes. Works for the cinema, lightbox and zoom overlays.
 */
function useDialogFocus(active) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const panel = panelRef.current;
    if (!panel) return undefined;

    const previous = document.activeElement;
    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusable = () =>
      Array.from(panel.querySelectorAll(selector)).filter(
        (el) => el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"]')
      );

    const focusTimer = window.setTimeout(() => {
      const first = focusable()[0];
      (first || panel).focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (event) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || current === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    panel.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      panel.removeEventListener("keydown", onKeyDown);
      if (previous && typeof previous.focus === "function") {
        previous.focus({ preventScroll: true });
      }
    };
  }, [active]);

  return panelRef;
}

export default function App() {
  const [lang, setLang] = useState(readInitialLang);
  const [workTab, setWorkTab] = useState("posts");
  const [activePlayingId, setActivePlayingId] = useState(null);
  const [cinemaState, setCinemaState] = useState(null);
  const [lightboxState, setLightboxState] = useState(null);
  const [lightboxSubIdx, setLightboxSubIdx] = useState(0);
  const [showCaseStudy, setShowCaseStudy] = useState(false);
  const [fullResZoom, setFullResZoom] = useState(null);
  const [zoomScale, setZoomScale] = useState(1.5);
  const [zoomPan, setZoomPan] = useState({ x: 0, y: 0 });
  const zoomDragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const [toastMsg, setToastMsg] = useState("");
  const [printBusy, setPrintBusy] = useState(false);
  const [printReady, setPrintReady] = useState(false);
  const [activeChapter, setActiveChapter] = useState("Overview");
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [sfxOn, setSfxOn] = useState(isSfxEnabled);

  const { reduceMotion, isTouch, isMobile } = usePerformanceTier();
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  const siteRef = useRef(null);
  const headerElRef = useRef(null);
  const timelineWrapRef = useRef(null);
  const lenisRef = useRef(null);
  const toastTimerRef = useRef(0);
  const copyTimerRef = useRef(0);
  const dragStartXRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const zoomCanvasRef = useRef(null);
  const cinemaPanelRef = useDialogFocus(Boolean(cinemaState));
  const lightboxPanelRef = useDialogFocus(Boolean(lightboxState));
  const zoomPanelRef = useDialogFocus(Boolean(fullResZoom));

  const { scrollYProgress: beamRaw } = useScroll({
    target: timelineWrapRef,
    offset: ["start 78%", "end 65%"],
  });
  const beamScaleY = useSpring(beamRaw, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const year = new Date().getFullYear();

  const showToast = useCallback((message) => {
    setToastMsg(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(""), 2600);
  }, []);

  useEffect(() => {
    const unsub = subscribeSfx(setSfxOn);
    const cleanupAudio = primeAudioOnGesture();
    const cleanupScrollSound = initScrollSoundEngine();
    return () => {
      window.clearTimeout(copyTimerRef.current);
      unsub();
      cleanupAudio();
      cleanupScrollSound();
    };
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    // Auto-hide header on mobile downward scroll (>100px) via DOM classList (zero React re-renders)
    const header = headerElRef.current || document.getElementById("site-header");
    if (header && headerElRef.current !== header) headerElRef.current = header;
    if (isMobile) {
      const goingDown = y > lastScrollYRef.current + 6;
      const goingUp = y < lastScrollYRef.current - 6;
      if (y > 100 && goingDown) {
        header?.classList.add("site-header--hidden");
      } else if (y < 60 || goingUp) {
        header?.classList.remove("site-header--hidden");
      }
    } else {
      header?.classList.remove("site-header--hidden");
    }
    lastScrollYRef.current = y;
  });

  // Update active section indicator cleanly via IntersectionObserver (zero scroll reflows)
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const ch = CHAPTERS.find((c) => c.id === entry.target.id);
            if (ch) setActiveChapter(ch.tag);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    CHAPTERS.forEach((ch) => {
      const el = document.getElementById(ch.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    try {
      localStorage.setItem("vm-lang", lang);
    } catch {}
  }, [lang]);

  useEffect(() => {
    if (reduceMotion || isTouch) return undefined;
    const lenis = new Lenis({
      duration: 0.95,
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const loop = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduceMotion, isTouch]);

  // Lock body scroll properly on mobile & desktop (matching CSS html.modal-open rule)
  const isModalOpen = Boolean(cinemaState || lightboxState || fullResZoom);
  useEffect(() => {
    const root = document.documentElement;
    if (isModalOpen) {
      root.classList.add("modal-open");
      lenisRef.current?.stop();
    } else {
      root.classList.remove("modal-open");
      lenisRef.current?.start();
    }
    return () => {
      root.classList.remove("modal-open");
    };
  }, [isModalOpen]);

  // Escape & arrow keyboard controls for bounded Lightbox, Zoom Viewer & Cinema overlays
  useEffect(() => {
    if (!cinemaState && !lightboxState && !fullResZoom) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        playModalClose();
        if (fullResZoom) {
          setFullResZoom(null);
          return;
        }
        setCinemaState(null);
        setLightboxState(null);
        return;
      }
      if (lightboxState && !fullResZoom) {
        if (e.key === "ArrowLeft") {
          playSwitch();
          setLightboxState((prev) =>
            prev ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length } : null
          );
        } else if (e.key === "ArrowRight") {
          playSwitch();
          setLightboxState((prev) =>
            prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
          );
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cinemaState, lightboxState, fullResZoom]);

  // React attaches wheel listeners passively at the root, so preventDefault()
  // inside onWheel is ignored. Bind a native non-passive listener instead.
  useEffect(() => {
    if (!fullResZoom) return undefined;
    const canvas = zoomCanvasRef.current;
    if (!canvas) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.25 : -0.25;
      setZoomScale((prev) => {
        const next = Math.min(3.5, Math.max(1, Number((prev + delta).toFixed(2))));
        if (next <= 1) setZoomPan({ x: 0, y: 0 });
        return next;
      });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [fullResZoom]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      playSuccess();
      setCopyFeedback(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopyFeedback(false), 1800);
      showToast(t("toast.copied", lang));
    } catch {
      showToast(t("toast.copyFail", lang));
    }
  }, [lang, showToast]);

  const handlePrintPDF = useCallback(async () => {
    if (printBusy) return;
    playSuccess();
    setPrintBusy(true);
    showToast(t("toast.print", lang));
    setActivePlayingId(null);
    setPrintReady(true);

    await loadPrintCV();
    await new Promise((resolve) => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)));

    // The lazy chunk resolves before Suspense commits; poll for its nodes.
    let imgs = Array.from(document.querySelectorAll("#print-cv img"));
    for (let attempt = 0; attempt < 60 && imgs.length === 0; attempt += 1) {
      await new Promise((resolve) => window.requestAnimationFrame(resolve));
      imgs = Array.from(document.querySelectorAll("#print-cv img"));
    }

    await Promise.all(
      imgs.map(
        (img) =>
          new Promise((resolve) => {
            img.loading = "eager";
            if (img.complete && img.naturalWidth > 0) {
              resolve();
              return;
            }
            let settled = false;
            const done = () => {
              if (settled) return;
              settled = true;
              window.clearTimeout(timer);
              img.removeEventListener("load", done);
              img.removeEventListener("error", done);
              resolve();
            };
            const timer = window.setTimeout(done, 4000);
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            if (img.decode) img.decode().then(done).catch(done);
          })
      )
    );

    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {});
    }

    const release = () => setPrintBusy(false);
    window.addEventListener("afterprint", release, { once: true });
    window.setTimeout(() => {
      window.print();
      window.setTimeout(release, 1800);
    }, 90);
  }, [lang, printBusy, showToast]);

  const scrollToSection = useCallback((selector, options = {}) => {
    if (options.workTab) setWorkTab(options.workTab);
    window.requestAnimationFrame(() => {
      const target = document.querySelector(selector);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -74 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  }, []);

  // Desktop keyboard shortcuts: [1-5] Sections, [G] Language toggle, [P] Print PDF
  useEffect(() => {
    const sectionMap = {
      1: "#work",
      2: "#skills",
      3: "#projects",
      4: "#background",
      5: "#contact",
    };
    const onGlobalKey = (e) => {
      if (isModalOpen) return;
      // Take over Ctrl/Cmd+P so the prepared print CV is used instead of a
      // bare browser print of the site.
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        handlePrintPDF();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) {
        return;
      }
      if (sectionMap[e.key]) {
        e.preventDefault();
        playTap();
        scrollToSection(sectionMap[e.key]);
      } else if (e.key === "g" || e.key === "G") {
        e.preventDefault();
        playSwitch();
        setLang((prev) => (prev === "en" ? "gu" : "en"));
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        handlePrintPDF();
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [handlePrintPDF, scrollToSection, isModalOpen]);

  const currentCinemaVideo =
    cinemaState?.isDemo
      ? {
          id: "docs-formify-demo",
          title: {
            en: "Docs Formify — Live Walkthrough",
            gu: "Docs Formify — લાઇવ ડેમો",
          },
          isDemo: true,
        }
      : videos.find((v) => v.id === cinemaState?.id) || null;

  const currentLightboxItem = lightboxState ? lightboxState.items[lightboxState.index] : null;
  const currentGallery = currentLightboxItem?.gallery || null;
  const activeGalleryItem = currentGallery ? currentGallery[lightboxSubIdx] || currentGallery[0] : null;
  const activeLightboxSrc = activeGalleryItem?.image || currentLightboxItem?.image || "";
  const activeLightboxThumb =
    (!activeGalleryItem || lightboxSubIdx === 0) && currentLightboxItem?.thumb
      ? currentLightboxItem.thumb
      : activeLightboxSrc;

  useEffect(() => {
    setLightboxSubIdx(0);
    setShowCaseStudy(false);
    setFullResZoom(false);
    setZoomPan({ x: 0, y: 0 });
  }, [lightboxState?.index, lightboxState?.type]);

  // Prefetch active PNG master + neighboring slides inside multi-page brochures/carousels
  useEffect(() => {
    if (!lightboxState || !currentLightboxItem) return;
    const targets = [];
    if (currentGallery?.length) {
      const nextSub = currentGallery[(lightboxSubIdx + 1) % currentGallery.length]?.image;
      const prevSub = currentGallery[(lightboxSubIdx - 1 + currentGallery.length) % currentGallery.length]?.image;
      if (nextSub) targets.push(masterAsset(nextSub));
      if (prevSub) targets.push(masterAsset(prevSub));
    }
    const items = lightboxState.items || [];
    if (items.length > 1) {
      const nextItem = items[(lightboxState.index + 1) % items.length];
      const prevItem = items[(lightboxState.index - 1 + items.length) % items.length];
      if (nextItem?.thumb || nextItem?.image) targets.push(asset(nextItem.thumb || nextItem.image));
      if (prevItem?.thumb || prevItem?.image) targets.push(asset(prevItem.thumb || prevItem.image));
    }
    targets.forEach((url) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
    });
  }, [lightboxState, lightboxSubIdx, currentLightboxItem, currentGallery]);

  const openFullResZoom = useCallback(() => {
    playModalOpen();
    setZoomScale(isMobile ? 1.25 : 1.75);
    setZoomPan({ x: 0, y: 0 });
    setFullResZoom(true);
  }, [isMobile]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-stage" aria-hidden="true">
        <div className="bg-grid" />
      </div>

      {/* Hairline progress bar + subtle section indicator + right-edge scroll ruler */}
      <motion.div className="scroll-progress-bar" style={{ scaleX }} aria-hidden="true" />
      <ScrollRuler scrollYProgress={scrollYProgress} reduceMotion={reduceMotion} />
      <div className="chapter-pill" aria-hidden="true">
        <span className="chapter-pill__label">{activeChapter}</span>
      </div>

      <div className="site" ref={siteRef}>
        <a className="skip-link" href="#main">
          {t("a11y.skip", lang)}
        </a>

        <header id="site-header" className="site-header">
          <div className="container header__inner">
            <a
              className="brand"
              href="#top"
              aria-label="Ved Mangukiya — home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#top");
              }}
            >
              <span className="brand__mark mono" aria-hidden="true">
                VM
              </span>
              <span className="brand__text">
                <strong>Ved Mangukiya</strong>
                <span>Katargam, Surat</span>
              </span>
            </a>

            <nav className="nav" aria-label="Primary">
              <a
                href="#work"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#work");
                }}
              >
                {t("nav.work", lang)}
              </a>
              <a
                href="#skills"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#skills");
                }}
              >
                {t("nav.skills", lang)}
              </a>
              <a
                href="#projects"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#projects");
                }}
              >
                {t("nav.projects", lang)}
              </a>
              <a
                href="#background"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#background");
                }}
              >
                {t("nav.background", lang)}
              </a>
              <a
                href="#contact"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollToSection("#contact");
                }}
              >
                {t("nav.contact", lang)}
              </a>
            </nav>

            <div className="header__actions">
              <button
                type="button"
                className={`sfx-toggle ${sfxOn ? "is-on" : ""}`}
                aria-pressed={sfxOn}
                aria-label={sfxOn ? "Mute sound & haptics" : "Enable sound & haptics"}
                title={sfxOn ? "Sound & haptics: ON" : "Sound & haptics: OFF"}
                onClick={() => setSfxEnabled(!sfxOn)}
              >
                {sfxOn ? (
                  <span className="sfx-wave" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  <ActionIcon name="volumeOff" size={14} />
                )}
              </button>
              <div className="lang" role="group" aria-label="Language">
                <button
                  className={`lang__btn ${lang === "en" ? "is-active" : ""}`}
                  type="button"
                  aria-pressed={lang === "en"}
                  onClick={() => {
                    if (lang !== "en") playSwitch();
                    setLang("en");
                  }}
                >
                  EN
                </button>
                <button
                  className={`lang__btn ${lang === "gu" ? "is-active" : ""}`}
                  type="button"
                  aria-pressed={lang === "gu"}
                  lang="gu"
                  onClick={() => {
                    if (lang !== "gu") playSwitch();
                    setLang("gu");
                  }}
                >
                  ગુજરાતી
                </button>
              </div>
              <MagneticWrap strength={4}>
                <button
                  className={`btn btn--primary btn--sm js-print ${printBusy ? "is-busy" : ""}`}
                  type="button"
                  disabled={printBusy}
                  aria-label="Download CV as PDF"
                  onClick={handlePrintPDF}
                >
                  <ActionIcon name="download" size={15} />
                  <span className="btn__label">
                    {printBusy ? t("print.preparing", lang) : t("nav.cv", lang)}
                  </span>
                </button>
              </MagneticWrap>
            </div>
          </div>
        </header>

        <main id="main">
          {/* ============================== HERO + STRUCTURAL STACK INDEX ============================== */}
          <section className="hero" id="top">
            <div className="container hero__grid">
              <div className="hero__copy">
                <h1 className="hero__name">
                  <span className="hero__name-mask">
                    <motion.span
                      className="hero__name-slide"
                      initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                    >
                      Ved
                    </motion.span>
                  </span>
                  <span className="hero__name-mask">
                    <motion.span
                      className="hero__name-slide"
                      initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.58, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                    >
                      Mangukiya
                    </motion.span>
                  </span>
                </h1>

                <p className="hero__role">
                  <span className="hero__role-rule" aria-hidden="true" />
                  <ScrambleDecodeText text={t("hero.role", lang)} className="hero__role-text" />
                </p>

                <p className="hero__lead">{t("hero.lead", lang)}</p>

                <div className="hero__actions">
                  <MagneticWrap strength={4}>
                    <a
                      className="btn btn--primary"
                      href={profile.whatsapp}
                      target="_blank"
                      rel="noopener"
                      data-cursor="Chat"
                    >
                      <ActionIcon name="messageCircle" size={16} />
                      <span>{t("hero.whatsapp", lang)}</span>
                    </a>
                  </MagneticWrap>
                  <MagneticWrap strength={3}>
                    <button
                      className={`btn btn--ghost js-copy-email ${copyFeedback ? "is-copied" : ""}`}
                      type="button"
                      data-cursor={copyFeedback ? "Copied!" : "Copy"}
                      onClick={handleCopyEmail}
                    >
                      <ActionIcon name={copyFeedback ? "check" : "copy"} size={15} />
                      <span>
                        {copyFeedback ? (lang === "gu" ? "કોપી!" : "Copied!") : t("hero.copyEmail", lang)}
                      </span>
                    </button>
                  </MagneticWrap>
                  <a
                    className="btn btn--text"
                    href="#work"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection("#work");
                    }}
                  >
                    <span>{t("hero.viewWork", lang)}</span>
                  </a>
                </div>
              </div>

              <div className="hero__visual">
                <aside className="dossier" aria-label="Profile summary">
                  <div className="dossier__top">
                    <span className="mono">{t("idcard.eyebrow", lang)}</span>
                    <span className="dossier__status mono">{t("idcard.status", lang)}</span>
                  </div>

                  <div className="dossier__person">
                    <strong>Ved Mangukiya</strong>
                    <span>
                      {lang === "gu" ? "ઉંમર 17 — BBA 1લું વર્ષ, SSASIT" : "Age 17 — Pursuing BBA, SSASIT"}
                    </span>
                  </div>

                  <dl className="idcard__rows">
                    <div>
                      <dt>{t("idcard.based", lang)}</dt>
                      <dd>{profile.location}</dd>
                    </div>
                    <div>
                      <dt>{t("idcard.languages", lang)}</dt>
                      <dd>{profile.languages[lang]}</dd>
                    </div>
                    <div>
                      <dt>{t("idcard.availability", lang)}</dt>
                      <dd>{profile.availability[lang]}</dd>
                    </div>
                  </dl>

                  <div className="idcard__metrics">
                    <div className="metric">
                      <CountUpMetric target={7} suffix="+" />
                      <span className="metric__label">{t("metric.years", lang)}</span>
                    </div>
                    <div className="metric">
                      <CountUpMetric target={70} prefix="~" />
                      <span className="metric__label">{t("metric.wpm", lang)}</span>
                    </div>
                    <div className="metric">
                      <span className="metric__num metric__num--word">95.31</span>
                      <span className="metric__label">{t("metric.commerce", lang)}</span>
                    </div>
                    <div className="metric">
                      <CountUpMetric target={videos.length + posts.length} />
                      <span className="metric__label">{t("metric.portfolio", lang)}</span>
                    </div>
                  </div>

                  <p className="idcard__note">{t("metric.note", lang)}</p>
                </aside>
              </div>
            </div>

            {/* Open Architectural 3-Column Tool & Workflow Specification Index */}
            <div className="container">
              <div className="stack-index">
                <div className="stack-index__head">
                  <div>
                    <span className="mono stack-index__label">{t("ai.label", lang)}</span>
                    <h2 className="stack-index__heading">{t("ai.pitchTitle", lang)}</h2>
                  </div>
                  <p className="stack-index__note">{t("ai.pitchBody", lang)}</p>
                </div>

                <div className="stack-table">
                  <div className="stack-col">
                    <div className="stack-col__head">
                      <span className="mono stack-col__tag">{t("ai.stage1", lang)}</span>
                      <span className="stack-col__sub">{t("ai.stage1Sub", lang)}</span>
                    </div>
                    <ul className="ai-puck-grid" id="ai-list">
                      {aiTools.map((tool, index) => (
                        <li
                          key={tool.name}
                          className="ai-puck"
                          onPointerEnter={() => playPuckHover(index)}
                        >
                          <span className="ai-puck__icon">
                            <BrandLogo file={`${tool.slug}.svg`} size={18} className="ai-chip__logo" />
                          </span>
                          <span className="ai-puck__meta">
                            <strong>{tool.name}</strong>
                            <span>{tool.company}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="stack-col">
                    <div className="stack-col__head">
                      <span className="mono stack-col__tag">{t("ai.stage2", lang)}</span>
                      <span className="stack-col__sub">{t("ai.stage2Sub", lang)}</span>
                    </div>
                    <ul className="ai-puck-grid" id="ide-list">
                      {aiIdes.map((ide, index) => (
                        <li
                          key={ide.name}
                          className="ai-puck"
                          onPointerEnter={() => playPuckHover(index)}
                        >
                          <span className="ai-puck__icon">
                            <BrandLogo file={`${ide.slug}.svg`} size={18} className="ai-chip__logo" />
                          </span>
                          <span className="ai-puck__meta">
                            <strong>{ide.name}</strong>
                            <span>{ide.company}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="stack-col stack-col--wide">
                    <div className="stack-col__head">
                      <span className="mono stack-col__tag">{t("ai.stage3", lang)}</span>
                      <span className="stack-col__sub">{t("ai.stage3Sub", lang)}</span>
                    </div>
                    <ul className="ai-puck-grid ai-puck-grid--wide" id="tool-list">
                      {tools.map((tool, index) => (
                        <li
                          key={tool.name}
                          className="ai-puck"
                          onPointerEnter={() => playPuckHover(index)}
                        >
                          <span className={`ai-puck__icon ${tool.dual ? "ai-puck__icon--dual" : ""}`}>
                            {tool.dual ? (
                              <>
                                <BrandLogo file={tool.dual[0]} size={14} className="ai-chip__logo" />
                                <BrandLogo file={tool.dual[1]} size={13} className="ai-chip__logo" />
                              </>
                            ) : (
                              <BrandLogo file={tool.file || `${tool.slug}.svg`} size={18} className="ai-chip__logo" />
                            )}
                          </span>
                          <span className="ai-puck__meta">
                            <strong>{tool.name}</strong>
                            <span>{tool.category}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== WORK SHOWCASE ============================== */}
          <WorkShowcase
            lang={lang}
            activeTab={workTab}
            onTabChange={setWorkTab}
            activePlayingId={activePlayingId}
            setActivePlayingId={setActivePlayingId}
            onOpenCinema={(id) => {
              setActivePlayingId(null);
              setCinemaState({ id, isDemo: false });
            }}
            onOpenPost={(index) =>
              setLightboxState({ items: posts, index, type: "posts" })
            }
          />

          {/* ============== CAPABILITIES (ASYMMETRIC STICKY EDITORIAL MATRIX — ZERO CARD BOXES) ============== */}
          <section className="section section--alt" id="skills">
            <div className="container caps-layout">
              <div className="caps-aside">
                <p className="eyebrow">{t("skills.eyebrow", lang)}</p>
                <h2 className="caps-aside__title">{t("skills.title", lang)}</h2>
                <p className="caps-aside__sub">{t("skills.sub", lang)}</p>
                <nav className="caps-jump" aria-label="Capability categories">
                  {skills.map((skill) => (
                    <a key={skill.id} href={`#cap-${skill.id}`} className="caps-jump__link">
                      {skill.title[lang]}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="caps-rows" id="skills-grid">
                {skills.map((skill) => (
                  <article key={skill.id} id={`cap-${skill.id}`} className="cap-row">
                    <div className="cap-row__head">
                      <span className="cap-row__icon">
                        <ActionIcon name={skill.icon} size={18} />
                      </span>
                      <h3>{skill.title[lang]}</h3>
                    </div>
                    <ul className="skill-list">
                      {skill.items.map((item) => (
                        <li key={item.en}>{item[lang]}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== SOFTWARE & ENGINEERING ============================== */}
          <section className="section" id="projects">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("projects.eyebrow", lang)}
                title={t("projects.title", lang)}
                sub={t("projects.sub", lang)}
              />

              <article className="docs-showcase">
                <div className="docs-card__copy">
                  <div className="docs-card__kicker">
                    <span className="chip chip--live">Live</span>
                    <span className="mono">{t("projects.docs.role", lang)}</span>
                  </div>
                  <h3 className="docs-card__title">Docs Formify</h3>
                  <p className="docs-card__desc">{t("projects.docs.desc", lang)}</p>
                  <ul className="feature-list">
                    <li>
                      <ActionIcon name="check" size={16} />
                      <span>{t("projects.docs.f1", lang)}</span>
                    </li>
                    <li>
                      <ActionIcon name="check" size={16} />
                      <span>{t("projects.docs.f2", lang)}</span>
                    </li>
                    <li>
                      <ActionIcon name="check" size={16} />
                      <span>{t("projects.docs.f3", lang)}</span>
                    </li>
                  </ul>
                  <div className="docs-card__actions">
                    <MagneticWrap strength={4}>
                      <a
                        className="btn btn--primary"
                        href={links.docsFormify}
                        target="_blank"
                        rel="noopener"
                        data-cursor="Visit"
                      >
                        <span>{t("projects.docs.visit", lang)}</span>
                      </a>
                    </MagneticWrap>
                    <MagneticWrap strength={3}>
                      <button
                        className="btn btn--ghost"
                        type="button"
                        id="docs-demo-btn"
                        data-cursor="Play"
                        onPointerEnter={playHover}
                        onClick={() => {
                          setActivePlayingId(null);
                          playModalOpen();
                          setCinemaState({ id: "docs-formify-demo", isDemo: true });
                        }}
                      >
                        <ActionIcon name="play" size={15} />
                        <span>{t("projects.docs.demo", lang)}</span>
                      </button>
                    </MagneticWrap>
                  </div>
                </div>

                <ScrollTiltStage>
                  <figure className="browser">
                    <div className="browser__bar" aria-hidden="true">
                      <span className="browser__dots">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="browser__url">docs-formify.vercel.app</span>
                    </div>
                    <img
                      src={asset("portfolio/design/web-page-001-1400.webp")}
                      width="800"
                      height="523"
                      alt="Docs Formify homepage with built-in browser document utility"
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                </ScrollTiltStage>
              </article>

              <div className="screens-block">
                <div className="screens-block__head">
                  <h3>{t("projects.docs.screens", lang)}</h3>
                  <span className="mono muted screens-block__hint">
                    {t("projects.docs.swipe", lang)}
                  </span>
                </div>
                <div className="screens screens--rail" id="screens-grid">
                  {webScreens.map((screen, index) => (
                    <figure className="screen" key={screen.image}>
                      <button
                        className="screen__btn"
                        type="button"
                        data-cursor="Zoom"
                        aria-label={screen.alt[lang]}
                        onClick={() =>
                          setLightboxState({ items: webScreens, index, type: "screens" })
                        }
                      >
                        <img
                          className="is-img-ready"
                          src={asset(screen.thumb)}
                          width="700"
                          height="458"
                          alt={screen.alt[lang]}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    </figure>
                  ))}
                </div>
              </div>

              <div className="split-breakdown">
                <article className="breakdown-col">
                  <h3>{t("projects.land.title", lang)}</h3>
                  <p>{t("projects.land.desc", lang)}</p>
                  <ul className="project-card__list">
                    <li>
                      <ActionIcon name="check" size={15} />
                      <span>{t("projects.land.b1", lang)}</span>
                    </li>
                    <li>
                      <ActionIcon name="check" size={15} />
                      <span>{t("projects.land.b2", lang)}</span>
                    </li>
                    <li>
                      <ActionIcon name="check" size={15} />
                      <span>{t("projects.land.b3", lang)}</span>
                    </li>
                  </ul>
                </article>

                <article className="breakdown-col">
                  <h3>{t("projects.vibe.title", lang)}</h3>
                  <p>{t("projects.vibe.desc", lang)}</p>
                  <ul className="project-card__list">
                    <li>
                      <ActionIcon name="check" size={15} />
                      <span>{t("projects.vibe.b1", lang)}</span>
                    </li>
                    <li>
                      <ActionIcon name="check" size={15} />
                      <span>{t("projects.vibe.b2", lang)}</span>
                    </li>
                    <li>
                      <ActionIcon name="check" size={15} />
                      <span>{t("projects.vibe.b3", lang)}</span>
                    </li>
                  </ul>
                </article>
              </div>

              <Suspense fallback={<div className="gh-loading mono">Loading GitHub history…</div>}>
                <GithubShowcase lang={lang} />
              </Suspense>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============== EDUCATION & WORKING APPROACH (OPEN CURRICULUM LEDGER) ============== */}
          <section className="section section--alt" id="background">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("background.eyebrow", lang)}
                title={t("background.title", lang)}
                sub={t("background.sub", lang)}
              />

              <div className="bg-ledger">
                <section className="bg-col">
                  <h3 className="panel__title">
                    <ActionIcon name="graduationCap" size={18} />
                    <span>{t("background.edu", lang)}</span>
                  </h3>
                  <div className="timeline-wrap" ref={timelineWrapRef}>
                    <motion.span
                      className="timeline__beam"
                      id="timeline-beam"
                      style={reduceMotion ? undefined : { scaleY: beamScaleY }}
                      aria-hidden="true"
                    />
                    <ol className="timeline" id="education-list">
                      {education.map((item) => (
                        <li key={item.id}>
                          <h4>{item.degree[lang]}</h4>
                          <span className="detail">{item.detail[lang]}</span>
                          <p className="school">{item.school[lang]}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>

                <section className="bg-col">
                  <h3 className="panel__title">
                    <ActionIcon name="languages" size={18} />
                    <span>{t("background.lang", lang)}</span>
                  </h3>
                  <ul className="lang-list">
                    <li>
                      <div>
                        <strong>{t("background.langEn", lang)}</strong>
                        <span>{t("background.langEnLevel", lang)}</span>
                      </div>
                      <span className="lang-tag">C1</span>
                    </li>
                    <li>
                      <div>
                        <strong>{t("background.langGu", lang)}</strong>
                        <span>{t("background.langGuLevel", lang)}</span>
                      </div>
                      <span className="lang-tag">N</span>
                    </li>
                    <li>
                      <div>
                        <strong>{t("background.langHi", lang)}</strong>
                        <span>{t("background.langHiLevel", lang)}</span>
                      </div>
                      <span className="lang-tag">C1</span>
                    </li>
                  </ul>
                </section>

                <section className="bg-col">
                  <h3 className="panel__title">
                    <ActionIcon name="timer" size={18} />
                    <span>{t("background.style", lang)}</span>
                  </h3>
                  <ul className="style-list">
                    <li>{t("background.style1", lang)}</li>
                    <li>{t("background.style2", lang)}</li>
                    <li>{t("background.style3", lang)}</li>
                  </ul>
                </section>
              </div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== CONTACT BAND ============================== */}
          <section className="section contact" id="contact">
            <div className="container">
              <div className="contact__band">
                <h2 className="contact__title">{t("contact.title", lang)}</h2>
                <p className="contact__lead">{t("contact.lead", lang)}</p>

                <div className="contact__actions">
                  <MagneticWrap strength={4}>
                    <a
                      className="btn btn--primary"
                      href={profile.whatsapp}
                      target="_blank"
                      rel="noopener"
                      data-cursor="Chat"
                    >
                      <ActionIcon name="messageCircle" size={16} />
                      <span>{t("contact.whatsapp", lang)}</span>
                    </a>
                  </MagneticWrap>
                  <MagneticWrap strength={3}>
                    <a className="btn btn--ghost" href={profile.phoneHref} data-cursor="Call">
                      <ActionIcon name="phone" size={15} />
                      <span>{t("contact.call", lang)}</span>
                    </a>
                  </MagneticWrap>
                  <MagneticWrap strength={3}>
                    <button
                      className={`btn btn--ghost js-copy-email ${copyFeedback ? "is-copied" : ""}`}
                      type="button"
                      data-cursor={copyFeedback ? "Copied!" : "Copy"}
                      onClick={handleCopyEmail}
                    >
                      <ActionIcon name={copyFeedback ? "check" : "copy"} size={15} />
                      <span>
                        {copyFeedback ? (lang === "gu" ? "કોપી!" : "Copied!") : t("contact.copy", lang)}
                      </span>
                    </button>
                  </MagneticWrap>
                </div>

                <div className="contact__details">
                  <div>
                    <span>{t("contact.email", lang)}</span>
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </div>
                  <div>
                    <span>{t("contact.phone", lang)}</span>
                    <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
                  </div>
                  <div>
                    <span>{t("contact.location", lang)}</span>
                    <p>{profile.location}</p>
                  </div>
                </div>

                <div className="contact__sig-row">
                  <VedSignature lang={lang} />
                </div>

                <div className="contact__links">
                  <div>
                    <h3>{t("contact.social", lang)}</h3>
                    <div className="socials">
                      <a
                        className="social"
                        href={links.linkedin}
                        target="_blank"
                        rel="noopener"
                        aria-label="LinkedIn"
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05a3.75 3.75 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28zM5.32 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.1 20.45H3.53V9H7.1v11.45z"
                          />
                        </svg>
                        <span>LinkedIn</span>
                      </a>
                      <a
                        className="social"
                        href={links.github}
                        target="_blank"
                        rel="noopener"
                        aria-label="GitHub"
                      >
                        <ActionIcon name="github" size={16} />
                        <span>GitHub</span>
                      </a>
                      <a
                        className="social"
                        href={links.instagram}
                        target="_blank"
                        rel="noopener"
                        aria-label="Instagram"
                      >
                        <ActionIcon name="instagram" size={16} />
                        <span>Instagram</span>
                      </a>
                      <a
                        className="social"
                        href={links.x}
                        target="_blank"
                        rel="noopener"
                        aria-label="X (Twitter)"
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.2-6.82-5.96 6.82H1.7l7.73-8.84L1.27 2.25h6.82l4.71 6.23 5.44-6.23zm-1.16 17.52h1.83L7.01 4.13H5.05l12.03 15.64z"
                          />
                        </svg>
                        <span>X</span>
                      </a>
                    </div>
                  </div>

                  <div>
                    <h3>{t("contact.liveWork", lang)}</h3>
                    <div className="link-list">
                      <a href={links.docsFormify} target="_blank" rel="noopener">
                        <ActionIcon name="globe" size={15} />
                        <span>Docs Formify</span>
                      </a>
                      <a href={links.projectHub} target="_blank" rel="noopener">
                        <ActionIcon name="layers" size={15} />
                        <span>ProjectUnifyX</span>
                      </a>
                      <a href={links.drive} target="_blank" rel="noopener">
                        <ActionIcon name="folderOpen" size={15} />
                        <span>{t("contact.drive", lang)}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="container footer__inner">
            <span>
              © {year} <span>{t("footer.rights", lang)}</span>
            </span>
            <div className="footer__shortcuts mono" aria-label="Keyboard shortcuts">
              <span>[1–5] Jump Sections</span>
              <button
                type="button"
                className="footer__keybtn"
                onClick={() => setLang((prev) => (prev === "en" ? "gu" : "en"))}
              >
                [G] EN/ગુજરાતી
              </button>
              <button type="button" className="footer__keybtn" onClick={handlePrintPDF}>
                [P] Print PDF
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile quick actions */}
      <nav className="mobile-bar" aria-label="Quick actions">
        <a href={profile.whatsapp} target="_blank" rel="noopener">
          <ActionIcon name="messageCircle" size={17} />
          <span>WhatsApp</span>
        </a>
        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("#work", { workTab: "posts" });
          }}
        >
          <ActionIcon name="images" size={17} />
          <span>{t("nav.posts", lang)}</span>
        </a>
        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("#work", { workTab: "videos" });
          }}
        >
          <ActionIcon name="clapperboard" size={17} />
          <span>{t("nav.videos", lang)}</span>
        </a>
        <button
          type="button"
          aria-pressed={sfxOn}
          aria-label={sfxOn ? "Mute sound & haptics" : "Enable sound & haptics"}
          onClick={() => setSfxEnabled(!sfxOn)}
        >
          {sfxOn ? <ActionIcon name="volumeOn" size={17} /> : <ActionIcon name="volumeOff" size={17} />}
          <span>{sfxOn ? t("nav.sound", lang) : t("nav.muted", lang)}</span>
        </button>
        <button
          className={`js-print ${printBusy ? "is-busy" : ""}`}
          type="button"
          disabled={printBusy}
          onClick={handlePrintPDF}
        >
          <ActionIcon name="download" size={17} />
          <span>{printBusy ? t("print.preparing", lang) : t("nav.cvShort", lang)}</span>
        </button>
      </nav>

      {/* ============================== CINEMA MODAL ============================== */}
      <AnimatePresence>
        {cinemaState ? (
          <motion.div
            key="cinema-overlay"
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cinema-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                playModalClose();
                setCinemaState(null);
              }
            }}
          >
            <motion.div
              ref={cinemaPanelRef}
              tabIndex={-1}
              className="modal__panel"
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
            >
              <div className="modal__bar">
                <span className="mono">{t("modal.nowPlaying", lang)}</span>
                <button
                  className="modal-close-pill"
                  type="button"
                  data-cursor="Close"
                  aria-label={t("modal.close", lang)}
                  onClick={() => {
                    playModalClose();
                    setCinemaState(null);
                  }}
                >
                  <span>{t("modal.close", lang)}</span>
                  <ActionIcon name="x" size={16} />
                </button>
              </div>
              <div className="cinema__player" id="cinema-player">
                {currentCinemaVideo?.isDemo ? (
                  <video
                    src={asset("portfolio/videos/docs-formify-demo.mp4")}
                    poster={asset("portfolio/videos/docs-formify-video.webp")}
                    controls
                    playsInline
                    preload="metadata"
                    style={{ width: "100%", height: "100%", objectFit: "contain", background: "#000", display: "block" }}
                  />
                ) : currentCinemaVideo ? (
                  <iframe
                    src={driveEmbed(currentCinemaVideo.driveId)}
                    title={currentCinemaVideo.title[lang]}
                    allow="autoplay; fullscreen; encrypted-media"
                    allowFullScreen
                  />
                ) : null}
              </div>
              <div className="cinema__meta">
                <h3 id="cinema-title">{currentCinemaVideo ? currentCinemaVideo.title[lang] : "Video"}</h3>
                <a
                  className="btn btn--ghost btn--sm"
                  id="cinema-link"
                  href={
                    currentCinemaVideo?.isDemo
                      ? links.docsFormify
                      : currentCinemaVideo
                      ? driveView(currentCinemaVideo.driveId)
                      : "#"
                  }
                  target="_blank"
                  rel="noopener"
                >
                  <span>
                    {currentCinemaVideo?.isDemo ? t("modal.openLive", lang) : t("modal.openDrive", lang)}
                  </span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ============================== LIGHTBOX (BOUNDED EXPANDING SHOWCASE BOX) ============================== */}
      <AnimatePresence>
        {lightboxState ? (
          <motion.div
            key="lightbox-overlay"
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                playModalClose();
                setLightboxState(null);
              }
            }}
          >
            <motion.div
              ref={lightboxPanelRef}
              tabIndex={-1}
              className={`lightbox__panel lightbox__panel--card ${
                showCaseStudy && currentLightboxItem?.caseStudy ? "is-split" : ""
              }`}
              initial={{ opacity: 0, scale: 0.9, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
            >
              <div className="lightbox__bar">
                <div className="lightbox__bar-left">
                  <button
                    type="button"
                    className="lightbox__design-btn"
                    onClick={() => {
                      playSwitch();
                      setLightboxState((prev) =>
                        prev ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length } : null
                      );
                    }}
                  >
                    ‹ Prev Design
                  </button>
                  <span className="mono lightbox__counter" id="lightbox-counter">
                    {`${lightboxState.index + 1} / ${lightboxState.items.length}`}
                  </span>
                  <button
                    type="button"
                    className="lightbox__design-btn"
                    onClick={() => {
                      playSwitch();
                      setLightboxState((prev) =>
                        prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
                      );
                    }}
                  >
                    Next Design ›
                  </button>
                  {currentGallery ? (
                    <span className="mono lightbox__page-badge">
                      {activeGalleryItem?.label || `Page ${lightboxSubIdx + 1}`}
                    </span>
                  ) : null}
                </div>
                <button
                  className="modal-close-pill"
                  type="button"
                  aria-label={t("modal.close", lang)}
                  onClick={() => {
                    playModalClose();
                    setLightboxState(null);
                  }}
                >
                  <span>{t("modal.close", lang)}</span>
                  <ActionIcon name="x" size={16} />
                </button>
              </div>
              <div className="lightbox__main-layout">
                <div className="lightbox__visual">
                  <div
                    className="lightbox__stage"
                    id="lightbox-stage"
                    onPointerDown={(e) => {
                      dragStartXRef.current = e.clientX;
                    }}
                    onPointerUp={(e) => {
                      if (dragStartXRef.current === null || !lightboxState) return;
                      const diff = e.clientX - dragStartXRef.current;
                      dragStartXRef.current = null;
                      if (Math.abs(diff) > 48) {
                        if (currentGallery && currentGallery.length > 1) {
                          setLightboxSubIdx((si) =>
                            diff < 0
                              ? (si + 1) % currentGallery.length
                              : (si - 1 + currentGallery.length) % currentGallery.length
                          );
                        } else {
                          setLightboxState((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  index:
                                    diff < 0
                                      ? (prev.index + 1) % prev.items.length
                                      : (prev.index - 1 + prev.items.length) % prev.items.length,
                                }
                              : null
                          );
                        }
                      }
                    }}
                  >
                    <button
                      className="lightbox__nav lightbox__nav--prev"
                      type="button"
                      aria-label={currentGallery && currentGallery.length > 1 ? "Previous page" : t("modal.prev", lang)}
                      onClick={() => {
                        playSwitch();
                        if (currentGallery && currentGallery.length > 1) {
                          setLightboxSubIdx((si) => (si - 1 + currentGallery.length) % currentGallery.length);
                        } else {
                          setLightboxState((prev) =>
                            prev
                              ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }
                              : null
                          );
                        }
                      }}
                    >
                      <ActionIcon name="chevronLeft" size={20} />
                    </button>
                    {currentLightboxItem ? (
                      <ProgressiveLightboxImg
                        thumbSrc={asset(activeLightboxThumb)}
                        fullSrc={masterAsset(activeLightboxSrc)}
                        alt={`${currentLightboxItem.title[lang]}${
                          activeGalleryItem ? ` — ${activeGalleryItem.label}` : ""
                        } — Ved Mangukiya`}
                        onInspect={openFullResZoom}
                      />
                    ) : null}
                    <button
                      className="lightbox__nav lightbox__nav--next"
                      type="button"
                      aria-label={currentGallery && currentGallery.length > 1 ? "Next page" : t("modal.next", lang)}
                      onClick={() => {
                        playSwitch();
                        if (currentGallery && currentGallery.length > 1) {
                          setLightboxSubIdx((si) => (si + 1) % currentGallery.length);
                        } else {
                          setLightboxState((prev) =>
                            prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
                          );
                        }
                      }}
                    >
                      <ActionIcon name="chevronRight" size={20} />
                    </button>
                  </div>
                  {currentGallery ? (
                    <div className="lightbox__subbar" role="tablist" aria-label="Pages or slides">
                      {currentGallery.map((g, gi) => (
                        <button
                          key={g.image}
                          type="button"
                          role="tab"
                          aria-selected={gi === lightboxSubIdx}
                          className={`lightbox__subpill ${gi === lightboxSubIdx ? "is-active" : ""}`}
                          onClick={() => {
                            playSwitch();
                            setLightboxSubIdx(gi);
                          }}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <div className="lightbox__meta">
                    <div>
                      <p className="kicker" id="lightbox-cat">
                        {lightboxState?.type === "posts"
                          ? `${currentLightboxItem?.category[lang]}${
                              currentLightboxItem?.projectType
                                ? ` · ${currentLightboxItem.projectType[lang] || currentLightboxItem.projectType.en}`
                                : ""
                            }`
                          : "Docs Formify"}
                      </p>
                      <h3 id="lightbox-title">{currentLightboxItem?.title[lang] || ""}</h3>
                      <p className="lightbox__desc" id="lightbox-desc">
                        {lightboxState?.type === "posts"
                          ? currentLightboxItem?.summary[lang]
                          : t("projects.docs.desc", lang)}
                      </p>
                    </div>
                    <div className="lightbox__actions">
                      {currentLightboxItem?.caseStudy ? (
                        <button
                          type="button"
                          className={`btn btn--ghost btn--sm ${showCaseStudy ? "is-active" : ""}`}
                          id="lightbox-casestudy-btn"
                          onClick={() => {
                            playSwitch();
                            setShowCaseStudy((v) => !v);
                          }}
                        >
                          <span>{showCaseStudy ? "Hide Details" : "Design Details"}</span>
                        </button>
                      ) : null}
                      {lightboxState?.type !== "posts" ? (
                        <a
                          className="btn btn--ghost btn--sm"
                          href={links.docsFormify}
                          target="_blank"
                          rel="noopener"
                        >
                          <span>{t("modal.openLive", lang)}</span>
                        </a>
                      ) : null}
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        id="lightbox-link"
                        onClick={openFullResZoom}
                      >
                        <span id="lightbox-link-label">Zoom Full Quality</span>
                        <ActionIcon name="expand" size={14} />
                      </button>
                    </div>
                  </div>
                </div>
                {showCaseStudy && currentLightboxItem?.caseStudy ? (
                  <div className="lightbox__casestudy" id="lightbox-casestudy">
                    <div className="cs-grid">
                      <div>
                        <span className="cs-label">Creative Brief &amp; Objective</span>
                        <p>{currentLightboxItem.caseStudy.brief}</p>
                        <p className="cs-sub">{currentLightboxItem.caseStudy.objective}</p>
                      </div>
                      <div>
                        <span className="cs-label">Concept &amp; Target Audience</span>
                        <p>{currentLightboxItem.caseStudy.concept}</p>
                        <p className="cs-sub">Audience: {currentLightboxItem.caseStudy.audience}</p>
                      </div>
                      <div>
                        <span className="cs-label">Typography &amp; Weights</span>
                        <p className="mono cs-mono">{currentLightboxItem.caseStudy.typography}</p>
                        <span className="cs-label" style={{ marginTop: 10 }}>
                          Composition &amp; Techniques
                        </span>
                        <p>{currentLightboxItem.caseStudy.composition}</p>
                        <p className="cs-sub">{currentLightboxItem.caseStudy.techniques}</p>
                      </div>
                      <div>
                        <span className="cs-label">Colour Palette (HEX)</span>
                        <div className="cs-palette">
                          {currentLightboxItem.caseStudy.palette.map((c) => (
                            <div key={c.hex} className="cs-swatch">
                              <span className="cs-chip" style={{ background: c.hex }} />
                              <div>
                                <strong className="mono">{c.hex}</strong>
                                <small>{c.role}</small>
                              </div>
                            </div>
                          ))}
                        </div>
                        <span className="cs-label" style={{ marginTop: 10 }}>
                          Tools Used
                        </span>
                        <p className="mono cs-mono">{currentLightboxItem.caseStudy.tools}</p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ============================== ON-SITE FULL-RES ZOOM & PAN VIEWER ============================== */}
      <AnimatePresence>
        {fullResZoom && currentLightboxItem ? (
          <motion.div
            ref={zoomPanelRef}
            tabIndex={-1}
            key="zoom-viewer-overlay"
            className="zoom-viewer"
            id="zoom-viewer"
            role="dialog"
            aria-modal="true"
            aria-label="Full-resolution artwork viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="zoom-viewer__bar">
              <div className="zoom-viewer__title">
                <span className="mono zoom-viewer__tag">FULL QUALITY VIEW</span>
                <strong>
                  {currentLightboxItem.title[lang] || currentLightboxItem.title.en}
                  {activeGalleryItem ? ` — ${activeGalleryItem.label}` : ""}
                </strong>
              </div>
              <div className="zoom-viewer__controls">
                {[1, 1.75, 2.5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`zoom-pill ${Math.abs(zoomScale - lvl) < 0.08 ? "is-active" : ""}`}
                    onClick={() => {
                      playSwitch();
                      setZoomScale(lvl);
                      if (lvl <= 1) setZoomPan({ x: 0, y: 0 });
                    }}
                  >
                    {lvl === 1 ? "Fit Screen" : `${lvl}×`}
                  </button>
                ))}
                {currentGallery && currentGallery.length > 1 ? (
                  <>
                    <button
                      type="button"
                      className="zoom-pill"
                      onClick={() => {
                        playSwitch();
                        setZoomPan({ x: 0, y: 0 });
                        setLightboxSubIdx((si) => (si - 1 + currentGallery.length) % currentGallery.length);
                      }}
                    >
                      ‹ Prev Page
                    </button>
                    <button
                      type="button"
                      className="zoom-pill"
                      onClick={() => {
                        playSwitch();
                        setZoomPan({ x: 0, y: 0 });
                        setLightboxSubIdx((si) => (si + 1) % currentGallery.length);
                      }}
                    >
                      Next Page ›
                    </button>
                  </>
                ) : null}
                <button
                  type="button"
                  className="zoom-pill zoom-pill--close"
                  id="zoom-viewer-close"
                  onClick={() => {
                    playModalClose();
                    setFullResZoom(false);
                  }}
                >
                  <span>Back to Preview</span>
                  <ActionIcon name="x" size={15} />
                </button>
              </div>
            </div>

            <div
              ref={zoomCanvasRef}
              className={`zoom-viewer__canvas ${zoomScale > 1 ? "is-pannable" : ""}`}
              onDoubleClick={() => {
                playSwitch();
                if (zoomScale > 1.1) {
                  setZoomScale(1);
                  setZoomPan({ x: 0, y: 0 });
                } else {
                  setZoomScale(2);
                }
              }}
              onPointerDown={(e) => {
                if (e.target === e.currentTarget && zoomScale <= 1) {
                  setFullResZoom(false);
                  return;
                }
                if (zoomScale <= 1) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                zoomDragRef.current = {
                  active: true,
                  startX: e.clientX,
                  startY: e.clientY,
                  originX: zoomPan.x,
                  originY: zoomPan.y,
                };
              }}
              onPointerMove={(e) => {
                if (!zoomDragRef.current.active) return;
                const dx = e.clientX - zoomDragRef.current.startX;
                const dy = e.clientY - zoomDragRef.current.startY;
                setZoomPan({
                  x: zoomDragRef.current.originX + dx,
                  y: zoomDragRef.current.originY + dy,
                });
              }}
              onPointerUp={() => {
                zoomDragRef.current.active = false;
              }}
              onPointerCancel={() => {
                zoomDragRef.current.active = false;
              }}
            >
              <img
                src={masterAsset(activeLightboxSrc)}
                alt={`${currentLightboxItem.title[lang]} full-resolution view`}
                decoding="async"
                draggable={false}
                style={{
                  transform: `translate3d(${zoomPan.x}px, ${zoomPan.y}px, 0) scale(${zoomScale})`,
                }}
              />
            </div>

            <div className="zoom-viewer__foot mono">
              <span>Scroll or double-tap to zoom · Drag to pan · Esc closes zoom</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={`toast ${toastMsg ? "is-visible" : ""}`} id="toast" role="status" aria-live="polite">
        {toastMsg}
      </div>

      <Suspense fallback={null}>{printReady ? <PrintCV lang={lang} /> : null}</Suspense>
    </MotionConfig>
  );
}
