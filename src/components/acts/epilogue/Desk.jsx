import { useEffect, useRef, useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { mix, span, useScrub } from "../../../stage/scrub";
import { whenIdle } from "../../stage/craft";
import deskWide from "./surfaces/desk.webp";
import deskTall from "./surfaces/desk-tall.webp";
import { Card } from "./Card";
import { CopyTab } from "./CopyTab";
import { Envelope } from "./Envelope";
import { Hair } from "./Hair";
import { FRAMES, paintLight } from "./light";
import { keepStill } from "./still";
import "./Desk.css";

const clamp = (v) => Math.max(-1, Math.min(1, v));

/** The last light: a desk seen from the chair, and one lamp that throws an empty frame on it. */
export function Desk() {
  const { t, lamp, tier } = useStage();
  const scene = useRef(null);
  const dark = useRef(null);
  const view = useRef(null);
  const night = useRef(null);
  const [letter, setLetter] = useState(false);
  const flat = tier.gpu === "software";

  /* The card leans towards the pointer, up on its lower edge, and the light moves over the pressed V. The envelope lifts
     the corner nearest to the hand, and its shadow slides out from under it. A few transforms, smoothed by CSS, so
     nothing runs while the pointer is still. */
  const lean = (e) => {
    if (e.pointerType !== "mouse" || tier.reduceMotion || "still" in scene.current.dataset) return;
    const env = scene.current.querySelector(".env");
    if (env.contains(e.target) && !("open" in env.dataset)) {
      const e0 = env.getBoundingClientRect();
      const [u, v] = [clamp(((e.clientX - e0.left) / e0.width) * 2 - 1), clamp(((e.clientY - e0.top) / e0.height) * 2 - 1)];
      const lift = 2.5 + Math.abs(u) * 4 + Math.abs(v) * 2.4;
      env.querySelector(".env__tilt").style.transform = `translateZ(calc(${lift.toFixed(1)} * var(--mm))) rotateX(${(-v * 4.2).toFixed(2)}deg) rotateY(${(u * 4.6).toFixed(2)}deg)`;
      env.querySelector(".env__shadow").style.translate = `calc(${(2.2 + lift * 0.42).toFixed(2)} * var(--mm)) calc(${(3 + lift * 0.5).toFixed(2)} * var(--mm))`;
    } else settle();
    const card = scene.current.querySelector(".card");
    const [box, c] = [scene.current.getBoundingClientRect(), card.getBoundingClientRect()];
    const x = clamp((e.clientX - c.left - c.width / 2) / (box.width * 0.45));
    const y = clamp((e.clientY - c.top - c.height / 2) / (box.height * 0.6));
    const up = Math.abs(x) * 6.9 + Math.abs(y) * 3.2;
    card.querySelector(".card__tilt").style.transform = `translateZ(calc(${up.toFixed(1)} * var(--mm))) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
    card.querySelector(".card__lit").style.opacity = (0.5 + x * 0.5).toFixed(2);
  };
  const settle = () => {
    scene.current.querySelector(".env__tilt").style.transform = "";
    scene.current.querySelector(".env__shadow").style.translate = "";
  };
  const rest = () => {
    scene.current.querySelector(".card__tilt").style.transform = "";
    scene.current.querySelector(".card__lit").style.opacity = "";
    settle();
  };

  /* The camera sinks towards the desk while it comes in, and the lamp warms up. Both go back the same way. */
  useScrub(
    scene,
    (at) => {
      const near = span(at, 0, 1);
      view.current.style.cssText = near === 1 ? "" : `transform: translate3d(0, ${Math.round(mix(-72, 0, near))}px, 0) scale(${mix(1.09, 1, near).toFixed(4)}); will-change: transform`;
      const cold = 1 - span(at, 0.4, 0.96);
      night.current.style.cssText = cold ? `opacity: ${cold.toFixed(3)}; will-change: opacity` : "display: none";
    },
    { range: (top, height, screen) => (screen - top) / (screen * 0.86), weight: 130 }
  );

  /* Painted once the desk is near, and again only if its shape changes. */
  useEffect(() => {
    const el = scene.current;
    const still = flat && keepStill(el, lean, rest);
    let painted = "";
    const paint = () => {
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      if (w < 200) return; // some tools shrink the window to one pixel on the way to another size
      const tall = w < 1024;
      const width = tall ? 340 : 680;
      const shape = `${width}${Math.round((w / h) * 10)}`;
      // The processor blends a picture of the right size four times faster than one it has to stretch.
      if (shape !== painted) paintLight(dark.current, tall ? FRAMES.tall : FRAMES.wide, w / h, width, flat ? w : width);
      painted = shape;
      if (still) still.renew();
      else el.dataset.ready = "";
    };
    const repaint = () => {
      painted = "";
      paint();
    };
    el.addEventListener("contextrestored", repaint, true); // after a crash of the graphics driver the canvases come back empty
    let callOff = () => {};
    const size = new ResizeObserver(paint);
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        callOff = whenIdle(() => size.observe(el), 400);
      },
      { rootMargin: "100% 0px" }
    );
    near.observe(el);
    return () => {
      near.disconnect();
      callOff();
      size.disconnect();
      el.removeEventListener("contextrestored", repaint, true);
      if (still) still.stop();
    };
  }, [flat]);

  return (
    <div ref={scene} className="desk" data-lamp={lamp} data-letter={letter || undefined} onPointerMove={lean} onPointerLeave={rest}>
      <div ref={view} className="desk__view">
        <picture>
          <source media="(max-width: 767px)" srcSet={deskTall} width="810" height="1013" />
          <img className="desk__wood" src={deskWide} width="1800" height="1013" alt="" loading="lazy" decoding="async" draggable="false" />
        </picture>
        <div className="desk__set">
          <div className="desk__top">
            <Envelope open={letter} onToggle={setLetter} />
            <Card />
          </div>
        </div>
        <canvas ref={dark} className="desk__dark" aria-hidden="true" />
        {flat && <canvas className="desk__still" aria-hidden="true" />}
        <span className="desk__end" aria-hidden="true" />
        <div className="desk__tabs">
          <CopyTab of="card" />
          <CopyTab of="letter" />
        </div>
        <Hair />
      </div>
      <span ref={night} className="desk__night" aria-hidden="true" />
      <span className="desk__off" aria-hidden="true" />
      <p className="desk__note">
        <span>{t("Turn the card over.", "કાર્ડ ફેરવી જુઓ.")}</span>{" "}
        <span>{t("Break the seal: my email address is inside.", "સીલ તોડો: અંદર મારું ઈમેલ એડ્રેસ છે.")}</span>
      </p>
    </div>
  );
}
