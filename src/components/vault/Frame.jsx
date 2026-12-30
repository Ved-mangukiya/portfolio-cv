import { memo, useEffect, useRef } from "react";
import { Plate } from "../Plate";
import { PushPin, Tape } from "../stage/DeskBits";
import { GreasePencil } from "../stage/GreasePencil";
import { splitTitle } from "../viewer/title";
import { isClient } from "./filters";
import { chance } from "./layout";
import { PencilNumber } from "./PencilNumber";

/** Asks for the 600px file only, whatever the pixel density of the screen. */
const small = (w) => `${Math.floor(Math.min(w, 590 / (globalThis.devicePixelRatio || 1)))}px`;

const chosen = (post) => post.archiveTier === "flagship";

export const cellStyle = (box, [top, right, bottom, left]) => ({
  left: box.x - left,
  top: box.y - top,
  width: box.w + left + right,
  height: box.h + top + bottom,
  padding: `${top}px ${right}px ${bottom}px ${left}px`,
  transform: box.turn ? `rotate(${box.turn}deg)` : undefined,
  transformOrigin: `${left + box.w / 2}px ${top + box.h / 2}px`,
});

/** The pencil mark as the loupe sees it: the very one on the strip, not another one drawing itself. */
function MarkUnderGlass({ id }) {
  const paper = useRef(null);
  useEffect(() => {
    const copy = () => {
      const from = document.querySelector(`.table li[data-id="${id}"] .exp__chosen canvas`);
      const to = paper.current;
      if (!from) return;
      to.width = from.width;
      to.height = from.height;
      to.style.cssText = from.style.cssText;
      to.getContext("2d").drawImage(from, 0, 0);
    };
    copy();
    // It may still have been drawing.
    const later = setTimeout(copy, 900);
    return () => clearTimeout(later);
  }, [id]);
  return (
    <span className="gpencil exp__chosen">
      <canvas ref={paper} width="1" height="1" />
    </span>
  );
}

/** What a 35mm film carries besides the picture: figures in its edge, and the red circle on a chosen frame. */
function FilmPrint({ post, lang, titled, glass }) {
  return (
    <>
      <span className="exp__edge">
        <b>{post.number}</b>
        {isClient(post) && <span>{lang === "gu" ? "ક્લાયન્ટ" : "Client"}</span>}
      </span>
      {titled ? (
        <span className="exp__title">
          <b>{splitTitle(post.title[lang])[0]}</b>
          {titled === "full" && <span>{post.badge[lang]}</span>}
        </span>
      ) : (
        <span className="exp__edge exp__edge--foot">
          <span>{post.badge[lang]}</span>
        </span>
      )}
      {chosen(post) && (glass ? <MarkUnderGlass id={post.id} /> : <GreasePencil shape="circle" seed={post.number} className="exp__chosen" />)}
    </>
  );
}

/** The number somebody wrote under a print, circled when it is one of the fifteen. */
function WallNote({ post, box, lang }) {
  return (
    <span className="exp__note" style={box.note}>
      <span className="exp__number">
        <span className="sr-only">{post.number}</span>
        <PencilNumber value={post.number} />
        {chosen(post) && <GreasePencil shape="circle" seed={post.number} className="exp__ring" />}
      </span>
      <span className="exp__name">{splitTitle(post.title[lang])[0]}</span>
    </span>
  );
}

const taped = (post) => chance(post.id, 7) < 0.56;

/** The picture and whatever belongs to it in this view. The image itself is never remounted when the view changes. */
export const FrameFace = memo(function FrameFace({ post, box, view, lang, titled, glass }) {
  const wall = view === "board";
  return (
    <>
      <span className="exp__print" style={{ width: box.w, height: box.h }}>
        <Plate post={post} className="exp__picture" sizes={small(box.w)} eager={glass} />
        {wall && (taped(post) ? <Tape angle={Math.round(chance(post.id, 8) * 16 - 8)} width={Math.round(56 + chance(post.id, 9) * 34)} /> : <PushPin />)}
      </span>
      {wall ? <WallNote post={post} box={box} lang={lang} /> : <FilmPrint post={post} lang={lang} titled={titled} glass={glass} />}
    </>
  );
});
