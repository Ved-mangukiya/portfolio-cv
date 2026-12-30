import { useId, useMemo, useState } from "react";
import { useStage } from "../../stage/StageContext";
import { frameworkLayer } from "../../utils/frameworkLayers";
import { placeLabels, POINT } from "./labels";
import "./FrameworkOverlay.css";

/** How much the artwork has to dim before brass hairlines read on it: more for a white brochure than for a black poster. */
function dimFor(tone = "#808080") {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(tone.slice(i, i + 2), 16) / 255);
  return 0.3 + 0.3 * (0.2126 * r + 0.7152 * g + 0.0722 * b);
}

const place = { line: ({ x1, y1, x2, y2 }) => ({ x1, y1, x2, y2 }), rect: ({ x, y, w, h }) => ({ x, y, width: w, height: h }), circle: ({ cx, cy, r }) => ({ cx, cy, r }), path: ({ d }) => ({ d }) };

/**
 * One layer of a design's framework, drawn over the artwork. Coordinates are artwork px; `unit` is how many of
 * them make one screen px, so lines, points and labels keep their size however large the artwork is shown.
 * Sizes read it from the CSS variable --u, so a zoom can change it without rendering again.
 *
 *   step   number of the eye-flow stop to light up
 */
function FrameworkDrawing({ framework, size: [w, h], layer, unit, step }) {
  const { lang } = useStage();
  const id = useId();
  const { shapes, labels } = useMemo(() => {
    const list = frameworkLayer(layer, framework, w, h, lang);
    return { shapes: list, labels: placeLabels(list, w, h, unit) };
  }, [layer, framework, w, h, unit, lang]);

  const drawn = shapes.filter((s) => s.k in place);
  const nodes = shapes.filter((s) => s.k === "node");
  const stop = framework.eyeFlow?.find((s) => s.step === step);
  if (stop && layer !== "flow") nodes.push({ x: (stop.x / 100) * w, y: (stop.y / 100) * h, n: stop.step });
  // Everything is on the paper after 0.65s, however many lines there are.
  const wait = (i, n) => ({ "--d": `${Math.round((i / Math.max(1, n)) * 260)}ms` });

  const line = (s, i, casing) => {
    const Tag = s.k;
    const flow = layer === "flow" && s.k === "path";
    return (
      <Tag
        key={i}
        {...place[s.k](s)}
        pathLength={s.dash ? undefined : 1}
        className={casing ? "fw__casing" : `fw__line fw__line--${s.tone}`}
        data-dash={s.dash || undefined}
        data-fill={s.fill || undefined}
        mask={flow ? `url(#${id}m)` : undefined}
        style={{ ...wait(i, drawn.length), "--w": s.weight || 1 }}
      />
    );
  };

  return (
    <svg className="fw" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <g key={layer}>
        {layer === "flow" && (
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            {drawn.map((s, i) => s.k === "path" && <path key={i} d={s.d} pathLength="1" className="fw__reveal" />)}
          </mask>
        )}
        {drawn.map((s, i) => !s.fill && line(s, i, true))}
        {drawn.map((s, i) => line(s, i))}
        {nodes.map((s) => (
          <g key={s.n ?? "focal"} className="fw__node" data-lit={(s.n && s.n === step) || undefined} style={{ transform: `translate(${s.x}px, ${s.y}px) scale(var(--u))` }}>
            <circle r={POINT} />
            {s.n ? (
              <text y="4.6" textAnchor="middle">
                {s.n}
              </text>
            ) : (
              <circle r="2.6" className="fw__dot" />
            )}
          </g>
        ))}
        {labels.map((l) => (
          <g key={`${l.text}${Math.round(l.x)}`} className="fw__label" data-tone={l.tone} data-data={l.data || undefined} data-plain={l.plain || undefined} data-lit={(l.step && l.step === step) || undefined} style={{ transform: `translate(${l.x * unit}px, ${l.y * unit}px) scale(var(--u))` }}>
            {!l.plain && <rect width={l.w} height={l.h} />}
            <text x={l.w / 2} y="14.8" textAnchor="middle">
              {l.text}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * Tracing paper that comes down over a print, with one layer drawn on it. It stays mounted; `on` lowers and lifts it.
 *
 *   live   the parent keeps --u up to date itself (the zoom does, on every frame)
 */
export default function FrameworkOverlay({ on, post, live, ...drawing }) {
  const [kept, setKept] = useState(on);
  if (on && !kept) setKept(true);
  return (
    <span className="tracing" data-on={on || undefined} style={{ "--dim": dimFor(post.tone), "--u": live ? undefined : drawing.unit }} aria-hidden="true">
      <span className="tracing__paper" onTransitionEnd={(e) => !on && e.target === e.currentTarget && setKept(false)}>
        {kept && <FrameworkDrawing key={post.id} framework={post.framework} {...drawing} />}
      </span>
    </span>
  );
}
