import { Slate } from "../../stage/StageContext";
import { Ledger } from "./craft/Ledger";
import { Sentence } from "./craft/Sentence";
import { SwatchFan } from "./craft/SwatchFan";
import { ToolIndex } from "./craft/ToolIndex";
import "./Craft.css";

/** Act III. A page: one sentence, one account, five papers and every tool. */
export default function Craft() {
  return (
    <section id="about" className="act act--fibre craft" data-tone="paper" style={{ "--bg": "var(--rag)" }} aria-labelledby="about-title">
      <Slate id="about" />
      <Sentence id="about-title" />
      <div className="wrap craft__spread">
        <Ledger />
        <SwatchFan />
      </div>
      <div className="wrap">
        <ToolIndex />
      </div>
    </section>
  );
}
