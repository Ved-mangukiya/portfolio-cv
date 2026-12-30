import { Drafted } from "./Drafted";
import { Inked } from "./Inked";
import { Inspected } from "./Inspected";
import { Shipped } from "./Shipped";
import { Sketched } from "./Sketched";
import "./Numerals.css";

const STAGES = [Sketched, Drafted, Inked, Inspected, Shipped];

/** One numeral at its stage of the work. `on` starts it; it is only ever a picture, the words are beside it. */
export function Numeral({ step, on, gone, className = "", ...state }) {
  const Stage = STAGES[step];
  return (
    <div className={`numeral ${className}`} data-on={on || undefined} data-gone={gone || undefined} aria-hidden="true">
      <Stage on={on} {...state} />
    </div>
  );
}
