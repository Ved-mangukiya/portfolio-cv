import { useId, useRef } from "react";
import { useStage } from "../../../stage/StageContext";
import { mix, span, useScrub } from "../../../stage/scrub";
import { playPaperSlide } from "../../../utils/feedbackEngine";
import { Plate } from "../../Plate";
import { Label, Marks, Note, Open } from "./parts";
import { anchorOf } from "./works";
import "./DryingLine.css";

/** A pendulum that loses its energy: about one swing a second, still again after three. */
function swing(el, angle, delay = 0) {
  if (!el) return;
  const rest = Number.parseFloat(getComputedStyle(el).getPropertyValue("--rest")) || 0;
  const now = Number.parseFloat(getComputedStyle(el).rotate) || 0;
  const frames = Array.from({ length: 41 }, (_, i) => {
    const s = (i / 40) * 3.2;
    const fade = Math.exp(-1.35 * s);
    return { rotate: `${rest + fade * (angle * Math.sin(s * 6.1) + (now - rest) * Math.cos(s * 6.1))}deg` };
  });
  el.getAnimations().forEach((a) => a.cancel());
  el.animate(frames, { duration: 3200, delay, easing: "linear" });
}

/**
 * Three prints on one wire. Push one and the others feel it, because it is the same wire. The page itself is the wind:
 * they lean against it as it moves, each by its own weight, and come forward from the far end of the room.
 */
export function DryingLine({ posts }) {
  const { tier } = useStage();
  const root = useRef(null);
  const prints = useRef([]);

  useScrub(
    root,
    (at, speed) =>
      prints.current.forEach((el, i) => {
        if (!el) return;
        const near = span(at, 0.06 + i * 0.05, 0.42 + i * 0.05);
        const lean = Math.max(-11, Math.min(11, speed * [3.4, 2.3, 4.2][i]));
        const sway = Math.max(-5, Math.min(5, speed * [1.1, -0.7, 1.4][i]));
        el.style.transform = `perspective(1300px) rotateX(${(mix(-24, 0, near) - lean).toFixed(2)}deg) rotateZ(${sway.toFixed(2)}deg) scale(${mix(0.8, 1, near).toFixed(4)})`;
      }),
    { range: "pass", lean: true, on: !tier.reduceMotion }
  );

  const push = (i, direction, sound) => {
    if (tier.reduceMotion) return;
    if (sound) playPaperSlide();
    swing(prints.current[i], direction * 5.4);
    prints.current.forEach((el, k) => k !== i && swing(el, direction * 1.3, 90 * Math.abs(k - i)));
  };

  return (
    <div ref={root} className="dry">
      <svg className="dry__wire" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-10 18Q90 82 190 120Q350 166 510 178Q672 146 825 96Q920 56 1010 0" />
        <path d="M-10 18Q90 82 190 120Q350 166 510 178Q672 146 825 96Q920 56 1010 0" />
      </svg>
      {posts.map((post, i) => (
        <article key={post.id} id={anchorOf(post)} className={`dry__spot dry__spot--${i + 1}`}>
          <svg className="dry__span" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
            <path d={["M-4 8Q24 26 44 32Q72 24 104 2", "M-4 2Q30 22 56 32Q80 28 104 14", "M-4 14Q26 26 47 32Q74 22 104 0"][i]} />
          </svg>
          <div
            ref={(el) => {
              prints.current[i] = el;
            }}
            className="dry__print"
            data-reveal="hang"
            style={{ "--delay": `${i * 140}ms` }}
            onPointerEnter={(e) => e.pointerType === "mouse" && push(i, e.movementX < 0 ? -1 : 1, true)}
            onPointerDown={(e) => e.pointerType !== "mouse" && push(i, i % 2 ? -1 : 1, true)}
            onFocus={() => push(i, i % 2 ? -1 : 1, false)}
          >
            <Open post={post}>
              <Plate post={post} sizes={["(min-width: 768px) 25vw, 74vw", "(min-width: 768px) 33vw, 84vw", "(min-width: 768px) 21vw, 62vw"][i]} />
              <Marks post={post} />
            </Open>
            <Peg />
          </div>
          <div className="dry__foot">
            <Label post={post} />
            <Note post={post} shape={["underline", "bracket", "underline"][i]} seed={i * 4 + 2} />
          </div>
        </article>
      ))}
    </div>
  );
}

/** A wooden peg, seen from the front, light from the top left. */
function Peg() {
  const wood = useId();
  return (
    <svg className="dry__peg" viewBox="0 0 24 62" aria-hidden="true">
      <defs>
        <linearGradient id={wood} x1="0" x2="1">
          <stop offset="0" stopColor="#d9b382" />
          <stop offset="0.55" stopColor="#b98c57" />
          <stop offset="1" stopColor="#7d5a33" />
        </linearGradient>
      </defs>
      <path fill={`url(#${wood})`} d="M7 1.5h10l1 8-1.2 16 1.7 4.5-1.5 30.5H7L5.5 30 7.2 25.5 6 9.5z" />
      <path fill="none" stroke="#4d3518" strokeWidth="0.9" d="M7.2 25.5h9.6M12 32v28M8 47h8" opacity="0.65" />
      <path fill="none" stroke="#c9ccd1" strokeWidth="1.7" strokeLinecap="round" d="M4.5 27.6h15M4.5 30.4h15" />
      <path fill="none" stroke="#5a5d63" strokeWidth="0.8" d="M4.5 29h15" />
    </svg>
  );
}
