import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { playCurtainPart } from "../../utils/feedbackEngine";
import { clamp, reducedMotion, smooth } from "./craft";
import { hangVelvet, pendulum } from "./velvet";
import "./CurtainStage.css";

/** The two halves lie over each other by this share of a half while the curtain is closed. */
const CLOSED = -0.014;
/** Far enough out that the late hem has left the stage too. */
const AWAY = 1.42;

/** Where everything is, `t` from 0 to 1. The cloth takes a breath, gives by a hand's width, runs, gathers, and is pulled off. */
function parting(t) {
  const run = clamp((t - 0.13) / 0.6);
  const leave = clamp((t - 0.66) / 0.34);
  return {
    gone: CLOSED + 0.036 * smooth(0, 0.15, t) + 0.83 * (1 - (1 - run ** 1.7) ** 2.5) + (AWAY - CLOSED - 0.866) * leave ** 2.1,
    air: smooth(0, 0.1, t) * (1 - smooth(0.3, 0.62, t)),
    glow: smooth(0.02, 0.17, t) * (1 - 0.62 * smooth(0.2, 0.5, t)) * (1 - smooth(0.5, 0.78, t)),
    dark: 1 - smooth(0.1, 0.34, t),
    shadow: 1 - smooth(0.7, 0.95, t),
    lift: smooth(0.58, 0.95, t),
  };
}

/** The other way round, and quicker. */
function closing(t) {
  return { gone: CLOSED + (1.2 - CLOSED) * (1 - t ** 1.4) ** 2.2, air: 0.5 * smooth(0.5, 0.9, t), glow: 0, dark: smooth(0.62, 1, t), shadow: 1, lift: 1 - smooth(0.05, 0.7, t) };
}

const HANGING = { gone: CLOSED, air: 0, glow: 0, dark: 1, shadow: 0, lift: 0 };

