import { GreasePencil } from "../../stage/GreasePencil";
import { QAStamp } from "../../stage/QAStamp";
import { FOUR_BAR, FOUR_REST, place, viewBox } from "./shapes";

/** The loupe shows what is inside the small circle: two lines that touch both say so, as on any detail drawing. */
const SPOT = { x: 645, y: 412, r: 50 };
const LENS = { x: 636, y: 156, r: 116, view: "0 0 22 22" };
const NEAR_LENS = { x: 622, y: 122, r: 136, view: "5 5 15 15" };

function leaders(lens) {
  const [dx, dy] = [lens.x - SPOT.x, lens.y - SPOT.y];
  const lean = Math.acos((SPOT.r - lens.r) / Math.hypot(dx, dy));
  return [-lean, lean]
    .map((a) => Math.atan2(dy, dx) + a)
    .map((a) => [SPOT, lens].map((c) => `${(c.x + c.r * Math.cos(a)).toFixed(1)} ${(c.y + c.r * Math.sin(a)).toFixed(1)}`).join("L"))
    .map((line) => `M${line}`)
    .join("");
}

const today = () => {
  const d = new Date();
  return [d.getDate(), d.getMonth() + 1, d.getFullYear() % 100].map((n) => String(n).padStart(2, "0")).join(".");
};

/**
 * 4. The bar really is 2 CSS px too low: it has an <svg> of its own, moved by translateY(2px), whatever the size
 * of the drawing. The loupe shows the corner of the bar with one square per pixel.
 */
export function Inspected({ on, fixed, stamped, wide }) {
  const lens = wide ? LENS : NEAR_LENS;
  return (
    <div className="inspect" data-fixed={fixed || undefined}>
      <svg className="numeral__svg" viewBox={viewBox}>
        <path className="ink__solid" d={FOUR_REST} />
      </svg>
      <svg className="numeral__svg inspect__bar" viewBox={viewBox}>
        <rect className="ink__solid" {...FOUR_BAR} />
      </svg>
      <span className="inspect__line" data-cut style={{ "--cut": 2, ...place(-60, FOUR_BAR.y, 790) }} />

      {on && (
        <>
          <GreasePencil className="inspect__circle" shape="circle" seed={4} delay={0.3} style={place(SPOT.x - SPOT.r, SPOT.y - SPOT.r, SPOT.r * 2, SPOT.r * 2)} />
          <svg className="numeral__svg" viewBox={viewBox} data-cut style={{ "--cut": 9 }}>
            <path className="inspect__leader" d={leaders(lens)} />
          </svg>
          <div className="magnifier" data-cut style={{ "--cut": 10, ...place(lens.x - lens.r, lens.y - lens.r, lens.r * 2) }}>
            <svg className="magnifier__view" viewBox={lens.view}>
              <rect className="magnifier__ground" width="22" height="22" />
              <rect className="magnifier__bar" x="-2" y="12" width="11" height="14" />
              <path className="magnifier__grid" d={Array.from({ length: 23 }, (_, i) => `M${i} 0V22M0 ${i}H22`).join("")} />
              <rect className="magnifier__line" x="0" y="11" width="22" height="1" />
              <path className="magnifier__gap" d="M10.4 12h2.4M10.4 14h2.4M11.6 12v2" />
              <text className="magnifier__off" x="13.3" y="14">2 px</text>
              <text className="magnifier__ok" x="13.3" y="14">0 px</text>
            </svg>
            <span className="magnifier__rim" />
          </div>
        </>
      )}
      <div className="inspect__stamp">
        <QAStamp label="VERIFIED" subline="QA PASS · VED M." dateText={today()} triggered={stamped} />
      </div>
    </div>
  );
}
