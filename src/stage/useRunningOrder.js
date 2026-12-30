import { useEffect, useState } from "react";
import { ACTS } from "./StageContext";

/** How far down the page something begins. The opening is pinned on wide screens and would always answer "here". */
export const topOf = (el) => (el.id === "top" ? 0 : el.getBoundingClientRect().top + scrollY);

/**
 * Where each act sits on the page, as a share of the whole scroll, and which one is on screen.
 * Measured when the page changes height, never while it scrolls.
 */
export function useRunningOrder() {
  const [stops, setStops] = useState([]);
  const [current, setCurrent] = useState("top");

  useEffect(() => {
    // The last act that has begun is on, also in a curtain or in the lab between two of them.
    const place = () => {
      const line = innerHeight * 0.42;
      const on = ACTS.findLast(({ id }) => document.getElementById(id)?.getBoundingClientRect().top <= line);
      if (on) setCurrent(on.id);
    };
    const io = new IntersectionObserver(place, { rootMargin: "-42% 0px -57% 0px" });
    // A jump can pass every act without touching one.
    addEventListener("scrollend", place);
    // Most acts arrive a moment after the opening. Each is watched from the first time it is seen here.
    // Runs as the answer to a resize, when everything has just been laid out, so measuring costs nothing.
    const measure = () => {
      const room = document.documentElement.scrollHeight - innerHeight;
      if (room <= 0) return;
      const next = ACTS.map(({ id }) => {
        const el = document.getElementById(id);
        if (el) io.observe(el);
        return el ? { id, at: Math.min(1, Math.round((topOf(el) / room) * 1e4) / 1e4) } : null;
      }).filter(Boolean);
      setStops((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    return () => {
      removeEventListener("scrollend", place);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return { stops, current };
}
