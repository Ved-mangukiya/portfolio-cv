import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { ACTS, RUNNING_TIME, timecode, useStage } from "../../stage/StageContext";
import { isSfxEnabled, playCurtainPart, playReelSpin, playTap, playTwoPop, setSfxEnabled, startProjector, stopProjector, subscribeSfx } from "../../utils/feedbackEngine";
import { ActionIcon } from "../icons/TechIcons";
import { irisWipe } from "../stage/irisWipe";
import { cues, direct } from "./direct";
import "./Experience.css";

const START = ACTS[0].start;
const SPEEDS = [1, 1.5, 2];
/** The controls go when nobody has touched anything for this long. */
const IDLE = 2600;
const wait = (ms) => new Promise((go) => setTimeout(go, ms));

/**
 * Movie mode. The camera is the scroll of the page itself, so everything that answers to scrolling plays its part, in
 * three minutes and in the order of the storyboard. A hand moves the lights while nobody else does. Whoever scrolls,
 * presses a key or opens something takes over: the film waits, and goes on from wherever they are.
 *
 *   ready      settles when every act is on the page
 *   covered    something lies over the page: the film waits
 *   curtain    the velvet of the opening: "waiting" hangs it again, "opening" draws it, "gone" is when the clock starts
 *   onCurtain  asks for one of them
 *   onExit     movie mode is over
 */
