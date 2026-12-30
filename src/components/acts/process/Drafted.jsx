import { TWO, viewBox } from "./shapes";

/**
 * 2. The same kind of drawing, constructed. Font units, 14 modules of 50 on the centre axis.
 * R 230 and R 88 are the circles that touch the bowl at its widest point; 36° is the slope of the spine
 * where it crosses the axis.
 */
const AXIS = 334;
const steps = Array.from({ length: 15 }, (_, i) => i * 50);
const corners = [[49, 700], [619, 700], [619, 531], [318, 531], [230, 255], [52, 255]];
const smooth = [[346, 0], [611, 207], [51, 233], [327, 141], [413, 214], [230, 235], [334, 323], [49, 652]];
const handles = [
  [346, 0, 148, 0], [346, 0, 508.7, 0],
  [611, 207, 611, 81.7], [611, 207, 611, 299],
  [51, 233, 51, 91],
  [327, 141, 265, 141], [327, 141, 389, 141],
  [413, 214, 413, 176], [413, 214, 413, 256.7],
  [230, 235, 230, 181],
  [334, 323, 288, 355.9], [334, 323, 380.7, 289.7],
];

/** A dimension: a line between two ticks, and what it measures. */
function Dim({ from, to, at, vertical, text, minor }) {
  const mid = (from + to) / 2;
  const tick = (x, y) => `M${x - 7} ${y + 7}l14 -14`;
  return (
    <g className={`draft__dim draft__dim--${vertical ? "v" : "h"}${minor ? " draft__dim--minor" : ""}`}>
      <path d={vertical ? `M${at} ${from}V${to}${tick(at, from)}${tick(at, to)}` : `M${from} ${at}H${to}${tick(from, at)}${tick(to, at)}`} />
      <text x={vertical ? at : mid} y={vertical ? mid : at} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );
}

export function Drafted() {
  return (
    <svg className="numeral__svg draft" viewBox={viewBox}>
      <defs>
        <pattern id="draft-hatch" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V11" className="draft__hatch" />
        </pattern>
      </defs>
      <g data-cut style={{ "--cut": 0 }}>
        <path className="draft__grid" d={steps.map((s) => `M${AXIS - 350 + s} 0V700M${AXIS - 350} ${s}H${AXIS + 350}`).join("")} />
        {/* One path for each long line: together they would cost the whole area between them. */}
        <path className="draft__line" d="M-1200 0H2800" />
        <path className="draft__line" d="M-1200 700H2800" />
      </g>
      <g data-cut style={{ "--cut": 1 }}>
        <path className="draft__axis" d={`M${AXIS} -400V1200`} />
        <path className="draft__axis" d="M-1200 207H2800" />
        <path className="draft__line" d="M-26 581.3L740 31.8" />
        <circle className="draft__circle" cx="381" cy="207" r="230" />
        <circle className="draft__circle" cx="325" cy="214" r="88" />
      </g>
      <path data-cut style={{ "--cut": 2 }} className="draft__glyph" d={TWO} fill="url(#draft-hatch)" />
      <g data-cut style={{ "--cut": 3 }}>
        {handles.map((h) => (
          <g key={h.join()}>
            <path className="draft__handle" d={`M${h[0]} ${h[1]}L${h[2]} ${h[3]}`} />
            <circle className="draft__off" cx={h[2]} cy={h[3]} r="3" />
          </g>
        ))}
        {corners.map(([x, y]) => (
          <rect key={`${x} ${y}`} className="draft__node" x={x - 4.5} y={y - 4.5} width="9" height="9" />
        ))}
        {smooth.map(([x, y]) => (
          <circle key={`${x} ${y}`} className="draft__node" cx={x} cy={y} r="4.8" />
        ))}
      </g>
      <g data-cut style={{ "--cut": 4 }}>
        <Dim vertical from={0} to={700} at={708} text="700" />
        <Dim vertical from={531} to={700} at={646} text="169" />
        <Dim from={413} to={611} at={236} text="198" />
        <Dim from={52} to={230} at={282} text="178" minor />
        <Dim from={49} to={619} at={742} text="570" />
        <g className="draft__dim">
          <path d="M381 207L528.8 30.8" />
          <text x="541" y="20">R 230</text>
          <path d="M325 214L262.8 151.8" />
          <text x="322" y="243" textAnchor="middle">R 88</text>
          <path d="M234 323H334M234 323A100 100 0 0 0 252.7 381.3" />
          <text x="224" y="360" textAnchor="end">36°</text>
        </g>
      </g>
    </svg>
  );
}
