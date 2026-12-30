import { useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { playLoupeFocus } from "../../utils/feedbackEngine";
import { splitTitle } from "../viewer/title";
import { isClient } from "./filters";
import { cellStyle, FrameFace } from "./Frame";
import "./Loupe.css";

const POWER = 2.5;

/**
 * A magnifier that stands on the table. Under the glass is the same strip, drawn again 2.5 times larger,
 * so whatever it passes over (picture, film edge, the red pencil) is what you see. Moving it only
 * changes two transforms.
 *
 *   radius              of the glass, px
 *   ref.put(x, y, id)   table coordinates, and the frame that is under them
 */
export default function Loupe({ ref, posts, layout, radius, lang, t }) {
  const stand = useRef(null);
  const scene = useRef(null);
  const spot = useRef(null);
  const [id, setId] = useState(null);
  const dwell = useRef(0);
  const slide = useRef(0);

  const place = useCallback(
    (x, y) => {
      const { dataset } = stand.current;
      // Called from far away, it slides over the table to the hand. Near the hand it simply follows.
      if (spot.current && Math.hypot(x - spot.current[0], y - spot.current[1]) > radius * 1.6) {
        dataset.slide = "1";
        clearTimeout(slide.current);
        slide.current = setTimeout(() => delete dataset.slide, 200);
      }
      spot.current = [x, y];
      stand.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      scene.current.style.transform = `translate3d(${radius - x * POWER}px, ${radius - y * POWER}px, 0) scale(${POWER})`;
    },
    [radius]
  );

  useImperativeHandle(
    ref,
    () => ({
      put(x, y, next, low) {
        place(x, y);
        stand.current.dataset.low = low ? "1" : "";
        if (!next || next === stand.current.dataset.on) return;
        stand.current.dataset.on = next;
        setId(next);
        // Only when it settles on a frame, not on every frame it passes.
        clearTimeout(dwell.current);
        dwell.current = setTimeout(playLoupeFocus, 140);
      },
      /** Set down without a sound. */
      rest(x, y, next) {
        place(x, y);
        stand.current.dataset.on = next;
        setId(next);
      },
    }),
    [place]
  );
  useLayoutEffect(
    () => () => {
      clearTimeout(dwell.current);
      clearTimeout(slide.current);
    },
    []
  );

  const i = posts.findIndex((p) => p.id === id);
  const post = posts[i];
  const [name, kind] = post ? splitTitle(post.title[lang]) : [];
  const box = post && layout.boxes.get(post.id);
  const strip = box && layout.strips[box.strip];
  const near = post ? posts.slice(Math.max(0, i - 1), i + 2).filter((p) => layout.boxes.get(p.id)?.strip === box.strip) : [];

  return (
    <div ref={stand} className="loupe" style={{ "--r": `${radius}px` }} aria-hidden="true" hidden={!post}>
      <div className="loupe__ring">
        <div className="loupe__glass">
          <div ref={scene} className="loupe__scene">
            {strip && <i className="film" style={{ left: strip.x, top: strip.y, width: strip.w, height: strip.h, transform: `rotate(${strip.turn}deg)` }} />}
            {near.map((p) => (
              <span key={p.id} className="exp" style={cellStyle(layout.boxes.get(p.id), layout.pad)}>
                <FrameFace post={p} box={layout.boxes.get(p.id)} view="sheet" lang={lang} glass />
              </span>
            ))}
          </div>
          <i className="loupe__shine" />
        </div>
      </div>
      {post && (
        <p className="loupe__tag">
          <b>{name}</b>
          <span>
            {kind || post.badge[lang]}, {isClient(post) ? t("Client Work", "ક્લાયન્ટ કામ") : t("Concept", "કોન્સેપ્ટ")}
          </span>
        </p>
      )}
    </div>
  );
}