export default function Experience({ ready, covered, curtain, onCurtain, onExit }) {
  const { t, lang, tier } = useStage();
  const calm = tier.reduceMotion;
  const [phase, setPhase] = useState("dark"); // dark: the lids are shut. film: it is on.
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [idle, setIdle] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [sound, setSound] = useState(isSfxEnabled);
  const [act, setAct] = useState(ACTS[0].id);
  const [says, setSays] = useState("");
  const [second, setSecond] = useState(START);

  const box = useRef(null);
  const main = useRef(null);
  const line = useRef(null);
  const range = useRef(null);
  const plan = useRef(null);
  const time = useRef(START);
  const shown = useRef(null);
  const resting = useRef(0);
  const touched = useRef(0);
  const dragging = useRef(false);
  const going = !paused && !covered;
  const running = phase === "film" && going && curtain === "gone";

  /** Puts the camera where it belongs at this second. */
  const show = useCallback(() => {
    const now = plan.current.at(time.current, calm);
    if (shown.current === null || Math.abs(now.y - shown.current) > 0.04) scrollTo({ top: now.y, behavior: "instant" });
    shown.current = now.y;
    setAct(now.act);
    setSays(now.says);
    setSecond(Math.floor(time.current));
    line.current.style.transform = `scaleX(${(time.current - START) / (RUNNING_TIME - START)})`;
    if (!dragging.current) range.current.value = time.current;
  }, [calm]);

  /** Somebody is here: the controls come back for a while. */
  const wake = useCallback(() => {
    setIdle(false);
    clearTimeout(resting.current);
    resting.current = setTimeout(() => {
      const held = box.current?.querySelector(".movie__foot :focus-visible");
      if (!held || held === main.current) setIdle(true);
    }, IDLE);
  }, []);

  const seek = useCallback(
    (to) => {
      time.current = Math.max(START, Math.min(RUNNING_TIME, to));
      shown.current = null;
      setEnded(false);
      show();
    },
    [show]
  );

  // The visitor may have scrolled on while the film was waiting. It goes on from there.
  const resume = useCallback(() => {
    if (time.current >= RUNNING_TIME - 0.05) seek(START);
    else if (plan.current && shown.current !== null && Math.abs(scrollY - shown.current) > 6) seek(plan.current.timeOf(scrollY));
    setEnded(false);
    setPaused(false);
    wake();
  }, [seek, wake]);
  const toggle = useEffectEvent(() => {
    playTap();
    if (going) {
      setPaused(true);
      wake();
    } else resume();
  });

  /** To another act: a cut, made in the dark of the iris. */
  const jump = useEffectEvent(async (way) => {
    if (!plan.current) return;
    const { acts } = plan.current;
    const here = acts.findLastIndex(({ start }) => start <= time.current + 0.05);
    // Back goes to the start of this act first, like on any player.
    const to = way < 0 && time.current - acts[here].start > 3 ? here : here + way;
    if (!acts[to]) return;
    await cutTo(acts[to].start);
  });
  const cutTo = useEffectEvent(async (at) => {
    const was = running;
    playReelSpin();
    wake();
    setPaused(true);
    await irisWipe({ go: async () => seek(at) });
    if (was) setPaused(false);
  });

  /* ---- The film starts ---- */
  const begin = useEffectEvent(async (signal) => {
    if (sound) startProjector();
    playTwoPop();
    const [here] = await Promise.all([ready(), calm ? null : wait(900)]);
    if (signal.aborted) return;
    if (!here) return onExit();
    document.querySelector(".reels__strip")?.scrollTo({ left: 0, behavior: "instant" });
    scrollTo({ top: 0, behavior: "instant" });
    if (!calm) onCurtain("waiting");
    plan.current = direct();
    seek(START);
    await wait(calm ? 0 : 1500);
    if (signal.aborted) return;
    setPhase("film");
    wake();
    if (calm) return;
    await wait(420);
    if (signal.aborted) return;
    playCurtainPart();
    onCurtain("opening");
    // On a computer that is busy with something else the cloth may take its time. The film does not wait for ever.
    await wait(4200);
    if (!signal.aborted) onCurtain("gone");
  });
  useEffect(() => {
    const over = new AbortController();
    begin(over.signal);
    return () => over.abort();
  }, []);

  /* ---- The camera ---- */
  useEffect(() => {
    if (!running) return undefined;
    const events = calm ? [] : cues();
    let frame = 0;
    let last = performance.now();
    let hand = 0;
    const roll = (now) => {
      const step = Math.min(120, now - last) / 1000;
      last = now;
      const before = time.current;
      time.current = Math.min(RUNNING_TIME, before + step * speed);
      show();
      for (const [at, run] of events) if (at > before && at <= time.current) run();
      // The hand with the light: a slow, wide figure around the middle of the picture. A real hand comes first.
      if (!calm && now - hand > 32 && now - touched.current > 1600) {
        hand = now;
        const s = time.current;
        const x = innerWidth * (0.5 + 0.27 * Math.sin(s * 0.62) + 0.06 * Math.sin(s * 1.9));
        const y = innerHeight * (0.46 + 0.2 * Math.sin(s * 0.47 + 1.1));
        const under = document.elementsFromPoint(x, y).find((el) => !box.current.contains(el));
        under?.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, pointerType: "mouse", bubbles: true, composed: true }));
      }
      if (time.current < RUNNING_TIME) frame = requestAnimationFrame(roll);
      else {
        setPaused(true);
        setEnded(true);
        setIdle(false);
      }
    };
    frame = requestAnimationFrame(roll);
    return () => cancelAnimationFrame(frame);
  }, [running, speed, calm, show]);

  // The page may settle at another height, turn with the phone, or change its language: read it again.
  useEffect(() => {
    if (phase !== "film") return undefined;
    let id = 0;
    const again = () => {
      clearTimeout(id);
      id = setTimeout(() => {
        plan.current = direct();
      }, 160);
    };
    const ro = new ResizeObserver(again);
    ro.observe(document.body);
    addEventListener("resize", again);
    return () => {
      clearTimeout(id);
      ro.disconnect();
      removeEventListener("resize", again);
    };
  }, [phase, lang]);

  /* ---- The visitor ---- */
  useEffect(() => {
    const yield_ = () => running && (setPaused(true), wake());
    const onWheel = () => yield_();
    const onTouch = (e) => !e.target.closest?.(".movie__foot") && yield_();
    const onHide = () => document.hidden && setPaused(true);
    const onMove = (e) => {
      if (!e.isTrusted) return;
      touched.current = performance.now();
      wake();
    };
    addEventListener("wheel", onWheel, { passive: true });
    addEventListener("touchmove", onTouch, { passive: true });
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    return () => {
      removeEventListener("wheel", onWheel);
      removeEventListener("touchmove", onTouch);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [running, wake]);

  const onKey = useEffectEvent((e) => {
    if (covered || e.metaKey || e.ctrlKey || e.altKey) return;
    const own = e.target.closest?.(".movie__foot button, .movie__range");
    const slide = e.target === range.current;
    const digit = plan.current?.acts[Number(e.key) - 1];
    const keys = {
      " ": () => (own && !slide ? false : toggle()),
      Escape: onExit,
      m: onExit,
      M: onExit,
      ArrowRight: () => (slide ? false : jump(1)),
      ArrowLeft: () => (slide ? false : jump(-1)),
    };
    const run = phase === "film" ? (digit ? () => cutTo(digit.start) : keys[e.key]) : { Escape: onExit }[e.key];
    wake();
    if (!run) {
      if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key) && !slide) setPaused(true);
      return;
    }
    if (run() === false) return;
    e.preventDefault();
    e.stopPropagation();
  });
  useEffect(() => {
    const listen = (e) => onKey(e);
    addEventListener("keydown", listen, true);
    return () => removeEventListener("keydown", listen, true);
  }, []);

  /* ---- The house: the nav steps back, the screen stays awake, the projector hums ---- */
  useLayoutEffect(() => {
    const from = document.activeElement;
    document.documentElement.dataset.film = "";
    main.current.focus({ preventScroll: true });
    return () => {
      clearTimeout(resting.current);
      delete document.documentElement.dataset.film;
      stopProjector();
      onCurtain("gone");
      if (from?.isConnected && from !== document.body) from.focus({ preventScroll: true });
    };
    // Once, for as long as the film is on.
  }, []);
  useEffect(() => subscribeSfx(setSound), []);
  useEffect(() => {
    if (!running) return undefined;
    if (sound) startProjector();
    let lock;
    let live = true;
    navigator.wakeLock?.request("screen").then(
      (found) => (live ? (lock = found) : found.release()),
      () => {}
    );
    return () => {
      live = false;
      lock?.release().catch(() => {});
      stopProjector();
    };
  }, [running, sound]);

  const scene = ACTS.find(({ id }) => id === act);
  const rest = idle && running;
  const tap = (e) => {
    // A finger first asks for the controls. The mouse has already brought them back by moving.
    if (e.nativeEvent.pointerType === "touch" && idle) wake();
    else toggle();
  };

  return (
    <section ref={box} className="movie" data-movie data-tone="dark" data-phase={phase} data-rest={rest || undefined} data-paused={!going || undefined} aria-label={t("Movie mode", "ફિલ્મ મોડ")}>
      {running && <div className="movie__glass" onClick={tap} />}
      <div className="movie__lid" aria-hidden="true" />
      <div className="movie__lid movie__lid--low" aria-hidden="true" />
      <div className="movie__card" aria-hidden="true">
        <b>Ved Mangukiya</b>
        <span>{t("frame by frame", "ફ્રેમ બાય ફ્રેમ")}</span>
        <i className="tabular">{timecode(RUNNING_TIME)}</i>
      </div>

      <div className="movie__head">
        {phase === "film" && (
          <p key={act} className="movie__act">
            <span>{scene.act}</span>
            <b>{scene.title[lang]}</b>
            <span className="tabular">{timecode(scene.start)}</span>
          </p>
        )}
      </div>

      <div className="movie__foot" onPointerDown={wake}>
        <div className="movie__line">
          <i ref={line} />
          {ACTS.slice(1).map(({ id, start }) => (
            <s key={id} style={{ left: `${((start - START) / (RUNNING_TIME - START)) * 100}%` }} data-on={start <= second || undefined} />
          ))}
          <input
            ref={range}
            className="movie__range"
            type="range"
            min={START}
            max={RUNNING_TIME}
            step="0.5"
            defaultValue={START}
            aria-label={t("Place in the film", "ફિલ્મમાં જગ્યા")}
            aria-valuetext={`${timecode(second)}, ${scene.title[lang]}`}
            onPointerDown={() => (dragging.current = true)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
            onChange={(e) => plan.current && (wake(), seek(Number(e.target.value)))}
          />
        </div>
        <div className="movie__keys">
          <button type="button" onClick={() => jump(-1)} aria-label={t("Previous act", "પાછલો એક્ટ")}>
            <Sign d="M6 5v14M19 5.5v13L9 12z" />
          </button>
          <button ref={main} type="button" className="movie__main" onClick={() => toggle()} aria-label={ended ? t("Play again", "ફરી ચલાવો") : going ? t("Pause", "થોભાવો") : t("Resume", "આગળ ચલાવો")}>
            {ended ? <Sign d="M5 12a7 7 0 1 0 2.2-5.1M5 3.8v4.4h4.4" line /> : going ? <Sign d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <Sign d="M7.5 4.5v15L19.5 12z" />}
          </button>
          <button type="button" onClick={() => jump(1)} aria-label={t("Next act", "આગળનો એક્ટ")}>
            <Sign d="M18 5v14M5 5.5v13L15 12z" />
          </button>
        </div>
        <p className="movie__says">{ended ? t("The end. Thank you for watching.", "સમાપ્ત. જોવા બદલ આભાર.") : says}</p>
        <div className="movie__more">
          <span className="movie__time tabular" aria-hidden="true">
            {timecode(second)} <i>/ {timecode(RUNNING_TIME)}</i>
          </span>
          <button
            type="button"
            className="tabular"
            aria-label={t(`Speed ${speed}`, `ઝડપ ${speed}`)}
            onClick={() => {
              playTap();
              setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]);
            }}
          >
            {speed}×
          </button>
          <button type="button" aria-pressed={sound} aria-label={t("Sound", "અવાજ")} onClick={() => setSfxEnabled(!sound)}>
            <ActionIcon name={sound ? "volumeOn" : "volumeOff"} size={18} />
          </button>
          <button type="button" className="movie__exit" onClick={onExit} aria-label={t("Exit movie mode", "ફિલ્મ મોડ બંધ કરો")}>
            <Sign d="M6 6l12 12M18 6L6 18" line />
          </button>
        </div>
      </div>
    </section>
  );
}

const Sign = ({ d, line }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill={line ? "none" : "currentColor"} stroke="currentColor" strokeWidth={line ? 1.8 : 1.4} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
