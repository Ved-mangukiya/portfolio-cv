import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "motion/react";
import {
  asset,
  driveEmbed,
  driveView,
  experience,
  getDaysSinceStart,
  links,
  masterAsset,
  posts,
  profile,
  videos,
  webScreens,
} from "./config/portfolioData";
import { usePerformanceTier } from "./hooks/usePerformanceTier";
import { ActionIcon } from "./components/icons/TechIcons";
import { VedSignature } from "./components/brand/VedSignature";
import { OpticalCursor } from "./components/scene/OpticalCursor";
import { EditorialLineMask } from "./components/scene/CinemaMotion";
import { DualTrackScene } from "./components/sections/DualTrackScene";
import { AboutLedgerScene } from "./components/sections/AboutLedgerScene";
import { ProjectCinemaScene } from "./components/sections/ProjectCinemaScene";
import { ProcessScene } from "./components/sections/ProcessScene";
import { LabScene } from "./components/sections/LabScene";
import {
  initScrollSoundEngine,
  isSfxEnabled,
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

// Lazy-load Three.js PBR sculpture & PrintCV so initial paint is instantaneous.
const StudioSculpture3D = lazy(() => import("./components/scene/StudioSculpture3D"));
const loadPrintCV = () =>
  import("./components/sections/PrintCV").then((m) => ({ default: m.PrintCV || m.default }));
const PrintCV = lazy(loadPrintCV);

function readInitialLang() {
  if (typeof document !== "undefined" && document.documentElement.dataset.lang === "gu") {
    return "gu";
  }
  return "en";
}

function useDialogFocus(active) {
  const panelRef = useRef(null);
  useEffect(() => {
    if (!active) return undefined;
    const panel = panelRef.current;
    if (!panel) return undefined;
    const previous = document.activeElement;
    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusable = () =>
      Array.from(panel.querySelectorAll(selector)).filter((el) => el.getClientRects().length > 0);
    const timer = window.setTimeout(() => (focusable()[0] || panel).focus({ preventScroll: true }), 30);
    const onKey = (e) => {
      if (e.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    panel.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      panel.removeEventListener("keydown", onKey);
      if (previous?.focus) previous.focus({ preventScroll: true });
    };
  }, [active]);
  return panelRef;
}

function ProgressiveLightboxImg({ thumbSrc, fullSrc, alt, onInspect }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);
  useEffect(() => {
    setLoaded(false);
    if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) setLoaded(true);
  }, [fullSrc]);

  return (
    <div
      className={`lb-prog ${loaded ? "is-hd" : "is-loading"}`}
      role="button"
      tabIndex={0}
      data-cursor="Zoom"
      aria-label="Inspect full-resolution artwork"
      onClick={onInspect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspect?.();
        }
      }}
    >
      {thumbSrc && thumbSrc !== fullSrc && !loaded ? (
        <img className="lb-prog__thumb" src={thumbSrc} alt="" aria-hidden="true" decoding="async" />
      ) : null}
      <motion.img
        ref={imgRef}
        key={fullSrc}
        className="lb-prog__full"
        src={fullSrc}
        alt={alt}
        width="1400"
        height="1400"
        decoding="async"
        onLoad={() => setLoaded(true)}
        initial={{ opacity: thumbSrc && thumbSrc !== fullSrc ? 0.01 : 0.45 }}
        animate={{ opacity: loaded || thumbSrc === fullSrc ? 1 : 0.01 }}
        transition={{ duration: 0.24 }}
      />
      <span className="lb-prog__hint" aria-hidden="true">
        {loaded ? "Full PNG · Click to Zoom" : "Loading Full PNG…"}
      </span>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(readInitialLang);
  const [workTab, setWorkTab] = useState("posts");
  const [navTone, setNavTone] = useState("over-dark");
  const [cinemaState, setCinemaState] = useState(null);
  const [lightboxState, setLightboxState] = useState(null);
  const [lightboxSubIdx, setLightboxSubIdx] = useState(0);
  const [showCaseStudy, setShowCaseStudy] = useState(false);
  const [fullResZoom, setFullResZoom] = useState(false);
  const [zoomScale, setZoomScale] = useState(1.75);
  const [zoomPan, setZoomPan] = useState({ x: 0, y: 0 });
  const zoomDragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const [toastMsg, setToastMsg] = useState("");
  const [printBusy, setPrintBusy] = useState(false);
  const [printReady, setPrintReady] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [sfxOn, setSfxOn] = useState(isSfxEnabled);

  const { reduceMotion, isTouch, isMobile } = usePerformanceTier();
  const { scrollY, scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  const navRef = useRef(null);
  const lenisRef = useRef(null);
  const toastTimerRef = useRef(0);
  const copyTimerRef = useRef(0);
  const dragStartXRef = useRef(null);
  const lastYRef = useRef(0);
  const zoomCanvasRef = useRef(null);
  const cinemaPanelRef = useDialogFocus(Boolean(cinemaState));
  const lightboxPanelRef = useDialogFocus(Boolean(lightboxState));
  const zoomPanelRef = useDialogFocus(Boolean(fullResZoom));

  const isGu = lang === "gu";
  const invica = experience[0];
  const dayCount = getDaysSinceStart(invica.startDate);
  const year = new Date().getFullYear();

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(""), 2500);
  }, []);

  useEffect(() => {
    const unsub = subscribeSfx(setSfxOn);
    const cleanupAudio = primeAudioOnGesture();
    const cleanupScrollSound = initScrollSoundEngine();
    return () => {
      window.clearTimeout(copyTimerRef.current);
      window.clearTimeout(toastTimerRef.current);
      unsub();
      cleanupAudio();
      cleanupScrollSound();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    try {
      localStorage.setItem("vm-lang", lang);
    } catch {}
  }, [lang]);

  // Smooth adaptive nav tone matching active darkroom vs archival paper scene
  useEffect(() => {
    const sections = [
      { id: "top", tone: "over-dark" },
      { id: "journey", tone: "over-paper" },
      { id: "about", tone: "over-paper" },
      { id: "work", tone: "over-dark" },
      { id: "skills", tone: "over-paper" },
      { id: "projects", tone: "over-paper" },
      { id: "contact", tone: "over-dark" },
    ];
    const checkTone = () => {
      const probeY = window.scrollY + 42;
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sections[i].id);
        if (el && el.offsetTop <= probeY) {
          setNavTone((prev) => (prev === sections[i].tone ? prev : sections[i].tone));
          break;
        }
      }
    };
    checkTone();
    window.addEventListener("scroll", checkTone, { passive: true });
    return () => window.removeEventListener("scroll", checkTone);
  }, []);

  // Auto-hide mobile nav while scrolling down
  useMotionValueEvent(scrollY, "change", (y) => {
    const nav = navRef.current;
    if (!nav) return;
    if (isMobile && y > 110 && y > lastYRef.current + 6) {
      nav.classList.add("is-hidden");
    } else if (y < 60 || y < lastYRef.current - 6) {
      nav.classList.remove("is-hidden");
    }
    lastYRef.current = y;
  });

  // Gentle Lenis smooth wheel on fine-pointer desktop only
  useEffect(() => {
    if (reduceMotion || isTouch) return undefined;
    const lenis = new Lenis({
      duration: 0.9,
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 0.92,
    });
    lenisRef.current = lenis;
    let rafId = 0;
    const loop = (t) => {
      lenis.raf(t);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduceMotion, isTouch]);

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
    return () => root.classList.remove("modal-open");
  }, [isModalOpen]);

  const scrollTo = useCallback((sel, opts = {}) => {
    if (opts.workTab) setWorkTab(opts.workTab);
    window.requestAnimationFrame(() => {
      const target = document.querySelector(sel);
      if (!target) return;
      if (lenisRef.current) lenisRef.current.scrollTo(target, { offset: -64 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      playSuccess();
      setCopyFeedback(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopyFeedback(false), 1800);
      showToast(isGu ? "ઈમેલ કોપી થઈ ગયો" : "Email copied");
    } catch {
      showToast(profile.email);
    }
  }, [isGu, showToast]);

  const handlePrintPDF = useCallback(async () => {
    if (printBusy) return;
    playSuccess();
    setPrintBusy(true);
    showToast(isGu ? "4-પેજ A4 PDF તૈયાર થાય છે…" : "Preparing 4-page A4 PDF…");
    setPrintReady(true);

    await loadPrintCV();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    let imgs = Array.from(document.querySelectorAll("#print-cv img"));
    for (let i = 0; i < 60 && imgs.length === 0; i += 1) {
      await new Promise((r) => requestAnimationFrame(r));
      imgs = Array.from(document.querySelectorAll("#print-cv img"));
    }

    await Promise.all(
      imgs.map(
        (img) =>
          new Promise((resolve) => {
            img.loading = "eager";
            if (img.complete && img.naturalWidth > 0) return resolve();
            const timer = setTimeout(resolve, 4000);
            const done = () => {
              clearTimeout(timer);
              resolve();
            };
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
          })
      )
    );
    if (document.fonts?.ready) await document.fonts.ready.catch(() => {});
    const release = () => setPrintBusy(false);
    window.addEventListener("afterprint", release, { once: true });
    setTimeout(() => {
      window.print();
      setTimeout(release, 1800);
    }, 90);
  }, [isGu, printBusy, showToast]);

  // Keyboard controls
  useEffect(() => {
    const map = { 1: "#journey", 2: "#about", 3: "#work", 4: "#skills", 5: "#projects", 6: "#contact" };
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (fullResZoom) return setFullResZoom(false);
        if (cinemaState) return setCinemaState(null);
        if (lightboxState) return setLightboxState(null);
      }
      if (lightboxState && !fullResZoom) {
        if (e.key === "ArrowLeft") {
          playSwitch();
          return setLightboxState((p) =>
            p ? { ...p, index: (p.index - 1 + p.items.length) % p.items.length } : null
          );
        }
        if (e.key === "ArrowRight") {
          playSwitch();
          return setLightboxState((p) =>
            p ? { ...p, index: (p.index + 1) % p.items.length } : null
          );
        }
      }
      if (isModalOpen) return;
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        return handlePrintPDF();
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target?.tagName)) return;
      if (map[e.key]) {
        e.preventDefault();
        playTap();
        scrollTo(map[e.key]);
      } else if (e.key === "g" || e.key === "G") {
        playSwitch();
        setLang((p) => (p === "en" ? "gu" : "en"));
      } else if (e.key === "s" || e.key === "S") {
        setSfxEnabled(!sfxOn);
      } else if (e.key === "p" || e.key === "P") {
        handlePrintPDF();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cinemaState, lightboxState, fullResZoom, isModalOpen, handlePrintPDF, scrollTo, sfxOn]);

  useEffect(() => {
    if (!fullResZoom) return undefined;
    const canvas = zoomCanvasRef.current;
    if (!canvas) return undefined;
    const onWheel = (ev) => {
      ev.preventDefault();
      const d = ev.deltaY < 0 ? 0.25 : -0.25;
      setZoomScale((prev) => {
        const next = Math.min(3.5, Math.max(1, Number((prev + d).toFixed(2))));
        if (next <= 1) setZoomPan({ x: 0, y: 0 });
        return next;
      });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [fullResZoom]);

  const currentCinemaVideo = cinemaState?.isDemo
    ? { id: "docs-formify-demo", title: { en: "Docs Formify — Walkthrough", gu: "Docs Formify — ડેમો" }, isDemo: true }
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

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        {isGu ? "સીધા મેઇન કન્ટેન્ટ પર જાઓ" : "Skip to main content"}
      </a>

      <motion.div className="film-progress" style={{ scaleX: progressScale }} aria-hidden="true" />
      <OpticalCursor />

      <header ref={navRef} className={`cinema-nav is-${navTone}`}>
        <div className="nav-inner">
          <a
            href="#top"
            className="nav-mark"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#top");
            }}
          >
            <span className="nav-mark__mono">V.</span>
            <span>Ved Mangukiya</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a href="#journey" onClick={(e) => { e.preventDefault(); playTap(); scrollTo("#journey"); }}>
              <span>01</span>{isGu ? "ટ્રેક" : "Track"}
            </a>
            <a href="#about" onClick={(e) => { e.preventDefault(); playTap(); scrollTo("#about"); }}>
              <span>02</span>{isGu ? "પરિચય" : "About"}
            </a>
            <a href="#work" onClick={(e) => { e.preventDefault(); playTap(); scrollTo("#work"); }}>
              <span>03</span>{isGu ? "કામ" : "Work"}
            </a>
            <a href="#skills" onClick={(e) => { e.preventDefault(); playTap(); scrollTo("#skills"); }}>
              <span>04</span>{isGu ? "પ્રોસેસ" : "Process"}
            </a>
            <a href="#projects" onClick={(e) => { e.preventDefault(); playTap(); scrollTo("#projects"); }}>
              <span>05</span>{isGu ? "લેબ" : "Lab"}
            </a>
            <a href="#contact" onClick={(e) => { e.preventDefault(); playTap(); scrollTo("#contact"); }}>
              <span>06</span>{isGu ? "સંપર્ક" : "Contact"}
            </a>
          </nav>

          <div className="nav-controls">
            <button
              type="button"
              className="nav-sfx"
              aria-pressed={sfxOn}
              aria-label={sfxOn ? "Mute sound" : "Enable sound"}
              onClick={() => setSfxEnabled(!sfxOn)}
            >
              <ActionIcon name={sfxOn ? "volumeOn" : "volumeOff"} size={14} />
            </button>
            <button
              type="button"
              className="nav-textbtn"
              onClick={() => {
                playSwitch();
                setLang((p) => (p === "en" ? "gu" : "en"));
              }}
            >
              {lang === "en" ? "ગુજરાતી" : "EN"}
            </button>
            <button
              type="button"
              className="nav-pdf"
              disabled={printBusy}
              onClick={handlePrintPDF}
            >
              {printBusy ? "PDF…" : "CV / PDF"}
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        {/* ================= SCENE 01 : OPENING SHOT (DARKROOM + PBR 3D SCULPTURE) ================= */}
        <section className="hero-film" id="top">
          <div className="hero-film__sculpture">
            <Suspense fallback={null}>
              <StudioSculpture3D />
            </Suspense>
          </div>

          <div className="wrap hero-film__inner">
            <div className="hero-meta-row">
              <span>SURAT, GUJARAT</span>
              <span aria-hidden="true">·</span>
              <span>21.1702° N, 72.8311° E</span>
              <span className="sep-hide-sm" aria-hidden="true">·</span>
              <strong>{isGu ? "પોર્ટફોલિયો 2026" : "MONOGRAPH 2026"}</strong>
            </div>

            <h1 className="hero-title">
              <EditorialLineMask delay={0.04}>Ved</EditorialLineMask>
              <EditorialLineMask delay={0.14}>
                <em>Mangukiya</em>
              </EditorialLineMask>
            </h1>

            <p className="hero-thesis">
              {isGu
                ? "Invica Infotech માં QA ટેસ્ટર (16 ડિસે 2026 થી). GTU હેઠળ SSASIT માં FY BBA. વિઝ્યુઅલ ડિઝાઇનર, 60fps વિડિયો એડિટર અને ફ્રન્ટએન્ડ બિલ્ડર."
                : "QA Tester at Invica Infotech. FY BBA student under Gujarat Technological University. Designer, 60fps editor, and frontend builder — inspecting every detail before it ships."}
            </p>

            <div className="hero-cta-row">
              <a
                href="#work"
                className="btn-solid is-light"
                data-cursor="Explore"
                onPointerEnter={playHover}
                onClick={(e) => {
                  e.preventDefault();
                  playTap();
                  scrollTo("#work");
                }}
              >
                <span>{isGu ? "સિલેક્ટેડ કામ જુઓ" : "View selected work"}</span>
                <ActionIcon name="arrow" size={14} />
              </a>
              <button
                type="button"
                className="ink-link is-light"
                data-cursor="Copy"
                onClick={handleCopyEmail}
              >
                <span>{copyFeedback ? (isGu ? "ઈમેલ કોપી થયો" : "Email copied") : profile.email}</span>
              </button>
            </div>
          </div>

          <div className="wrap hero-footer-bar">
            <div className="hero-live-credits">
              <a href="#journey" className="hero-credit" onClick={(e) => { e.preventDefault(); scrollTo("#journey"); }}>
                <span className="hero-credit__logo">
                  <img src={asset("logos/invica-infotech.png")} alt="Invica Infotech" width="18" height="18" />
                </span>
                <span>
                  QA Tester · <strong>Invica Infotech</strong> ({dayCount >= 1 ? `Day ${dayCount}` : "Dec 16"})
                </span>
              </a>

              <a href="#journey" className="hero-credit" onClick={(e) => { e.preventDefault(); scrollTo("#journey"); }}>
                <span className="hero-credit__logo">
                  <img src={asset("logos/gtu-logo.png")} alt="GTU" width="16" height="19" />
                </span>
                <span>
                  FY BBA · <strong>GTU</strong> (SSASIT)
                </span>
              </a>
            </div>

            <a
              href="#journey"
              className="hero-scroll-cue"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("#journey");
              }}
            >
              <span>{isGu ? "નીચે સ્ક્રોલ કરો" : "Scroll"}</span>
              <ActionIcon name="arrowDown" size={14} />
            </a>
          </div>
        </section>

        {/* ================= SCENE 02 : TWO PARALLEL TRACKS ================= */}
        <DualTrackScene lang={lang} />

        {/* ================= SCENE 03 : ABOUT & INSTRUMENTS ================= */}
        <AboutLedgerScene lang={lang} />

        {/* ================= SCENE 04 : PROJECT CINEMA ================= */}
        <ProjectCinemaScene
          lang={lang}
          workTab={workTab}
          onTabChange={setWorkTab}
          onOpenPost={(index) => setLightboxState({ items: posts, index, type: "posts" })}
          onOpenCinema={(id) => setCinemaState({ id, isDemo: false })}
        />

        {/* ================= SCENE 05 : PROCESS & CAPABILITIES ================= */}
        <ProcessScene lang={lang} />

        {/* ================= SCENE 06 : LAB & GITHUB ================= */}
        <LabScene
          lang={lang}
          onOpenDemo={() => setCinemaState({ id: "docs-formify-demo", isDemo: true })}
          onOpenScreens={(index) => setLightboxState({ items: webScreens, index, type: "screens" })}
        />

        {/* ================= SCENE 07 : CLOSING SHOT ================= */}
        <section className="scene scene--dark closing-scene" id="contact">
          <div className="wrap">
            <div className="scene-kicker is-dark">
              <span className="idx">06</span>
              <span className="rule-short" aria-hidden="true" />
              <span>{isGu ? "અંતિમ દ્રશ્ય · સંપર્ક" : "CLOSING SHOT · CONTACT"}</span>
            </div>

            <h2 className="closing-headline">
              {isGu ? (
                <>
                  ચાલો કંઈક <em>ચોક્કસ</em> બનાવીએ.
                </>
              ) : (
                <>
                  Let’s build something <em>worth inspecting.</em>
                </>
              )}
            </h2>

            <p className="closing-lead">
              {isGu
                ? "હાલમાં Invica Infotech, સુરત ખાતે QA ટેસ્ટર તરીકે કાર્યરત. સોફ્ટવેર QA, ફ્રન્ટએન્ડ ટૂલ્સ, બ્રાન્ડ બ્રોશર્સ કે 60fps વિડિયો એડિટિંગ માટે સીધો સંપર્ક કરો."
                : "Currently working as a QA Tester at Invica Infotech, Surat — happy to talk software quality, browser utilities, editorial print design, or 60fps film edits."}
            </p>

            <div className="closing-actions">
              <a
                href={profile.whatsapp}
                target="_blank"
                rel="noopener"
                className="btn-solid is-light"
                data-cursor="Chat"
                onPointerEnter={playHover}
              >
                <ActionIcon name="messageCircle" size={15} />
                <span>{isGu ? "WhatsApp કરો" : "Message on WhatsApp"}</span>
              </a>
              <a
                href={profile.phoneHref}
                className="btn-outline is-light"
                data-cursor="Call"
                onPointerEnter={playHover}
              >
                <ActionIcon name="phone" size={14} />
                <span>{isGu ? "કૉલ કરો" : "Call direct"}</span>
              </a>
              <button
                type="button"
                className="btn-outline is-light"
                data-cursor="Copy"
                onClick={handleCopyEmail}
              >
                <ActionIcon name={copyFeedback ? "check" : "copy"} size={14} />
                <span>{copyFeedback ? (isGu ? "કોપી!" : "Copied!") : isGu ? "ઈમેલ કોપી" : "Copy email"}</span>
              </button>
            </div>

            <div className="closing-matrix">
              <div>
                <span>{isGu ? "ઈમેલ" : "Email"}</span>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </div>
              <div>
                <span>{isGu ? "ફોન" : "Phone"}</span>
                <a href={profile.phoneHref}>{profile.phoneDisplay}</a>
              </div>
              <div>
                <span>{isGu ? "સ્થળ" : "Location"}</span>
                <p>{profile.location}</p>
              </div>
            </div>

            <div className="closing-links-row">
              <VedSignature lang={lang} />

              <div className="closing-link-group">
                <a href={links.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>
                <a href={links.github} target="_blank" rel="noopener">GitHub ↗</a>
                <a href={links.instagram} target="_blank" rel="noopener">Instagram ↗</a>
                <a href={links.x} target="_blank" rel="noopener">X ↗</a>
                <a href={links.docsFormify} target="_blank" rel="noopener">Docs Formify ↗</a>
                <a href={links.projectHub} target="_blank" rel="noopener">ProjectUnifyX ↗</a>
                <a href={links.drive} target="_blank" rel="noopener">Drive Archive ↗</a>
              </div>
            </div>

            <footer className="colophon">
              <span>© {year} Ved Mangukiya · Surat, Gujarat</span>
              <div className="colophon-keys">
                <span>[1–6] Scenes</span>
                <button type="button" onClick={() => setLang((p) => (p === "en" ? "gu" : "en"))}>
                  [G] EN / ગુજરાતી
                </button>
                <button type="button" onClick={() => setSfxEnabled(!sfxOn)}>
                  [S] {sfxOn ? "Sound On" : "Muted"}
                </button>
                <button type="button" onClick={handlePrintPDF}>
                  [P] Print A4 CV
                </button>
              </div>
            </footer>
          </div>
        </section>
      </main>

      {/* Mobile Bottom Dock */}
      <nav className="mobile-dock" aria-label="Quick actions">
        <a href={profile.whatsapp} target="_blank" rel="noopener">
          <ActionIcon name="messageCircle" size={16} />
          <span>Chat</span>
        </a>
        <a href="#work" onClick={(e) => { e.preventDefault(); scrollTo("#work", { workTab: "posts" }); }}>
          <ActionIcon name="images" size={16} />
          <span>Work</span>
        </a>
        <a href="#work" onClick={(e) => { e.preventDefault(); scrollTo("#work", { workTab: "videos" }); }}>
          <ActionIcon name="clapperboard" size={16} />
          <span>Reels</span>
        </a>
        <button type="button" disabled={printBusy} onClick={handlePrintPDF}>
          <ActionIcon name="download" size={16} />
          <span>{printBusy ? "…" : "PDF"}</span>
        </button>
      </nav>

      {/* ================= CINEMA VIDEO MODAL ================= */}
      <AnimatePresence>
        {cinemaState ? (
          <motion.div
            key="cinema-modal"
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
              className="modal-box"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.19, 1, 0.22, 1] }}
            >
              <div className="modal-box__bar">
                <span>{isGu ? "ચાલુ છે" : "Screening"}</span>
                <button
                  type="button"
                  className="close-btn"
                  onClick={() => {
                    playModalClose();
                    setCinemaState(null);
                  }}
                >
                  <span>Close</span>
                  <ActionIcon name="x" size={14} />
                </button>
              </div>
              <div className="cinema-player">
                {currentCinemaVideo?.isDemo ? (
                  <video
                    src={asset("portfolio/videos/docs-formify-demo.mp4")}
                    poster={asset("portfolio/videos/docs-formify-video.webp")}
                    controls
                    playsInline
                    preload="metadata"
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
              <div className="cinema-meta">
                <h3>{currentCinemaVideo?.title[lang]}</h3>
                <a
                  href={currentCinemaVideo?.isDemo ? links.docsFormify : currentCinemaVideo ? driveView(currentCinemaVideo.driveId) : "#"}
                  target="_blank"
                  rel="noopener"
                  className="lb-pill"
                >
                  {currentCinemaVideo?.isDemo ? "Live Site ↗" : "Open Drive ↗"}
                </a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ================= LIGHTBOX & CASE STUDY DRAWER ================= */}
      <AnimatePresence>
        {lightboxState ? (
          <motion.div
            key="lightbox-modal"
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
              className={`lightbox-box ${showCaseStudy && currentLightboxItem?.caseStudy ? "is-split" : ""}`}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.19, 1, 0.22, 1] }}
            >
              <div className="modal-box__bar">
                <div className="lightbox-bar-left">
                  <button
                    type="button"
                    className="lb-pill"
                    onClick={() => {
                      playSwitch();
                      setLightboxState((p) =>
                        p ? { ...p, index: (p.index - 1 + p.items.length) % p.items.length } : null
                      );
                    }}
                  >
                    ‹ Prev
                  </button>
                  <span className="tabular">
                    {lightboxState.index + 1} / {lightboxState.items.length}
                  </span>
                  <button
                    type="button"
                    className="lb-pill"
                    onClick={() => {
                      playSwitch();
                      setLightboxState((p) => (p ? { ...p, index: (p.index + 1) % p.items.length } : null));
                    }}
                  >
                    Next ›
                  </button>
                </div>
                <button
                  type="button"
                  className="close-btn"
                  onClick={() => {
                    playModalClose();
                    setLightboxState(null);
                  }}
                >
                  <span>Close</span>
                  <ActionIcon name="x" size={14} />
                </button>
              </div>

              <div className="lightbox-layout">
                <div className="lightbox-visual">
                  <div
                    className="lightbox-stage"
                    onPointerDown={(e) => {
                      dragStartXRef.current = e.clientX;
                    }}
                    onPointerUp={(e) => {
                      if (dragStartXRef.current === null) return;
                      const diff = e.clientX - dragStartXRef.current;
                      dragStartXRef.current = null;
                      if (Math.abs(diff) > 48 && currentGallery?.length > 1) {
                        setLightboxSubIdx((si) =>
                          diff < 0
                            ? (si + 1) % currentGallery.length
                            : (si - 1 + currentGallery.length) % currentGallery.length
                        );
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="lb-arrow lb-arrow--prev"
                      aria-label="Previous"
                      onClick={() => {
                        playSwitch();
                        if (currentGallery?.length > 1) {
                          setLightboxSubIdx((si) => (si - 1 + currentGallery.length) % currentGallery.length);
                        } else {
                          setLightboxState((p) =>
                            p ? { ...p, index: (p.index - 1 + p.items.length) % p.items.length } : null
                          );
                        }
                      }}
                    >
                      <ActionIcon name="chevronLeft" size={18} />
                    </button>

                    {currentLightboxItem ? (
                      <ProgressiveLightboxImg
                        thumbSrc={asset(activeLightboxThumb)}
                        fullSrc={masterAsset(activeLightboxSrc)}
                        alt={currentLightboxItem.title[lang] || currentLightboxItem.title.en}
                        onInspect={() => {
                          playModalOpen();
                          setZoomScale(isMobile ? 1.25 : 1.75);
                          setZoomPan({ x: 0, y: 0 });
                          setFullResZoom(true);
                        }}
                      />
                    ) : null}

                    <button
                      type="button"
                      className="lb-arrow lb-arrow--next"
                      aria-label="Next"
                      onClick={() => {
                        playSwitch();
                        if (currentGallery?.length > 1) {
                          setLightboxSubIdx((si) => (si + 1) % currentGallery.length);
                        } else {
                          setLightboxState((p) =>
                            p ? { ...p, index: (p.index + 1) % p.items.length } : null
                          );
                        }
                      }}
                    >
                      <ActionIcon name="chevronRight" size={18} />
                    </button>
                  </div>

                  {currentGallery ? (
                    <div className="lightbox-subbar" role="tablist">
                      {currentGallery.map((g, gi) => (
                        <button
                          key={g.image}
                          type="button"
                          role="tab"
                          aria-selected={gi === lightboxSubIdx}
                          className={`lb-subpill ${gi === lightboxSubIdx ? "is-active" : ""}`}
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

                  <div className="lightbox-meta">
                    <div>
                      <span className="lightbox-kicker">
                        {lightboxState.type === "posts"
                          ? currentLightboxItem?.category[lang]
                          : "Docs Formify"}
                      </span>
                      <h3>{currentLightboxItem?.title[lang]}</h3>
                    </div>
                    <div className="lightbox-actions">
                      {currentLightboxItem?.caseStudy ? (
                        <button
                          type="button"
                          className="lb-pill"
                          onClick={() => {
                            playSwitch();
                            setShowCaseStudy((v) => !v);
                          }}
                        >
                          {showCaseStudy ? "Hide Case Study" : "Case Study Details"}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="lb-pill"
                        onClick={() => {
                          playModalOpen();
                          setZoomScale(isMobile ? 1.25 : 1.75);
                          setZoomPan({ x: 0, y: 0 });
                          setFullResZoom(true);
                        }}
                      >
                        Zoom Full PNG ↗
                      </button>
                    </div>
                  </div>
                </div>

                {showCaseStudy && currentLightboxItem?.caseStudy ? (
                  <aside className="lightbox-casestudy">
                    <div className="cs-block">
                      <span>Brief &amp; Objective</span>
                      <p>{currentLightboxItem.caseStudy.brief}</p>
                      <p className="cs-sub">{currentLightboxItem.caseStudy.objective}</p>
                    </div>
                    <div className="cs-block">
                      <span>Concept &amp; Audience</span>
                      <p>{currentLightboxItem.caseStudy.concept}</p>
                      <p className="cs-sub">Audience: {currentLightboxItem.caseStudy.audience}</p>
                    </div>
                    <div className="cs-block">
                      <span>Typography</span>
                      <p className="cs-mono">{currentLightboxItem.caseStudy.typography}</p>
                    </div>
                    <div className="cs-block">
                      <span>Palette Tokens</span>
                      <div className="cs-palette">
                        {currentLightboxItem.caseStudy.palette.map((c) => (
                          <div key={c.hex} className="cs-swatch">
                            <i style={{ background: c.hex }} />
                            <div>
                              <strong>{c.hex}</strong>
                              <small>{c.role}</small>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="cs-block">
                      <span>Tools</span>
                      <p className="cs-mono">{currentLightboxItem.caseStudy.tools}</p>
                    </div>
                  </aside>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ================= FULL-RES ZOOM INSPECTOR ================= */}
      <AnimatePresence>
        {fullResZoom && currentLightboxItem ? (
          <motion.div
            ref={zoomPanelRef}
            tabIndex={-1}
            key="zoom-modal"
            className="zoom-viewer"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="zoom-viewer__bar">
              <div className="zoom-viewer__title">
                <span>FULL PNG</span>
                <strong>{currentLightboxItem.title[lang]}</strong>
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
                    {lvl === 1 ? "Fit" : `${lvl}×`}
                  </button>
                ))}
                <button
                  type="button"
                  className="zoom-pill"
                  onClick={() => {
                    playModalClose();
                    setFullResZoom(false);
                  }}
                >
                  Close ×
                </button>
              </div>
            </div>
            <div
              ref={zoomCanvasRef}
              className={`zoom-viewer__canvas ${zoomScale > 1 ? "is-pannable" : ""}`}
              onDoubleClick={() => {
                if (zoomScale > 1.1) {
                  setZoomScale(1);
                  setZoomPan({ x: 0, y: 0 });
                } else {
                  setZoomScale(2);
                }
              }}
              onPointerDown={(e) => {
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
                setZoomPan({
                  x: zoomDragRef.current.originX + (e.clientX - zoomDragRef.current.startX),
                  y: zoomDragRef.current.originY + (e.clientY - zoomDragRef.current.startY),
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
                alt={currentLightboxItem.title[lang]}
                draggable={false}
                style={{ transform: `translate3d(${zoomPan.x}px, ${zoomPan.y}px, 0) scale(${zoomScale})` }}
              />
            </div>
            <div className="zoom-viewer__foot">Scroll or double-click to zoom · Drag to pan · Esc closes</div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={`toast ${toastMsg ? "is-visible" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>

      <Suspense fallback={null}>{printReady ? <PrintCV lang={lang} /> : null}</Suspense>
    </MotionConfig>
  );
}
