import { useStage } from "../../../stage/StageContext";
import "./PencilNote.css";

/**
 * A line of pencil handwriting. Each letter is a single stroke on a grid where the baseline is 0,
 * small letters are 5 high and tall ones 10. Repeats are nudged so no two look stamped.
 */
const HAND = {
  w: [6.6, "M.1-4.8C.4-3 .9-.9 1.6-.1 2.3-1.2 2.8-3 3.1-4.3 3.5-2.6 4-.9 4.7-.1 5.5-1.3 6.1-3.2 6.4-5.1"],
  o: [5, "M3.1-4.9C1.2-5.2 0-3.6.1-2 .2-.5 1.5.2 2.8-.1 4.4-.5 5-2.2 4.6-3.5 4.3-4.6 3.3-5.1 2.4-4.7"],
  r: [3.5, "M.3-5C.6-3.4.4-1.6.5 0M.6-2.7C1-4 2-5.1 3.4-4.7"],
  k: [4.4, "M.6-10.2C.4-6.6.3-3.2.4.1M3.8-5.1C2.7-3.9 1.7-3.1.6-2.6 1.9-2.3 3.1-1 4.3.1"],
  i: [1.3, "M.4-4.8C.6-3.2.4-1.6.6 0M.7-7.4L.9-7.1"],
  n: [4.5, "M.4-4.9C.7-3.2.5-1.6.5 0M.6-2.9C1.2-4.4 2.4-5.3 3.4-4.6 4.3-4 3.9-1.6 4.3 0"],
  g: [4.8, "M4.2-4.1C3.4-5.3 1.6-5.2.7-3.8-.2-2.4.3-.4 1.8-.1 3 .1 3.9-1.2 4.2-3L4.4-4.9C4.4-2 4.7 1 4 2.7 3.3 4.5 1.4 4.5.2 3.3"],
  a: [5, "M4.1-4.2C3.2-5.3 1.5-5.1.7-3.7-.2-2.2.4-.3 1.7-.1 3 .1 3.9-1.4 4.2-3.2L4.4-4.9C4.2-3.2 4.2-.9 5 0"],
  d: [5, "M4.1-3.9C3.2-5.2 1.5-5 .7-3.6-.1-2.1.4-.3 1.7-.1 3 0 3.9-1.6 4.2-3.6 4.4-5.8 4.6-8 4.6-10.1 4.4-6.4 4.3-2.4 4.9 0"],
  s: [3.7, "M3.5-4.4C2.6-5.3 1-5 .8-3.9.6-2.7 3.4-2.7 3.3-1.3 3.2.1 1.2.3 0-.6"],
  t: [3.7, "M1.7-8.3C1.5-5.4 1.2-2.4 1.6-.9 1.9.2 2.9.1 3.7-.5M0-5.1C1.1-5.2 2.4-5.4 3.6-5.5"],
  u: [4.8, "M.4-4.9C.3-3 .3-1 1.4-.2 2.7.5 3.7-1.4 4-3.2L4.2-5C4-3.2 4-1.2 4.8 0"],
  y: [4.6, "M.3-4.9C.4-3.2.6-1.4 1.8-1 3-.8 3.8-2.4 4.2-4.9 4.1-2.4 4.2.8 3.5 2.7 2.8 4.4 1.2 4.3.1 3.3"],
  b: [4.9, "M.6-10.1C.4-6.6.3-3 .5-.2M.5-2.6C1-4.4 2.6-5.3 3.8-4.3 5-3.2 4.4-.6 2.7-.1 1.7.2.9-.3.5-1.1"],
  e: [4.4, "M.5-2.5C2-2.6 3.9-3.2 3.8-4.3 3.6-5.3 1.6-5.1.7-3.5-.1-1.9.6-.1 2.2 0 3.2 0 3.9-.5 4.5-1.1"],
  ",": [1.6, "M.9-.5C1.1.3.8 1.3.1 1.9"],
};
const GAP = 1.35;
const SPACE = 4.6;

function write(text) {
  let x = 1;
  const strokes = [...text].flatMap((char, i) => {
    if (char === " ") {
      x += SPACE;
      return [];
    }
    const [width, d] = HAND[char];
    const lift = Math.sin(i * 2.3) * 0.28;
    const turn = Math.sin(i * 1.7 + 1) * 1.7;
    const size = 1 + Math.sin(i * 3.1) * 0.035;
    const at = `translate(${x.toFixed(2)} ${lift.toFixed(2)}) rotate(${turn.toFixed(2)}) scale(${size.toFixed(3)})`;
    x += width + GAP;
    return [<path key={i} d={d} transform={at} />];
  });
  return { strokes, width: x + 1 };
}

const english = "working and studying, side by side";
const drawn = write(english);

export function PencilNote({ className = "" }) {
  const { lang } = useStage();
  if (lang === "gu") return <span className={`parallel-note parallel-note--gu ${className}`}>કામ અને ભણવાનું, સાથે સાથે</span>;
  return (
    <span className={`parallel-note ${className}`}>
      <span className="sr-only">{english}</span>
      <svg viewBox={`0 -11 ${drawn.width.toFixed(1)} 17`} aria-hidden="true">
        {drawn.strokes}
      </svg>
    </span>
  );
}
