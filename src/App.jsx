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
import { LiquidGlassSurface } from "./components/glass/LiquidGlassSurface";
import { GlassCursor } from "./components/glass/GlassCursor";
import { LiquidChromeLogo } from "./components/brand/LiquidChromeLogo";
import { VedSignature } from "./components/brand/VedSignature";
import { HandDoodle } from "./components/motion/HandDoodle";
import {
  isSfxEnabled,
  playChapterTick,
  playHover,
  playModalClose,
  playModalOpen,
  playSuccess,
  playSwitch,
  playTap,
  primeAudioOnGesture,
  setSfxEnabled,
  subscribeSfx,
} from "./utils/feedbackEngine";
import {
  CinemaShutter,
  MagneticWrap,
  ScrollChapterHeader,
  ScrollInkRule,
  ScrollInkText,
  ScrollStackDeck,
  ScrollStackItem,
  ScrollStamp,
  ScrollTiltStage,
  VelocityTicker,
} from "./components/motion/ScrollStack";
import { WorkShowcase } from "./components/sections/WorkShowcase";

const GithubShowcase = lazy(() =>
  import("./components/sections/GithubShowcase").then((m) => ({ default: m.GithubShowcase }))
);
const loadPrintCV = () => import("./components/sections/PrintCV").then((m) => ({ default: m.PrintCV }));
const PrintCV = lazy(loadPrintCV);

function formatSuratClock() {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
      .format(new Date())
      .toUpperCase();
  } catch {
    return "SURAT IST";
  }
}

const ShaderBackdrop = lazy(() =>
  import("./components/scene/HeroGlassCanvas").then((m) => ({ default: m.ShaderBackdrop }))
);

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

const CHAPTERS = [
  { id: "top", tag: "00 · COVER" },
  { id: "work", tag: "01 · REELS" },
  { id: "skills", tag: "02 · CRAFT" },
  { id: "projects", tag: "03 · BUILDS" },
  { id: "background", tag: "04 · EDU" },
  { id: "contact", tag: "05 · CONTACT" },
];

