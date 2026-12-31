import { useEffect, useRef, useState } from "react";
import { Slate, useStage } from "../../stage/StageContext";
import { Crew } from "../stage/Crew";
import { Numeral } from "./process/Numeral";
import { ShipScene } from "./process/ShipScene";
import { Skills } from "./process/Skills";
import { useMedia, useSteps } from "./process/useSteps";
import "./Process.css";

const STEPS = [
  {
    title: ["Frame the brief", "કામ સમજવું"],
    body: [
      "What has to happen, who will use it, on what screen, and what they will do that nobody planned for. I want that on paper before I open any software.",
      "શું થવું જોઈએ, કોણ વાપરશે, કઈ સ્ક્રીન પર, અને લોકો એવું શું કરશે જે કોઈએ વિચાર્યું નથી. સોફ્ટવેર ખોલતાં પહેલાં આ બધું કાગળ પર જોઈએ.",
    ],
  },
  {
    title: ["Structure", "માળખું"],
    body: [
      "The dull part comes first: the grid, the file names, the formulas, the test checklist. Get those right and the work can be repeated without anyone guessing.",
      "બોરિંગ ભાગ સૌથી પહેલાં: ગ્રિડ, ફાઇલનાં નામ, ફોર્મ્યુલા, ટેસ્ટ ચેકલિસ્ટ. એ બરાબર હોય તો કામ ફરી કરતી વખતે કોઈએ અંદાજે ચલાવવું ન પડે.",
    ],
  },
  {
    title: ["Craft", "બનાવવું"],
    body: [
      "Now I make it, in whatever the job needs: Excel, Canva, HTML and CSS, React, or a 60 fps timeline. Slowly at the edges, faster in the middle.",
      "હવે બનાવું છું, કામને જે જોઈએ એમાં: Excel, Canva, HTML અને CSS, React કે 60 fps ટાઇમલાઇન. કિનારી પર ધીમે, વચ્ચે ઝડપથી.",
    ],
  },
  {
    title: ["Inspect", "ચેક કરવું"],
    body: [
      "Then I go over it as if somebody else had made it: overflow, formulas, phone widths, the exact steps that break it. The bar of this 4 was 2 px too low. It is not now.",
      "પછી એવી રીતે ચેક કરું છું જાણે બીજા કોઈએ બનાવ્યું હોય: ઓવરફ્લો, ફોર્મ્યુલા, મોબાઇલની પહોળાઈ, અને બરાબર કયા સ્ટેપ પર એ તૂટે છે. આ 4 ની આડી પટ્ટી 2 px નીચે હતી. હવે નથી.",
    ],
  },
  {
    title: ["Ship", "મોકલવું"],
    body: [
      "Folders in order, files named so you can find them, a note that says what is what, and a report anyone can repeat. Then it leaves my desk.",
      "ફોલ્ડર ગોઠવેલાં, ફાઇલનાં નામ એવાં કે તરત મળે, શું ક્યાં છે એની નોટ, અને કોઈ પણ ફરી ચકાસી શકે એવો રિપોર્ટ. પછી એ મારા ડેસ્ક પરથી જાય.",
    ],
  },
];

export default function Process() {
  const { t, tier } = useStage();
  const wide = useMedia("(min-width: 900px)");
  const [root, { step, seen, checked }] = useSteps();
  const board = useRef(null);
  const [stamped, setStamped] = useState(false);

  // First the bar goes back to its line, then the stamp comes down.
  useEffect(() => {
    if (!checked) return undefined;
    const id = setTimeout(() => setStamped(true), 620);
    return () => clearTimeout(id);
  }, [checked]);

  const inspection = { fixed: checked, stamped, wide };

  return (
    <section id="process" className="act act--fibre process" data-tone="paper" style={{ "--bg": "var(--linen)" }}>
      <Slate id="process" />
      <div className="wrap process__table" ref={root}>
        {wide && (
          <div ref={board} className="process__board">
            {STEPS.map((_, i) => (
              <Numeral key={i} step={i} on={i <= seen} className={`process__numeral process__numeral--${i + 1}${i === step ? " is-now" : ""}`} {...inspection} />
            ))}
          </div>
        )}

        <div>
          <header className="process__open">
            <h2>{t("Nothing leaves my desk after one look.", "એક જ વાર જોઈને કંઈ પણ મારા ડેસ્ક પરથી જતું નથી.")}</h2>
            <p>{t("Five steps, always in this order. The fourth is also my day job.", "પાંચ સ્ટેપ, હંમેશાં આ જ ક્રમમાં. ચોથું સ્ટેપ મારી રોજની જોબ પણ છે.")}</p>
            <Crew at="process" />
          </header>

          <ol>
            {STEPS.map(({ title, body }, i) => (
              <li key={title[0]} className={`process__step process__step--${i + 1}${i === step ? " is-now" : ""}`} data-step={i}>
                {/* On a small screen the parcel is waiting right below its words. */}
                {!wide && (i < 4 || tier.reduceMotion) && <Numeral step={i} on={i <= seen} {...inspection} />}
                <div className="process__words" data-cue={i === 3 ? "check" : undefined}>
                  <h3>{t(...title)}</h3>
                  <p>{t(...body)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <ShipScene board={board} wide={wide} />
      <Skills />
    </section>
  );
}
