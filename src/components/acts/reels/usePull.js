import { useEffect } from "react";

/** Lets a mouse pull the strip by hand; fingers and trackpads already can. A pull never counts as a click. */
export function usePull(ref) {
  useEffect(() => {
    const el = ref.current;
    let hand = null;
    const stopClick = (e) => {
      e.stopPropagation();
      e.preventDefault();
    };

    const down = (e) => {
      if (e.pointerType === "mouse" && e.button === 0) hand = { start: e.clientX, left: el.scrollLeft, x: e.clientX, t: e.timeStamp, speed: 0, pulling: false };
    };
    const move = (e) => {
      if (!hand) return;
      // Let go outside the strip: the button is up, so the hand is off.
      if (!(e.buttons & 1)) return up(e);
      if (!hand.pulling) {
        if (Math.abs(e.clientX - hand.start) < 6) return;
        hand.pulling = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.pulling = "";
      }
      const dt = Math.max(1, e.timeStamp - hand.t);
      hand.speed = hand.speed * 0.6 + ((e.clientX - hand.x) / dt) * 0.4;
      hand.x = e.clientX;
      hand.t = e.timeStamp;
      el.scrollLeft = hand.left - (e.clientX - hand.start);
    };
    const up = (e) => {
      const { pulling, speed, t } = hand || {};
      hand = null;
      if (!pulling) return;
      delete el.dataset.pulling;
      el.addEventListener("click", stopClick, { capture: true, once: true });
      setTimeout(() => el.removeEventListener("click", stopClick, true), 0);
      // Film has weight: let go while it moves and it runs on a little.
      if (e.timeStamp - t < 80 && Math.abs(speed) > 0.2) el.scrollBy({ left: -speed * 280, behavior: "smooth" });
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [ref]);
}
