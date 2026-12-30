import { useEffect, useRef } from "react";
import { asset } from "../../../config/portfolioData";
import { Plate } from "../../Plate";
import { Label, Note, Open } from "./parts";
import { lightRoom } from "./room";
import { seatRow } from "./seats";
import { anchorOf } from "./works";
import "./Projection.css";

const ROWS = [0.78, 0.7, 0.6, 0.52, 0.45, 0.385, 0.325].map(seatRow);

/**
 * The poster is the only lamp in an empty cinema. You start close to the screen; scrolling walks you back through the
 * seats until you see how big it is. Every layer scales around the same vanishing point by its real distance.
 */
export function Projection({ post }) {
  const root = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    let live = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const img = new Image();
        img.src = asset(post.thumb);
        img
          .decode()
          .then(() => {
            const css = getComputedStyle(root.current);
            const [top, height] = ["--top", "--tall"].map((v) => Number.parseFloat(css.getPropertyValue(v)));
            return lightRoom(canvas.current, img, { top, height, ratio: post.size[0] / post.size[1] });
          })
          .then((glow) => live && root.current.style.setProperty("--glow", glow))
          .catch(() => {});
      },
      { rootMargin: "120% 0px" }
    );
    io.observe(root.current);
    return () => {
      live = false;
      io.disconnect();
    };
  }, [post]);

  return (
    <article id={anchorOf(post)} ref={root} className="proj" style={{ "--ratio": post.size[0] / post.size[1] }}>
      <div className="proj__track">
        <div className="proj__frame">
          <div className="proj__screen">
            <canvas ref={canvas} className="proj__room" aria-hidden="true" />
            <Open post={post} className="proj__poster">
              <Plate post={post} sizes="(min-aspect-ratio: 1/1) 62vh, 94vw" />
            </Open>
          </div>
          {ROWS.map((row, i) => (
            <svg
              key={row.depth}
              aria-hidden="true"
              className={`proj__row proj__row--${"abcdefg"[i]}`}
              viewBox={`0 ${-row.line} 240 ${row.tall}`}
              style={{ "--y": row.top, "--h": row.tall }}
            >
              <path className="proj__seat" d={row.body} />
              <path className="proj__rim" d={row.rim} strokeWidth={row.line} style={{ stroke: `url(#proj-fall)`, opacity: 0.16 + row.depth ** 2 }} />
            </svg>
          ))}
          <Figure />
          <div className="proj__shutter" aria-hidden="true" />
        </div>
      </div>
      <div className="proj__side">
        <Label post={post} className="proj__label" />
        <Note post={post} shape="arrow" seed={7} className="proj__note" />
      </div>
    </article>
  );
}

/** Somebody came to look. Seen from behind, with the long shadow the screen gives them. */
function Figure() {
  return (
    <svg aria-hidden="true" className="proj__figure" viewBox="-60 -180 120 330">
      <defs>
        <linearGradient id="proj-fall" gradientUnits="userSpaceOnUse" x1="0" x2="240" y1="0" y2="0">
          <stop offset="0.12" stopColor="var(--glow)" stopOpacity="0.05" />
          <stop offset="0.4" stopColor="var(--glow)" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="var(--glow)" stopOpacity="0.9" />
          <stop offset="0.88" stopColor="var(--glow)" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="proj-shade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#040303" stopOpacity="0.94" />
          <stop offset="0.45" stopColor="#040303" stopOpacity="0.5" />
          <stop offset="1" stopColor="#040303" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill="url(#proj-shade)" d="M-13-2C-20 40-34 96-46 148H44C32 96 20 40 13-2Z" />
      <path
        className="proj__body"
        d="M0-172c6.2 0 9.6 4.6 9.4 11.4-.2 6.2-2.6 10.2-4.6 12.2.2 3.4 1.4 5 5.2 6.4 7.4 2.6 12.6 4.4 14.6 10.8 2.4 8.2 3 20.6 3.6 31.4.4 7.6-.6 13.6-1.8 19.2-.6 3-4 3.4-4.8.6-.6-2.2-.2-5-.6-8.4-.8-7.6-2.4-14.8-3.4-22 .2 9 1.4 17 1.6 26 .3 14-1.4 26-2.4 39-.8 11-1.2 22-2 33.4-.2 3 3.4 4.4 5 7 1 1.8 0 4.6-2.4 5H9.6C7.4 0 6.6-1.8 6.6-4 6.4-16 5.6-28 4-40 2.8-50 1.4-59 .4-69-.8-59-2.4-50-3.6-40-5.2-28-6-16-6.2-4c0 2.2-1.2 4-3.2 4h-8.4c-2.4 0-3.4-2.8-2.2-4.8 1.6-2.6 4.8-4 4.6-7-.8-11.4-1.4-22.4-2.2-33.4-1-13-2.6-25-2.2-39 .2-8 1.2-15 1.4-23-1.4 5.2-2.8 9.8-3 14.6-.1 3.2 2 6.4 1.2 10-1 4-5.4 3.8-6.6-.2-1.6-5.4-2.4-10.6-1.8-16.8.8-9.2 2-21.6 4.6-29.6 2-6.4 7-8.2 14.2-10.8 3.8-1.4 5-3 5.2-6.4-2-2-4.6-6-4.8-12.2C-9.6-167.4-6.2-172 0-172Z"
      />
    </svg>
  );
}
