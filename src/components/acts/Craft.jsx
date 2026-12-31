import { Slate } from "../../stage/StageContext";
import { Crew } from "../stage/Crew";
import { Ledger } from "./craft/Ledger";
import { Mountain } from "./craft/Mountain";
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
      <Crew at="craft" />
      <div className="wrap craft__spread">
        <Ledger />
        <SwatchFan />
      </div>
      <div className="wrap">
        <ToolIndex />
      </div>
      <Mountain />
    </section>
  );
}
