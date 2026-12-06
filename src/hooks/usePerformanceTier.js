import { createContext, createElement, useContext, useEffect, useState } from "react";

const readCapabilities = () => {
  if (typeof window === "undefined") {
    return {
      tier: "balanced",
      isTouch: false,
      isMobile: false,
      reduceMotion: false,
      isChromiumDesktop: false,
      enableCursor: false,
      enableFullShaders: false,
    };
  }

  const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;
  const isTouch = !fineHover;
  const ua = navigator.userAgent || "";
  const isChromium = /Chrome|Chromium|Edg/i.test(ua) && !/OPR|SamsungBrowser/i.test(ua);

  return {
    tier: reduceMotion || isMobile ? "balanced" : "high",
    isTouch,
    isMobile,
    reduceMotion,
    isChromiumDesktop: isChromium && fineHover && !isMobile && !reduceMotion,
    enableCursor: fineHover && !isMobile && !reduceMotion,
    enableFullShaders: !reduceMotion && !isMobile && !isTouch,
  };
};

const TierContext = createContext(null);

/**
 * Single root-level capability provider.
 * Ignores mobile URL-bar height-only resizes so scrolling never triggers 45x re-renders.
 */
export function PerformanceTierProvider({ children }) {
  const [caps, setCaps] = useState(readCapabilities);

  useEffect(() => {
    const mqHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastWidth = window.innerWidth;

    const sync = () => {
      const next = readCapabilities();
      setCaps((prev) =>
        prev.isMobile === next.isMobile &&
        prev.isTouch === next.isTouch &&
        prev.reduceMotion === next.reduceMotion &&
        prev.isChromiumDesktop === next.isChromiumDesktop &&
        prev.enableCursor === next.enableCursor &&
        prev.enableFullShaders === next.enableFullShaders
          ? prev
          : next
      );
    };

    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      sync();
    };

    mqHover.addEventListener("change", sync);
    mqMotion.addEventListener("change", sync);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      mqHover.removeEventListener("change", sync);
      mqMotion.removeEventListener("change", sync);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return createElement(TierContext.Provider, { value: caps }, children);
}

export function usePerformanceTier() {
  return useContext(TierContext) || readCapabilities();
}
