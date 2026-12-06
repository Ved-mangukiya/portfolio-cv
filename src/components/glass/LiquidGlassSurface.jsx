import { useEffect, useMemo, useRef, useState } from "react";
import { renderDisplacementMap } from "liquid-glass-web-react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

let opticalSeq = 0;
const dispCache = new Map();

function getQuantizedMap({ w, h, radius, depth, domeDepth, splay, glow, edgeHighlight, specularAngle }) {
  const qw = Math.max(120, Math.round(w / 24) * 24);
  const qh = Math.max(44, Math.round(h / 16) * 16);
  const qr = Math.min(Math.round(Math.min(qw, qh) / 2), Math.round(radius / 2) * 2);
  const key = `${qw}x${qh}-r${qr}-d${depth}-dd${domeDepth}`;
  if (dispCache.has(key)) return dispCache.get(key);

  const mapSize = Math.min(260, Math.max(96, Math.round(Math.max(qw, qh) * 0.65)));
  const scale = mapSize / Math.max(qw, qh);
  const url = renderDisplacementMap({
    size: mapSize,
    halfWidth: Math.max(12, (qw * scale) / 2),
    halfHeight: Math.max(10, (qh * scale) / 2),
    radius: Math.max(6, qr * scale),
    depth,
    domeDepth,
    splay,
    glow,
    glowSpread: 0.48,
    glowExponent: 2,
    edgeHighlight,
    edgeWidth: 0.2,
    edgeExponent: 2.2,
    specularAngle,
  });
  dispCache.set(key, url);
  return url;
}

/**
 * Optical Apple Liquid Glass surface:
 * - Renders convex squircle displacement + chromatic aberration filter via `liquid-glass-web-react`
 *   on desktop high-tier surfaces where iframe compositing is safe.
 * - Tracks pointer coordinates smoothly for angle-dependent 1px Fresnel specular rim lighting.
 */
export function LiquidGlassSurface({
  as: Component = "div",
  variant = "card",
  refract = true,
  iframeSafe = false,
  radius = 22,
  strength = 11,
  chromaticAberration = 2.5,
  className = "",
  style,
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}) {
  const [filterId] = useState(() => `lg-opt-${++opticalSeq}`);
  const hostRef = useRef(null);
  const { tier, isTouch, reduceMotion } = usePerformanceTier();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const canRefract = refract && !iframeSafe && !isTouch && !reduceMotion && tier === "high";

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !canRefract) return undefined;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width >= 40 && rect.height >= 28) {
        setBox((prev) =>
          Math.abs(prev.w - rect.width) > 18 || Math.abs(prev.h - rect.height) > 12
            ? { w: rect.width, h: rect.height }
            : prev
        );
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [canRefract]);

  const dispUrl = useMemo(() => {
    if (!canRefract || box.w < 40 || box.h < 28) return "";
    return getQuantizedMap({
      w: box.w,
      h: box.h,
      radius,
      depth: 0.34,
      domeDepth: 0.08,
      splay: 0.14,
      glow: 0.18,
      edgeHighlight: 0.72,
      specularAngle: -0.68,
    });
  }, [canRefract, box.w, box.h, radius]);

  const handleMove = (e) => {
    const el = hostRef.current;
    if (el && !isTouch && !reduceMotion) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const px = ((e.clientX - rect.left) / rect.width) * 100;
        const py = ((e.clientY - rect.top) / rect.height) * 100;
        el.style.setProperty("--lg-mx", `${px.toFixed(1)}%`);
        el.style.setProperty("--lg-my", `${py.toFixed(1)}%`);
      }
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e) => {
    const el = hostRef.current;
    if (el) {
      el.style.setProperty("--lg-mx", "32%");
      el.style.setProperty("--lg-my", "14%");
    }
    onPointerLeave?.(e);
  };

  const mergedStyle = useMemo(() => {
    if (!dispUrl) return style;
    return {
      ...style,
      "--lg-backdrop-filter": `url(#${filterId}) blur(14px) saturate(185%) brightness(1.04)`,
    };
  }, [dispUrl, filterId, style]);

  return (
    <Component
      ref={hostRef}
      className={`lg-surface lg-surface--${variant} ${dispUrl ? "lg-surface--optical" : ""} ${className}`.trim()}
      style={mergedStyle}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {dispUrl ? (
        <svg className="lg-filter-host" aria-hidden="true" width="0" height="0">
          <defs>
            <filter
              id={filterId}
              colorInterpolationFilters="sRGB"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
            >
              <feImage
                href={dispUrl}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="dispMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={strength + chromaticAberration}
                xChannelSelector="R"
                yChannelSelector="G"
                result="redShift"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={strength}
                xChannelSelector="R"
                yChannelSelector="G"
                result="greenShift"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={Math.max(1, strength - chromaticAberration)}
                xChannelSelector="R"
                yChannelSelector="G"
                result="blueShift"
              />
              <feColorMatrix
                in="redShift"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="rOnly"
              />
              <feColorMatrix
                in="greenShift"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="gOnly"
              />
              <feColorMatrix
                in="blueShift"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="bOnly"
              />
              <feBlend in="rOnly" in2="gOnly" mode="screen" result="rg" />
              <feBlend in="rg" in2="bOnly" mode="screen" result="dispersed" />
            </filter>
          </defs>
        </svg>
      ) : null}
      {children}
    </Component>
  );
}
