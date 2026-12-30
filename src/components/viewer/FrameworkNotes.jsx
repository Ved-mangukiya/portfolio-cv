import { describe, figures } from "./frameworkText";

/** The stops the eye makes, in order. Pointing at one lights it on the artwork; a tap also brings the artwork into view. */
function Stops({ stops, step, onStep, notesIn, t }) {
  return (
    <>
      <h3>{t("Where the eye goes", "નજર ક્યાં જાય")}</h3>
      <ol className="notes__flow" onPointerLeave={() => onStep(null)}>
        {stops.map((stop) => (
          <li key={stop.step}>
            <button
              type="button"
              aria-pressed={step === stop.step}
              onPointerEnter={(e) => e.pointerType !== "touch" && onStep(stop.step)}
              onFocus={() => onStep(stop.step)}
              onBlur={() => onStep(null)}
              onClick={() => onStep(stop.step, true)}
            >
              <b>{stop.step}</b>
              <span lang={notesIn}>{stop.label}</span>
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}

/** The panel while the tracing paper is down: what is drawn, its real numbers, why, and where the eye goes. */
export default function FrameworkNotes({ framework, notesIn = "en", size, layer, lang, t, step, onStep }) {
  const about = describe(layer, framework, size, lang);
  const stops = <Stops stops={framework.eyeFlow} step={step} onStep={onStep} notesIn={notesIn} t={t} />;
  return (
    <div className="notes">
      <h3 className="notes__name">{about.name}</h3>
      <p>{about.note}</p>
      {about.builtOn && <p className="muted">{t(`Laid over to compare. This piece was built on: ${about.builtOn}.`, `સરખામણી માટે ઉપર મૂક્યું છે. આ ડિઝાઇન જેના પર બની છે: ${about.builtOn}.`)}</p>}
      {layer === "flow" && stops}
      <dl className="notes__figures">
        {figures(framework, size, lang).map((row) => (
          <div key={row.name} data-lit={row.lit(layer) || undefined}>
            <dt>{row.name}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <h3>{t("Why this one", "આ જ કેમ")}</h3>
      <p>{framework.rationale[lang]}</p>
      {layer !== "flow" && stops}
    </div>
  );
}
