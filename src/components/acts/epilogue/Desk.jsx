import { useEffect, useRef, useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { whenIdle } from "../../stage/craft";
import deskWide from "./surfaces/desk.webp";
import deskTall from "./surfaces/desk-tall.webp";
import { Card } from "./Card";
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
  const [letter, setLetter] = useState(false);
  const flat = tier.gpu === "software";

  /* The card leans towards the pointer, up on its lower edge, and the light moves over the pressed V.
     One transform and one opacity, smoothed by CSS, so nothing runs while the pointer is still. */
  const lean = (e) => {
    if (e.pointerType !== "mouse" || tier.reduceMotion || "still" in scene.current.dataset) return;
    const card = scene.current.querySelector(".card");
    const [box, c] = [scene.current.getBoundingClientRect(), card.getBoundingClientRect()];
    const x = clamp((e.clientX - c.left - c.width / 2) / (box.width * 0.45));
    const y = clamp((e.clientY - c.top - c.height / 2) / (box.height * 0.6));
    const up = Math.abs(x) * 6.9 + Math.abs(y) * 3.2;
    card.querySelector(".card__tilt").style.transform = `translateZ(calc(${up.toFixed(1)} * var(--mm))) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
    card.querySelector(".card__lit").style.opacity = (0.5 + x * 0.5).toFixed(2);
  };
  const rest = () => {
    scene.current.querySelector(".card__tilt").style.transform = "";
    scene.current.querySelector(".card__lit").style.opacity = "";
  };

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
      <Hair />
      <i className="desk__switch" data-reveal="lamp" aria-hidden="true" />
      <span className="desk__off" aria-hidden="true" />
      <p className="desk__note">
        <span>{t("Turn the card over.", "કાર્ડ ફેરવી જુઓ.")}</span>{" "}
        <span>{t("Break the seal: my email address is inside, and it copies itself.", "સીલ તોડો: અંદર મારું ઈમેલ એડ્રેસ છે, જાતે કોપી થઈ જશે.")}</span>
      </p>
    </div>
  );
}
