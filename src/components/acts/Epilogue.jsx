import { Slate, useStage } from "../../stage/StageContext";
import { Credits } from "./epilogue/Credits";
import { Desk } from "./epilogue/Desk";
import "./Epilogue.css";

/** The last light. One picture, one line, then the credits. */
export default function Epilogue() {
  const { t } = useStage();
  return (
    <section id="contact" className="ep" data-tone="dark" style={{ "--bg": "var(--bronze)" }} aria-labelledby="contact-title">
      <Slate id="contact" />
      <div className="ep__frame">
        <h2 id="contact-title" className="ep__line">
          {t("Ready for the next frame.", "હવે પછીની ફ્રેમ માટે તૈયાર.")}
        </h2>
        <Desk />
      </div>
      <Credits />
    </section>
  );
}
