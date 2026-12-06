import { useEffect, useMemo, useRef, useState } from "react";
import { renderDisplacementMap } from "liquid-glass-web-react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

let cursorSeq = 0;

/**
 * Desktop-only optical Apple Liquid Glass Cursor.
 * Hides the native OS pointer cleanly across desktop pages (except native inputs & media iframes),
 * and runs exclusively via imperative requestAnimationFrame + translate3d for zero React re-renders.
 */
export function GlassCursor() {
  const { enableCursor } = usePerformanceTier();
  const [filterId] = useState(() => `lg-cursor-${++cursorSeq}`);
  const cursorRef = useRef(null);
  const labelRef = useRef(null);
  const [visible, setVisible] = useState(false);

  const dispMapUrl = useMemo(() => {
    if (!enableCursor) return "";
    return renderDisplacementMap({
      size: 96,
      halfWidth: 40,
      halfHeight: 40,
      radius: 40,
      depth: 0.4,
      domeDepth: 0.14,
      splay: 0.22,
      glow: 0.34,
      glowSpread: 0.42,
      glowExponent: 2.1,
      edgeHighlight: 0.9,
      edgeWidth: 0.22,
      edgeExponent: 2.0,
      specularAngle: -0.78,
    });
  }, [enableCursor]);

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
    let velX = 0;
    let velY = 0;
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

    const step = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      velX = velX * 0.54 + dx * 0.28;
      velY = velY * 0.54 + dy * 0.28;
      currentX += velX;
      currentY += velY;

      const speed = Math.min(16, Math.hypot(velX, velY));
      const stretch = 1 + speed * 0.0075;
      const scale = isPressed ? 0.86 : 1;
      node.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(
        1
      )}px, 0) translate(-50%, -50%) scale(${(scale * stretch).toFixed(3)}, ${(scale / Math.sqrt(stretch)).toFixed(3)})`;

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
    <>
      <svg className="lg-filter-host" aria-hidden="true" width="0" height="0">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB" x="-15%" y="-15%" width="130%" height="130%">
            <feImage
              href={dispMapUrl}
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="lensMap"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="lensMap"
              scale="14"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div
        ref={cursorRef}
        className={`glass-cursor ${visible ? "is-visible" : ""}`}
        style={{ "--lg-cursor-filter": `url(#${filterId}) blur(0.4px) saturate(165%) brightness(1.06)` }}
        aria-hidden="true"
        data-mode="lens"
        data-interactive="0"
        data-pressed="0"
        data-suppressed="0"
      >
        <span className="glass-cursor__core" />
        <span ref={labelRef} className="glass-cursor__label" />
      </div>
    </>
  );
}
