import wet from "./img/three-wet.webp";
import { THREE, THREE_DRY, THREE_PULLS, place, viewBox } from "./shapes";

/** 3. Contour first, then filled in four pulls. The last one has not dried, and has not quite closed. */
export function Inked() {
  return (
    <>
      <svg className="numeral__svg ink" viewBox={viewBox}>
        <clipPath id="ink-contour">
          <path d={THREE} />
        </clipPath>
        <path className="ink__contour" d={THREE} />
        <g clipPath="url(#ink-contour)">
          {THREE_PULLS.map((d, i) => (
            <path key={d} data-cut style={{ "--cut": i + 1 }} className="ink__pull" d={d} />
          ))}
        </g>
        <path data-cut style={{ "--cut": 4 }} className="ink__solid" d={THREE} />
        <path className="ink__paper" d={THREE_DRY} />
      </svg>
      <img className="numeral__layer" data-cut style={{ "--cut": 4, ...place(30, 480, 440, 246) }} src={wet} width="880" height="492" alt="" loading="lazy" decoding="async" draggable="false" />
    </>
  );
}
