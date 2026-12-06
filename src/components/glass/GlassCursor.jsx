import { useEffect, useRef, useState } from "react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Desktop-only buttery 120fps Apple Liquid Glass Cursor.
 * - Uses frame-rate-independent exponential damping (zero velocity oscillation / overshoot).
 * - Animates purely on transform3d & opacity (zero CSS width/height layout reflows on hover).
 * - Restores native cursor automatically over inputs, video players, and iframes.
 */
export function GlassCursor() {
  const { enableCursor } = usePerformanceTier();
  const cursorRef = useRef(null);
  const labelRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (!enableCursor) {
      root.classList.remove("has-glass-cursor");
      return undefined;
    }

    root.classList.add("has-glass-cursor");
    const node = cursorRef.current;
    const labelEl = labelRef.current;
    if (!node) return undefined;

    let targetX = -120;
    let targetY = -120;
    let currentX = -120;
    let currentY = -120;
    let lastTime = performance.now();
    let rafId = 0;
    let hasMoved = false;
    let activeLabel = "";
    let isPressed = false;
    let hiddenForMedia = false;

    const syncLabel = (next) => {
      if (next === activeLabel) return;
      activeLabel = next;
      if (labelEl) labelEl.textContent = next;
      node.dataset.mode = next ? "pill" : "lens";
    };

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        hasMoved = true;
        currentX = targetX;
        currentY = targetY;
        setVisible(true);
      }

      const target = e.target;
      if (target instanceof Element) {
        const suppress = target.closest("input, textarea, select, iframe, video, .video-player-box");
        hiddenForMedia = Boolean(suppress);
        node.dataset.suppressed = hiddenForMedia ? "1" : "0";

        if (!hiddenForMedia) {
          const tagged = target.closest("[data-cursor]");
          const interactive = target.closest("a, button, [role='button']");
          if (tagged) {
            syncLabel(tagged.getAttribute("data-cursor") || "View");
          } else if (interactive) {
            syncLabel("Open");
          } else {
            syncLabel("");
          }
          node.dataset.interactive = tagged || interactive ? "1" : "0";
        }
      }
    };

    const onDown = () => {
      isPressed = true;
      node.dataset.pressed = "1";
    };
    const onUp = () => {
      isPressed = false;
      node.dataset.pressed = "0";
    };
    const onLeave = () => {
      setVisible(false);
      hasMoved = false;
    };

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Frame-rate independent critical damping factor: silky tracking with 0 overshoot
      const factor = 1 - Math.exp(-26 * dt);
      currentX += (targetX - currentX) * factor;
      currentY += (targetY - currentY) * factor;

      const scale = isPressed ? 0.88 : 1;
      node.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(
        2
      )}px, 0) translate(-50%, -50%) scale(${scale})`;

      rafId = requestAnimationFrame(step);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(step);

    return () => {
      root.classList.remove("has-glass-cursor");
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enableCursor]);

  if (!enableCursor) return null;

  return (
    <div
      ref={cursorRef}
      className={`glass-cursor ${visible ? "is-visible" : ""}`}
      aria-hidden="true"
      data-mode="lens"
      data-interactive="0"
      data-pressed="0"
      data-suppressed="0"
    >
      <span className="glass-cursor__ring" />
      <span className="glass-cursor__core" />
      <span ref={labelRef} className="glass-cursor__label" />
    </div>
  );
}
