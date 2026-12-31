import { useEffect, useRef, useState } from "react";
import { profile } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";

/** How long the tab says "Copied" before it turns back. */
const SAID = 2200;

/**
 * The only thing on the desk that copies. A small brass plate that lies beside the card or the envelope, never on it,
 * so nobody copies by opening and nobody opens by copying. Its paper turns over to say that it worked.
 */
export function CopyTab({ of }) {
  const { t, copyEmail } = useStage();
  const [said, setSaid] = useState(null); // null | "done" | "failed"
  const later = useRef(0);
  const address = useRef(null);
  useEffect(() => () => clearTimeout(later.current), []);

  const press = async (e) => {
    e.stopPropagation();
    clearTimeout(later.current);
    const done = (await copyEmail()) !== false;
    setSaid(done ? "done" : "failed");
    if (done) later.current = setTimeout(() => setSaid(null), SAID);
  };

  // The browser said no: put the address there, already selected, so one key does the rest.
  useEffect(() => {
    if (said !== "failed") return undefined;
    getSelection().selectAllChildren(address.current);
    const away = (e) => !address.current?.parentElement.contains(e.target) && setSaid(null);
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [said]);

  const from = of === "card" ? t(", the one on the card", ", કાર્ડ પરનો") : t(", the one in the envelope", ", કવરની અંદરનો");
  return (
    <div className={`tab tab--${of}`} data-said={said || undefined}>
      <button type="button" className="tab__button" onClick={press}>
        <span className="tab__paper">
          <span className="tab__side">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M7.2 6.2V3.4h9.4v10h-3M3.4 6.6h9.4v10H3.4Z" />
            </svg>
            {t("Copy email", "ઈમેલ કોપી કરો")}
            <span className="sr-only">{from}</span>
          </span>
          <span className="tab__side tab__side--done" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="18" height="18">
              <path pathLength="1" d="M3.2 10.8 8 15.4 17 4.6" />
            </svg>
            {t("Copied", "કોપી થઈ ગયો")}
          </span>
        </span>
      </button>
      <span className="sr-only" aria-live="polite">
        {said === "done" && t("Copied", "કોપી થઈ ગયો")}
      </span>
      {said === "failed" && (
        <span ref={address} className="tab__address">
          {profile.email}
        </span>
      )}
    </div>
  );
}
