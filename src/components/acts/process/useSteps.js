import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * One observer for everything whose top has passed the middle of the screen: the steps (data-step) and the
 * cues inside them (data-cue). The reach upwards is long, so a fast fling or a jump cannot skip a step.
 */
export function useSteps() {
  const root = useRef(null);
  const [state, setState] = useState({ step: 0, seen: 0, checked: false, gone: false });

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const passed = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          passed[isIntersecting ? "add" : "delete"](target.dataset.cue ?? Number(target.dataset.step));
        }
        const step = Math.max(0, ...[...passed].filter(Number.isInteger));
        setState((was) => ({
          step,
          seen: Math.max(was.seen, step),
          checked: was.checked || passed.has("check"),
          gone: passed.has("gone"),
        }));
      },
      { rootMargin: "99999px 0px -50% 0px" }
    );
    root.current.querySelectorAll("[data-step], [data-cue]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return [root, state];
}

export function useMedia(query) {
  return useSyncExternalStore(
    (notify) => {
      const list = matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => matchMedia(query).matches,
    () => true
  );
}
