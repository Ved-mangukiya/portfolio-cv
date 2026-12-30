/** Figures written by hand with a china marker, one stroke font for the whole wall. */
const STROKES = {
  0: "M6.2 1.3C2.9 1 1 4.7 1.1 8.6c.1 3.7 1.7 6.3 4 6.2 2.7-.1 4.1-3.4 4-7C9 4.3 7.7 1.6 5 1.9",
  1: "M2.4 4.2C3.9 3.3 5 2.2 5.7 1 5.5 5.6 5.4 10.2 5.2 15",
  2: "M1.4 4.3C1.8 2.1 3.4 1 5.3 1.1c2.2.1 3.5 1.6 3.2 3.7C8 8 3.6 11.3 1.2 14.4c2.6-.6 5.3-.5 8.2-.2",
  3: "M1.6 2.4C3.4 1 7.6.8 8 3.5c.3 2.4-2.2 3.6-4.2 3.7 2.6-.1 5.2 1.2 5 4-.2 3.2-4.6 4.4-7.6 2.8",
  4: "M6 1.1C4.6 4.6 3 7.5 1 10.3c2.8.2 5.6.1 8.5-.2M7 6.6c-.2 2.9-.3 5.6-.3 8.4",
  5: "M8.6 1.3C6.6 1.6 4.6 1.6 2.7 1.5 2.3 3.3 2 5.1 1.8 6.9 4 5.7 8.4 6.1 8.6 9.9c.2 4-4.2 5.7-7.4 4.1",
  6: "M7.6 1.1C4.4 2.7 1.6 6 1.4 10c-.1 3 1.6 4.9 4 4.8 2.3-.1 3.8-1.8 3.7-3.9C9 8.8 7.4 7.5 5.4 7.6 3.6 7.7 2 8.9 1.5 10.5",
  7: "M1.2 1.9c2.6.3 5.2.2 7.8-.2C7 5.6 5 10 3.8 15M2.9 8.2c1.8.1 3.6 0 5.2-.3",
  8: "M7.9 3.2C7.1 1.1 3 .7 2.4 3.3c-.6 2.8 5.8 4 6.2 7.5.3 3-2.4 4.1-4.2 4C2.2 14.7.9 13 1.4 10.8 2.2 8 7.4 6.7 8 4",
  9: "M8.4 4.5C7.8 2.1 6.4 1 4.6 1.1 2.4 1.3 1.1 3.1 1.3 5c.2 2 1.6 3.2 3.4 3.1C6.8 8 8.2 6.3 8.4 4.3c.2 4-.6 7.4-2.2 10.7",
};

export function PencilNumber({ value, className }) {
  const digits = String(value).split("");
  return (
    <svg className={className} viewBox={`-1 -1 ${digits.length * 10.5 + 1.5} 18`} width={digits.length * 10.5 + 1.5} height="18" aria-hidden="true">
      {digits.map((d, i) => (
        <path key={i} d={STROKES[d]} transform={`translate(${i * 10.4} ${i % 2 ? 0.8 : 0}) rotate(${i % 2 ? 3 : -2} 5 8)`} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
