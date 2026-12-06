import { useEffect, useMemo, useRef, useState } from "react";
import { renderDisplacementMap } from "liquid-glass-web-react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

let opticalSeq = 0;
const dispCache = new Map();

function getQuantizedMap({ w, h, radius, depth, domeDepth, splay, glow, edgeHighlight, specularAngle }) {
  const qw = Math.max(88, Math.round(w / 24) * 24);
  const qh = Math.max(32, Math.round(h / 16) * 16);
  const qr = Math.min(Math.round(Math.min(qw, qh) / 2), Math.round(radius / 4) * 4);
  const key = `${qw}x${qh}-r${qr}-d${depth}`;
  if (dispCache.has(key)) return dispCache.get(key);

  const mapSize = Math.min(160, Math.max(72, Math.round(Math.max(qw, qh) * 0.5)));
  const scale = mapSize / Math.max(qw, qh);
  const url = renderDisplacementMap({
    size: mapSize,
    halfWidth: Math.max(10, (qw * scale) / 2),
    halfHeight: Math.max(8, (qh * scale) / 2),
    radius: Math.max(6, qr * scale),
    depth,
    domeDepth,
    splay,
    glow,
    glowSpread: 0.45,
    glowExponent: 2,
    edgeHighlight,
    edgeWidth: 0.22,
    edgeExponent: 2.2,
    specularAngle,
  });
  dispCache.set(key, url);
  return url;
}

/**
 * Adaptive Optical Apple Liquid Glass Surface:
 * - Cards/Panels run 120fps pure CSS warm vellum optical glass + multi-layer Fresnel bevels + pointer/scroll specular glare.
 * - True SVG `<feDisplacementMap>` edge bending is gated strictly to `isChromiumDesktop && refract`
 *   on small focal badges/pills so Safari/Firefox never lose blur and mobile stays 100% lag-free.
 */
export function LiquidGlassSurface({
  as: Component = "div",
  variant = "card",
  refract = false,
  iframeSafe = false,
  radius = 22,
  strength = 10,
  className = "",
  style,
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}) {
  const [filterId] = useState(() => `lg-opt-${++opticalSeq}`);
  const hostRef = useRef(null);
  const rectRef = useRef(null);
  const { isTouch, reduceMotion, isChromiumDesktop } = usePerformanceTier();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const canRefract = refract && !iframeSafe && isChromiumDesktop;

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !canRefract) return undefined;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width >= 36 && rect.height >= 24) {
        setBox((prev) =>
          Math.abs(prev.w - rect.width) > 20 || Math.abs(prev.h - rect.height) > 16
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
    if (!canRefract || box.w < 36 || box.h < 24) return "";
    return getQuantizedMap({
      w: box.w,
      h: box.h,
      radius,
      depth: 0.36,
      domeDepth: 0.1,
      splay: 0.16,
      glow: 0.24,
      edgeHighlight: 0.78,
      specularAngle: -0.68,
    });
  }, [canRefract, box.w, box.h, radius]);

  const handleEnter = (e) => {
    const el = hostRef.current;
    if (el && !isTouch && !reduceMotion) {
      rectRef.current = el.getBoundingClientRect();
    }
    rest.onPointerEnter?.(e);
  };

  const handleMove = (e) => {
    const el = hostRef.current;
    if (el && !isTouch && !reduceMotion) {
      const rect = rectRef.current || el.getBoundingClientRect();
      rectRef.current = rect;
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
    rectRef.current = null;
    const el = hostRef.current;
    if (el) {
      el.style.setProperty("--lg-mx", "28%");
      el.style.setProperty("--lg-my", "14%");
    }
    onPointerLeave?.(e);
  };

  const mergedStyle = useMemo(() => {
    if (!dispUrl) return style;
    return {
      ...style,
      "--lg-backdrop-filter": `url(#${filterId}) blur(10px) saturate(165%) brightness(1.03)`,
    };
  }, [dispUrl, filterId, style]);

  return (
    <Component
      ref={hostRef}
      className={`lg-surface lg-surface--${variant} ${dispUrl ? "lg-surface--optical" : ""} ${className}`.trim()}
      style={mergedStyle}
      onPointerEnter={handleEnter}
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
                scale={strength}
                xChannelSelector="R"
                yChannelSelector="G"
                result="bent"
              />
              <feColorMatrix in="bent" type="saturate" values="1.15" />
            </filter>
          </defs>
        </svg>
      ) : null}
      {children}
    </Component>
  );
}
