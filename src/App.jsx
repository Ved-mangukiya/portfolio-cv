import { Suspense, lazy, startTransition, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { experience, getDaysSinceStart, homePosts, inGujarati, links, loadAllPosts, loadGujaratiNotes, profile, videos } from "./config/portfolioData";
import { usePerformanceTier } from "./hooks/usePerformanceTier";
import { useReveals } from "./hooks/useReveals";
import { ACTS, StageContext } from "./stage/StageContext";
import { place } from "./stage/place";
import { arrived, leaderDone } from "./stage/leader";
import { topOf } from "./stage/useRunningOrder";
import { useSheets } from "./stage/useSheets";
import { isSfxEnabled, playLampClick, playPaperSlide, playSuccess, playSwitch, playTap, primeAudioOnGesture, setSfxEnabled } from "./utils/feedbackEngine";
import { Nav } from "./components/shell/Nav";
import { CaliperRuler } from "./components/stage/CaliperRuler";
import { CurtainStage } from "./components/stage/CurtainStage";
import { Signature } from "./components/stage/Signature";
import { Guard } from "./components/shell/Guard";
import Opening from "./components/acts/Opening";
import "./App.css";

/** Text that is not on screen never asks for its fonts, so ask for it. */
const loadLetters = (lang) =>
  Promise.all([
    ...['400 1em "Archivo"', '400 1em "IBM Plex Mono"', '600 1em "IBM Plex Mono"', '400 1em "Gujarati Label"'].map((font) => document.fonts.load(font)),
    lang === "gu" && document.fonts.load('400 1em "Noto Sans Gujarati"', "ગ"),
  ]);

// The opening frame is painted from the first file. The rest of the film is asked for at the same moment. A font that
// arrives lays the whole page out again, so the film waits for its letters, unless they take too long.
const letters = loadLetters(document.documentElement.dataset.lang)
  .catch(() => {})
  .then(() => arrived("letters"));
const programme = Promise.all([import("./components/acts/Programme"), Promise.race([letters, new Promise((go) => setTimeout(go, 2500))])]).then(([film]) => film.default);
programme.catch(() => {}).then(() => arrived("film"));

/** Waits until every act is on the page and laid out, so that a place in it can be measured. False if they never came. */
async function allActs() {
  try {
    await programme;
  } catch {
    return false;
  }
  while (!document.getElementById(ACTS.at(-1).id)) await new Promise(requestAnimationFrame);
  document.querySelectorAll("[data-far]").forEach((block) => block.removeAttribute("data-far"));
  return true;
}

// Everything a visitor has to ask for loads when they reach for it.
const loadVault = () => import("./components/sections/DesignVaultModal");
const loadViewer = () => import("./components/viewer/Viewer");
const loadPrint = () => import("./components/sections/PrintCV");
const DesignVaultModal = lazy(loadVault);
const Viewer = lazy(loadViewer);
const ReelScreening = lazy(() => import("./components/viewer/ReelScreening"));
const ScreensViewer = lazy(() => import("./components/viewer/ScreensViewer"));
const PrintCV = lazy(loadPrint);
const Experience = lazy(() => import("./components/shell/Experience"));

let designs;
/** A download that failed is forgotten, so the next try asks again. */
const allDesigns = () =>
  (designs ??= loadAllPosts().catch((error) => {
    designs = undefined;
    throw error;
  }));
let notes;
/** Case studies and labels in the visitor's language. English is part of the record itself. */
const allNotes = (lang) => (lang === "gu" ? (notes ??= loadGujaratiNotes()) : null);
const stageOrder = homePosts.map((p) => p.id);

function VaultSheet({ sheet, onClose, onSelectPost }) {
  return <DesignVaultModal initialFilter={sheet.id} posts={use(allDesigns())} onClose={onClose} onSelectPost={onSelectPost} />;
}

function DesignSheet({ sheet, lang, onChange, onClose }) {
  const records = use(allDesigns());
  const waiting = allNotes(lang);
  const said = waiting && use(waiting);
  const posts = useMemo(() => (said ? records.map((p) => inGujarati(p, said[p.id])) : records), [records, said]);
  const known = posts.some((p) => p.id === sheet.id);
  useEffect(() => {
    if (!known) onClose();
  }, [known, onClose]);
  if (!known) return null;
  const ids = sheet.ids || (stageOrder.includes(sheet.id) ? stageOrder : posts.map((p) => p.id));
  return <Viewer posts={posts} ids={ids} id={sheet.id} onChange={onChange} onClose={onClose} />;
}

export default function App() {
  const caps = usePerformanceTier();
  const [lang, setLang] = useState(() => (document.documentElement.dataset.lang === "gu" ? "gu" : "en"));
  const [lamp, setLamp] = useState("auto");
  const [toast, setToast] = useState("");
  const [Programme, setProgramme] = useState(null);
  const [printing, setPrinting] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [curtain, setCurtain] = useState(() => (caps.reduceMotion || location.hash || place.y > 40 ? "gone" : "closed"));
  const { sheets, open, turn, close } = useSheets();
  const partCurtain = useRef(null);
  const toastTimer = useRef(0);
  const trip = useRef(null);
  useReveals();

  // Put on the page as a transition: in small steps that let go of the page in between.
  useEffect(() => {
    programme.then(
      (film) => startTransition(() => setProgramme(() => film)),
      (error) =>
        setProgramme(() => () => {
          throw error;
        })
    );
  }, []);

  const t = useCallback((en, gu) => (lang === "gu" ? gu : en), [lang]);

  const say = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const goTo = useCallback(
    async (selector) => {
      if (selector !== "#top" && !(await allActs())) return;
      const target = document.querySelector(selector);
      if (!target) return;
      // Whoever comes by keyboard or screen reader arrives there too, not only the picture.
      if (selector !== "#top") {
        const heading = target.querySelector("h2, h3") || target;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      trip.current?.abort();
      const top = () => Math.round(Math.min(topOf(target), document.documentElement.scrollHeight - innerHeight));
      let aim = top();
      if (Math.abs(aim - scrollY) < 2) return;
      scrollTo({ top: aim, behavior: caps.reduceMotion ? "instant" : "smooth" });
      if (!("onscrollend" in window)) return;
      const going = (trip.current = new AbortController());
      const { signal } = going;
      // Sections below the fold are drawn on arrival and may settle at another height than was reserved.
      let tries = 3;
      const land = () => {
        if (Math.abs(scrollY - aim) > 2) return; // still on the way: this was the end of an earlier glide
        aim = top();
        if (Math.abs(aim - scrollY) > 3 && tries--) scrollTo({ top: aim, behavior: "instant" });
        else going.abort();
      };
      addEventListener("scrollend", land, { signal });
      // Whoever takes the wheel on the way keeps it: the glide stops where it is.
      const letGo = () => {
        going.abort();
        scrollTo({ top: scrollY, behavior: "instant" });
      };
      for (const hand of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(hand, letGo, { signal, passive: true });
    },
    [caps.reduceMotion]
  );

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      playSuccess();
      say(t("Email address copied", "ઈમેલ કોપી થઈ ગયો"));
      return true;
    } catch {
      say(profile.email);
      return false;
    }
  }, [say, t]);

  const onSheetFail = () => {
    close();
    say(t("That did not load. Please reload the page.", "લોડ ન થયું. પેજ ફરી લોડ કરો."));
  };

  const onPrintFail = () => {
    setPrinting(false);
    say(t("That did not load. Please reload the page.", "લોડ ન થયું. પેજ ફરી લોડ કરો."));
  };

  const print = useCallback(async () => {
    if (printing) return;
    setPrinting(true);
    say(t("Laying out four A4 pages…", "ચાર A4 પેજ તૈયાર થાય છે…"));
  }, [printing, say, t]);

  // The CV is mounted only to be printed: wait for its pictures and letters, open the print dialog, take it away.
  const onCvReady = useCallback(async (root) => {
    await Promise.all([
      ...[...root.querySelectorAll("img")].map((img) => img.decode().catch(() => {})),
      loadLetters(root.lang),
    ]);
    const title = document.title;
    document.title = "Ved Mangukiya CV"; // the file name a browser suggests
    // Phones report "afterprint" while they are still drawing the pages, so the sheets stay a moment longer.
    const done = () => {
      document.title = title;
      setTimeout(() => setPrinting(false), 1500);
    };
    addEventListener("afterprint", done, { once: true });
    window.print();
  }, []);

  const playExperience = useCallback(() => setPlaying(true), []);
  const endExperience = useCallback(() => setPlaying(false), []);

  const toggleLamp = useCallback(() => {
    playLampClick();
    setLamp((l) => (l === "full" ? "beam" : "full"));
  }, []);

  const stage = useMemo(
    () => ({
      lang,
      t,
      lamp,
      toggleLamp,
      tier: caps,
      dayCount: getDaysSinceStart(experience[0].startDate),
      openPost: (id, ids) => open({ kind: "design", id, ids }),
      openVault: (filter = "all") => {
        open({ kind: "vault", id: filter });
        // The next thing anyone does in there is to open a design.
        loadViewer();
        allNotes(lang);
      },
      openReel: (id) => open({ kind: "film", id }),
      openScreens: (index) => open({ kind: "screens", id: String(index + 1) }),
      copyEmail,
      print,
      goTo,
      playing,
      playExperience,
    }),
    [lang, t, lamp, toggleLamp, caps, open, copyEmail, print, goTo, playing, playExperience]
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    try {
      localStorage.setItem("vm-lang", lang);
    } catch {
      // Private windows may refuse storage. The choice then lasts for this visit.
    }
  }, [lang]);

  useEffect(() => primeAudioOnGesture(), []);

  useEffect(() => arrived("stage"), []);

  // Let the leader run out and the first frame paint, then draw the curtain.
  useEffect(() => {
    if (curtain !== "closed") return undefined;
    let live = true;
    const open = () => {
      if (!live) return;
      partCurtain.current?.();
      setCurtain("opening");
    };
    leaderDone.then(() => requestAnimationFrame(() => requestAnimationFrame(open)));
    return () => {
      live = false;
    };
  }, [curtain]);

  // Once the page is quiet, fetch the code of the vault and the viewer (no pictures) so both open at once.
  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    const id = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => [loadVault(), loadViewer(), allDesigns(), allNotes(lang)]), 5000);
    return () => clearTimeout(id);
  }, [lang]);

  const covered = sheets.length > 0;
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        print();
        return;
      }
      if (covered || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input, textarea, select")) return;
      const act = ACTS[Number(e.key) - 1];
      const keys = {
        v: () => [playPaperSlide(), stage.openVault("all")],
        l: toggleLamp,
        g: () => [playSwitch(), setLang((l) => (l === "gu" ? "en" : "gu"))],
        s: () => setSfxEnabled(!isSfxEnabled()),
        p: print,
        m: playExperience,
      };
      if (act) {
        playTap();
        goTo(`#${act.id}`);
      } else {
        keys[e.key.toLowerCase()]?.();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [covered, goTo, playExperience, print, stage, toggleLamp]);

  return (
    <StageContext.Provider value={stage}>
      <a className="skip" href="#main">
        {t("Skip to the content", "સીધા કન્ટેન્ટ પર જાઓ")}
      </a>
      {/* The velvet is decoration. If it ever fails, the page opens without it. */}
      {curtain !== "gone" && (
        <Guard fallback={null} onFail={() => setCurtain("gone")}>
          <CurtainStage mode="opening" isOpen={curtain === "opening"} start={partCurtain} onComplete={() => setCurtain("gone")} />
        </Guard>
      )}
      <Nav setLang={setLang} printing={printing} />
      <CaliperRuler />
      <Signature />

      <main id="main">
        <Opening />
        <Guard
          fallback={
            <p className="over-opening missing" role="alert">
              {t("The rest of the page did not load.", "બાકીનું પેજ લોડ ન થયું.")}{" "}
              <button type="button" className="link" onClick={() => location.reload()}>
                {t("Load it again", "ફરી લોડ કરો")}
              </button>
            </p>
          }
        >
          {Programme ? <Programme /> : <div className="over-opening waiting" style={{ height: place.tall || undefined }} />}
        </Guard>
      </main>

      {playing && (
        <Guard fallback={null} onFail={endExperience}>
          <Suspense fallback={null}>
            <Experience ready={allActs} covered={covered} curtain={curtain} onCurtain={setCurtain} onExit={endExperience} />
          </Suspense>
        </Guard>
      )}

      {sheets.map((sheet, i) => (
        <Guard key={`${i}-${sheet.kind}`} fallback={null} onFail={onSheetFail}>
          <Suspense fallback={<div className="fetching" role="status" aria-label={t("Loading", "લોડ થાય છે")} />}>
            {sheet.kind === "vault" && <VaultSheet sheet={sheet} onClose={close} onSelectPost={stage.openPost} />}
            {sheet.kind === "design" && <DesignSheet sheet={sheet} lang={lang} onChange={turn} onClose={close} />}
            {sheet.kind === "film" && videos.some((v) => v.id === sheet.id) && <ReelScreening id={sheet.id} onChange={turn} onClose={close} />}
            {sheet.kind === "screens" && <ScreensViewer index={Number(sheet.id) - 1 || 0} onClose={close} />}
          </Suspense>
        </Guard>
      ))}

      <p className="toast" role="status" data-on={toast ? "" : undefined}>
        {toast}
      </p>
      {printing && (
        <Guard fallback={null} onFail={onPrintFail}>
          <Suspense fallback={null}>
            <PrintCV lang={lang} onReady={onCvReady} />
          </Suspense>
        </Guard>
      )}
      {/* Paper only, and only when someone prints from the browser's own menu. */}
      <p className="print-note">
        {profile.name} · {profile.phoneDisplay} · {profile.email}
        <br />
        {t("For the four-page CV, open", "ચાર પેજના CV માટે ખોલો")} {links.site.replace("https://", "")} {t("and press P.", "અને P દબાવો.")}
      </p>
    </StageContext.Provider>
  );
}
