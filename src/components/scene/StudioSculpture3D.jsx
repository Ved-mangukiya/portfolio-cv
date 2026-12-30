import { useEffect, useRef, useState } from "react";
import { useStage } from "../../stage/StageContext";
import { playProjectorClick } from "../../utils/feedbackEngine";
import { Iris } from "./lens/Iris";
import { KICK, TORCH_OUT } from "./lens/shutter";
import { lensStill } from "./lens/still";
import "./StudioSculpture3D.css";

const whenIdle = (task) => {
  if (!window.requestIdleCallback) {
    const id = setTimeout(task, 400);
    return () => clearTimeout(id);
  }
  const id = requestIdleCallback(task, { timeout: 3000 });
  return () => cancelIdleCallback(id);
};

/**
 * The lens in the opening frame. Its photograph is there from the first paint. On machines with real graphics the
 * live model fades in exactly on top of it; everybody else gets eight more photographs, of the iris closing.
 * In both, scrolling away closes the iris and a click fires the shutter.
 *
 *   active    false keeps the live model from starting, and stops all drawing
 *   onReady   called once the live model has taken over from the photograph
 *   sizes     how wide it is drawn, for the photograph
 *   force     for previews only: draw live even on software graphics
 */
export default function StudioSculpture3D({ className = "", active = true, onReady, sizes = "(min-width: 768px) 60vw, 100vw", force = false }) {
  const { t, tier } = useStage();
  const host = useRef(null);
  const photograph = useRef(null);
  const iris = useRef(null);
  const live = useRef(null);
  const ready = useRef(onReady);
  const wanted = useRef(active);
  const [started, setStarted] = useState(active);
  const [failed, setFailed] = useState(false);
  const still = tier.reduceMotion && !force;
  const mayDraw = force || (tier.gpu === "hardware" && !tier.reduceMotion && !failed);
  const inPictures = !still && !force && (tier.gpu === "software" || failed || !started);

  useEffect(() => {
    ready.current = onReady;
    wanted.current = active;
    if (active) setStarted(true);
    live.current?.setActive(active);
  }, [active, onReady]);

  useEffect(() => {
    if (!mayDraw || !started) return undefined;
    let gone = false;
    const cancel = whenIdle(async () => {
      const giveUp = () => {
        live.current = null;
        if (!gone) setFailed(true);
      };
      try {
        const { startLens } = await import("./lens/live");
        if (gone) return;
        const lens = await startLens(host.current, { photograph: photograph.current, force, onReady: () => ready.current?.(), onLost: giveUp });
        if (gone) lens?.stop();
        else if (!lens) giveUp();
        else {
          live.current = lens;
          lens.setActive(wanted.current);
        }
      } catch {
        giveUp(); // the photograph is still there
      }
    });
    return () => {
      gone = true;
      cancel();
      live.current?.stop();
      live.current = null;
    };
  }, [mayDraw, started, force]);

  const fire = () => {
    playProjectorClick();
    host.current.animate(KICK, 260);
    (live.current || iris.current)?.fire();
    // The visitor's light comes through this lens, so it goes out with the shutter. It also has to: where the light
    // falls it shows the drawing behind the wall, and whoever clicks here points it right at the blades.
    const torch = host.current.closest("section")?.querySelector("[data-torch-window]");
    torch?.animate({ ...TORCH_OUT, opacity: [getComputedStyle(torch).opacity, 0, 0, 1] }, 1100);
  };

  const Root = still ? "div" : "button";
  return (
    <Root
      ref={host}
      className={`optic ${className}`}
      {...(!still && { type: "button", "aria-label": t("Fire the shutter", "શટર દબાવો"), onClick: fire })}
    >
      <img ref={photograph} className="optic__still" {...lensStill} sizes={sizes} alt="" fetchPriority="high" draggable="false" />
      {inPictures && <Iris ref={iris} lens={host} />}
    </Root>
  );
}
