import { useEffect, useRef } from "react";
import { ACTS } from "../../stage/StageContext";
import { clamp, noiseField, pixelRatio, rgb, seeded, smooth, whenIdle } from "./craft";
import "./SceneCurtain.css";

const BLADES = 9;

/** Turned towards the lamp (top left) or away from it, -1 to 1. */
const facing = (degrees) => Math.cos(((degrees + 135) * Math.PI) / 180);

function Iris({ children, vars, tone }) {
  const turns = Array.from({ length: BLADES }, (_, i) => (i * 360) / BLADES);
  return (
    <div className="scurtain scurtain--iris" data-tone={tone} style={vars}>
      <div className="scurtain__frame">
        {children && (
          <div className="scurtain__line">
            <div>{children}</div>
          </div>
        )}
        <i className="scurtain__dusk" aria-hidden="true" />
        <div className="scurtain__iris" aria-hidden="true">
          {turns.map((a) => (
            <i key={a} className="scurtain__blade" style={{ "--a": `${a}deg`, "--tone": `color-mix(in srgb, var(--to), #fff ${(3.4 + 3 * facing(a)).toFixed(1)}%)` }} />
          ))}
          {turns.map((a) => (
            <i key={a} className="scurtain__cast" style={{ "--a": `${a}deg`, "--cast": (0.16 + 0.34 * clamp(facing(a - 10))).toFixed(2) }} />
          ))}
          {turns.map((a) => (
            <i key={a} className="scurtain__glint" style={{ "--a": `${a}deg`, "--catch": (0.09 + 0.3 * clamp(facing(a + 10))).toFixed(2) }} />
          ))}
          <i className="scurtain__shut" />
        </div>
      </div>
    </div>
  );
}

/**
 * The edge a sheet of handmade paper has where the pulp ran out under the frame of the mould: nearly straight,
 * thinning to loose fibres. Painted when the width changes, never while scrolling.
 */
function Deckle({ seed }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    let last = 0;
    function* paint(width) {
      const H = 36;
      const dpr = pixelRatio();
      const w = Math.round(width * dpr);
      const h = Math.round(H * dpr);
      const [r, g, b] = rgb(getComputedStyle(canvas.parentElement).color);
      const rand = seeded(seed);
      const line = noiseField(rand, 256, 4);
      const pulp = noiseField(rand, 509, 64);
      const img = new ImageData(w, h);
      for (let k = 0; k < w; k += 1) {
        yield;
        const x = k / dpr;
        const edge = 14 + (line(x / 130, 0) - 0.5) * 7 + (line(x / 31, 1) - 0.5) * 4.4 + (line(x / 9, 2) - 0.5) * 2.6;
        for (let j = Math.max(0, Math.floor((edge - 8) * dpr)); j < h; j += 1) {
          const i = (j * w + k) * 4;
          const y = j / dpr;
          const depth = y - edge;
          let paper = 1;
          let lift = 1;
          if (depth < 12) {
            // Clots of pulp and single fibres: the paper gets thin in patches before it ends.
            const clot = pulp(x * 0.55 + y * 0.12, y * 0.34) * 0.62 + pulp(x * 1.3 - y * 0.5 + 200, y * 0.8 + 9) * 0.38;
            paper = smooth(-2.4, 5.2, depth + (clot - 0.5) * 9.5) ** 0.85;
          }
          if (depth < 24) lift += 0.045 * Math.exp(-(((depth - 4) / 3) ** 2)) - 0.03 * Math.exp(-(((depth - 11) / 5) ** 2)) * smooth(H - 1, H - 10, y);
          const alpha = paper + 0.17 * smooth(-7, 1, depth) * (1 - paper);
          const tint = (lift * paper) / (alpha || 1);
          img.data[i] = r * tint;
          img.data[i + 1] = g * tint;
          img.data[i + 2] = b * tint;
          img.data[i + 3] = alpha * 255;
        }
      }
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").putImageData(img, 0, 0);
    }
    let callOff = () => {};
    const ro = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (!width || width === last) return;
      last = width;
      callOff();
      callOff = whenIdle(() => paint(width));
    });
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      callOff();
    };
  }, [seed]);
  return <canvas ref={ref} width="1" height="1" />;
}

/**
 * One small house lamp for every act of the film. They go out from the two sides inwards, and the one in the middle,
 * which hangs lowest, stays on: it is the light of the last act.
 */
function HouseLights() {
  const middle = (ACTS.length - 1) / 2;
  return (
    <div className="scurtain__lamps">
      <span className="scurtain__room" />
      {ACTS.map(({ id }, i) => (
        <i
          key={id}
          style={{ "--turn": i < middle ? i * 2 : (ACTS.length - 1 - i) * 2 + 1, "--cord": `${[42, 63, 36, 86, 50, 31, 57][i % 7]}%` }}
          data-stays={i === middle || undefined}
        >
          <b />
          <u />
        </i>
      ))}
    </div>
  );
}

/**
 * Sits between two acts and carries one ground into the next.
 *
 *   kind      "iris"    a nine-bladed diaphragm closes over the light ground; `children` is the last thing it shuts on
 *             "sheet"   a sheet of paper slides up over the dark
 *             "dimmer"  the house lights go out, one for each act, and the last one stays on
 *   from, to  the grounds of the act above and the act below, any CSS colour
 *   tone      "paper" | "dark", for the text on the iris
 *
 * Everything that moves is a transform or an opacity on a scroll timeline.
 */
export function SceneCurtain({ kind = "sheet", from = "var(--charcoal)", to = "var(--linen)", tone = "paper", children }) {
  const vars = { "--from": from, "--to": to, "--bg": from };
  if (kind === "iris") {
    return (
      <Iris vars={vars} tone={tone}>
        {children}
      </Iris>
    );
  }
  if (kind === "dimmer") {
    return (
      <div aria-hidden="true" className="scurtain scurtain--dimmer" style={vars}>
        <HouseLights />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="scurtain scurtain--sheet" style={vars}>
      <div className="scurtain__paper scurtain__paper--far">
        <Deckle seed={2} />
      </div>
      <div className="scurtain__paper scurtain__paper--under">
        <Deckle seed={4} />
      </div>
      <div className="scurtain__paper">
        <Deckle seed={9} />
      </div>
    </div>
  );
}
