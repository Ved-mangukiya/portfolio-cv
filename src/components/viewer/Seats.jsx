/** Two blocks of empty seats seen from the back row, with an aisle between them. The screen lights only their edges. */
const BACK = "M5 130V40C5 14 17 5 48 4s45 9 45 36v90";

function Row({ count, pitch, size, y, glow, side }) {
  return Array.from({ length: count }, (_, i) => {
    const x = side < 0 ? 760 - (i + 1) * pitch : i * pitch;
    // The further from the screen, the less light reaches the edge of the seat.
    const light = glow * Math.max(0.06, 1 - i * 0.17);
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${size})`}>
        <path d={`${BACK}z`} fill="#070605" />
        <path d={BACK} fill="none" stroke="#e3ab62" strokeWidth={1.5 / size} strokeOpacity={light} />
        <path d="M14 46c0-20 9-28 34-29s36 8 36 28" fill="none" stroke="#e3ab62" strokeWidth={0.8 / size} strokeOpacity={light * 0.28} />
      </g>
    );
  });
}

export default function Seats() {
  return [-1, 1].map((side) => (
    <svg key={side} className="seats" data-side={side < 0 ? "left" : "right"} viewBox="0 0 760 210" aria-hidden="true">
      <Row side={side} count={11} pitch={70} size={0.68} y={14} glow={0.42} />
      <Row side={side} count={9} pitch={92} size={0.92} y={62} glow={0.7} />
      <Row side={side} count={7} pitch={122} size={1.24} y={122} glow={1} />
    </svg>
  ));
}
