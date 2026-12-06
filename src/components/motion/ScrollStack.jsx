import { createContext, useContext, useRef } from "react";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

const DeckContext = createContext(null);

/**
 * Shared non-sticky ScrollStack deck wrapper.
 * Drives card depth cleanly from ONE shared scroll progress on the outer deck (zero sticky jitter).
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
 * Adaptive Stack Card:
 * - Desktop (>= 768px): Sticky stacking with monotonic clamped stops (start < end < 1) + subtle depth dim veil.
 * - Mobile (< 768px): Unpinned cinematic 3D card entrance (whileInView) so tall cards never clip on short screens.
 */
export function ScrollStackItem({ index = 0, total = 4, className = "", children }) {
  const deckProgress = useContext(DeckContext);
  const fallback = useMotionValue(0);
  const progress = deckProgress || fallback;
  const { reduceMotion, isMobile } = usePerformanceTier();

  // Strictly monotonic clamped curve: avoids duplicate input points [0.75, 1, 1] on final card
  const start = Math.min(0.7, (index / Math.max(1, total)) * 0.78);
  const end = Math.min(0.95, start + 0.25);
  const targetScale = Math.max(0.92, 1 - (total - 1 - index) * 0.022);
  const targetDim = index < total - 1 ? Math.min(0.14, (total - 1 - index) * 0.045) : 0;

  const scale = useTransform(progress, [start, end, 1], [1, 1, targetScale]);
  const dimOpacity = useTransform(progress, [start, end, 1], [0, 0, targetDim]);
  const topOffset = 84 + index * 13;

  if (isMobile) {
    return (
      <motion.div
        className={`stack-slot stack-slot--mobile ${className}`.trim()}
        initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.45, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    );
  }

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
        {targetDim > 0 && !reduceMotion ? (
          <motion.span
            className="stack-slot__dim"
            style={{ opacity: dimOpacity }}
            aria-hidden="true"
          />
        ) : null}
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
 * Editorial section chapter header with rolling slot-machine section number and animated ink underline.
 */
export function ScrollChapterHeader({ id, eyebrow, title, sub }) {
  const { reduceMotion } = usePerformanceTier();
  const match = String(eyebrow || "").match(/^(\d+)\s*\/\s*(.*)$/);
  const numPart = match ? match[1] : null;
  const labelPart = match ? match[2] : eyebrow;

  return (
    <motion.header
      className="section__head"
      id={id}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="eyebrow">
        {numPart ? (
          <span className="eyebrow__slot">
            <motion.span
              className="eyebrow__num"
              initial={reduceMotion ? false : { y: "100%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              {numPart}
            </motion.span>
            <span className="eyebrow__sep">/</span>
            <span>{labelPart}</span>
          </span>
        ) : (
          <span>{eyebrow}</span>
        )}
      </p>
      <div className="section__headrow">
        <div className="section__title-wrap">
          <motion.h2
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.46, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            {title}
          </motion.h2>
          <motion.span
            className="section__title-underline"
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.52, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          />
        </div>
        <motion.p
          className="section__sub"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.46, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {sub}
        </motion.p>
      </div>
    </motion.header>
  );
}

/**
 * Cinema Aperture / Shutter Reveal container for images/media frames.
 */
export function CinemaShutter({ className = "", radius = 14, children }) {
  const { reduceMotion } = usePerformanceTier();
  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={`cinema-shutter ${className}`.trim()}
      initial={{ clipPath: `inset(8% 0% 8% 0% round ${radius}px)`, opacity: 0.45 }}
      whileInView={{ clipPath: `inset(0% 0% 0% 0% round ${radius}px)`, opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Crisp GPU scroll-parallax wrapper for showcase cards / figures.
 */
export function ScrollParallax({ distance = 16, className = "", children }) {
  const ref = useRef(null);
  const { reduceMotion, isMobile } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const range = isMobile ? distance * 0.4 : distance;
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

/**
 * Magnetic spring wrapper for key desktop CTAs + haptic press on touch.
 */
export function MagneticWrap({ className = "", strength = 5, children }) {
  const ref = useRef(null);
  const { isTouch, reduceMotion } = usePerformanceTier();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={`magnetic-wrap ${className}`.trim()}
      style={isTouch ? undefined : { x, y }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      onPointerMove={
        isTouch
          ? undefined
          : (e) => {
              const r = ref.current?.getBoundingClientRect();
              if (!r) return;
              const rx = ((e.clientX - r.left) / r.width - 0.5) * 2 * strength;
              const ry = ((e.clientY - r.top) / r.height - 0.5) * 2 * strength;
              x.set(rx);
              y.set(ry);
            }
      }
      onPointerLeave={
        isTouch
          ? undefined
          : () => {
              x.set(0);
              y.set(0);
            }
      }
    >
      {children}
    </motion.div>
  );
}
