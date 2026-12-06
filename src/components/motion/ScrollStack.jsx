import { createContext, useContext, useRef } from "react";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

const DeckContext = createContext(null);

/**
 * Shared non-sticky ScrollStack deck wrapper.
 * Drives card depth cleanly from ONE shared scroll progress on the outer deck (zero sticky self-feedback jitter on mobile!).
 */
export function ScrollStackDeck({ id, className = "", children }) {
  const deckRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ["start 85%", "end 70%"],
  });

  return (
    <DeckContext.Provider value={scrollYProgress}>
      <div ref={deckRef} id={id} className={`stack-deck ${className}`.trim()}>
        {children}
      </div>
    </DeckContext.Provider>
  );
}

/**
 * Sticky dossier card inside ScrollStackDeck.
 * Measures from the parent deck so mobile sticky pinning stays rock-solid & smooth.
 */
export function ScrollStackItem({ index = 0, total = 4, className = "", children }) {
  const deckProgress = useContext(DeckContext);
  const fallback = useMotionValue(0);
  const progress = deckProgress || fallback;
  const { reduceMotion, isMobile } = usePerformanceTier();

  const start = index / Math.max(1, total);
  const end = Math.min(1, (index + 1.2) / Math.max(1, total));
  const minScale = isMobile ? 0.96 : 0.92;
  const targetScale = Math.max(minScale, 1 - (total - 1 - index) * (isMobile ? 0.015 : 0.024));

  const scale = useTransform(progress, [start, end, 1], [1, 1, targetScale]);
  const topOffset = (isMobile ? 74 : 84) + index * (isMobile ? 8 : 13);

  return (
    <div
      className={`stack-slot ${className}`.trim()}
      style={{ "--stack-top": `${topOffset}px`, "--stack-index": index }}
    >
      <motion.div
        className="stack-slot__motion"
        style={reduceMotion ? undefined : { scale }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-scrubbed horizontal ink divider between chapters.
 */
export function ScrollInkRule({ className = "" }) {
  const ref = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 45%"],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0.16, 1]);

  return (
    <motion.div
      ref={ref}
      className={`scroll-ink-rule ${className}`.trim()}
      style={reduceMotion ? undefined : { scaleX }}
      aria-hidden="true"
    />
  );
}

/**
 * Editorial section chapter header with staggered hairline reveal & headline slide.
 */
export function ScrollChapterHeader({ id, eyebrow, title, sub }) {
  return (
    <motion.header
      className="section__head"
      id={id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.p
        className="eyebrow"
        initial={{ opacity: 0, x: -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <span>{eyebrow}</span>
      </motion.p>
      <div className="section__headrow">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          {title}
        </motion.h2>
        <motion.p
          className="section__sub"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          {sub}
        </motion.p>
      </div>
    </motion.header>
  );
}

/**
 * Crisp GPU scroll-parallax wrapper for showcase cards / figures.
 */
export function ScrollParallax({ distance = 18, className = "", children }) {
  const ref = useRef(null);
  const { reduceMotion, isMobile } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const range = isMobile ? distance * 0.45 : distance;
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={reduceMotion ? undefined : { y }}
    >
      {children}
    </motion.div>
  );
}
