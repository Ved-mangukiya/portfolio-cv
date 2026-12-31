import { useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { playPaperSlide } from "../../utils/feedbackEngine";
import { takeOff } from "../viewer/flight";
import { cellStyle, FrameFace } from "./Frame";
import { board, filmAcross, filmDown } from "./layout";
import Loupe from "./Loupe";
import "./Table.css";

const EASE = "cubic-bezier(0.19, 1, 0.22, 1)";

/**
 * The designs, as film on the light table or as prints on the wall. All fifty are positioned from numbers in
 * one parent, so when the filter or the view changes each picture glides from where it was to where it is now.
 *
 *   ref.remember(mode)   call it just before such a change. mode "top" goes back to the first strip,
 *                        "stay" keeps the picture in the middle of the screen in the middle.
 */
export default function Table({ ref, shown, view, lang, t, tier, scroller, onOpen }) {
  const root = useRef(null);
  const loupe = useRef(null);
  const memory = useRef(null);
  const landing = useRef(0);
  const [width, setWidth] = useState(0);
  const down = width < 700;
  // Without a pointer there is no loupe, so the name is printed under the frame, and the format too where there is a second line for it.
  const titled = down ? "full" : tier.isTouch && "name";

  useLayoutEffect(() => {
    const el = root.current;
    const read = () => setWidth(Math.floor(el.clientWidth));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(() => {
    if (!width) return null;
    if (view === "board") return board(shown, width);
    if (down) return filmDown(shown, width, { caption: lang === "gu" ? 70 : 60 });
    return filmAcross(shown, width, { caption: titled ? (lang === "gu" ? 34 : 28) : 0 });
  }, [shown, view, width, down, titled, lang]);

  useImperativeHandle(
    ref,
    () => ({
      remember(mode) {
        memory.current = { mode, layout, top: scroller.current.scrollTop, offset: root.current.offsetTop };
      },
      first: () => root.current.querySelector("button"),
    }),
    [layout, scroller]
  );

  useLayoutEffect(() => {
    const was = memory.current;
    memory.current = null;
    if (!was?.layout || !layout) return;
    const pane = scroller.current;
    const tall = pane.clientHeight;
    const offset = root.current.offsetTop;
    let top = 0;
    if (was.mode === "stay") {
      const middle = was.top + tall / 2 - was.offset;
      let best = null;
      for (const [id, b] of was.layout.boxes) {
        const far = Math.abs(b.y + b.h / 2 - middle);
        if (layout.boxes.has(id) && (!best || far < best.far)) best = { id, far };
      }
      const b = best && layout.boxes.get(best.id);
      if (b && was.top > 40) top = b.y + b.h / 2 + offset - tall / 2;
    }
    pane.scrollTop = top;
    top = pane.scrollTop;
    if (tier.reduceMotion) return;
    let n = 0;
    for (const cell of root.current.querySelectorAll("li[data-id]")) {
      const now = layout.boxes.get(cell.dataset.id);
      const y = now.y + offset - top;
      const old = was.layout.boxes.get(cell.dataset.id);
      const oldY = old && old.y + was.offset - was.top;
      const seen = y < tall && y + now.h > 0;
      if (!seen && !(old && oldY < tall && oldY + old.h > 0)) continue;
      if (!old) {
        cell.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 90, fill: "backwards" });
        continue;
      }
      // Something that was far away comes in from just outside the screen.
      const from = Math.min(tall + 60, Math.max(-old.h - 60, oldY));
      const dx = old.x + old.w / 2 - (now.x + now.w / 2);
      const dy = from + old.h / 2 - (y + now.h / 2);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(old.w - now.w) < 1 && old.turn === now.turn) continue;
      cell.animate(
        [{ transform: `translate(${dx}px, ${dy}px) rotate(${old.turn}deg) scale(${old.w / now.w})` }, { transform: `translate(0px, 0px) rotate(${now.turn}deg) scale(1)` }],
        { duration: 440, easing: EASE, delay: Math.min(n, 16) * 7, fill: "backwards" }
      );
      n += 1;
    }
    if (!n) return;
    playPaperSlide();
    // Off the film there is no film edge to print on.
    const el = root.current;
    el.dataset.gliding = "1";
    clearTimeout(landing.current);
    landing.current = setTimeout(() => delete el.dataset.gliding, 420);
  }, [layout, scroller, tier.reduceMotion]);
  useLayoutEffect(() => () => clearTimeout(landing.current), []);

  const magnify = view === "sheet" && !titled && layout && shown.length > 0;
  // As wide as a frame is tall, more or less, like the real thing on real film.
  const radius = magnify ? Math.round(Math.min(118, Math.max(84, layout.boxes.get(shown[0].id).h * 0.62))) : 0;

  // Somebody left the loupe on the first strip, on a frame worth a closer look.
  useLayoutEffect(() => {
    if (!magnify) return;
    const spot = Math.min(width * 0.7, layout.strips[0].w * 0.8);
    const away = (p) => {
      const b = layout.boxes.get(p.id);
      return b.strip ? Infinity : Math.abs(b.x + b.w / 2 - spot) + (p.onPage ? 0 : 160);
    };
    const pick = shown.reduce((best, p) => (away(p) < away(best) ? p : best));
    const b = layout.boxes.get(pick.id);
    // Low enough to leave the headline alone.
    loupe.current.rest(b.x + b.w * 0.46, Math.max(b.y + b.h * 0.4, radius + 6), pick.id);
  }, [magnify, layout, shown, width, radius]);

  const onPointerMove = (e) => {
    if (!magnify || e.pointerType === "touch") return;
    const r = root.current.getBoundingClientRect();
    const id = e.target.closest("li[data-id]")?.dataset.id;
    loupe.current.put(e.clientX - r.left, e.clientY - r.top, id, e.clientY > innerHeight - 230);
  };
  const onFocus = (e) => {
    if (!magnify || !e.target.matches(":focus-visible")) return;
    const id = e.target.closest("li[data-id]")?.dataset.id;
    const b = layout.boxes.get(id);
    const low = e.target.getBoundingClientRect().bottom > innerHeight - 90;
    if (b) loupe.current.put(b.x + b.w / 2, b.y + b.h / 2, id, low);
  };
  /** Arrow keys walk over the frames. Up and down go to the nearest one on the next strip. */
  const onKeyDown = (e) => {
    const id = e.target.closest("li[data-id]")?.dataset.id;
    const i = shown.findIndex((p) => p.id === id);
    if (i < 0) return;
    let next = null;
    if (e.key === "ArrowRight") next = shown[i + 1];
    else if (e.key === "ArrowLeft") next = shown[i - 1];
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const b = layout.boxes.get(id);
      const way = e.key === "ArrowDown" ? 1 : -1;
      const far = (p) => {
        const c = layout.boxes.get(p.id);
        const dy = (c.y + c.h / 2 - (b.y + b.h / 2)) * way;
        return dy < Math.min(b.h, c.h) * 0.45 ? Infinity : dy + Math.abs(c.x + c.w / 2 - (b.x + b.w / 2)) * 2;
      };
      next = shown.reduce((best, p) => (far(p) < (best ? far(best) : Infinity) ? p : best), null);
    } else return;
    e.preventDefault();
    e.stopPropagation();
    if (next) root.current.querySelector(`li[data-id="${next.id}"] button`).focus();
  };

  return (
    <div ref={root} className="table" data-view={view} data-down={down || undefined} style={{ height: layout?.height }} onPointerMove={onPointerMove} onFocus={onFocus} onKeyDown={onKeyDown}>
      {layout?.strips.map((s, i) => (
        <i key={i} className="film" data-down={s.down || undefined} aria-hidden="true" style={{ left: s.x, top: s.y, width: s.w, height: s.h, transform: s.turn ? `rotate(${s.turn}deg)` : undefined }} />
      ))}
      <ul>
        {layout &&
          shown.map((post) => {
            const box = layout.boxes.get(post.id);
            return (
              <li key={post.id} data-id={post.id} className="exp" style={cellStyle(box, layout.pad)}>
                <button
                  type="button"
                  onClick={(e) => {
                    takeOff(e.currentTarget, post.id);
                    onOpen(post.id);
                  }}
                >
                  <FrameFace post={post} box={box} view={view} lang={lang} titled={titled} />
                </button>
              </li>
            );
          })}
      </ul>
      {magnify && <Loupe ref={loupe} posts={shown} layout={layout} radius={radius} lang={lang} t={t} />}
    </div>
  );
}
