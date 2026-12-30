import { useStage } from "../../../stage/StageContext";
import { GreasePencil } from "../../stage/GreasePencil";
import "./Sentence.css";

/**
 * The act in one sentence. Every word is a step heavier and narrower than the last, and every line is
 * drawn to the full measure. The numbers are advance widths in em, the word and the space after it,
 * measured once at that word's own weight and width. They turn a line into a font size without JavaScript
 * at run time, so nothing is measured, resized or shifted on the visitor's machine.
 *
 *   wide, tall   how many words stand on each line, on a landscape screen and on a phone
 *
 * The last word is counted without its side bearings, so its ink touches both margins.
 */
const COPY = {
  en: {
    words: [
      ["Seven", 3.35, 0.311], ["years", 2.7665, 0.2883], ["behind", 3.3134, 0.2658], ["a", 0.6014, 0.2436],
      ["desktop", 3.7534, 0.2217], ["taught", 2.867, 0.2013], ["one", 1.6534, 0.1805], ["rule:", 1.902, 0.1714],
      ["speed", 2.5599, 0.1627], ["only", 1.7079, 0.154], ["counts", 2.7073, 0.1459], ["when", 2.1142, 0.1368],
      ["the", 1.2184, 0.1277], ["second", 2.6769, 0.1184], ["check", 2.1879, 0.1089], ["passes.", 2.586, 0],
    ],
    wide: [6, 5, 4, 1],
    tall: [3, 3, 3, 2, 2, 1, 1, 1],
  },
  gu: {
    words: [
      ["સાત", 1.4855, 0.2141], ["વર્ષ", 1.1373, 0.2124], ["કમ્પ્યુટર", 2.7068, 0.2109], ["સામે", 1.5719, 0.2093],
      ["બેસીને", 2.28, 0.2077], ["એક", 1.4136, 0.2062], ["જ", 0.8444, 0.2045], ["નિયમ", 2.0795, 0.2027],
      ["શીખ્યો:", 2.7126, 0.2009], ["સ્પીડ", 1.9257, 0.1993], ["ત્યારે", 1.7805, 0.1977], ["જ", 0.886, 0.1963],
      ["ગણાય,", 2.883, 0.1941], ["જ્યારે", 2.228, 0.1919], ["બીજું", 2.0144, 0.1895], ["ચેકિંગ", 2.3397, 0.1865],
      ["થાય", 1.7024, 0.1833], ["પાસ.", 2.012, 0],
    ],
    wide: [9, 8, 1],
    tall: [3, 4, 2, 3, 2, 3, 1],
  },
};

/** For each word: the font size of its line in hundredths of the measure, and whether the line ends after it. */
function setLines(words, counts) {
  const out = [];
  let at = 0;
  for (const count of counts) {
    const line = words.slice(at, at + count);
    const ems = line.reduce((sum, [, width, space], i) => sum + width + (i < count - 1 ? space : 0), 0);
    line.forEach((_, i) => out.push({ size: (99.6 / ems).toFixed(3), ends: i === count - 1 }));
    at += count;
  }
  return out;
}

const SET = Object.fromEntries(
  Object.entries(COPY).map(([lang, { words, wide, tall }]) => {
    const onWide = setLines(words, wide);
    const onTall = setLines(words, tall);
    return [lang, words.map(([text], i) => ({ text, step: i / (words.length - 1), wide: onWide[i], tall: onTall[i] }))];
  })
);

export function Sentence({ id }) {
  const { lang, tier } = useStage();
  const words = SET[lang];
  const wax = tier.isMobile ? 3.4 : 6;
  return (
    <div className="craft-say" data-reveal="say">
      <h2 id={id} className="craft-say__line">
        {words.map(({ text, step, wide, tall }, i) => {
          const last = i === words.length - 1;
          return [
            <span key={i} className="craft-say__word" style={{ "--step": step.toFixed(4), "--i": i, "--wide": wide.size, "--tall": tall.size }}>
              <span className={last ? "craft-say__ink craft-say__ink--last" : "craft-say__ink"} data-reveal={last ? "stamp" : undefined}>
                {text}
                {last && (
                  <span className="craft-say__ticks" aria-hidden="true">
                    <GreasePencil shape="tick" seed={2} delay={0.85} weight={wax} className="craft-say__tick" />
                    <GreasePencil shape="tick" seed={7} delay={1.25} weight={wax} className="craft-say__tick craft-say__tick--again" />
                  </span>
                )}
              </span>
              {!last && " "}
            </span>,
            wide.ends && !last && <br key={`w${i}`} className="craft-say__br-wide" />,
            tall.ends && !last && <br key={`t${i}`} className="craft-say__br-tall" />,
          ];
        })}
      </h2>
    </div>
  );
}
