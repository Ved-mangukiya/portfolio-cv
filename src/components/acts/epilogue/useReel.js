import { useCallback, useEffect, useRef } from "react";

/**
 * One movement made of several animations that share a clock. `run(true)` plays it, `run(false)` plays it backwards, and
 * whoever changes their mind half way turns it round exactly where it is.
 *
 *   build   () => [[element, keyframes], …]   asked for at the first run, when everything is on the page
 *   moving  an element that gets data-moving while it runs
 *   easing  of the whole movement
 */
export function useReel(build, { duration, moving, easing = "linear" }) {
  const reel = useRef(null);
  useEffect(() => () => reel.current?.forEach((a) => a.cancel()), []);
  return useCallback((forward) => {
    if (!reel.current) {
      if (!forward) return;
      reel.current = build().map(([el, frames]) => el.animate(frames, { duration, easing, fill: "both" }));
    }
    const reels = reel.current;
    reels.forEach((a) => {
      a.playbackRate = forward ? 1 : -1.12; // putting away takes a little less time than taking out
      a.play();
    });
    const mark = moving.current;
    mark.dataset.moving = "";
    const lead = reels[0];
    lead.onfinish = () => delete mark.dataset.moving;
  }, []);
}
