import { useCallback, useEffect, useRef } from "react";

/**
 * Turning, the reel is seven layers that the browser lays over each other in every frame, and each lit still is one more.
 * So the timelines are only attached (data-running) from the moment somebody reaches for the strip until it has been
 * still for a second. The rest of the time everything is held where it stopped, as one flat picture that costs next to
 * nothing to scroll past.
 */
export function useRun(table, strip) {
  const used = useRef(false);
  const watch = useRef(0);

  const hold = useCallback(() => {
    const el = strip.current;
    for (const still of el.querySelectorAll("img")) {
      const { opacity, scale } = getComputedStyle(still);
      still.style.setProperty("--lit", opacity);
      still.style.setProperty("--near", scale === "none" ? 1 : scale);
    }
    table.current.style.setProperty("--part", el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth));
    delete table.current.dataset.running;
  }, [table, strip]);

  const run = useCallback(() => {
    used.current = true;
    if (watch.current) return;
    table.current.dataset.running = "";
    watch.current = setInterval(() => {
      if (used.current) {
        used.current = false;
        return;
      }
      clearInterval(watch.current);
      watch.current = 0;
      hold();
    }, 1000);
  }, [table, hold]);

  useEffect(
    () => () => {
      clearInterval(watch.current);
      watch.current = 0;
    },
    []
  );
  return run;
}
