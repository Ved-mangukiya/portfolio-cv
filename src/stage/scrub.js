import { useEffect, useEffectEvent } from "react";
import { clamp, reducedMotion } from "../components/stage/craft";

/**
 * One clock for everything the scroll moves by hand. A scene says which part of the page drives it and how to draw
 * itself at a place between 0 and 1. It follows the scroll with a little weight and works the same in both directions.
 * The clock stops as soon as every scene has arrived, and nothing is measured while the page scrolls.
 */

/** From the top edge, the height of the element and the height of the screen to a place between 0 and 1. */
const RANGES = {
  /** A tall track with a sticky stage in it: from the moment the stage holds still to the moment it lets go. */
  pin: (top, height, screen) => -top / Math.max(1, height - screen),
  /** From the first pixel at the bottom of the screen to the last one leaving at the top. */
  pass: (top, height, screen) => (screen - top) / (screen + height),
  /** From the first pixel at the bottom of the screen until the top edge reaches the top. */
  enter: (top, height, screen) => (screen - top) / screen,
  /** From the bottom edge at the bottom of the screen until it leaves at the top. */
  leave: (top, height, screen) => (screen - top - height) / screen,
};

const scenes = new Set();
let frame = 0;
let last = 0;
let lastY = 0;
let speed = 0;
let page;

const screenHeight = () => document.documentElement.clientHeight || innerHeight;

function measure(scene) {
  scene.top = scene.el.getBoundingClientRect().top + scrollY;
  scene.height = scene.el.offsetHeight;
}

const ask = () => {
  frame ||= requestAnimationFrame(tick);
};

function remeasure() {
  scenes.forEach(measure);
  ask();
}

function tick(now) {
  frame = 0;
  // The clock was standing still before the first frame. A late frame counts in full, so a scene never falls behind on a busy computer.
  const fresh = !last;
  const step = fresh ? 16.7 : now - last;
  const y = scrollY;
  const screen = screenHeight();
  // Screens a second, smoothed, so a scene can lean into the movement and straighten up again.
  const rush = fresh ? 0 : ((y - lastY) / screen / step) * 1000;
  speed += (rush - speed) * (1 - Math.exp(-step / 90));
  if (Math.abs(speed) < 0.004) speed = 0;
  last = now;
  lastY = y;
  let moving = speed !== 0;
  for (const scene of scenes) {
    const top = scene.top - y;
    const goal = clamp(scene.range(top, scene.height, screen));
    const near = top < screen * 2 && top + scene.height > -screen;
    const first = scene.now === null;
    if (!first && goal === scene.now && (!scene.lean || !near || !speed)) continue;
    // A jump, or a scene nobody can see: be there at once.
    if (first || !near || Math.abs(goal - scene.now) * scene.height > screen * 3) scene.now = goal;
    else {
      scene.now += (goal - scene.now) * (1 - Math.exp(-step / scene.weight));
      if (Math.abs(goal - scene.now) * scene.height < 0.5) scene.now = goal;
      else moving = true;
    }
    scene.paint(scene.now, speed);
  }
  if (moving) ask();
  else last = 0;
}

/** The same without React. Returns a way to stop. */
export function scrub(el, paint, { range = "pin", weight = 90, lean = false } = {}) {
  const scene = { el, paint, range: typeof range === "function" ? range : RANGES[range], weight, lean, now: null, top: 0, height: 0 };
  if (!scenes.size) {
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", remeasure, { passive: true });
    page = new ResizeObserver(remeasure);
    page.observe(document.body);
  }
  measure(scene);
  scenes.add(scene);
  page.observe(el);
  ask();
  return () => {
    scenes.delete(scene);
    page.unobserve(el);
    if (scenes.size) return;
    removeEventListener("scroll", ask);
    removeEventListener("resize", remeasure);
    page.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  };
}

/**
 *   ref      the element whose place on the page counts. It must not be moved by a transform itself.
 *   paint    (at 0–1, screens per second) => draw. Only called when something changed.
 *   range    "pin" | "pass" | "enter" | "leave" | (top, height, screen) => at
 *   weight   milliseconds it trails behind the wheel. 0 is glued to it.
 *   lean     also paint while the page moves, for scenes that use the speed
 *   calm     the place that is drawn, once, for visitors who asked for less motion
 *   on       false switches it off
 */
export function useScrub(ref, paint, { range = "pin", weight = 90, lean = false, calm = 1, on = true } = {}) {
  const draw = useEffectEvent(paint);
  const where = useEffectEvent((...at) => (typeof range === "function" ? range(...at) : RANGES[range](...at)));
  useEffect(() => {
    if (!on || !ref.current) return undefined;
    if (reducedMotion()) {
      draw(calm, 0);
      return undefined;
    }
    return scrub(ref.current, (at, rush) => draw(at, rush), { range: (...at) => where(...at), weight: Math.max(1, weight), lean });
  }, [ref, on, weight, lean, calm]);
}

/** A part of the way as its own way from 0 to 1, with a soft start and a soft stop: span(at, 0.2, 0.5). */
export function span(at, from, to, soft = true) {
  const t = clamp((at - from) / (to - from));
  return soft ? t * t * (3 - 2 * t) : t;
}

export const mix = (a, b, t) => a + (b - a) * t;
