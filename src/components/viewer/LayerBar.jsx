import { useEffect, useRef } from "react";
import { useStage } from "../../stage/StageContext";
import { FRAMEWORK_LAYERS } from "../../utils/frameworkLayers";
import { LAYERS } from "./frameworkText";
import { LayerIcon } from "./LayerIcon";
import "./LayerBar.css";

/** Seven drawings to lay over the artwork, and Off. */
export default function LayerBar({ layer, onLayer, onOff, disabled }) {
  const { lang, t, tier } = useStage();
  const row = useRef(null);

  // On a phone the row is wider than the screen: keep the layer that is on in the middle.
  useEffect(() => {
    const el = row.current;
    const on = el.querySelector('[aria-pressed="true"]');
    if (!on || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: tier.reduceMotion ? "instant" : "smooth" });
  }, [layer]);

  return (
    <div ref={row} className="layers" role="group" aria-label={t("Framework layers", "ફ્રેમવર્ક લેયર")}>
      {FRAMEWORK_LAYERS.map(({ id }) => (
        <button key={id} type="button" aria-pressed={!disabled && layer === id} disabled={disabled} onClick={() => onLayer(id)}>
          <LayerIcon layer={id} />
          {LAYERS[id].short[lang]}
        </button>
      ))}
      <button type="button" className="layers__off" onClick={onOff}>
        {t("Off", "બંધ")}
      </button>
    </div>
  );
}
