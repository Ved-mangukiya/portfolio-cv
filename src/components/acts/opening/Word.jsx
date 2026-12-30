import { lettering } from "./lettering";

/** One word of the name, drawn. The outlines overshoot the cap line by 2 units, hence the -2. */
export function Word({ word, children }) {
  const { width, height, d } = lettering[word];
  return (
    <svg className={`word word--${word}`} viewBox={`0 -2 ${width} ${height + 2}`} aria-hidden="true">
      {children || <path d={d} />}
    </svg>
  );
}

const squares = (flat, r) => {
  let d = "";
  for (let i = 0; i < flat.length; i += 2) d += `M${flat[i] - r} ${flat[i + 1] - r}h${2 * r}v${2 * r}h${-2 * r}z`;
  return d;
};
const dots = (flat, r) => {
  let d = "";
  for (let i = 0; i < flat.length; i += 2) d += `M${flat[i] - r} ${flat[i + 1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  return d;
};

/** The same word as a type designer sees it: outline, points on the curve, points off it, handles. */
export function WordDrawing({ word, unit }) {
  const { d, on, off, handles } = lettering[word];
  return (
    <Word word={word}>
      <path className="word__fill" d={d} />
      <path className="word__line" d={d} />
      <path className="word__handle" d={handles} />
      <path className="word__off" d={dots(off, 2.6 * unit)} />
      <path className="word__on" d={squares(on, 3 * unit)} />
    </Word>
  );
}
