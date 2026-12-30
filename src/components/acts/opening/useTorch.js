import { useEffect } from "react";

const EASE = 0.085;

/**
 * Moves the window onto the drawing. Two transforms and nothing else: the window goes to the pointer,
 * the sheet inside it goes back by the same amount, so the drawing never moves against the wall.
 * The loop runs only while the light is still travelling.
 *
 * Before the first pointer move, and on phones, the light walks along the name by itself.
 */
export function useTorch(ref, { enabled, touch }) {
  useEffect(() => {
    const act = ref.current;
    const pane = act?.querySelector("[data-torch-window]");
    const sheet = pane?.firstElementChild;
    if (!enabled || !pane) return undefined;

    let raf = 0;
    let last = 0;
    let box = act.getBoundingClientRect();
    let r = pane.offsetWidth / 2;
    const spot = { x: box.width * 0.5, y: box.height * 0.3 };
    const goal = { ...spot };

    const at = (x, y) => [`translate3d(${x - r}px, ${y - r}px, 0)`, `translate3d(${r - x}px, ${r - y}px, 0)`];
    const put = () => ([pane.style.transform, sheet.style.transform] = at(spot.x, spot.y));

    // The walk: from the lens, along the name, and back to where the two words meet.
    const name = act.querySelector(".opening__name").getBoundingClientRect();
    const w = (f) => name.left - box.left + name.width * f;
    const h = (f) => name.top - box.top + name.height * f;
    const path = touch
      ? [[w(0.16), h(0.3)], [w(0.82), h(0.26)], [w(0.7), h(0.8)], [w(0.14), h(0.78)], [w(0.16), h(0.3)]]
      : [[w(0.92), h(0.2)], [w(0.7), h(0.86)], [w(0.24), h(0.74)], [w(0.52), h(0.34)]];
    const options = touch
      ? { duration: 21000, iterations: Infinity, easing: "ease-in-out" }
      : { duration: 5200, delay: 700, easing: "cubic-bezier(0.45, 0.05, 0.25, 1)", fill: "both" };
    let walk = [pane, sheet].map((el, i) => el.animate(path.map(([x, y]) => ({ transform: at(x, y)[i] })), options));
    [goal.x, goal.y] = path.at(-1);

    const step = (now) => {
      const k = 1 - (1 - EASE) ** Math.min(4, (now - last) / 16.7);
      last = now;
      spot.x += (goal.x - spot.x) * k;
      spot.y += (goal.y - spot.y) * k;
      put();
      raf = Math.hypot(goal.x - spot.x, goal.y - spot.y) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    const go = (x, y) => {
      if (walk) {
        const m = new DOMMatrix(getComputedStyle(pane).transform);
        [spot.x, spot.y] = [m.e + r, m.f + r];
        walk.forEach((a) => a.cancel());
        walk = null;
      }
      [goal.x, goal.y] = [x, y];
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      box = act.getBoundingClientRect();
      r = pane.offsetWidth / 2;
      go(e.clientX - box.left, e.clientY - box.top);
    };
    const onFocus = (e) => {
      box = act.getBoundingClientRect();
      r = pane.offsetWidth / 2;
      const f = e.target.getBoundingClientRect();
      if (e.target.matches(":focus-visible")) go(f.left - box.left + f.width / 2, f.top - box.top + f.height / 2);
    };
    act.addEventListener("pointermove", onMove, { passive: true });
    act.addEventListener("focusin", onFocus);

    // A pinned opening never leaves the screen, but it is marked once the page has covered it.
    // The drawing window and its light rest and walk on together.
    const rest = new MutationObserver(() => {
      if (!walk) return;
      const way = act.hasAttribute("data-covered") ? "pause" : "play";
      const light = act.querySelector(".torch__dark")?.getAnimations() ?? [];
      for (const a of [...walk, ...light]) if (a.playState !== "finished") a[way]();
    });
    rest.observe(act, { attributeFilter: ["data-covered"] });
    return () => {
      cancelAnimationFrame(raf);
      walk?.forEach((a) => a.cancel());
      rest.disconnect();
      act.removeEventListener("pointermove", onMove);
      act.removeEventListener("focusin", onFocus);
    };
  }, [ref, enabled, touch]);
}
