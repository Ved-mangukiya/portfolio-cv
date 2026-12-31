import { useEffect, useMemo, useState } from "react";

const POINTER = "(hover: hover) and (pointer: fine)";
const CALM = "(prefers-reduced-motion: reduce)";

const read = () => ({
  isTouch: !window.matchMedia(POINTER).matches,
  isMobile: window.innerWidth < 768,
  reduceMotion: window.matchMedia(CALM).matches,
});

/** Without a usable graphics chip the browser paints everything on the processor, and refuses this kind of canvas. */
function askGpu() {
  const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return gl ? "hardware" : "software";
}

let known;
/** True where the processor paints the page. The large canvases then get fewer pixels and fewer steps, so the scroll stays smooth. */
export const onProcessor = () => (known ??= askGpu()) === "software";

/**
 * What this machine is and what its owner asked for: { isTouch, isMobile, reduceMotion, gpu }. `gpu` is null until it is known.
 * The same object comes back until one of the answers changes, so a phone's address bar sliding in and out renders nothing.
 */
export function usePerformanceTier() {
  const [caps, setCaps] = useState(read);
  const [gpu, setGpu] = useState(null);

  useEffect(() => {
    const sync = () =>
      setCaps((old) => {
        const next = read();
        return Object.keys(next).every((key) => next[key] === old[key]) ? old : next;
      });
    const media = [POINTER, CALM].map((q) => window.matchMedia(q));
    media.forEach((m) => m.addEventListener("change", sync));
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      media.forEach((m) => m.removeEventListener("change", sync));
      window.removeEventListener("resize", sync);
    };
  }, []);

  // The question costs a few milliseconds, so it waits until the first screen is painted.
  useEffect(() => {
    const [ask, forget] = window.requestIdleCallback ? [requestIdleCallback, cancelIdleCallback] : [(run) => setTimeout(run, 200), clearTimeout];
    const id = ask(() => {
      const found = (known ??= askGpu());
      document.documentElement.dataset.gpu = found; // for styles that leave out a costly layer: html[data-gpu="software"]
      setGpu(found);
    });
    return () => forget(id);
  }, []);

  return useMemo(() => ({ ...caps, gpu }), [caps, gpu]);
}
