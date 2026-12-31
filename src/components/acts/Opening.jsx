import { useEffect, useRef } from "react";
import { designCounts } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { playPaperSlide, playSwitch } from "../../utils/feedbackEngine";
import StudioSculpture3D from "../scene/StudioSculpture3D";
import { FlashlightOverlay } from "../stage/FlashlightOverlay";
import { irisWipe } from "../stage/irisWipe";
import { ActionIcon } from "../icons/TechIcons";
import { Billing } from "./opening/Billing";
import { Blueprint } from "./opening/Blueprint";
import { Word } from "./opening/Word";
import { landOn } from "./opening/landOn";
import { useTorch } from "./opening/useTorch";
import "./Opening.css";

/**
 * Act I. The wall carries the name and the lens. Behind the wall lies the drawing they were made from,
 * the same size and in the same place, and the torch is a window through to it. When the page moves on, the camera
 * goes towards the glass, and the way to the work leads through it.
 */
export default function Opening() {
  const { t, lang, lamp, tier, openVault, copyEmail, playExperience } = useStage();
  const act = useRef(null);
  const torch = lamp !== "full" && !tier.reduceMotion;
  useTorch(act, { enabled: torch, touch: tier.isTouch });
  const end = useCoveredOpening(act);

  return (
    <>
      <section id="top" ref={act} className="opening" data-tone="dark" data-torch={torch || undefined}>
        <FlashlightOverlay enabled={torch} intensity="soft" />

        <div className="opening__measure">
          <div className="opening__lockup">
            {/* index.html preloads the photograph with the same sizes. */}
            <StudioSculpture3D className="opening__lens" active={!tier.isTouch} sizes="(max-width: 767px) 80vw, min(40vw, 640px)" />
            <h1 className="opening__name">
              <span className="sr-only">Ved Mangukiya</span>
              <Word word="ved" />
              <Word word="mangukiya" />
            </h1>
          </div>

          <div className="opening__words">
            <p className="opening__thesis" data-measure="text">
              {t(
                "I test software at Invica Infotech and study business under GTU. I\u00a0also design, cut films and build for the web. Whatever it is, I look at it twice before you see it once.",
                "Invica Infotech માં સોફ્ટવેર ટેસ્ટ કરું છું અને GTU હેઠળ BBA ભણું છું. ડિઝાઇન, ફિલ્મ એડિટિંગ અને વેબસાઇટનું કામ પણ કરું છું. તમે એક વાર જુઓ એ પહેલાં હું બધું બે વાર જોઈ લઉં છું."
              )}
            </p>
            <div className="opening__actions">
              <button
                type="button"
                className="btn btn--solid"
                data-measure="button"
                onClick={() => {
                  playSwitch();
                  irisWipe({ go: () => landOn("#work .entrance", "#work") });
                }}
              >
                {t("See the work", "કામ જુઓ")}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  playPaperSlide();
                  openVault("all");
                }}
              >
                {t(`Open all ${designCounts.total} designs`, `બધી ${designCounts.total} ડિઝાઇન ખોલો`)}
              </button>
              <span className="opening__links">
                <button type="button" className="link" onClick={playExperience}>
                  <svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true">
                    <path fill="currentColor" d="M.5.6 10.6 6.5.5 12.4Z" />
                  </svg>
                  {t("Play Experience", "ફિલ્મ ચલાવો")}
                </button>
                <button type="button" className="link" onClick={copyEmail}>
                  <ActionIcon name="copy" size={16} />
                  {t("Copy my email", "મારો ઈમેલ કોપી કરો")}
                </button>
              </span>
            </div>
          </div>

          <Billing />
        </div>

        {torch && <Blueprint act={act} lang={lang} />}
      </section>
      <i ref={end} aria-hidden="true" />
    </>
  );
}

/**
 * On wide screens the opening stays pinned while the page slides over it, and Chrome would go on drawing it behind
 * everything else to the last frame. So it is switched off once it is covered. The marker sits right below it: it
 * counts as seen for as long as it is lower than 160px above the window, however far a jump goes.
 */
function useCoveredOpening(act) {
  const end = useRef(null);
  useEffect(() => {
    const section = act.current;
    const io = new IntersectionObserver(([entry]) => section.toggleAttribute("data-covered", !entry.isIntersecting), { rootMargin: "160px 0px 9999999px 0px" });
    io.observe(end.current);
    // Tabbing back into it brings it out again.
    const onFocus = () => section.hasAttribute("data-covered") && scrollTo({ top: 0, behavior: "instant" });
    section.addEventListener("focusin", onFocus);
    return () => {
      io.disconnect();
      section.removeEventListener("focusin", onFocus);
    };
  }, [act]);
  return end;
}
