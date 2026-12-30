import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStage } from "../../stage/StageContext";
import { BeamDustCanvas } from "./BeamDustCanvas";
import { clamp, coarse, cssVar, noiseField, reducedMotion, rgb, seeded, sheet, smooth, whenIdle } from "./craft";
import "./FlashlightOverlay.css";

/** How much of the way to the pointer the beam covers in one frame at 60Hz. */
const EASE = 0.075;

/**
 * A point that follows the pointer the way a hand turns a torch, and goes to whatever has keyboard focus.
 * Its loop runs only while the point is moving.
 *
 *   ref      the element whose pointer and focus it follows
 *   enabled  false stops it where it is
 *   onMove   (x, y) in px, called for every step
 *   frame    optional ref: measure from this element instead of `ref`
 *   home     where it waits before anybody has moved, as fractions [x, y]
 * Returns a ref that always holds { x, y }.
 */
export function useBeam(ref, { enabled = true, onMove, frame, home = [0.62, 0.44] } = {}) {
  const beam = useRef({ x: 0, y: 0, placed: false });
  const move = useRef(onMove);
  const [homeX, homeY] = home;

  useLayoutEffect(() => {
    move.current = onMove;
  });

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return undefined;
    const space = frame?.current || el;
    const at = beam.current;
    const instant = reducedMotion();
    let raf = 0;
    let last = 0;
    let tx = at.x;
    let ty = at.y;

    const step = (now) => {
      const frames = clamp((now - last) / 16.667, 0.2, 4);
      last = now;
      const k = instant ? 1 : 1 - (1 - EASE) ** frames;
      at.x += (tx - at.x) * k;
      at.y += (ty - at.y) * k;
      const settled = Math.abs(tx - at.x) < 0.2 && Math.abs(ty - at.y) < 0.2;
      raf = settled ? 0 : requestAnimationFrame(step);
      move.current?.(at.x, at.y);
    };
    const aim = (x, y) => {
      tx = x;
      ty = y;
      if (raf) return;
      last = performance.now() - 16.667;
      raf = requestAnimationFrame(step);
    };
    const onPointer = (e) => {
      if (e.pointerType === "touch") return;
      const box = space.getBoundingClientRect();
      aim(e.clientX - box.left, e.clientY - box.top);
    };
    const onFocus = (e) => {
      if (!e.target.matches?.(":focus-visible")) return;
      const box = space.getBoundingClientRect();
      const to = e.target.getBoundingClientRect();
      aim(to.left + to.width / 2 - box.left, to.top + to.height / 2 - box.top);
    };

    if (!at.placed) {
      const box = space.getBoundingClientRect();
      at.x = tx = box.width * homeX;
      at.y = ty = box.height * homeY;
      at.placed = true;
    }
    move.current?.(at.x, at.y);
    el.addEventListener("pointermove", onPointer, { passive: true });
    el.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onPointer);
      el.removeEventListener("focusin", onFocus);
    };
  }, [ref, frame, enabled, homeX, homeY]);

  return beam;
}

/* ---------- The darkness, painted once ---------- */

/** `reach` is how many radii from the middle the shape still changes. `open` is the light without any darkness around it. */
const LOOKS = {
  open: { shape: open, reach: 1.06, veil: 0, light: 0.2 },
  soft: { shape: torch, reach: 1.4, veil: 0.95, light: 0.17 },
  darkroom: { shape: torch, reach: 1.4, veil: 0.82, colour: [8, 8, 7], light: 0.15 },
  "warm-lamp": { shape: lamp, reach: 1.72, veil: 0.8, colour: [7, 5, 4], light: 0.16 },
};
const TUNGSTEN = [226, 184, 122];
/** Light has no fine detail, so one stored pixel stands for three. */
const STRETCH = 3;

/** r is the distance from the middle, 1 at the edge of the pool. Each returns [darkness, light], both 0 to 1. */
function torch(x, y, edge) {
  const a = Math.atan2(y, x);
  const wobble = (edge((a / Math.PI + 1) * 4.5) - 0.5) * 0.05;
  const r = Math.hypot(x, y * 1.05) / (1 + 0.03 * Math.sin(a * 2 + 0.7) + 0.02 * Math.sin(a * 3 - 1) + wobble);
  // Two edges: the reflector's pool, then the wider spill around it.
  const dark = 0.52 * smooth(0.46, 0.8, r) + 0.48 * smooth(0.84, 1.26, r);
  const hot = Math.exp(-(((x + 0.13) / 0.3) ** 2 + ((y + 0.1) / 0.22) ** 2));
  const rim = Math.exp(-(((r - 0.72) / 0.045) ** 2));
  return [dark, 0.4 * smooth(1.02, 0.25, r) + 0.52 * hot + 0.13 * rim];
}
function open(x, y, edge) {
  return [0, torch(x, y, edge)[1] + 0.16 * smooth(1.06, 0.5, Math.hypot(x, y))];
}
function lamp(x, y) {
  const r = Math.hypot(x / 1.45, y / (y < 0 ? 1.05 : 0.86));
  return [smooth(0.3, 1.12, r) ** 1.2, smooth(1, 0, r) ** 1.5];
}

