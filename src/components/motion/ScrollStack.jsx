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

export function ScrollChapterHeader({ id, eyebrow, title, sub }) {
  const headRef = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const match = String(eyebrow || "").match(/^(\d+)\s*\/\s*(.*)$/);
  const numPart = match ? match[1] : null;
  const labelPart = match ? match[2] : eyebrow;

  const { scrollYProgress } = useScroll({
    target: headRef,
    offset: ["start end", "end start"],
  });
  const wmX = useTransform(scrollYProgress, [0, 1], [36, -36]);
  const wmScale = useTransform(scrollYProgress, [0, 1], [0.95, 1.04]);

  return (
    <motion.header
      ref={headRef}
      className="section__head"
      id={id}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
    >
      {numPart ? (
        <motion.span
          className="section__watermark"
          style={reduceMotion ? undefined : { x: wmX, scale: wmScale }}
          aria-hidden="true"
        >
          {numPart}
        </motion.span>
      ) : null}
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

/**
 * Scroll-Scrubbed 3D Product-Stage Tilt-Up for Docs Formify Browser Frame (Apple product-style pitch).
 */
export function ScrollTiltStage({ className = "", children }) {
  const ref = useRef(null);
  const { reduceMotion, isMobile } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 55%"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [isMobile ? 8 : 14, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  if (reduceMotion) return <div className={className}>{children}</div>;
  return (
    <div ref={ref} style={{ perspective: 1100 }} className={className}>
      <motion.div style={{ rotateX, scale, y, transformOrigin: "center bottom" }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-Scrubbed Word-by-Word Ink Reveal (faded archival pencil -> sharp editorial charcoal).
 */
export function ScrollInkText({ text, className = "" }) {
  const ref = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 94%", "end 76%"],
  });
  const words = String(text || "").split(" ");

  if (reduceMotion) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => {
        const start = i / Math.max(1, words.length);
        const end = Math.min(1, start + 1 / Math.max(1, words.length));
        return (
          <InkWord key={i} progress={scrollYProgress} range={[start, end]}>
            {word}
          </InkWord>
        );
      })}
    </p>
  );
}

function InkWord({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.38, 1]);
  return (
    <motion.span style={{ opacity, display: "inline-block", marginRight: "0.28em" }}>
      {children}
    </motion.span>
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
 * Scroll-Drawn Handwritten Cursive Signature Flourish (Contact Card).
 */
export function ScrollSignature({ className = "" }) {
  const ref = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "end 78%"],
  });
  const pathLength = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  return (
    <div ref={ref} className={`scroll-signature ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 210 56" width="168" height="45" fill="none">
        <motion.path
          d="M14 14 C22 38, 28 45, 32 45 C36 45, 44 21, 52 13 C48 25, 48 39, 58 38 C65 37, 70 28, 72 24 C66 25, 62 32, 65 37 C69 41, 79 34, 86 24 C86 15, 86 10, 88 8 C86 22, 85 38, 92 38 C98 38, 108 16, 114 13 C112 24, 112 36, 116 38 C122 25, 130 16, 136 15 C135 26, 134 37, 140 37 C145 37, 152 24, 158 17 C157 26, 156 37, 162 37 C168 37, 178 30, 194 31"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={reduceMotion ? undefined : { pathLength }}
        />
        <motion.path
          d="M174 37 L176 37"
          stroke="var(--ink-coral)"
          strokeWidth="3.2"
          strokeLinecap="round"
          style={reduceMotion ? undefined : { pathLength }}
        />
      </svg>
      <span className="scroll-signature__caption mono">HUMAN-CHECKED · SURAT</span>
    </div>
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
