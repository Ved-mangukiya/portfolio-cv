import { REST, createLens } from "./model";
import { FOCUS_TRAVEL, SHUT, openingAt } from "./optics";
import { SHUTTER_MS, placeOf, shutterTravel } from "./shutter";

/** Share of the first screen after which the lens is no longer drawn. */
const PAST = 0.85;
/** A frame that takes longer than this many milliseconds is a slow one. A battery saver's 30 a second is not. */
const SLOW = 40;
/** How far it turns towards the pointer, in radians. */
const REACH = { yaw: 0.085, pitch: 0.06 };
/** Per value: how quickly it follows (per second), and the difference that no longer matters. */
const FOLLOW = { yaw: [4.5, 0.0004], pitch: [4.5, 0.0004], stop: [9, 0.012], focus: [9, 0.002] };
const within = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * Puts the live lens on top of its photograph and keeps it up to date. It draws only when something has
 * changed: the pointer, the scroll position, the size or the shutter. Once everything has settled the loop ends.
 * Resolves to null when the browser has no fast WebGL.
 */
export async function startLens(host, { photograph, force = false, onReady, onLost }) {
  const canvas = document.createElement("canvas");
  canvas.className = "optic__live";
  const context = canvas.getContext("webgl2", {
    alpha: true, antialias: true, depth: true, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: !force,
  });
  if (!context) return null;

  let sharpest = 1.5;
  const ratio = () => Math.min(window.devicePixelRatio || 1, sharpest);
  let size = host.clientWidth;
  const breathe = () => new Promise((next) => (window.requestIdleCallback ? requestIdleCallback(next, { timeout: 300 }) : setTimeout(next, 16)));
  const lens = await createLens(canvas, { context, size, pixelRatio: ratio(), ink: size * ratio() < 640 ? 2048 : 4096, breathe });

  const now = { ...REST };
  const goal = { ...REST };
  let place = placeOf(host);
  let scroll = window.scrollY;
  let screen = window.innerHeight;
  let on = true;
  let visible = true;
  let fired = false;
  let shutter = 0;
  let shadow = 0;
  let request = 0;
  let last = 0;
  let slow = 0;
  let dial = 0;
  let twist = 0;

  const mayDraw = () => on && visible && !document.hidden && scroll < screen * PAST;
  const wake = () => {
    if (!request && mayDraw()) request = requestAnimationFrame(draw);
  };

  function draw(time) {
    request = 0;
    if (!mayDraw()) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60;
    if (last && shadow) slow = Math.max(0, slow + (time - last > SLOW ? 1 : -1));
    last = time;
    if (slow > 6) {
      slow = 0;
      if (ratio() <= 1) return retire();
      sharpest = 1;
      lens.resize(size, ratio());
    }
    // The iris goes from f/1.4 to f/22, and the focus from near to far, while the glass leaves the screen.
    const share = within(scroll / place.gone, 0, 1);
    goal.focus = within(share + twist, 0, 1);
    goal.stop = within(share * 8 + dial, 0, 8);
    let moving = false;
    for (const key in FOLLOW) {
      const [speed, enough] = FOLLOW[key];
      now[key] += (goal[key] - now[key]) * (1 - Math.exp(-dt * speed));
      if (Math.abs(goal[key] - now[key]) > enough) moving = true;
      else now[key] = goal[key];
    }
    let opening = openingAt(now.stop);
    if (fired) shutter = time; // counted from the first frame, so a busy moment cannot swallow the closing
    fired = false;
    if (shutter) {
      const t = (time - shutter) / SHUTTER_MS;
      if (t < 1) opening += (SHUT - opening) * shutterTravel(t);
      else shutter = 0;
      moving = true;
    }
    lens.render({ ...now, opening, shadow });
    if (moving) request = requestAnimationFrame(draw);
    else last = 0;
  }

  const onScroll = () => {
    scroll = window.scrollY;
    wake();
  };
  const onPointer = (e) => {
    goal.yaw = REST.yaw + REACH.yaw * within((e.clientX - place.x) / (window.innerWidth / 2), -1, 1);
    goal.pitch = REST.pitch + REACH.pitch * within((e.clientY - place.y + (place.pinned ? 0 : scroll)) / (screen / 2), -1, 1);
    wake();
  };
  const onVisibility = () => wake();
  const giveWay = () => {
    if (!canvas.isConnected) return;
    stop();
    onLost?.();
  };
  const lost = (e) => {
    e.preventDefault();
    giveWay();
  };
  // Too much for this graphics card, even with fewer pixels: the photographs take over from here.
  const retire = () => {
    on = false;
    photograph.style.visibility = "";
    canvas.animate([{ opacity: 1 }, { opacity: 0 }], 300).finished.then(giveWay, giveWay);
  };
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  const measure = () => {
    screen = window.innerHeight;
    place = placeOf(host);
    if (host.clientWidth && host.clientWidth !== size) {
      size = host.clientWidth;
      lens.resize(size, ratio());
      lens.render({ ...now, shadow }); // at once: changing its size has emptied the canvas
    }
    wake();
  };
  const sized = new ResizeObserver(measure);

  function stop() {
    cancelAnimationFrame(request);
    on = false;
    seen.disconnect();
    sized.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", measure);
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", lost);
    photograph.style.visibility = "";
    canvas.remove();
    lens.dispose();
  }

  canvas.addEventListener("webglcontextlost", lost);
  await breathe();
  lens.render({ ...now, shadow }); // the first drawing sets up the graphics card, still out of sight
  host.append(canvas);
  seen.observe(host);
  sized.observe(host);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measure, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) window.addEventListener("pointermove", onPointer, { passive: true });

  // Both pictures carry the soft shadow on the page. The live one leaves it out while it fades in over the
  // photograph, then takes it over in the same frame the photograph is hidden, so nothing gets darker.
  canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "linear" }).finished.then(
    () => {
      requestAnimationFrame(() => {
        if (!canvas.isConnected) return;
        photograph.style.visibility = "hidden";
        shadow = 1;
        lens.render({ ...now, shadow });
        onReady?.();
        wake();
      });
    },
    () => {}
  );

  return {
    stop,
    setActive(next) {
      on = next;
      wake();
    },
    fire() {
      fired = true;
      wake();
    },
    dial(next) {
      dial = next;
      wake();
    },
    twist(by) {
      twist = within(twist + Math.abs(by) / FOCUS_TRAVEL, 0, 1);
      wake();
    },
    share: () => within(scroll / place.gone, 0, 1) * 8,
  };
}
