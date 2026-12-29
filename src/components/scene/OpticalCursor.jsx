import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Restrained optical crosshair cursor for fine-pointer desktops only.
 * Never interferes with clicks, text selection, or touch screens.
 */
export function OpticalCursor() {
  const { isTouch, reduceMotion, isMobile } = usePerformanceTier();
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(false);
  const activeRef = useRef(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 520, damping: 38, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 520, damping: 38, mass: 0.35 });

  useEffect(() => {
    if (isTouch || reduceMotion || isMobile) return undefined;

    const onMove = (e) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!activeRef.current) {
        activeRef.current = true;
        setVisible(true);
      }
      const target = e.target?.closest?.("[data-cursor]");
      const nextLabel = target ? target.getAttribute("data-cursor") || "" : "";
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onLeave = () => {
      activeRef.current = false;
      setVisible(false);
      setLabel("");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [isTouch, reduceMotion, isMobile, rawX, rawY]);

  if (isTouch || reduceMotion || isMobile) return null;

  return (
    <motion.div
      className={`optical-cursor ${visible ? "is-visible" : ""} ${label ? "is-labeled" : ""}`}
      style={{ x, y }}
      aria-hidden="true"
    >
      <span className="optical-cursor__ring">
        {label ? <span className="optical-cursor__label">{label}</span> : null}
      </span>
    </motion.div>
  );
}
