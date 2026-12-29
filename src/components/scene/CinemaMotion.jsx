import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Bulletproof curtain mask reveal driven by IntersectionObserver on an unclipped wrapper.
 * Never gets stuck hidden on fast scroll, programmatic scroll, or mobile viewports.
 */
export function ClipWipeReveal({ className = "", direction = "up", delay = 0, children }) {
  const ref = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const [shown, setShown] = useState(reduceMotion);

  useEffect(() => {
    if (reduceMotion) {
      setShown(true);
      return undefined;
    }
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px 40px 0px" }
    );
    io.observe(el);
    // Safety fallback: reveal anything already above or inside the viewport
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight + 60 && r.bottom > -60) {
      setShown(true);
      io.disconnect();
    }
    return () => io.disconnect();
  }, [reduceMotion]);

  const hiddenClass = `is-wipe-${direction}`;

  return (
    <div
      ref={ref}
      className={`clip-wipe ${hiddenClass} ${shown ? "is-revealed" : ""} ${className}`.trim()}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}

/**
 * Razor-sharp 1px editorial registration rule that always draws cleanly to 100% width.
 */
export function HairlineDraw({ className = "" }) {
  const ref = useRef(null);
  const { reduceMotion } = usePerformanceTier();
  const [shown, setShown] = useState(reduceMotion);

  useEffect(() => {
    if (reduceMotion) {
      setShown(true);
      return undefined;
    }
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px 60px 0px" }
    );
    io.observe(el);
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight + 80) {
      setShown(true);
      io.disconnect();
    }
    return () => io.disconnect();
  }, [reduceMotion]);

  return (
    <div
      ref={ref}
      className={`hairline-rule ${shown ? "is-drawn" : ""} ${className}`.trim()}
      aria-hidden="true"
    />
  );
}

/**
 * Monumental decorative SVG background watermark drifting gently horizontally on scroll.
 * Uses SVG <text> with role="presentation" so it never pollutes Lighthouse DOM contrast checks.
 */
export function HorizontalDriftType({ text, direction = 1, className = "" }) {
  const ref = useRef(null);
  const { reduceMotion, isMobile } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], direction > 0 ? [-70, 70] : [70, -70]);

  if (reduceMotion || isMobile) return null;

  return (
    <div ref={ref} className={`drift-type ${className}`.trim()} aria-hidden="true">
      <motion.svg
        viewBox="0 0 1600 220"
        preserveAspectRatio="xMidYMid meet"
        role="presentation"
        style={{ x }}
      >
        <text x="50%" y="170" textAnchor="middle">
          {text}
        </text>
      </motion.svg>
    </div>
  );
}

/**
 * Masked film-title line reveal for opening heading.
 */
export function EditorialLineMask({ delay = 0, className = "", children }) {
  const { reduceMotion } = usePerformanceTier();
  if (reduceMotion) return <span className={className}>{children}</span>;

  return (
    <span className={`line-mask ${className}`.trim()}>
      <motion.span
        className="line-mask__inner"
        initial={{ y: "105%", opacity: 0.01 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.7, delay, ease: [0.19, 1, 0.22, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Scroll-scrubbed CSS 3D stage for Docs Formify desktop preview.
 */
export function ScrollBrowser3D({ className = "", children }) {
  const ref = useRef(null);
  const { reduceMotion, isMobile } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 48%"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const rotateX = useTransform(smooth, [0, 1], [14, 0]);
  const rotateY = useTransform(smooth, [0, 1], [-7, 0]);
  const scale = useTransform(smooth, [0, 1], [0.93, 1]);
  const y = useTransform(smooth, [0, 1], [28, 0]);

  if (reduceMotion || isMobile) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} style={{ perspective: "1300px" }} className={className}>
      <motion.div style={{ rotateX, rotateY, scale, y, transformOrigin: "center bottom" }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Subtle image parallax wrapper for editorial showcase plates.
 */
export function PlateParallaxFrame({ className = "", children }) {
  const ref = useRef(null);
  const { reduceMotion, isMobile } = usePerformanceTier();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  if (reduceMotion || isMobile) {
    return <div className={`plate-frame ${className}`.trim()}>{children}</div>;
  }

  return (
    <div ref={ref} className={`plate-frame ${className}`.trim()}>
      <motion.div className="plate-frame__inner" style={{ y }}>
        {children}
      </motion.div>
    </div>
  );
}