/** The cloth, its weight and the hand on it. Draws only while something moves. */
function drape(root, canvas, { swags, rail }) {
  const velvet = hangVelvet(canvas, { swags, rail });
  const swing = pendulum();
  const push = { x: 0, y: 0, f: 0 };
  let want = 0;
  let pose = HANGING;
  let motion = null;
  let last = 0;
  let beat = 0;
  let trail = 0;
  let frame = 0;
  let slow = 0;
  let weave = 1;

  const paint = () => {
    const { dark } = pose;
    velvet.draw({
      ...pose,
      trail,
      beat,
      push,
      foot: 0.9,
      behind: dark > 0.01 && ((ctx, w, h) => {
        ctx.fillStyle = `rgba(13,12,11,${dark.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }),
    });
  };
  const tick = (now) => {
    // A page that is still loading drops frames. The cloth then goes on nearly where it was, so it does not jump. Once it is
    // a second behind it keeps time with the clock: nobody should have to wait for it.
    const passed = last ? (now - last) / 1000 : 0.016;
    const behind = motion ? (now - motion.began) / 1000 - motion.t * motion.seconds : 0;
    const seconds = behind > 1 ? passed : Math.min(0.1, passed);
    // Three slow frames in a row: the same cloth with fewer threads.
    slow = motion && last && passed > 0.08 ? slow + 1 : 0;
    if (slow === 3 && weave === 1) {
      weave = 0.6;
      velvet.size(root.clientWidth, root.clientHeight, weave);
    }
    last = now;
    beat += seconds * 3.4;
    push.f += (want - push.f) * (1 - Math.exp(-seconds * 8));
    want *= Math.exp(-seconds * 1.7);
    let finished = null;
    if (motion) {
      motion.t = Math.min(1, motion.t + seconds / motion.seconds);
      pose = motion.path(motion.t);
      if (motion.t === 1) {
        finished = motion.end;
        motion = null;
      }
    }
    trail = swing(pose.gone, seconds);
    paint();
    if (motion || push.f > 0.012 || Math.abs(trail) > 0.0015) ask();
    else last = 0;
    finished?.();
  };
  const ask = () => {
    frame ||= requestAnimationFrame((now) => {
      frame = 0;
      tick(now);
    });
  };

  const fit = () => {
    velvet.size(root.clientWidth, root.clientHeight, weave);
    paint();
  };
  const hand = (e) => {
    const box = root.getBoundingClientRect();
    push.x = e.clientX - box.left;
    push.y = e.clientY - box.top;
    want = 1;
    ask();
  };
  let width = 0;
  const ro = new ResizeObserver(() => {
    if (width && width !== root.clientWidth) fit();
    width = root.clientWidth;
  });
  ro.observe(root);
  addEventListener("pointermove", hand, { passive: true });
  addEventListener("pointerdown", hand, { passive: true });
  return {
    fit,
    /** Hangs it at the start of a movement without moving yet. */
    hold(path) {
      pose = path(0);
      swing(pose.gone, 0);
      fit();
    },
    move(path, seconds) {
      return new Promise((end) => {
        motion = { path, seconds, t: 0, end, began: performance.now() };
        last = 0;
        ask();
      });
    },
    take() {
      ro.disconnect();
      cancelAnimationFrame(frame);
      frame = -1; // nothing asks again
      removeEventListener("pointermove", hand);
      removeEventListener("pointerdown", hand);
    },
  };
}

/**
 * Heavy wine-red velvet. How the cloth itself behaves is in velvet.js.
 *
 *   mode "opening"  hangs closed when it mounts, parts when isOpen is true, calls onComplete and is gone
 *        "vault"    closes over the page as it mounts, calls onComplete, then parts when isOpen turns true.
 *                   It lives in the top layer, so it also covers and uncovers a <dialog>
 *        "close"    the same without the top layer: draws together over the page, calls onComplete, waits for isOpen
 *        "scene"    the same cloth inside a positioned parent: closed while isOpen is false, open while it is true
 *   durationMs      of the parting (opening, scene) or of the closing (vault, close)
 *   start           a ref that gets a function: it parts the cloth at once, also while React is still busy with the scenes below.
 *                   Turn isOpen true as well, so that the rest of the page knows
 *
 * It gives way under the pointer but never takes a click. With reduced motion there is no curtain and onComplete is called at once.
 */
export function CurtainStage({ mode = "opening", isOpen = mode === "opening", start, onComplete, durationMs = { vault: 450, close: 900 }[mode] ?? 2300 }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const cloth = useRef(null);
  const early = useRef(null);
  const done = useRef(onComplete);
  const [phase, setPhase] = useState(() => {
    if (reducedMotion()) return "skipped";
    if (mode === "vault" || mode === "close") return "closing";
    return mode === "scene" && isOpen ? "gone" : "closed";
  });

  useLayoutEffect(() => {
    done.current = onComplete;
  });

  useImperativeHandle(start, () => () => (early.current ??= cloth.current?.move(parting, durationMs / 1000)), [durationMs]);

  // What the parent asks for.
  useEffect(() => {
    if (phase === "closed" && isOpen) setPhase("parting");
    if (phase === "gone" && !isOpen && mode !== "opening") setPhase("closing");
    if (phase === "skipped") done.current?.();
  }, [phase, isOpen, mode]);

  const shown = !["gone", "skipped"].includes(phase);
  useLayoutEffect(() => {
    if (!shown) return undefined;
    const el = root.current;
    const top = mode === "vault" && el.showPopover;
    // The newest thing in the top layer is on top: step in front again when a dialog opens behind the cloth.
    const toFront = () => {
      if (el.matches(":popover-open")) el.hidePopover();
      el.showPopover();
    };
    if (top) toFront();
    cloth.current = drape(el, canvas.current, { swags: mode !== "vault", rail: mode === "vault" });
    cloth.current.hold(phase === "closing" ? closing : parting);
    const watch = top ? new MutationObserver((records) => records.some((r) => r.target !== el && r.target.open) && toFront()) : null;
    watch?.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    return () => {
      watch?.disconnect();
      cloth.current.take();
    };
    // The phase only matters at the moment it is hung.
  }, [shown, mode]);

  useEffect(() => {
    if (phase !== "parting" && phase !== "closing") return undefined;
    let live = true;
    const opens = phase === "parting";
    const together = mode === "vault" || mode === "close";
    if (navigator.userActivation?.hasBeenActive && mode !== "opening") playCurtainPart();
    const seconds = (opens && together ? { vault: 1050, close: 1500 }[mode] : durationMs) / 1000;
    const moving = (opens && early.current) || cloth.current.move(opens ? parting : closing, seconds);
    early.current = null;
    moving.then(() => {
      if (!live) return;
      setPhase(opens ? "gone" : "closed");
      if (!together || !opens) done.current?.();
    });
    return () => {
      live = false;
    };
  }, [phase, mode, durationMs]);

  if (!shown) return null;
  return (
    <div ref={root} aria-hidden="true" className={`drape drape--${mode}`} popover={mode === "vault" ? "manual" : undefined}>
      <canvas ref={canvas} width="1" height="1" />
    </div>
  );
}
