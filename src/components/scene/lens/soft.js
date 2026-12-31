import { asset } from "../../../config/portfolioData";
import { SOFT } from "./layers";
import { FOCUS_TRAVEL } from "./optics";
import { placeOf } from "./shutter";

/** How far it turns towards the pointer, in radians. */
const REACH = { yaw: 0.13, pitch: 0.09 };
const within = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const LAYERS = Object.fromEntries(["bare", "inked", "depth", "iris", "grip"].map((name) => [name, `portfolio/stage/lens-soft-${name}.webp`]));

/**
 * The lens for everyone without fast WebGL. A worker draws it (soft.worker.js), this side only tells it where the pointer,
 * the page and the rings are. Same handle as startLens() in live.js. Null where a worker cannot draw.
 *
 *   shut    start with the iris closed and wait for open()
 */
export function startSoftLens(host, { photograph, shut = false, onReady, onLost }) {
  if (!("OffscreenCanvas" in window) || !HTMLCanvasElement.prototype.transferControlToOffscreen || !window.Worker) return null;
  const canvas = document.createElement("canvas");
  canvas.className = "optic__live";
  canvas.style.visibility = "hidden";
  const worker = new Worker(new URL("./soft.worker.js", import.meta.url), { type: "module" });

  const state = { yaw: 0, pitch: 0, lightX: 0, lightY: 0, light: 0, stop: 0, focus: 0, gate: shut ? 1 : 0 };
  let place = placeOf(host);
  let dial = 0;
  let twist = 0;
  let on = true;
  let awake = true;
  let request = 0;
  let over = false;
  let parted = !shut;

  const width = () => Math.min(SOFT.size, Math.round(host.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
  // The iris goes from f/1.4 to f/22, and the focus from near to far, while the glass leaves the screen.
  const follow = () => {
    const share = within(window.scrollY / place.gone, 0, 1);
    state.stop = within(dial + share * 8, 0, 8);
    state.focus = twist + share * FOCUS_TRAVEL;
    // The last thing one sees of it is the iris shutting.
    if (parted) state.gate = within((share - 0.72) / 0.2, 0, 1);
  };
  const rest = () => {
    const next = on && !document.hidden && window.scrollY < place.gone * 1.15;
    if (next === awake) return;
    awake = next;
    worker.postMessage({ type: "rest", on: awake });
  };
  const tell = () => {
    request ||= requestAnimationFrame(() => {
      request = 0;
      follow();
      worker.postMessage({ type: "go", state });
    });
  };

  const onScroll = () => {
    rest();
    if (awake) tell();
  };
  /** Where the visitor is, seen from the middle of the lens. Fingers only turn it while they are on it. */
  const look = (e) => {
    const x = (e.clientX - place.x) / (window.innerWidth / 2);
    const y = (e.clientY - place.y + (place.pinned ? 0 : window.scrollY)) / (window.innerHeight / 2);
    state.yaw = REACH.yaw * within(x * 1.15, -1, 1);
    state.pitch = REACH.pitch * within(y * 1.15, -1, 1);
    // On the lens itself the light moves with every millimetre, further away it only leans to that side.
    const near = host.clientWidth / 2;
    const [dx, dy] = [(e.clientX - place.x) / near, (e.clientY - place.y + (place.pinned ? 0 : window.scrollY)) / near];
    const far = Math.max(1, Math.hypot(dx, dy));
    state.lightX = dx / far;
    state.lightY = dy / far;
    state.light = over ? 1 : 0.55;
    tell();
  };
  const onPointer = (e) => e.pointerType !== "touch" && awake && look(e);
  const letGo = () => {
    Object.assign(state, { yaw: 0, pitch: 0, lightX: 0, lightY: 0, light: 0 });
    tell();
  };
  const measure = () => {
    place = placeOf(host);
    if (host.clientWidth) worker.postMessage({ type: "size", size: width() });
    tell();
  };
  const sized = new ResizeObserver(measure);

  function stop() {
    cancelAnimationFrame(request);
    sized.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", measure);
    document.removeEventListener("visibilitychange", onScroll);
    document.documentElement.removeEventListener("pointerleave", letGo);
    photograph.style.visibility = "";
    canvas.remove();
    worker.terminate();
  }
  const giveUp = () => {
    stop();
    onLost?.();
  };

  worker.onerror = giveUp;
  worker.onmessage = ({ data }) => {
    if (data.type === "failed") return giveUp();
    // The first drawing is the photograph once more, so one can take the place of the other between two frames.
    requestAnimationFrame(() => {
      if (!canvas.isConnected) return;
      canvas.style.visibility = "";
      photograph.style.visibility = "hidden";
      onReady?.();
    });
  };

  follow();
  const paper = canvas.transferControlToOffscreen();
  const files = Object.fromEntries(Object.entries(LAYERS).map(([name, path]) => [name, new URL(asset(path), document.baseURI).href]));
  worker.postMessage({ type: "start", canvas: paper, files, size: width(), state }, [paper]);
  photograph.after(canvas);
  sized.observe(host);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measure, { passive: true });
  document.addEventListener("visibilitychange", onScroll);
  document.documentElement.addEventListener("pointerleave", letGo);
  window.addEventListener("pointermove", onPointer, { passive: true });

  return {
    stop,
    setActive(next) {
      on = next;
      rest();
    },
    fire: () => worker.postMessage({ type: "fire" }),
    /** Lets the blades go, the first time. */
    open() {
      parted = true;
      tell();
    },
    /** Turns the aperture ring to a stop, 0 is f/1.4. */
    dial(next) {
      dial = next;
      tell();
    },
    /** Turns the focus ring by so many radians. */
    twist(by) {
      twist += by;
      tell();
    },
    /** A hand is on it, or has left. */
    hover(next, e) {
      over = next;
      if (e?.pointerType === "touch") {
        if (next) look(e);
        else letGo();
      } else if (!next) {
        state.light = 0.55;
        tell();
      }
    },
    look,
    /** What the page adds to the stop by itself. */
    share: () => within(window.scrollY / place.gone, 0, 1) * 8,
  };
}
