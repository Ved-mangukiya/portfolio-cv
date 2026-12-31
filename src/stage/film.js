import { useEffect, useRef } from "react";
import { asset } from "../config/portfolioData";
import { onProcessor } from "../hooks/usePerformanceTier";

/**
 * Pictures rendered beforehand and played by hand: the scroll or the pointer says which frame is up. It looks the same
 * on a phone, on a big screen and on a computer without a graphics chip, and it runs backwards as well as forwards.
 *
 *   sheet     { src, cols, rows }   every frame on one picture, for small things
 *   files     (i) => src            one file a frame, for large ones. Only the neighbours of the frame on screen stay decoded.
 *   frames    how many there are
 *   blend     fade between two neighbours, so a slow hand sees no steps
 */
export function createFilm(canvas, { sheet, files, frames, blend = false, ahead = 7, onReady }) {
  const ctx = canvas.getContext("2d");
  const held = new Map();
  const asked = new Set();
  const gone = new AbortController();
  const steps = onProcessor() ? 2 : 8;
  let at = -1;
  let drawn = "";
  let ready = false;

  const fetchPicture = async (src) => {
    const answer = await fetch(asset(src), { signal: gone.signal });
    if (!answer.ok) throw new Error(`${src}: ${answer.status}`);
    return createImageBitmap(await answer.blob());
  };

  const put = (i, alpha) => {
    const picture = held.get(sheet ? 0 : i);
    if (!picture) return false;
    ctx.globalAlpha = alpha;
    const { width, height } = canvas;
    if (!sheet) ctx.drawImage(picture, 0, 0, width, height);
    else {
      const w = picture.width / sheet.cols;
      const h = picture.height / sheet.rows;
      ctx.drawImage(picture, (i % sheet.cols) * w, Math.floor(i / sheet.cols) * h, w, h, 0, 0, width, height);
    }
    return true;
  };

  const draw = () => {
    if (at < 0) return;
    const low = Math.min(frames - 1, Math.floor(at));
    const part = blend && low < frames - 1 ? Math.round((at - low) * steps) / steps : 0;
    let a = blend ? low : Math.min(frames - 1, Math.round(at));
    // Not here yet: the nearest one that is, so there is never a hole.
    if (!sheet && !held.has(a)) {
      const near = [...held.keys()].sort((x, y) => Math.abs(x - a) - Math.abs(y - a))[0];
      if (near === undefined) return;
      a = near;
    }
    const key = `${a}:${part}`;
    if (key === drawn) return;
    if (sheet && !held.has(0)) return;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    put(a, 1);
    if (part) put(a + 1, part);
    drawn = key;
    if (!ready) {
      ready = true;
      canvas.dataset.ready = "";
      onReady?.();
    }
  };

  const want = (i) => {
    if (i < 0 || i >= frames || asked.has(i)) return;
    asked.add(i);
    fetchPicture(files(i)).then(
      (picture) => {
        if (gone.signal.aborted || Math.abs(i - Math.max(0, at)) > ahead * 2) {
          picture.close();
          asked.delete(i);
          return;
        }
        held.set(i, picture);
        if (Math.abs(i - at) <= 1.5 || !ready) {
          drawn = "";
          draw();
        }
      },
      () => asked.delete(i)
    );
  };

  const surround = () => {
    if (sheet) return;
    const now = Math.round(Math.max(0, at));
    for (const [i, picture] of held) {
      if (Math.abs(i - now) <= ahead * 2) continue;
      picture.close();
      held.delete(i);
      asked.delete(i);
    }
    want(now);
    for (let d = 1; d <= ahead; d += 1) {
      want(now + d);
      want(now - d);
    }
  };

  return {
    /** Fetch what is needed first. Until then nothing has been asked of the network. */
    load() {
      if (sheet && !asked.has(0)) {
        asked.add(0);
        fetchPicture(sheet.src).then(
          (picture) => {
            if (gone.signal.aborted) return picture.close();
            held.set(0, picture);
            drawn = "";
            draw();
          },
          () => asked.delete(0)
        );
      }
      surround();
    },
    /** `frame` may lie between two frames. */
    show(frame) {
      const next = Math.min(frames - 1, Math.max(0, frame));
      const turned = Math.round(next) !== Math.round(at);
      at = next;
      if (turned && asked.size) surround();
      draw();
    },
    free() {
      gone.abort();
      held.forEach((picture) => picture.close());
      held.clear();
    },
  };
}

/**
 * The same for a <canvas ref={ref}>. Loads when the canvas comes within `near` of the screen and lets go when it leaves the page.
 * Returns a ref to the film: film.current?.show(12.5)
 */
export function useFilm(ref, { near = "120% 0px", on = true, ...options }) {
  const film = useRef(null);
  const settings = useRef(options);
  useEffect(() => {
    if (!on || !ref.current) return undefined;
    const reel = createFilm(ref.current, settings.current);
    film.current = reel;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        reel.load();
      },
      { rootMargin: near }
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      reel.free();
      film.current = null;
    };
  }, [ref, near, on]);
  return film;
}
