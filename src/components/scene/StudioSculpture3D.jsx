import { useEffect, useRef, useState } from "react";
import { leaderDone } from "../../stage/leader";
import { useStage } from "../../stage/StageContext";
import { playRingTurn, playShutter } from "../../utils/feedbackEngine";
import { Iris } from "./lens/Iris";
import { RING_PER_STOP, STOPS } from "./lens/optics";
import { KICK, TORCH_OUT } from "./lens/shutter";
import { lensStill } from "./lens/still";
import "./StudioSculpture3D.css";

const whenIdle = (task) => {
  if (!window.requestIdleCallback) {
    const id = setTimeout(task, 400);
    return () => clearTimeout(id);
  }
  const id = requestIdleCallback(task, { timeout: 3000 });
  return () => cancelIdleCallback(id);
};

/** The curtain needs this long until the lens behind it can be seen. */
const PARTED = 620;
let left = null;
leaderDone.then(() => {
  left = performance.now();
});
/** Behind the closed curtain the iris is shut. It opens as the velvet parts. */
const behindCurtain = () => Boolean(document.querySelector(".drape--opening")) && (left === null || performance.now() - left < PARTED);

/** Where the axis of the lens comes out of the picture, as a share of it. The rings turn about this point. */
const AXIS = [0.44, 0.5];
/** Moves smaller than this are a click with an unsteady hand. */
const STILL = 6;
const within = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * The lens in the opening frame. Its photograph is there from the first paint. Then a live one takes its place without a
 * step: with WebGL where there is a graphics chip (lens/live.js), everywhere else drawn by the processor in a worker
 * (lens/soft.js). It turns towards the visitor, its light comes from the pointer, scrolling turns the rings and closes the
 * iris, a click fires the shutter, and dragging the ring (or the arrow keys) sets the stop. Where neither can run, eight
 * more photographs show the iris closing.
 *
 *   active    false keeps the WebGL model from starting. Touch screens use the worker.
 *   onReady   called once the live lens has taken over from the photograph
 *   sizes     how wide it is drawn, for the photograph
 *   force     for previews only: draw with WebGL even on software graphics
 */
