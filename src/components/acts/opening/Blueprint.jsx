import { useEffect, useState } from "react";
import { WordDrawing } from "./Word";
import { lensDrawing } from "./lensDrawing";
import { lettering } from "./lettering";

const n = (v, digits = 0) => v.toFixed(digits);

function luminance(css) {
  const [r, g, b] = css.match(/[\d.]+/g).map(Number).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Reads the opening as it is laid out right now. Every number on the drawing comes from here. */
function survey(act) {
  const box = act.getBoundingClientRect();
  const rel = (sel) => {
    const el = act.querySelector(`.opening__measure ${sel}`);
    const r = el.getBoundingClientRect();
    return { el, x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height, r: r.right - box.left, b: r.bottom - box.top };
  };
  const text = rel('[data-measure="text"]');
  const style = getComputedStyle(text.el);
  const range = document.createRange();
  range.selectNodeContents(text.el);
  // How many characters fit a full line: the last one is short and would pull an average down.
  const lines = new Map();
  for (const { top, width } of range.getClientRects()) lines.set(Math.round(top), (lines.get(Math.round(top)) || 0) + width);
  const widths = [...lines.values()];
  const full = (text.el.textContent.length * Math.max(...widths)) / widths.reduce((sum, w) => sum + w, 0);
  const [ink, ground] = [style.color, getComputedStyle(act).backgroundColor].map(luminance);
  return {
    w: box.width,
    h: box.height,
    ved: rel(".word--ved"),
    long: rel(".word--mangukiya"),
    lens: rel(".opening__lens"),
    text: { ...text, size: parseFloat(style.fontSize), leading: parseFloat(style.lineHeight), chars: Math.round(full) },
    button: rel('[data-measure="button"]'),
    contrast: (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05),
    screen: [innerWidth, innerHeight],
  };
}

/** A dimension line with ticks at both ends and its length in the middle. */
function Span({ x1, x2, y, label }) {
  const mid = (x1 + x2) / 2;
  const half = label.length * 3.9 + 8;
  return (
    <g>
      <path d={`M${x1} ${y - 5}v10M${x2} ${y - 5}v10M${x1} ${y}H${mid - half}M${mid + half} ${y}H${x2}`} />
      <text x={mid} y={y + 4} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function Rise({ x, y1, y2, label, side = 1 }) {
  return (
    <g>
      <path d={`M${x - 5} ${y1}h10M${x - 5} ${y2}h10M${x} ${y1}V${y2}`} />
      <text x={x + 10 * side} y={(y1 + y2) / 2 + 4} textAnchor={side > 0 ? "start" : "end"}>
        {label}
      </text>
    </g>
  );
}

export function Blueprint({ act }) {
  const [s, setSurvey] = useState(null);

  useEffect(() => {
    const el = act.current;
    // Hidden while the CV prints: nothing to measure, and a width of zero would be divided by.
    const read = () => el.offsetWidth && setSurvey(survey(el));
    const ro = new ResizeObserver(read);
    ro.observe(el);
    ro.observe(el.querySelector('[data-measure="text"]'));
    document.fonts?.ready.then(read);
    return () => ro.disconnect();
  }, [act]);

  const wide = s && s.w >= 900;
  return (
    <div className="blueprint" data-torch-window aria-hidden="true">
      <div className="blueprint__sheet" style={s && { width: s.w, height: s.h }}>
        {s && (
          <>
            {["ved", "mangukiya"].map((word) => {
              const at = word === "ved" ? s.ved : s.long;
              return (
                <div key={word} className="blueprint__word" style={{ left: at.x, top: at.y, width: at.w, height: at.h }}>
                  <WordDrawing word={word} unit={lettering[word].width / at.w} />
                </div>
              );
            })}
            <svg className="blueprint__lines" width={s.w} height={s.h}>
              <g className="blueprint__guide">
                <path d={[s.ved.y, s.ved.b, s.long.y, s.long.b].map((y) => `M0 ${y}H${s.w}`).join("")} />
                <path d={`M${s.long.x} 0V${s.h}M${s.long.r} 0V${s.h}`} />
              </g>
              <LensDrawing x={s.lens.x} y={s.lens.y} size={s.lens.w} labels={wide} />
              <g className="blueprint__mark">
                <path className="blueprint__golden" d={`M${s.ved.r} 0V${s.h}`} />
                <Span x1={s.long.x} x2={s.long.r} y={s.long.b + 18} label={`${n(s.long.w)} px`} />
                {wide && <Span x1={s.ved.x} x2={s.ved.r} y={s.ved.y - 16} label={`${n(s.ved.w)} px = ${n(s.long.w)} ÷ ${n(s.long.w / s.ved.w, 3)}`} />}
                <Rise x={s.ved.x + s.ved.w * 0.405} y1={s.ved.y} y2={s.ved.b} label={wide ? `${n(s.ved.h, 1)} px, width 125` : n(s.ved.h, 1)} side={-1} />
                <Rise x={s.long.x + s.long.w * 0.632} y1={s.long.y} y2={s.long.b} label={wide ? `${n(s.long.h, 1)} px, width 62` : n(s.long.h, 1)} />
                <path d={`M${s.text.x - 10} ${s.text.y - 8}h${s.text.w + 20}v${s.text.h + 16}h${-s.text.w - 20}z`} />
                <text x={s.text.x - 10} y={s.text.b + 26}>
                  {`${n(s.text.size, 1)}/${n(s.text.leading)} px, ${s.text.chars} characters in a full line, contrast ${n(s.contrast, 1)}:1`}
                </text>
                <path d={`M${s.button.x - 6} ${s.button.y - 6}h${s.button.w + 12}v${s.button.h + 12}h${-s.button.w - 12}z`} />
                <text x={s.button.x - 6} y={s.button.y - 14}>{`${n(s.button.w)} × ${n(s.button.h)} px`}</text>
                <text x={s.long.r} y={s.h - 14} textAnchor="end">{`${s.screen[0]} × ${s.screen[1]}`}</text>
              </g>
            </svg>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * The lens as its maker drew it, right under the photograph: every ring, the barrel that the dark hides,
 * and the nine blades of the iris. tools/lens-drawing.mjs works it out from the 3D model.
 */
function LensDrawing({ x, y, size, labels }) {
  const { rings, grip, barrel, hidden, blades, axis, open, centre, focal, opening, turned } = lensDrawing;
  const k = size / 1000;
  const room = k / 0.54;
  const [cx, cy] = [x + centre[0] * k, y + centre[1] * k];
  return (
    <g className="blueprint__lens">
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <path d={rings + grip + barrel} />
        <path className="blueprint__hidden" d={hidden} />
        <path className="blueprint__blades" d={blades} />
        <path className="blueprint__blades" d={open} />
        <path className="blueprint__golden" d={axis} />
      </g>
      {labels && (
        <>
          <text x={cx + 20} y={cy - 34 * room} textAnchor="middle">{`⌀ ${n(opening, 1)} mm`}</text>
          <text x={cx - 12} y={cy + 46 * room} textAnchor="middle">{`${n(focal)} ÷ ${n(opening, 1)}`}</text>
          <text x={cx - 12} y={cy + 46 * room + 16} textAnchor="middle">
            = f/1.4
          </text>
          <text x={x + 925 * k} y={y + 372 * k} textAnchor="end">{`axis, turned ${turned}°`}</text>
        </>
      )}
    </g>
  );
}