export default function App() {
  const [lang, setLang] = useState(readInitialLang);
  const [workTab, setWorkTab] = useState("videos");
  const [activePlayingId, setActivePlayingId] = useState(null);
  const [cinemaState, setCinemaState] = useState(null);
  const [lightboxState, setLightboxState] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [printBusy, setPrintBusy] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [activeChapter, setActiveChapter] = useState("00 · COVER");
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [suratClock, setSuratClock] = useState(formatSuratClock);
  const [scrollPct, setScrollPct] = useState(0);
  const [sfxOn, setSfxOn] = useState(isSfxEnabled);
  const hasInteractedScrollRef = useRef(false);

  const { reduceMotion, isTouch, isMobile } = usePerformanceTier();
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });
  const rulerPlayheadY = useTransform(scrollYProgress, [0, 1], [0, 128]);

  // Scroll-scrubbed GPU compositor transforms (zero layout reads / reflows)
  const heroCopyY = useTransform(scrollY, [0, 520], [0, -32]);
  const heroCopyOpacity = useTransform(scrollY, [0, 520], [1, 0.85]);
  const idCardY = useTransform(scrollY, [0, 520], [0, 18]);
  const orbOneY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const orbTwoY = useTransform(scrollYProgress, [0, 1], [0, 120]);

  const siteRef = useRef(null);
  const aiCmdRef = useRef(null);
  const timelineWrapRef = useRef(null);
  const screensRef = useRef(null);
  const lenisRef = useRef(null);
  const toastTimerRef = useRef(0);
  const copyTimerRef = useRef(0);
  const dragStartXRef = useRef(null);
  const lastScrollYRef = useRef(0);

  const { scrollYProgress: beamRaw } = useScroll({
    target: timelineWrapRef,
    offset: ["start 78%", "end 65%"],
  });
  const beamScaleY = useSpring(beamRaw, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const { scrollYProgress: aiSignalRaw } = useScroll({
    target: aiCmdRef,
    offset: ["start 88%", "end 45%"],
  });
  const aiSignalPath = useSpring(aiSignalRaw, { stiffness: 160, damping: 26, restDelta: 0.001 });
  const aiStage1Op = useTransform(aiSignalRaw, [0, 0.25], [0.7, 1]);
  const aiStage1Y = useTransform(aiSignalRaw, [0, 0.25], [10, 0]);
  const aiStage2Op = useTransform(aiSignalRaw, [0.22, 0.55], [0.7, 1]);
  const aiStage2Y = useTransform(aiSignalRaw, [0.22, 0.55], [12, 0]);
  const aiStage3Op = useTransform(aiSignalRaw, [0.5, 0.85], [0.7, 1]);
  const aiStage3Y = useTransform(aiSignalRaw, [0.5, 0.85], [14, 0]);
  const aiBadgeScale = useTransform(aiSignalRaw, [0.78, 0.92, 1], [1, 1.07, 1]);

  const { scrollYProgress: screensScroll } = useScroll({
    target: screensRef,
    offset: ["start end", "end start"],
  });
  const screenTopDriftX = useTransform(screensScroll, [0, 1], [-14, 14]);
  const screenBotDriftX = useTransform(screensScroll, [0, 1], [14, -14]);

  const year = new Date().getFullYear();

  const showToast = useCallback((message) => {
    setToastMsg(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(""), 2600);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const pct = Math.round(latest * 100);
    setScrollPct((prev) => (prev === pct ? prev : pct));
  });

  useEffect(() => {
    const id = window.setInterval(() => setSuratClock(formatSuratClock()), 30000);
    const unsub = subscribeSfx(setSfxOn);
    const cleanupAudio = primeAudioOnGesture();
    return () => {
      window.clearInterval(id);
      window.clearTimeout(copyTimerRef.current);
      unsub();
      cleanupAudio();
    };
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    // Auto-hide header on mobile downward scroll (>100px) to reclaim viewport space
    if (isMobile) {
      const goingDown = y > lastScrollYRef.current + 6;
      const goingUp = y < lastScrollYRef.current - 6;
      if (y > 100 && goingDown) {
        setHeaderHidden(true);
      } else if (y < 60 || goingUp) {
        setHeaderHidden(false);
      }
    } else if (headerHidden) {
      setHeaderHidden(false);
    }
    lastScrollYRef.current = y;
  });

  // Update active timeline chapter indicator cleanly via IntersectionObserver (zero scroll reflows)
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const ch = CHAPTERS.find((c) => c.id === entry.target.id);
            if (ch) {
              setActiveChapter((prev) => {
                if (prev !== ch.tag) {
                  if (hasInteractedScrollRef.current) playChapterTick();
                  hasInteractedScrollRef.current = true;
                  return ch.tag;
                }
                return prev;
              });
            }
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
  const isModalOpen = Boolean(cinemaState || lightboxState);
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

  // Escape & arrow keyboard controls for bounded Lightbox & Cinema overlays
  useEffect(() => {
    if (!cinemaState && !lightboxState) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        playModalClose();
        setCinemaState(null);
        setLightboxState(null);
        return;
      }
      if (lightboxState) {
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
  }, [cinemaState, lightboxState]);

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

    await loadPrintCV();
    await new Promise((resolve) => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)));

    const imgs = Array.from(document.querySelectorAll("#print-cv img[data-src]"));
    await Promise.all(
      imgs.map((img) => {
        img.loading = "eager";
        if (!img.getAttribute("src")) {
          img.setAttribute("src", img.getAttribute("data-src") || "");
        }
        if (img.complete && img.naturalWidth > 0) {
          return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
        }
        return new Promise((resolve) => {
          const done = () => resolve();
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        });
      })
    );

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
  }, [handlePrintPDF, scrollToSection]);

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
  const inkAccents = ["cobalt", "coral", "emerald", "amber", "violet", "teal"];

  return (
    <MotionConfig reducedMotion="user">
      <GlassCursor />

      <div className="bg-stage" aria-hidden="true">
        <Suspense fallback={<div className="shader-backdrop shader-backdrop--css" />}>
          <ShaderBackdrop />
        </Suspense>
        <div className="bg-grid" />
        <div className="bg-noise" />
        <motion.div className="bg-orb bg-orb--one" style={reduceMotion || isMobile ? undefined : { y: orbOneY }} />
        <motion.div className="bg-orb bg-orb--two" style={reduceMotion || isMobile ? undefined : { y: orbTwoY }} />
      </div>

      {/* Premiere-style floating timeline chapter pill + hairline progress bar + desktop ruler rail */}
      <motion.div className="scroll-progress-bar" style={{ scaleX }} aria-hidden="true" />
      <aside className="scroll-ruler" aria-hidden="true">
        <div className="scroll-ruler__track">
          <div className="scroll-ruler__ticks" />
          <motion.span
            className="scroll-ruler__playhead"
            style={reduceMotion ? undefined : { y: rulerPlayheadY }}
          />
        </div>
        <span className="scroll-ruler__pct mono">{String(scrollPct).padStart(2, "0")}%</span>
      </aside>
      <div className="chapter-pill" aria-hidden="true">
        <span className="chapter-pill__dot" />
        <AnimatePresence mode="wait">
          <motion.span
            key={activeChapter}
            className="chapter-pill__label"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {activeChapter}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="site" ref={siteRef}>
        <a className="skip-link" href="#main">
          {t("a11y.skip", lang)}
        </a>

        <LiquidGlassSurface
          as="header"
          variant="bar"
          iframeSafe
          className={`site-header glass-surface glass-surface--bar ${
            headerHidden ? "site-header--hidden" : ""
          }`}
        >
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
              <LiquidChromeLogo size={34} />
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
                  onMouseEnter={loadPrintCV}
                  onFocus={loadPrintCV}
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
        </LiquidGlassSurface>

        <main id="main">
          {/* ============================== HERO + 3-STAGE AI COMMAND PIPELINE ============================== */}
          <section className="hero" id="top">
            <div className="container">
              <motion.div
                className="masthead-bar"
                aria-label="Edition header"
                initial={reduceMotion ? false : { opacity: 0, scaleX: 0.85 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="masthead-bar__vol">VED MANGUKIYA · PORTFOLIO</span>
                <span className="masthead-bar__title">KATARGAM, SURAT · GUJARAT</span>
                <span className="masthead-bar__tags">
                  <span className="masthead-live" title="Surat IST local time">
                    <i className="masthead-live__dot" aria-hidden="true" />
                    <span>SURAT · {suratClock} IST · Available</span>
                  </span>
                </span>
              </motion.div>
            </div>

            <div className="container hero__grid">
              <motion.div
                className="hero__copy"
                style={reduceMotion ? undefined : { y: heroCopyY, opacity: heroCopyOpacity }}
              >
                <LiquidGlassSurface
                  as="p"
                  variant="pill"
                  refract
                  radius={999}
                  strength={7}
                  className="badge badge--optical"
                >
                  <span className="badge__dot" aria-hidden="true" />
                  <span>{t("hero.badge", lang)}</span>
                </LiquidGlassSurface>

                <h1 className="hero__name">
                  <span className="hero__name-mask">
                    <motion.span
                      className="hero__name-slide"
                      initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                    >
                      Ved
                    </motion.span>
                  </span>
                  <span className="hero__name-mask">
                    <motion.span
                      className="hero__name-slide"
                      initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.62, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <span className="hero__name-last">Mangukiya</span>
                      <span className="dot">.</span>
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className="hero__role"
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="hero__role-rule" aria-hidden="true" />
                  <span>{t("hero.role", lang)}</span>
                </motion.p>

                <motion.p
                  className="hero__lead"
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {t("hero.lead", lang)}
                </motion.p>

                <motion.div
                  className="hero__actions"
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <MagneticWrap strength={5}>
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
                  <MagneticWrap strength={4}>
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
                    <ActionIcon name="arrowDown" size={15} />
                  </a>
                  <HandDoodle
                    variant="arrow"
                    label={lang === "gu" ? "એ જ દિવસે જવાબ" : "replies same day"}
                    className="hero__doodle"
                  />
                </motion.div>
              </motion.div>

              <motion.div
                className="hero__visual"
                style={reduceMotion ? undefined : { y: idCardY }}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.62, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              >
                <LiquidGlassSurface
                  as="aside"
                  variant="card"
                  radius={26}
                  className="idcard glass-surface idcard--glint"
                  aria-label="Profile summary"
                >
                  <span className="card-reg-marks" aria-hidden="true" />
                  <span className="idcard__glint" aria-hidden="true" />
                  <div className="idcard__top">
                    <span className="mono">{t("idcard.eyebrow", lang)} · PLATE 01</span>
                    <span className="status">
                      <span className="status__dot" aria-hidden="true" />
                      <span>{t("idcard.status", lang)}</span>
                    </span>
                  </div>

                  <div className="idcard__person">
                    <span className="idcard__monogram" aria-hidden="true">
                      VM
                    </span>
                    <div className="idcard__person-text">
                      <strong>Ved Mangukiya</strong>
                      <span>
                        {lang === "gu" ? "17 · BBA 1લું વર્ષ, SSASIT" : "17 · Pursuing BBA, SSASIT"}
                      </span>
                    </div>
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
                </LiquidGlassSurface>
              </motion.div>
            </div>

            {/* 3-Stage Glanceable AI Command Pipeline (zero click-tax tabs, zero duplicate marquee!) */}
            <div className="container" ref={aiCmdRef}>
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <LiquidGlassSurface
                  variant="card"
                  radius={24}
                  className="ai-command glass-surface"
                >
                  <div className="ai-command__head">
                    <div>
                      <span className="ai-strip__label">{t("ai.label", lang)}</span>
                      <h2 className="ai-strip__heading">{t("ai.pitchTitle", lang)}</h2>
                    </div>
                    <div className="doodle-anchor ai-verified-wrap">
                      <HandDoodle variant="oval" color="var(--ink-emerald)" className="ai-verified-oval" />
                      <motion.span
                        className="ai-command__badge"
                        style={reduceMotion ? undefined : { scale: aiBadgeScale }}
                      >
                        <ActionIcon name="checkCheck" size={14} />
                        <span>{t("ai.verified", lang)}</span>
                      </motion.span>
                    </div>
                  </div>

                  <div className="ai-pipeline">
                    {/* Stage 01: AI Models (6 unique items: 2x3) */}
                    <motion.div
                      className="ai-stage ai-stage--cobalt ai-stage--think"
                      style={reduceMotion ? undefined : { opacity: aiStage1Op, y: aiStage1Y }}
                    >
                      <div className="ai-stage__head">
                        <span className="mono ai-stage__tag">{t("ai.stage1", lang)}</span>
                        <span className="ai-stage__sub">{t("ai.stage1Sub", lang)}</span>
                      </div>
                      <ul className="ai-puck-grid" id="ai-list">
                        {aiTools.map((tool) => (
                          <motion.li
                            key={tool.name}
                            className="ai-puck"
                            style={{ "--brand": tool.brand }}
                            whileTap={{ scale: 0.96 }}
                            onPointerEnter={playHover}
                          >
                            <span className="ai-puck__icon">
                              <BrandLogo file={`${tool.slug}.svg`} size={20} className="ai-chip__logo" />
                            </span>
                            <span className="ai-puck__meta">
                              <strong>{tool.name}</strong>
                              <span>{tool.company}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>

                    {/* Stage 02: Code Editors (6 items: 2x3) */}
                    <motion.div
                      className="ai-stage ai-stage--coral ai-stage--build"
                      style={reduceMotion ? undefined : { opacity: aiStage2Op, y: aiStage2Y }}
                    >
                      <div className="ai-stage__head">
                        <span className="mono ai-stage__tag">{t("ai.stage2", lang)}</span>
                        <span className="ai-stage__sub">{t("ai.stage2Sub", lang)}</span>
                      </div>
                      <ul className="ai-puck-grid" id="ide-list">
                        {aiIdes.map((ide) => (
                          <motion.li
                            key={ide.name}
                            className="ai-puck"
                            style={{ "--brand": ide.brand }}
                            whileTap={{ scale: 0.96 }}
                            onPointerEnter={playHover}
                          >
                            <span className="ai-puck__icon">
                              <BrandLogo file={`${ide.slug}.svg`} size={20} className="ai-chip__logo" />
                            </span>
                            <span className="ai-puck__meta">
                              <strong>{ide.name}</strong>
                              <span>{ide.company}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>

                    {/* Stage 03 Upper Vertical Wing: 6 Office & Design tools (identical .ai-puck framing as 01 & 02) */}
                    <motion.div
                      className="ai-stage ai-stage--emerald ai-stage--deliver-arm"
                      style={reduceMotion ? undefined : { opacity: aiStage3Op, y: aiStage3Y }}
                    >
                      <div className="ai-stage__head">
                        <span className="mono ai-stage__tag">{t("ai.stage3", lang)}</span>
                        <span className="ai-stage__sub">{t("ai.stage3Sub", lang)}</span>
                      </div>
                      <ul className="ai-puck-grid" id="tool-list">
                        {tools.slice(0, 6).map((tool) => (
                          <motion.li
                            key={tool.name}
                            className="ai-puck"
                            style={{ "--brand": tool.brand }}
                            whileTap={{ scale: 0.96 }}
                            onPointerEnter={playHover}
                          >
                            <span className="ai-puck__icon">
                              <BrandLogo file={tool.file || `${tool.slug}.svg`} size={20} className="ai-chip__logo" />
                            </span>
                            <span className="ai-puck__meta">
                              <strong>{tool.name}</strong>
                              <span>{tool.category}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                      <svg
                        className="elbow-fillet elbow-fillet--right"
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path d="M 18 0 L 18 18 L 0 18 A 18 18 0 0 0 18 0 Z" fill="#fffdf8" />
                        <path d="M 18 0 A 18 18 0 0 1 0 18" stroke="rgba(52, 41, 28, 0.13)" strokeWidth="1.2" />
                      </svg>
                    </motion.div>

                    {/* Stage 03 Lower Horizontal Wing (Mirrored-L Base): 8 tools in 4x2 grid */}
                    <motion.div
                      className="ai-stage ai-stage--emerald ai-stage--deliver-base"
                      initial={reduceMotion ? false : { opacity: 0.65, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="ai-stage__head ai-stage__head--base">
                        <span className="mono ai-stage__sub-kicker">
                          {lang === "gu" ? "ઈ-કોમર્સ, AI મીડિયા અને વેબ" : "E-Commerce, AI Media & Web"}
                        </span>
                        <span className="margin-callout margin-callout--inline">
                          {lang === "gu" ? "દરેક ફાઇલ જાતે ચેક કરેલી ✓" : "every file checked by hand ✓"}
                        </span>
                      </div>
                      <ul className="ai-puck-grid ai-puck-grid--base" id="tool-list-ext">
                        {tools.slice(6).map((tool) => (
                          <motion.li
                            key={tool.name}
                            className="ai-puck"
                            style={{ "--brand": tool.brand }}
                            whileTap={{ scale: 0.96 }}
                            onPointerEnter={playHover}
                          >
                            <span className={`ai-puck__icon ${tool.dual ? "ai-puck__icon--dual" : ""}`}>
                              {tool.dual ? (
                                <>
                                  <BrandLogo file={tool.dual[0]} size={15} className="ai-chip__logo" />
                                  <BrandLogo file={tool.dual[1]} size={14} className="ai-chip__logo" />
                                </>
                              ) : (
                                <BrandLogo file={tool.file || `${tool.slug}.svg`} size={20} className="ai-chip__logo" />
                              )}
                            </span>
                            <span className="ai-puck__meta">
                              <strong>{tool.name}</strong>
                              <span>{tool.category}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  </div>

                  {/* Animated Signal Flow Line (scrubbed to viewport scroll progress) */}
                  <div className="ai-signal-bar">
                    <svg className="ai-signal-svg" viewBox="0 0 800 18" preserveAspectRatio="none" aria-hidden="true">
                      <line x1="0" y1="9" x2="800" y2="9" className="ai-signal-track" />
                      <motion.line
                        x1="0"
                        y1="9"
                        x2="800"
                        y2="9"
                        className="ai-signal-pulse"
                        style={reduceMotion ? undefined : { pathLength: aiSignalPath }}
                      />
                    </svg>
                    <ScrollInkText text={t("ai.pitchBody", lang)} className="ai-signal-note" />
                  </div>
                </LiquidGlassSurface>
              </motion.div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== 01 / WORK ============================== */}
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

          <VelocityTicker
            items={[
              "60FPS VIDEO EDITS",
              "7+ YEARS ON PC",
              "~70 WPM TYPING",
              "95.31 PR COMMERCE",
              "EXCEL & E-COMMERCE",
              "KATARGAM, SURAT",
            ]}
          />

          {/* ============== 02 / CORE SKILLS (STICKY STACK ON PC, SLIDE CARDS ON MOBILE) ============== */}
          <section className="section section--alt" id="skills">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("skills.eyebrow", lang)}
                title={t("skills.title", lang)}
                sub={t("skills.sub", lang)}
              />

              <ScrollStackDeck id="skills-grid">
                {skills.map((skill, index) => (
                  <ScrollStackItem key={skill.id} index={index} total={skills.length}>
                    <LiquidGlassSurface
                      as="article"
                      variant="card"
                      radius={22}
                      className={`skill-card glass-surface ink-card--${inkAccents[index % inkAccents.length]}`}
                    >
                      <div className="skill-card__head">
                        <div className="skill-card__icon">
                          <ActionIcon name={skill.icon} size={20} />
                        </div>
                        <div>
                          <span className="skill-card__index">
                            0{index + 1} / 0{skills.length}
                          </span>
                          <h3>{skill.title[lang]}</h3>
                        </div>
                      </div>
                      <ul className="skill-list">
                        {skill.items.map((item) => (
                          <li key={item.en}>{item[lang]}</li>
                        ))}
                      </ul>
                    </LiquidGlassSurface>
                  </ScrollStackItem>
                ))}
              </ScrollStackDeck>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== 03 / PROJECTS & GITHUB ============================== */}
          <section className="section" id="projects">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("projects.eyebrow", lang)}
                title={t("projects.title", lang)}
                sub={t("projects.sub", lang)}
              />

              <LiquidGlassSurface
                as="article"
                variant="card"
                radius={24}
                className="docs-card glass-surface"
              >
                <span className="card-reg-marks" aria-hidden="true" />
                <div className="docs-card__copy">
                  <div className="docs-card__kicker">
                    <span className="chip chip--live">
                      <span className="chip__dot" />
                      Live
                    </span>
                    <span className="mono">{t("projects.docs.role", lang)}</span>
                    <span className="plate-tag mono">PLATE 02 · CLIENT ENGINE</span>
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
                        <ActionIcon name="arrow" size={15} />
                      </a>
                    </MagneticWrap>
                    <MagneticWrap strength={4}>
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
                  <HandDoodle
                    variant="arrow"
                    color="var(--ink-emerald)"
                    label={lang === "gu" ? "100% બ્રાઉઝરમાં ↗" : "100% browser-side ↗"}
                    className="docs-doodle"
                  />
                </div>

                <ScrollTiltStage>
                  <CinemaShutter radius={14}>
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
                        alt="Docs Formify homepage with the built-in-browser document tool hero"
                        loading="lazy"
                        decoding="async"
                      />
                    </figure>
                  </CinemaShutter>
                </ScrollTiltStage>
              </LiquidGlassSurface>

              <div className="screens-block" ref={screensRef}>
                <div className="screens-block__head">
                  <h3>{t("projects.docs.screens", lang)}</h3>
                  <span className="mono muted screens-block__hint">
                    {t("projects.docs.swipe", lang)}
                  </span>
                </div>
                <div className="screens screens--rail" id="screens-grid">
                  {webScreens.map((screen, index) => {
                    const rowDrift = !reduceMotion && !isMobile ? (index < 3 ? screenTopDriftX : screenBotDriftX) : undefined;
                    return (
                    <motion.figure
                      className="screen"
                      key={screen.image}
                      style={rowDrift ? { x: rowDrift } : undefined}
                      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      whileTap={{ scale: 0.98 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{ duration: 0.4, delay: (index % 3) * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    >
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
                          srcSet={`${asset(screen.thumb)} 700w, ${asset(screen.image)} 1400w`}
                          sizes="(min-width: 900px) 31vw, 78vw"
                          width="700"
                          height="458"
                          alt={screen.alt[lang]}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    </motion.figure>
                    );
                  })}
                </div>
              </div>

              <div className="projects-bento">
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                >
                  <LiquidGlassSurface
                    as="article"
                    variant="card"
                    radius={22}
                    className="project-card glass-surface project-card--cobalt"
                  >
                    <div className="project-card__icon">
                      <ActionIcon name="workflow" size={20} />
                    </div>
                    <div className="project-card__body">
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
                    </div>
                  </LiquidGlassSurface>
                </motion.div>

                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={{ duration: 0.44, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <LiquidGlassSurface
                    as="article"
                    variant="card"
                    radius={22}
                    className="project-card glass-surface project-card--coral"
                  >
                    <div className="project-card__icon project-card__icon--coral">
                      <ActionIcon name="shieldCheck" size={20} />
                    </div>
                    <div className="project-card__body">
                      <span className="mono project-card__kicker">{t("projects.vibe.eyebrow", lang)}</span>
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
                    </div>
                  </LiquidGlassSurface>
                </motion.div>
              </div>

              <Suspense fallback={<div className="gh-loading mono">Loading GitHub telemetry…</div>}>
                <GithubShowcase lang={lang} />
              </Suspense>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============== 04 / EDUCATION & WORK STYLE (ALWAYS VISIBLE TO RECRUITERS) ============== */}
          <section className="section section--alt" id="background">
            <div className="container">
              <ScrollChapterHeader
                eyebrow={t("background.eyebrow", lang)}
                title={t("background.title", lang)}
                sub={t("background.sub", lang)}
              />

              <div className="background-grid background-grid--L">
                <LiquidGlassSurface
                  variant="card"
                  radius={22}
                  className="panel glass-surface ink-card--amber panel--stamped bg-edu-arm"
                >
                  <ScrollStamp label="SSASIT · BBA · 2026" className="panel__stamp" />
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
                      {education.map((item, idx) => (
                        <motion.li
                          key={item.id}
                          initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.25 }}
                          transition={{ duration: 0.38, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <h4>{item.degree[lang]}</h4>
                          <span className="detail">{item.detail[lang]}</span>
                          <p className="school">{item.school[lang]}</p>
                        </motion.li>
                      ))}
                    </ol>
                  </div>
                  <svg
                    className="elbow-fillet elbow-fillet--left"
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M 0 0 L 0 18 L 18 18 A 18 18 0 0 1 0 0 Z" fill="#fffdf8" />
                    <path d="M 0 0 A 18 18 0 0 0 18 18" stroke="rgba(52, 41, 28, 0.13)" strokeWidth="1.2" />
                  </svg>
                </LiquidGlassSurface>

                <LiquidGlassSurface variant="card" radius={22} className="panel glass-surface ink-card--cobalt bg-lang-box">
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
                </LiquidGlassSurface>

                <LiquidGlassSurface variant="card" radius={22} className="panel glass-surface ink-card--emerald bg-style-base">
                  <h3 className="panel__title">
                    <ActionIcon name="timer" size={18} />
                    <span>{t("background.style", lang)}</span>
                  </h3>
                  <ul className="style-list style-list--row">
                    <li>{t("background.style1", lang)}</li>
                    <li>{t("background.style2", lang)}</li>
                    <li>{t("background.style3", lang)}</li>
                  </ul>
                </LiquidGlassSurface>
              </div>
            </div>
          </section>

          <ScrollInkRule />

          {/* ============================== 05 / CONTACT ============================== */}
          <section className="section contact" id="contact">
            <div className="container">
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <LiquidGlassSurface
                  variant="card"
                  radius={26}
                  className="contact__card glass-surface"
                >
                  <ScrollStamp label="OPEN TO WORK · SURAT" className="contact__stamp" />
                  <p className="eyebrow">
                    <span>{t("contact.eyebrow", lang)}</span>
                  </p>
                  <h2 className="contact__title">{t("contact.title", lang)}</h2>
                  <p className="contact__lead">{t("contact.lead", lang)}</p>

                  <div className="contact__actions">
                    <MagneticWrap strength={5}>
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
                    <MagneticWrap strength={4}>
                      <a className="btn btn--ghost" href={profile.phoneHref} data-cursor="Call">
                        <ActionIcon name="phone" size={15} />
                        <span>{t("contact.call", lang)}</span>
                      </a>
                    </MagneticWrap>
                    <MagneticWrap strength={4}>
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
                    <HandDoodle variant="sparkle" color="var(--ink-coral)" className="contact__sparkle" />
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
                          <ActionIcon name="arrow" size={14} />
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
                          <ActionIcon name="arrow" size={14} />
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
                          <ActionIcon name="arrow" size={14} />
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
                          <ActionIcon name="arrow" size={14} />
                        </a>
                      </div>
                    </div>

                    <div>
                      <h3>{t("contact.liveWork", lang)}</h3>
                      <div className="link-list">
                        <a href={links.docsFormify} target="_blank" rel="noopener">
                          <ActionIcon name="globe" size={15} />
                          <span>Docs Formify</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                        <a href={links.projectHub} target="_blank" rel="noopener">
                          <ActionIcon name="layers" size={15} />
                          <span>ProjectUnifyX</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                        <a href={links.drive} target="_blank" rel="noopener">
                          <ActionIcon name="folderOpen" size={15} />
                          <span>{t("contact.drive", lang)}</span>
                          <ActionIcon name="arrow" size={14} />
                        </a>
                      </div>
                    </div>
                  </div>
                </LiquidGlassSurface>
              </motion.div>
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
              <span>·</span>
              <button
                type="button"
                className="footer__keybtn"
                onClick={() => setLang((prev) => (prev === "en" ? "gu" : "en"))}
              >
                [G] EN/ગુજરાતી
              </button>
              <span>·</span>
              <button type="button" className="footer__keybtn" onClick={handlePrintPDF}>
                [P] Print PDF
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile quick actions */}
      <LiquidGlassSurface
        as="nav"
        variant="bar"
        iframeSafe
        className="mobile-bar glass-surface glass-surface--bar"
        aria-label="Quick actions"
      >
        <a href={profile.whatsapp} target="_blank" rel="noopener">
          <ActionIcon name="messageCircle" size={17} />
          <span>WhatsApp</span>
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
        <button
          className={`js-print ${printBusy ? "is-busy" : ""}`}
          type="button"
          disabled={printBusy}
          onMouseEnter={loadPrintCV}
          onFocus={loadPrintCV}
          onClick={handlePrintPDF}
        >
          <ActionIcon name="download" size={17} />
          <span>{printBusy ? t("print.preparing", lang) : t("nav.cv", lang)}</span>
        </button>
      </LiquidGlassSurface>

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
                  <ActionIcon name="arrow" size={14} />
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
              className="lightbox__panel lightbox__panel--card"
              initial={{ opacity: 0, scale: 0.84, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 14 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
            >
              <div className="lightbox__bar">
                <span className="mono lightbox__counter" id="lightbox-counter">
                  {`${lightboxState.index + 1} / ${lightboxState.items.length}`}
                </span>
                <button
                  className="modal-close-pill"
                  type="button"
                  data-cursor="Close"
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
                  if (Math.abs(diff) > 42) {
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
                }}
              >
                <button
                  className="lightbox__nav lightbox__nav--prev"
                  type="button"
                  data-cursor="Prev"
                  aria-label={t("modal.prev", lang)}
                  onClick={() => {
                    playSwitch();
                    setLightboxState((prev) =>
                      prev
                        ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }
                        : null
                    );
                  }}
                >
                  <ActionIcon name="chevronLeft" size={20} />
                </button>
                {currentLightboxItem ? (
                  <motion.img
                    key={currentLightboxItem.image}
                    id="lightbox-img"
                    src={asset(currentLightboxItem.image)}
                    alt={`${currentLightboxItem.title[lang]} — Ved Mangukiya`}
                    width="1200"
                    height="1200"
                    decoding="async"
                    initial={{ opacity: 0.4, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.22 }}
                  />
                ) : null}
                <button
                  className="lightbox__nav lightbox__nav--next"
                  type="button"
                  data-cursor="Next"
                  aria-label={t("modal.next", lang)}
                  onClick={() => {
                    playSwitch();
                    setLightboxState((prev) =>
                      prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
                    );
                  }}
                >
                  <ActionIcon name="chevronRight" size={20} />
                </button>
              </div>
              <div className="lightbox__meta">
                <div>
                  <p className="kicker" id="lightbox-cat">
                    {lightboxState?.type === "posts"
                      ? currentLightboxItem?.category[lang]
                      : "Docs Formify"}
                  </p>
                  <h3 id="lightbox-title">{currentLightboxItem?.title[lang] || ""}</h3>
                  <p className="lightbox__desc" id="lightbox-desc">
                    {lightboxState?.type === "posts"
                      ? currentLightboxItem?.summary[lang]
                      : t("projects.docs.desc", lang)}
                  </p>
                </div>
                <a
                  className="btn btn--primary btn--sm"
                  id="lightbox-link"
                  href={
                    lightboxState?.type === "posts" && currentLightboxItem
                      ? driveView(currentLightboxItem.driveId)
                      : links.docsFormify
                  }
                  target="_blank"
                  rel="noopener"
                >
                  <span id="lightbox-link-label">
                    {lightboxState?.type === "posts"
                      ? t("modal.openOriginal", lang)
                      : t("modal.openLive", lang)}
                  </span>
                  <ActionIcon name="arrow" size={14} />
                </a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={`toast ${toastMsg ? "is-visible" : ""}`} id="toast" role="status" aria-live="polite">
        {toastMsg}
      </div>

      <Suspense fallback={null}>
        <PrintCV />
      </Suspense>
    </MotionConfig>
  );
}
