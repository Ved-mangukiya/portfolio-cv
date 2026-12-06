import { useEffect, useRef, useState } from "react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Desktop-only buttery 120fps Apple Liquid Glass Cursor.
 * - Uses frame-rate-independent exponential damping (1 - Math.exp(-26 * dt)).
 * - Auto-sleeps the requestAnimationFrame loop when settled (< 0.1px) for zero idle CPU drain,
 *   waking instantaneously on pointermove/pointerdown/pointerup.
 * - Animates purely via transform3d & opacity (zero layout reflows).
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
    let running = false;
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

    const wake = () => {
      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const factor = 1 - Math.exp(-26 * dt);
      currentX += dx * factor;
      currentY += dy * factor;

      const scale = isPressed ? 0.88 : 1;
      node.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(
        2
      )}px, 0) translate(-50%, -50%) scale(${scale})`;

      // Auto-sleep RAF cleanly when settled within 0.1px
      if (Math.abs(targetX - currentX) < 0.1 && Math.abs(targetY - currentY) < 0.1) {
        currentX = targetX;
        currentY = targetY;
        running = false;
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(step);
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

      wake();
    };

    const onDown = () => {
      isPressed = true;
      node.dataset.pressed = "1";
      wake();
    };
    const onUp = () => {
      isPressed = false;
      node.dataset.pressed = "0";
      wake();
    };
    const onLeave = () => {
      setVisible(false);
      hasMoved = false;
      running = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);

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