/** `scale` is how many px one stored pixel stands for. */
function* paintDark(canvas, look, { pixels, scale, reach, radius, colour }) {
  canvas.width = canvas.height = pixels;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = `rgba(${colour.join(",")},${look.veil})`;
  ctx.fillRect(0, 0, pixels, pixels);

  const unit = scale / radius;
  const half = Math.min(pixels >> 1, Math.ceil(reach / scale));
  const n = half * 2;
  const img = ctx.createImageData(n, n);
  const rand = seeded(3);
  const edge = noiseField(rand, 9);
  const at = (part) => (k, j) => look.shape((k - half + 0.5) * unit, (j - half + 0.5) * unit, edge)[part];
  const shade = coarse(n, n, 4, at(0));
  yield;
  const light = coarse(n, n, 4, at(1));
  yield;
  const taper = coarse(n, n, 4, (k, j) => smooth(half, half * 0.9, Math.hypot(k - half, j - half)));
  for (let j = 0, i = 0; j < n; j += 1) {
    for (let k = 0; k < n; k += 1, i += 4) {
      const veil = shade(k, j) * look.veil;
      const glow = light(k, j) * look.light * (1 - veil);
      const alpha = veil + glow;
      // About one level of noise in every channel, so the long soft slopes never show steps. Colour is stored
      // multiplied by alpha, so its share of the noise is divided by it here.
      const noise = taper(k, j);
      const grain = (rand() - 0.5) * 2.2 * noise;
      for (let c = 0; c < 3; c += 1) img.data[i + c] = (colour[c] * veil + TUNGSTEN[c] * glow + grain) / (alpha || 1);
      img.data[i + 3] = alpha * 255 + (rand() - 0.5) * 1.6 * noise;
    }
    yield;
  }
  ctx.putImageData(img, (pixels >> 1) - half, (pixels >> 1) - half);
}

/**
 * An act may slide a window of its own along with the light and mark it data-torch-window. The pool is made to fit it,
 * and until somebody takes the torch the light walks with it: the same keyframes, moved from its corner to its middle.
 * Returns the animation, for pausing.
 */
function useWalk({ host, dark, beam, on }) {
  const walk = useRef(null);
  const [walking, setWalking] = useState(false);
  useEffect(() => {
    const act = host.current;
    const pane = on && act.querySelector("[data-torch-window]");
    if (!pane) return undefined;
    // One frame later: the act starts its animation after its children are ready.
    const raf = requestAnimationFrame(() => {
      const [lead] = pane.getAnimations();
      if (!lead) return;
      const half = pane.offsetWidth / 2;
      const steps = lead.effect.getKeyframes().map((k) => ({ ...k, transform: `${k.transform} translate(${half}px, ${half}px)` }));
      walk.current = dark.current.animate(steps, lead.effect.getTiming());
      walk.current.currentTime = lead.currentTime;
      setWalking(true);
    });
    const take = (e) => {
      if (!walk.current || (e.type === "focusin" ? !e.target.matches(":focus-visible") : e.pointerType === "touch")) return;
      const { e: x, f: y } = new DOMMatrix(getComputedStyle(dark.current).transform);
      Object.assign(beam.current, { x, y });
      drop();
    };
    const drop = () => {
      walk.current?.cancel();
      walk.current = null;
      setWalking(false);
    };
    act.addEventListener("pointermove", take, { passive: true });
    act.addEventListener("focusin", take);
    return () => {
      cancelAnimationFrame(raf);
      drop();
      act.removeEventListener("pointermove", take);
      act.removeEventListener("focusin", take);
    };
  }, [host, dark, beam, on]);
  return [walk, walking];
}

/**
 * Darkness with a torch in the visitor's hand.
 *
 *   enabled      false: the lights are up. The lamp switch at "full" does the same.
 *   intensity    "soft"       the ground keeps its colour, only the reveal layer hides. Without a reveal layer there is
 *                             nothing to hide: then it is just the light, and it falls on everything below z-index 6
 *                "darkroom"   everything below is dimmed to about a fifth
 *                "warm-lamp"  a still pool from a lamp overhead, swaying by a few pixels
 *   revealLayer  marks that only the beam finds, laid out over the whole parent
 *   home         where the beam waits, as fractions of the visible part: [0.62, 0.44]
 *   radius       of the pool in px; chosen to fit the window or the parent when left out
 *   dust         false for clean air
 *
 * The parent must be positioned, and may clip with "overflow: clip" but not "hidden", which would stop the light from
 * staying with the pointer while a tall act scrolls. Things at z-index 0–1 stand in the dark, 3 and up is always lit.
 *
 * Moving costs one transform. Where the processor has to draw the page (tier.gpu "software") every filtered pixel is
 * dear, so there the picture is only as large as the pool, one stored pixel for one on the screen, always on whole
 * pixels, and four plain sheets carry the darkness on from its edges.
 */
