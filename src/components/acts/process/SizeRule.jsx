import { useStage } from "../../../stage/StageContext";
import "./SizeRule.css";

const LEAST = 3;
export const MOST = 60;
/** The signature limit on the JEE Main checklist, as the third screen of the tool shows it. */
const SIGNATURE = 30;

const all = Array.from({ length: MOST - LEAST + 1 }, (_, i) => LEAST + i);
const at = (kb) => ((kb - LEAST) / (MOST - LEAST)) * 100;

/**
 * A rule in the edge of the table, in kilobytes. Its cursor squeezes the screenshot on the monitor.
 *   jpg       weight of the squeezed picture in bytes, once there is one
 *   original  weight of the file as it was loaded
 */
export function SizeRule({ kb, jpg, original, onChange }) {
  const { t } = useStage();
  const weight = (jpg || original) / 1024;
  // About the picture on the screen, which can be a moment behind the cursor.
  const verdict = () => {
    if (!jpg) return t("as a WebP. The form wants a JPG.", "WebP તરીકે. ફોર્મને JPG જોઈએ.");
    if (weight > SIGNATURE) return t("Still too heavy for the form.", "ફોર્મ માટે હજી ભારે છે.");
    if (weight > 20) return t("Fits. Nobody will notice.", "બેસી ગયું. કોઈને ખબર નહીં પડે.");
    if (weight > 7) return t("Fits. Look at the small print, though.", "બેસી ગયું. પણ ઝીણા અક્ષર જુઓ.");
    return t("Fits. Please do not send this.", "બેસી ગયું. પણ આવું મોકલતા નહીં.");
  };
  return (
    <div className="kb">
      <label htmlFor="kb-limit">{t("Drag the limit and watch the screenshot.", "લિમિટ ખસેડો અને સ્ક્રીનશોટ જુઓ.")}</label>
      <div className="kb__rule">
        <div className="kb__scale" aria-hidden="true">
          <svg viewBox={`${LEAST} 0 ${MOST - LEAST} 48`} preserveAspectRatio="none">
            <path d={all.map((n) => `M${n} 48V${n % 5 === 0 ? 24 : 36}`).join("")} />
            <path className="kb__limit" d={`M${SIGNATURE} 48V24`} />
          </svg>
          {all
            .filter((n) => n % 5 === 0)
            .map((n) => (
              <span key={n} style={{ left: `${at(n)}%` }} className={n === SIGNATURE ? "kb__limit" : n % 10 ? "kb__five" : undefined}>
                {n}
              </span>
            ))}
        </div>
        <input
          id="kb-limit"
          type="range"
          min={LEAST}
          max={MOST}
          value={kb}
          aria-valuetext={`${kb} KB`}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
      <p className="kb__note">{t("Done right here. Nothing is uploaded.", "બધું અહીં જ થાય છે. કંઈ અપલોડ થતું નથી.")}</p>
      <output htmlFor="kb-limit">
        {weight > 0 && (
          <>
            <b>{weight.toFixed(1)} KB</b> <span>{verdict()}</span>
          </>
        )}
      </output>
    </div>
  );
}
