import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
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
  const targetScale = Math.max(isMobile ? 0.92 : 0.9, 1 - (total - 1 - index) * (isMobile ? 0.015 : 0.018));
  const targetDim = index < total - 1 ? Math.min(0.14, (total - 1 - index) * 0.035) : 0;

  const scale = useTransform(progress, [start, end, 1], [1, 1, targetScale]);
  const dimOpacity = useTransform(progress, [start, end, 1], [0, 0, targetDim]);
  const topOffset = (isMobile ? 64 : 78) + index * (isMobile ? 8 : 11);

  if (reduceMotion) {
    return (
      <div className={`stack-slot ${isMobile ? "stack-slot--mobile" : ""} ${className}`.trim()}>
        {children}
      </div>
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
  return (
    <header className="section__head" id={id}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <div className="section__headrow">
        <div className="section__title-wrap">
          <h2>{title}</h2>
        </div>
        {sub ? <p className="section__sub">{sub}</p> : null}
      </div>
    </header>
  );
}

/**
 * Single-pass cryptographic scramble-to-settle role reveal in the hero.
 * Settles once on load (~480ms), never loops continuously, respects reduced motion.
 */
const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_-";
export function ScrambleDecodeText({ text = "", className = "" }) {
  const { reduceMotion } = usePerformanceTier();
  const [output, setOutput] = useState(text);

  useEffect(() => {
    if (reduceMotion || !text) {
      setOutput(text);
      return undefined;
    }
    let frame = 0;
    const totalFrames = 18;
    const len = text.length;
    let rafId = 0;
    let lastTime = 0;

    const step = (now) => {
      if (now - lastTime < 26) {
        rafId = requestAnimationFrame(step);
        return;
      }
      lastTime = now;
      frame += 1;
      const revealed = Math.floor((frame / totalFrames) * len);
      let next = "";
      for (let i = 0; i < len; i += 1) {
        const ch = text[i];
        if (i < revealed || ch === " " || ch === "," || ch === "&") {
          next += ch;
        } else {
          next += SCRAMBLE_GLYPHS[(frame * 7 + i * 3) % SCRAMBLE_GLYPHS.length];
        }
      }
      setOutput(next);
      if (frame < totalFrames) {
        rafId = requestAnimationFrame(step);
      } else {
        setOutput(text);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [text, reduceMotion]);

  return (
    <span className={className} aria-label={text}>
      {output}
    </span>
  );
}

export function CinemaShutter({ className = "", children }) {
  return <div className={className}>{children}</div>;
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

export function ScrollTiltStage({ className = "", children }) {
  const { reduceMotion, isMobile } = usePerformanceTier();
  if (reduceMotion || isMobile) return <div className={className}>{children}</div>;
  return <TiltStageScrubbed className={className}>{children}</TiltStageScrubbed>;
}

/**
 * True-spring Magnetic CTA wrapper on desktop + haptic tap press on mobile.
 */
export function MagneticWrap({ className = "", strength = 4, children }) {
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
      whileTap={{ scale: 0.97 }}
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