export function FlashlightOverlay({ enabled = true, intensity = "soft", revealLayer, home, radius, dust = true, className = "", style }) {
  const { lamp: switchedTo, tier } = useStage();
  const bare = intensity === "soft" && !revealLayer;
  const look = bare ? LOOKS.open : LOOKS[intensity] || LOOKS.soft;
  const still = look.shape === lamp;
  const hardware = tier.gpu === "hardware";
  const [homeX, homeY] = home || (still ? [0.5, 0.42] : [0.62, 0.44]);
  const on = enabled && switchedTo !== "full";
  const drifts = tier.isTouch && !still;
  const root = useRef(null);
  const host = useRef(null);
  const stage = useRef(null);
  const dark = useRef(null);
  const canvas = useRef(null);
  const painted = useRef("");
  const [pool, setPool] = useState(0);

  useLayoutEffect(() => {
    host.current = root.current.parentElement;
  }, []);

  useEffect(() => {
    if (!on) return undefined;
    let callOff = () => {};
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      const pane = host.current.querySelector("[data-torch-window]");
      const fits = still ? clamp(Math.min(width * 0.36, height * 0.56), 170, 560) : clamp(Math.min(width, height) * 0.44, 180, 400);
      const r = Math.round(radius || (pane ? pane.offsetWidth * 0.75 : fits));
      const reach = Math.ceil((r * look.reach) / STRETCH) * STRETCH;
      // A chip gets the whole darkness as one picture, large enough for a hole in any corner. Otherwise only the pool.
      const whole = hardware && !bare;
      const size = whole ? Math.ceil((Math.max(width, height) * 2.06) / 64) * 64 : reach * 2;
      const pixels = whole ? 1024 : size / STRETCH;
      setPool(r);
      const key = [size, pixels, intensity].join();
      if (key === painted.current) return;
      callOff();
      callOff = whenIdle(function* () {
        const colour = look.colour || rgb(cssVar(root.current, "--bg", "#161513"));
        dark.current.style.setProperty("--size", `${size}px`);
        dark.current.style.setProperty("--veil", `rgba(${colour.join(",")},${look.veil})`);
        const picture = hardware ? canvas.current : sheet(pixels, pixels);
        yield* paintDark(picture, look, { pixels, scale: size / pixels, reach, radius: r, colour });
        painted.current = key;
        if (hardware) return;
        // Stretched here, once, so that no frame has to do it again.
        const print = canvas.current;
        print.width = print.height = Math.round(size * devicePixelRatio);
        print.getContext("2d").drawImage(picture, 0, 0, print.width, print.height);
      }, 300);
    });
    ro.observe(stage.current);
    const io = new IntersectionObserver(([entry]) => {
      root.current?.toggleAttribute("data-asleep", !entry.isIntersecting);
      // In the opening the light walks with the drawing window, which looks after both.
      if (!host.current?.querySelector("[data-torch-window]")) walk.current?.[entry.isIntersecting ? "play" : "pause"]();
    });
    io.observe(root.current);
    return () => {
      callOff();
      ro.disconnect();
      io.disconnect();
    };
  }, [on, look, intensity, radius, still, bare, hardware]);

  const beam = useBeam(host, {
    enabled: on && !drifts && !still,
    frame: stage,
    home: [homeX, homeY],
    onMove: (x, y) => {
      const snap = (v) => Math.round(v * devicePixelRatio) / devicePixelRatio;
      dark.current.style.transform = `translate3d(${snap(x)}px, ${snap(y)}px, 0)`;
    },
  });
  const [walk, walking] = useWalk({ host, dark, beam, on: on && !still });

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={`torch ${className}`}
      data-on={on || undefined}
      data-intensity={intensity}
      data-bare={bare || undefined}
      data-drift={drifts || undefined}
      data-calm={!hardware || undefined}
      style={{ "--home-x": homeX, "--home-y": homeY, ...style }}
    >
      {revealLayer && <div className="torch__reveal">{revealLayer}</div>}
      <div ref={stage} className="torch__stage">
        <div ref={dark} className="torch__dark">
          <canvas ref={canvas} width="1" height="1" />
          {!bare && !hardware && ["over", "under", "left", "right"].map((side) => <i key={side} className={`torch__${side}`} />)}
        </div>
        {dust && hardware && !still && !drifts && <BeamDustCanvas active={on && pool > 0 && !walking} pointerRef={beam} beamRadius={pool || 340} />}
      </div>
    </div>
  );
}
