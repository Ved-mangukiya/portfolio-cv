import { createContext, useContext, useId, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

const DeckContext = createContext(null);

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

export function ScrollStackItem({ index = 0, total = 6, className = "", children }) {
  const deckProgress = useContext(DeckContext);
  const fallback = useMotionValue(0);
  const progress = deckProgress || fallback;
  const { reduceMotion, isMobile } = usePerformanceTier();

  const start = Math.min(0.7, (index / Math.max(1, total)) * 0.78);
  const end = Math.min(0.95, start + 0.22);
  const targetScale = Math.max(0.9, 1 - (total - 1 - index) * 0.018);
  const targetDim = index < total - 1 ? Math.min(0.14, (total - 1 - index) * 0.035) : 0;

  const scale = useTransform(progress, [start, end, 1], [1, 1, targetScale]);
  const dimOpacity = useTransform(progress, [start, end, 1], [0, 0, targetDim]);
  const topOffset = 78 + index * 11;

  if (isMobile) {
    return (
      <motion.div
        className={`stack-slot stack-slot--mobile ${className}`.trim()}
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.42, delay: Math.min(index * 0.04, 0.16), ease: [0.22, 1, 0.36, 1] }}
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

function ChapterWatermarkScrubbed({ numPart }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const wmX = useTransform(scrollYProgress, [0, 1], [32, -32]);
  const wmScale = useTransform(scrollYProgress, [0, 1], [0.95, 1.04]);

  return (
    <span ref={ref} className="section__watermark-anchor" aria-hidden="true">
      <motion.span className="section__watermark" style={{ x: wmX, scale: wmScale }}>
        {numPart}
      </motion.span>
    </span>
  );
}

export function ScrollChapterHeader({ id, eyebrow, title, sub, titleExtra = null }) {
  const { reduceMotion, isMobile } = usePerformanceTier();
  const match = String(eyebrow || "").match(/^(\d+)\s*\/\s*(.*)$/);
  const numPart = match ? match[1] : null;
  const labelPart = match ? match[2] : eyebrow;

  return (
    <motion.header
      className="section__head"
      id={id}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
    >
      {numPart ? (
        reduceMotion || isMobile ? (
          <span className="section__watermark" aria-hidden="true">
            {numPart}
          </span>
        ) : (
          <ChapterWatermarkScrubbed numPart={numPart} />
        )
      ) : null}
      <p className="eyebrow">
          {numPart ? (
            <span className="eyebrow__slot">
              <motion.span
                className="eyebrow__num"
                initial={reduceMotion ? false : { y: 12, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.05 }}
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
        <div className={`section__title-wrap ${titleExtra ? "section__title-wrap--anchored" : ""}`.trim()}>
          <motion.h2
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.46, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            {title}
          </motion.h2>
          {titleExtra ? (
            titleExtra
          ) : (
            <motion.span
              className="section__title-underline"
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.52, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            />
          )}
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

export function CinemaShutter({
  className = "",
  radius = 14,
  initialInset = "8%",
  initialOpacity = 0.45,
  viewportAmount = 0.15,
  children,
}) {
  const { reduceMotion } = usePerformanceTier();
  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={`cinema-shutter ${className}`.trim()}
      initial={{ clipPath: `inset(${initialInset} 0% ${initialInset} 0% round ${radius}px)`, opacity: initialOpacity }}
      whileInView={{ clipPath: `inset(0% 0% 0% 0% round ${radius}px)`, opacity: 1 }}
      viewport={{ once: true, amount: viewportAmount }}
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function TiltStageScrubbed({ className = "", children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 55%"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  return (
    <div ref={ref} style={{ perspective: 1100 }} className={className}>
      <motion.div style={{ rotateX, scale, y, transformOrigin: "center bottom" }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-Scrubbed 3D Product-Stage Tilt-Up on desktop; lightweight whileInView entrance on mobile.
 */
export function ScrollTiltStage({ className = "", children }) {
  const { reduceMotion, isMobile } = usePerformanceTier();
  if (reduceMotion) return <div className={className}>{children}</div>;
  if (isMobile) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0.55, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    );
  }
  return <TiltStageScrubbed className={className}>{children}</TiltStageScrubbed>;
}

/**
 * Single crisp GPU text reveal (replaces 45 per-word scroll transform subscriptions).
 */
export function ScrollInkText({ text, className = "" }) {
  const { reduceMotion } = usePerformanceTier();
  if (reduceMotion) return <p className={className}>{text}</p>;

  return (
    <motion.p
      className={className}
      initial={{ opacity: 0.35, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.p>
  );
}

/**
 * Scroll-Velocity Editorial Broadsheet Ticker (pauses off-screen via useInView + wrap(-50, 0, v) reverses cleanly).
 */
export function VelocityTicker({ items }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "120px" });
  const { reduceMotion } = usePerformanceTier();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVel = useSpring(velocity, { damping: 50, stiffness: 350 });
  const velFactor = useTransform(smoothVel, [-1500, 0, 1500], [-3.2, 0, 3.2]);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduceMotion || !inView) return;
    const moveBy = -0.0022 * delta * (1 + velFactor.get());
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div ref={ref} className="velocity-ticker" aria-hidden="true">
      <motion.div className="velocity-ticker__track" style={reduceMotion ? undefined : { x }}>
        {[...items, ...items].map((txt, i) => (
          <span key={i} className="velocity-ticker__item">
            {txt} <i className="ticker-diamond">◆</i>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Rotating Archival Wax/Ink Seal scrubbed & sprung across scroll progress.
 */
export function ScrollStamp({ label = "VERIFIED · SURAT · 2026", className = "" }) {
  const ref = useRef(null);
  const pathId = useId();
  const { reduceMotion } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rawRotate = useTransform(scrollYProgress, [0, 1], [-45, 135]);
  const rotate = useSpring(rawRotate, { stiffness: 120, damping: 20 });
  const ringCopy = `${label} · ${label} · `;

  return (
    <motion.div
      ref={ref}
      className={`scroll-stamp ${className}`.trim()}
      style={reduceMotion ? undefined : { rotate }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width="84" height="84">
        <defs>
          <path id={pathId} d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
        </defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.25" strokeDasharray="2 2.2" opacity="0.68" />
        <circle cx="50" cy="50" r="24" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.52" />
        <circle cx="50" cy="50" r="21" fill="none" stroke="currentColor" strokeWidth="0.65" opacity="0.36" />
        <text fontSize="6.7" fontWeight="700" letterSpacing="1.35" fill="currentColor">
          <textPath href={`#${pathId}`} startOffset="0%" textLength="220" lengthAdjust="spacing">
            {ringCopy}
          </textPath>
        </text>
        <text x="50" y="47.5" textAnchor="middle" fontSize="9.5" fontWeight="800" letterSpacing="0.8" fill="currentColor">
          VM
        </text>
        <text x="50" y="59" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="currentColor">
          ✓
        </text>
      </svg>
    </motion.div>
  );
}

/**
 * True-spring Magnetic CTA wrapper on desktop + haptic tap press on mobile.
 */
export function MagneticWrap({ className = "", strength = 5, children }) {
  const ref = useRef(null);
  const { isTouch, reduceMotion } = usePerformanceTier();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 280, damping: 18, mass: 0.4 });

  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={`magnetic-wrap ${className}`.trim()}
      style={isTouch ? undefined : { x, y }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={
        isTouch
          ? undefined
          : (e) => {
              const r = ref.current?.getBoundingClientRect();
              if (!r) return;
              const rx = ((e.clientX - r.left) / r.width - 0.5) * 2 * strength;
              const ry = ((e.clientY - r.top) / r.height - 0.5) * 2 * strength;
              rawX.set(rx);
              rawY.set(ry);
            }
      }
      onPointerLeave={
        isTouch
          ? undefined
          : () => {
              rawX.set(0);
              rawY.set(0);
            }
      }
    >
      {children}
    </motion.div>
  );
}
