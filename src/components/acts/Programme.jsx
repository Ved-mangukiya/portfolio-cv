import { useEffect, useLayoutEffect, useRef } from "react";
import { ACTS, useStage } from "../../stage/StageContext";
import { backToPlace, place } from "../../stage/place";
import { SceneCurtain } from "../stage/SceneCurtain";
import { Theatre } from "../stage/Theatre";
import { whenIdle } from "../stage/craft";
import Parallel from "./Parallel";
import Craft from "./Craft";
import Screening from "./Screening";
import Reels from "./Reels";
import Process from "./Process";
import Lab from "./Lab";
import Epilogue from "./Epilogue";

/** Lays far blocks out one after another. */
function* layOut(blocks) {
  for (const block of blocks) {
    block.removeAttribute("data-far");
    yield block.offsetHeight;
  }
}

/** Everything after the opening frame. It travels in a file of its own, so the first screen does not wait for it. */
export default function Programme() {
  const { t } = useStage();
  const before = useRef(null);

  // Somebody who starts at the top sees the first act next. The others get their layout in idle moments, block by block.
  // So the opening never waits for the whole film, and all of it is in place before anyone can scroll there.
  useLayoutEffect(() => {
    if (location.hash || place.y > 40) return void backToPlace();
    const acts = [before.current.lastElementChild];
    for (let el = before.current.nextElementSibling; el; el = el.nextElementSibling) acts.push(el);
    const far = acts.flatMap((act) => [...act.children]);
    far.forEach((block) => block.setAttribute("data-far", ""));
    return whenIdle(() => layOut(far));
  }, []);

  // A link to an act was opened before the act was on the page.
  useEffect(() => {
    const act = ACTS.find(({ id }) => `#${id}` === location.hash);
    if (act) document.getElementById(act.id).scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <>
      <div ref={before} className="over-opening">
        <Parallel />
        <Craft />
      </div>
      <SceneCurtain kind="iris" from="var(--rag)" to="var(--graphite)">
        {t("Lights, please.", "લાઇટ બંધ કરજો.")}
      </SceneCurtain>
      <Screening />
      <Theatre />
      <Reels />
      <SceneCurtain kind="sheet" from="var(--projector)" to="var(--linen)" />
      <Process />
      <Lab />
      <SceneCurtain kind="dimmer" from="var(--slate)" to="var(--bronze)" />
      <Epilogue />
    </>
  );
}
