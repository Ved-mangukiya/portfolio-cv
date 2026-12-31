import { useEffect, useRef } from "react";
import { webScreens } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { mix, span, useScrub } from "../../../stage/scrub";
import "./Monitor.css";

/**
 * An aluminium drafting monitor on two arms.
 * With a graphics chip it lies back on the table and is set upright by scrolling to it: four planes, one layer each.
 * Where the processor draws the page, every tilted pixel is work, so there it is one flat picture that swivels round on
 * its foot until it faces you, and is painted into the wall as soon as it does. Its edges are shapes, taken from the same
 * camera, and both look alike at rest.
 */
export function Monitor({ src, onLoad }) {
  const { lang, tier } = useStage();
  const moves = tier.gpu === "hardware" && !tier.reduceMotion && CSS.supports("animation-timeline: view()");
  const figure = useRef(null);
  const turn = useRef(null);
  useScrub(
    figure,
    (at) => {
      const k = span(at, 0.04, 1);
      turn.current.style.cssText = k === 1 ? "" : `transform: rotateY(${mix(-46, 0, k).toFixed(2)}deg) rotateX(${mix(5, 0, k).toFixed(2)}deg); will-change: transform`;
    },
    { range: (top, height, screen) => (screen - top) / Math.min(screen * 0.8, height * 1.05), weight: 120, on: !moves }
  );
  // Which kind of computer this is turns out a moment after the first picture.
  useEffect(() => {
    if (moves) turn.current.style.cssText = "";
  }, [moves]);
  return (
    <figure ref={figure} className={`monitor${moves ? " monitor--moves" : ""}`}>
      <span className="monitor__cast" aria-hidden="true" />
      <div ref={turn} className="monitor__turn">
        <svg className="monitor__stand" viewBox="0 0 1000 760" aria-hidden="true">
          <defs>
            <linearGradient id="monitor-arm" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#4b4a47" />
              <stop offset="0.2" stopColor="#e8dcc2" />
              <stop offset="0.36" stopColor="#b9b0a0" />
              <stop offset="0.72" stopColor="#56565a" />
              <stop offset="1" stopColor="#1c1f23" />
            </linearGradient>
            <linearGradient id="monitor-plate" x1="0" x2="1" y1="0" y2="0.3">
              <stop offset="0" stopColor="#d9cfbb" />
              <stop offset="0.45" stopColor="#95918a" />
              <stop offset="1" stopColor="#53565b" />
            </linearGradient>
            <radialGradient id="monitor-contact">
              <stop offset="0" stopColor="#04060a" stopOpacity="0.85" />
              <stop offset="0.55" stopColor="#04060a" stopOpacity="0.5" />
              <stop offset="1" stopColor="#04060a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="monitor-edge-top" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fffaec" />
              <stop offset="0.34" stopColor="#e4dac6" />
              <stop offset="0.78" stopColor="#a8a397" />
              <stop offset="1" stopColor="#8b8881" />
            </linearGradient>
            <linearGradient id="monitor-edge-left" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#f3e8d0" />
              <stop offset="0.6" stopColor="#b1a896" />
              <stop offset="1" stopColor="#7f7b73" />
            </linearGradient>
          </defs>
          <ellipse cx="560" cy="732" rx="360" ry="30" fill="url(#monitor-contact)" />
          <path d="M300 690H684L716 736H280Z" fill="url(#monitor-plate)" />
          <path d="M280 736H716V743Q716 746 713 746H283Q280 746 280 743Z" fill="#3a3d42" />
          <path d="M280 736.6H716" stroke="#efe4cc" strokeWidth="1.2" />
          <path d="M392 700L470 700 452 712 384 712Z M596 700L674 700 656 712 588 712Z" fill="#14171b" opacity="0.6" />
          <path d="M376 520H408V704H376ZM580 520H612V704H580Z" fill="#26292d" />
          <rect x="376" y="520" width="32" height="186" fill="url(#monitor-arm)" />
          <rect x="580" y="520" width="32" height="186" fill="url(#monitor-arm)" />
          {!moves && (
            <>
              <path d="M-4.8 -16V640L0 668H12V0Z" fill="url(#monitor-edge-left)" />
              <path d="M-4.8 -16H973.3L1000 1.5V12H1.5Z" fill="url(#monitor-edge-top)" />
            </>
          )}
        </svg>

        <div className="monitor__panel">
          {moves && ["bottom", "left", "top"].map((side) => <span key={side} className={`monitor__side monitor__side--${side}`} aria-hidden="true" />)}
          <div className="monitor__front">
            <div className="monitor__screen">
              <img src={src} width="1600" height="1046" alt={webScreens[0].alt[lang]} loading="lazy" decoding={src.startsWith("blob:") ? "sync" : "async"} onLoad={onLoad} />
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
