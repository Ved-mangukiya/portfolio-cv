import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Sticky Scroll-Stacking card wrapper driven strictly by GPU-composited transforms (scale + y).
 * Keeps total section scroll compact while cards stack cleanly with vintage press depth.
 */
export function ScrollStackItem({ index = 0, total = 4, className = "", children }) {
  const cardRef = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start 86%", "start 16%"],
  });

  const targetScale = Math.max(0.91, 1 - (total - 1 - index) * 0.025);
  const scale = useTransform(scrollYProgress, [0, 0.55, 1], [0.97, 1, targetScale]);
  const y = useTransform(scrollYProgress, [0, 0.55, 1], [18, 0, -index * 4]);
  const topOffset = 82 + index * 14;

  return (
    <div
      ref={cardRef}
      className={`stack-slot ${className}`.trim()}
      style={{ "--stack-top": `${topOffset}px`, "--stack-index": index }}
    >
      <motion.div
        className="stack-slot__motion"
        style={reduceMotion ? undefined : { scale, y }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-scrubbed horizontal rule divider that draws across the page like an editorial ink rule.
 */
export function ScrollInkRule({ className = "" }) {
  const ref = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 45%"],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0.18, 1]);

  return (
    <motion.div
      ref={ref}
      className={`scroll-ink-rule ${className}`.trim()}
      style={reduceMotion ? undefined : { scaleX }}
      aria-hidden="true"
    />
  );
}
