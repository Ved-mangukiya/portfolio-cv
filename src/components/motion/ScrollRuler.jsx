import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useTransform } from "motion/react";

/**
 * Isolated editorial right-edge Scroll Ruler (`>= 1280px` desktop).
 * Updates DOM `textContent` directly via `useMotionValueEvent` — ZERO React state or re-renders on scroll.
 */
export function ScrollRuler({ scrollYProgress, reduceMotion }) {
  const pctRef = useRef(null);
  const lastPctRef = useRef(-1);
  const playheadY = useTransform(scrollYProgress, [0, 1], [0, 128]);

  useEffect(() => {
    if (pctRef.current) pctRef.current.textContent = "00%";
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const pct = Math.min(100, Math.max(0, Math.round(latest * 100)));
    if (pct === lastPctRef.current) return;
    lastPctRef.current = pct;
    if (pctRef.current) {
      pctRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
    }
  });

  return (
    <aside className="scroll-ruler" aria-hidden="true">
      <div className="scroll-ruler__track">
        <div className="scroll-ruler__ticks" />
        <motion.span
          className="scroll-ruler__playhead"
          style={reduceMotion ? undefined : { y: playheadY }}
        />
      </div>
      <span ref={pctRef} className="scroll-ruler__pct mono">
        00%
      </span>
    </aside>
  );
}
