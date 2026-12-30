import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { SHUTTER_MS, placeOf, shutterTravel } from "./shutter";
import { lensShutter } from "./still";

const { src, frames, at } = lensShutter;
const box = Object.fromEntries(Object.entries(at).map(([side, value]) => [side, `${value}%`]));
/** Share of a step during which one picture gives way to the next; the rest of the step it stands sharp. */
const SWAP = 0.45;

/**
 * The iris in photographs, on top of the big one, which is `lens.current`. They lie in a pile, each closed a little
 * further than the one below, and only ever change their opacity: scrolling does it through the stylesheet, a click
 * through fire().
 */
export function Iris({ ref, lens }) {
  const pile = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [gone, setGone] = useState(0);

  useEffect(() => {
    let left = false;
    const load = async () => {
      const film = new Image();
      film.src = src;
      await film.decode().catch(() => {});
      if (!left && film.naturalWidth) setLoaded(true);
    };
    // Nobody needs it in the first second, and it must not compete with what they do need.
    const id = setTimeout(load, document.readyState === "complete" ? 300 : 1500);
    return () => {
      left = true;
      clearTimeout(id);
    };
  }, []);

  // The stylesheet has to know how far the page scrolls until the glass is out of sight.
  useEffect(() => {
    const host = lens.current;
    const measured = new ResizeObserver(() => host.clientWidth && setGone(Math.round(placeOf(host).gone)));
    for (const part of [host, host.closest("section")]) if (part) measured.observe(part);
    return () => measured.disconnect();
  }, [lens]);

  useImperativeHandle(ref, () => ({
    fire() {
      if (!pile.current) return;
      const step = Math.min(frames, (window.scrollY / gone) * frames);
      const from = Math.floor(step) + Math.min(1, (step % 1) / SWAP);
      [...pile.current.children].forEach((picture, k) => {
        const opacity = Array.from({ length: 31 }, (_, i) => Math.min(1, Math.max(0, from + (frames - from) * shutterTravel(i / 30) - k)));
        picture.animate({ opacity }, SHUTTER_MS);
      });
    },
  }), [gone]);

  if (!loaded || !gone) return null;
  // A new pile for every new distance: Chrome does not move a scroll animation that has already begun.
  return (
    <span key={gone} ref={pile} className="optic__iris" style={{ ...box, "--gone": `${gone}px` }}>
      {Array.from({ length: frames }, (_, k) => (
        <i key={k} style={{ "--k": k, backgroundImage: `url(${src})`, backgroundSize: `${frames * 100}% 100%`, backgroundPositionX: `${(k / (frames - 1)) * 100}%` }} />
      ))}
    </span>
  );
}
