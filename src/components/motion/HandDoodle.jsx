import { motion } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Lightweight handwritten editorial doodles (`1.35px` fountain strokes + Caveat ink whisper).
 * Designed cleanly so sections feel breathable and handcrafted without visual clutter.
 */
export function HandDoodle({
  variant = "arrow",
  label = "",
  className = "",
  color = "var(--ink-coral)",
}) {
  const { reduceMotion } = usePerformanceTier();

  const drawProps = reduceMotion
    ? {}
    : {
        initial: { pathLength: 0, opacity: 0.2 },
        whileInView: { pathLength: 1, opacity: 1 },
        viewport: { once: true, amount: 0.35 },
        transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
      };

  if (variant === "oval") {
    return (
      <svg
        viewBox="0 0 180 48"
        className={`doodle-oval ${className}`.trim()}
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M16 25 C22 7, 148 5, 166 22 C178 36, 134 45, 78 44 C26 43, 6 33, 18 18"
          stroke={color}
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
        />
      </svg>
    );
  }

  if (variant === "wave") {
    return (
      <svg
        viewBox="0 0 140 12"
        width="126"
        height="10"
        className={`doodle-wave ${className}`.trim()}
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M2 7 C18 2, 34 11, 52 6 C70 1, 88 10, 108 5 C122 2, 131 6, 138 4"
          stroke={color}
          strokeWidth="1.45"
          strokeLinecap="round"
          {...drawProps}
        />
      </svg>
    );
  }

  if (variant === "sparkle") {
    return (
      <svg
        viewBox="0 0 28 28"
        width="22"
        height="22"
        className={`doodle-sparkle ${className}`.trim()}
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M14 3 C14 10, 14 18, 14 25 M4 14 C10 14, 18 14, 24 14 M8 8 L20 20 M20 8 L8 20"
          stroke={color}
          strokeWidth="1.35"
          strokeLinecap="round"
          {...drawProps}
        />
      </svg>
    );
  }

  return (
    <span className={`doodle-note ${className}`.trim()} style={{ color }} aria-hidden="true">
      <svg viewBox="0 0 36 22" width="30" height="18" fill="none">
        <motion.path
          d="M3 16 C11 5, 23 4, 31 13 M26 14 L32 14 L31 8"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
        />
      </svg>
      {label ? <span className="doodle-note__text">{label}</span> : null}
    </span>
  );
}
