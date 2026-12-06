import { useEffect, useState } from "react";

const readCapabilities = () => {
  if (typeof window === "undefined") {
    return {
      tier: "balanced",
      isTouch: false,
      isMobile: false,
      reduceMotion: false,
      dpr: [1, 1.5],
      enableCursor: false,
      enableFullShaders: true,
      enable3D: true,
    };
  }

  const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;
  const isTouch = !fineHover;
  const tier = reduceMotion || isMobile ? "balanced" : "high";

  return {
    tier,
    isTouch,
    isMobile,
    reduceMotion,
    dpr: reduceMotion ? 1 : tier === "high" ? [1, 1.75] : [1, 1.35],
    enableCursor: fineHover && !isMobile && !reduceMotion,
    enableFullShaders: !reduceMotion,
    enable3D: !reduceMotion,
  };
};

export function usePerformanceTier() {
  const [caps, setCaps] = useState(readCapabilities);

  useEffect(() => {
    const mqHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => setCaps(readCapabilities());
    mqHover.addEventListener("change", update);
    mqMotion.addEventListener("change", update);
    window.addEventListener("resize", update, { passive: true });

    return () => {
      mqHover.removeEventListener("change", update);
      mqMotion.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return caps;
}