export default function StudioSculpture3D({ className = "", active = true, onReady, sizes = "(min-width: 768px) 60vw, 100vw", force = false }) {
  const { t, tier } = useStage();
  const host = useRef(null);
  const photograph = useRef(null);
  const iris = useRef(null);
  const live = useRef(null);
  const ready = useRef(onReady);
  const wanted = useRef(active);
  const read = useRef(null);
  const hand = useRef({ dial: 0, angle: null, held: false, moved: 0, hide: 0 });
  const [started, setStarted] = useState(active);
  const [failed, setFailed] = useState(false);
  const [noWorker, setNoWorker] = useState(() => Boolean(navigator.connection?.saveData));
  const still = tier.reduceMotion && !force;
  const mayDraw = force || (tier.gpu === "hardware" && started && !tier.reduceMotion && !failed);
  const soft = !still && !mayDraw && !noWorker && tier.gpu !== null;
  const inPictures = !still && !force && noWorker && (tier.gpu === "software" || failed || !started);

  useEffect(() => {
    ready.current = onReady;
    wanted.current = active;
    if (active) setStarted(true);
    live.current?.setActive(active || !started);
  }, [active, onReady, started]);

  useEffect(() => {
    if (!mayDraw || !started) return undefined;
    let gone = false;
    const cancel = whenIdle(async () => {
      const giveUp = () => {
        live.current = null;
        if (!gone) setFailed(true);
      };
      try {
        const { startLens } = await import("./lens/live");
        if (gone) return;
        const lens = await startLens(host.current, { photograph: photograph.current, force, onReady: () => ready.current?.(), onLost: giveUp });
        if (gone) lens?.stop();
        else if (!lens) giveUp();
        else {
          live.current = lens;
          lens.setActive(wanted.current);
        }
      } catch {
        giveUp(); // the photograph is still there
      }
    });
    return () => {
      gone = true;
      cancel();
      live.current?.stop();
      live.current = null;
    };
  }, [mayDraw, started, force]);

  useEffect(() => {
    if (!soft) return undefined;
    let gone = false;
    let timer = 0;
    const cancel = whenIdle(async () => {
      const giveUp = () => {
        live.current = null;
        if (!gone) setNoWorker(true);
      };
      try {
        const { startSoftLens } = await import("./lens/soft");
        if (gone) return;
        const shut = behindCurtain();
        const lens = startSoftLens(host.current, { photograph: photograph.current, shut, onReady: () => ready.current?.(), onLost: giveUp });
        if (!lens) return void giveUp();
        live.current = lens;
        if (shut) leaderDone.then(() => (timer = setTimeout(lens.open, PARTED - (performance.now() - (left ?? performance.now())))));
      } catch {
        giveUp();
      }
    });
    return () => {
      gone = true;
      cancel();
      clearTimeout(timer);
      live.current?.stop();
      live.current = null;
    };
  }, [soft]);

  /* ---------- The hand on the rings ---------- */

  const angleOf = (e) => {
    const box = host.current.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left - box.width * AXIS[0], e.clientY - box.top - box.height * AXIS[1]];
    return Math.hypot(x, y) > box.width * 0.07 ? Math.atan2(x, -y) : null;
  };
  /** Sets the stop, clicks at every full one, and says which it is. */
  const setDial = (next, whole) => {
    const h = hand.current;
    const before = Math.round(h.dial);
    h.dial = within(whole ? Math.round(next) : next, 0, STOPS.length - 1);
    live.current?.dial?.(h.dial);
    const now = Math.round(h.dial);
    if (now !== before) playRingTurn();
    const shown = Math.round(within(h.dial + (live.current?.share?.() || 0), 0, STOPS.length - 1));
    read.current.textContent = `f/${STOPS[shown]}`;
    read.current.dataset.on = "";
    clearTimeout(h.hide);
    h.hide = setTimeout(() => read.current?.removeAttribute("data-on"), 1500);
  };
  useEffect(() => () => clearTimeout(hand.current.hide), []);

  const grab = (e) => {
    if (e.button) return;
    Object.assign(hand.current, { held: true, moved: 0, angle: angleOf(e), x: e.clientX, y: e.clientY });
    live.current?.hover?.(true, e);
  };
  const follow = (e) => {
    const h = hand.current;
    const angle = angleOf(e);
    if (h.angle !== null && angle !== null) {
      let by = angle - h.angle;
      if (by > Math.PI) by -= Math.PI * 2;
      if (by < -Math.PI) by += Math.PI * 2;
      if (!h.held) live.current?.twist?.(by * 0.5); // a hand passing over it takes the focus ring along
      else {
        h.moved = Math.max(h.moved, Math.hypot(e.clientX - h.x, e.clientY - h.y));
        if (h.moved > STILL) {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
          setDial(h.dial - by / RING_PER_STOP);
          live.current?.twist?.(by * -0.35);
        }
      }
    }
    h.angle = angle;
    if (e.pointerType === "touch") live.current?.look?.(e);
  };
  const release = (e) => {
    const h = hand.current;
    if (h.held && h.moved > STILL) setDial(h.dial, true);
    h.held = false;
    h.angle = null;
    if (e.pointerType === "touch") live.current?.hover?.(false, e);
  };
  const onKey = (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    live.current?.twist?.(by * -0.3);
    setDial(hand.current.dial + by, true);
  };

  const fire = () => {
    if (hand.current.moved > STILL) {
      hand.current.moved = 0; // that was a turn of the ring
      return;
    }
    playShutter();
    host.current.animate(KICK, 260);
    (live.current || iris.current)?.fire();
    // The visitor's light comes through this lens, so it goes out with the shutter. It also has to: where the light
    // falls it shows the drawing behind the wall, and whoever clicks here points it right at the blades.
    const torch = host.current.closest("section")?.querySelector("[data-torch-window]");
    torch?.animate({ ...TORCH_OUT, opacity: [getComputedStyle(torch).opacity, 0, 0, getComputedStyle(torch).opacity] }, 1100);
  };

  const Root = still ? "div" : "button";
  return (
    <Root
      ref={host}
      className={`optic ${className}`}
      {...(!still && {
        type: "button",
        "aria-label": t("Fire the shutter. The left and right arrow keys turn the aperture ring.", "શટર દબાવો. ડાબી અને જમણી એરો કી એપર્ચર રિંગ ફેરવે છે."),
        onClick: fire,
        onKeyDown: onKey,
        onPointerDown: grab,
        onPointerMove: follow,
        onPointerUp: release,
        onPointerCancel: release,
        onPointerEnter: (e) => e.pointerType !== "touch" && live.current?.hover?.(true, e),
        onPointerLeave: (e) => {
          if (e.pointerType !== "touch") live.current?.hover?.(false, e);
          if (!hand.current.held) hand.current.angle = null;
        },
      })}
    >
      <img ref={photograph} className="optic__still" {...lensStill} sizes={sizes} alt="" fetchPriority="high" draggable="false" />
      {inPictures && <Iris ref={iris} lens={host} />}
      {!still && <span ref={read} className="optic__read tabular" aria-hidden="true" />}
    </Root>
  );
}
