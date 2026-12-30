/** The shutter and the closing iris, shared by the live lens and by its photographs. */
export const SHUTTER_MS = 500;

/**
 * How far the blades have gone: 0 is where they stood, 1 is shut. They meet after 88 ms, on the second knock of
 * playProjectorClick(), stay shut for a moment and open again more slowly.
 */
export const shutterTravel = (t) => {
  if (t < 0.176) return (t / 0.176) ** 2;
  if (t < 0.3) return 1;
  return (1 - (t - 0.3) / 0.7) ** 3;
};

/** The click goes through the whole lens: away from the finger, back as the blades meet, still again. */
export const KICK = [
  { transform: "none", easing: "ease-out" },
  { transform: "translate(0.06%, 0.2%) rotate(0.09deg)", offset: 0.12, easing: "ease-in-out" },
  { transform: "translate(-0.05%, 0.07%) rotate(-0.07deg)", offset: 0.34, easing: "ease-in-out" },
  { transform: "translate(0.02%, -0.04%) rotate(0.02deg)", offset: 0.6, easing: "ease-in-out" },
  { transform: "none" },
];

/** The light is gone before the blades have met, and comes back once they stand open again. */
export const TORCH_OUT = { offset: [0, 0.05, 0.6, 1], easing: ["ease-out", "linear", "ease-in-out", "linear"] };

/**
 * Where the middle of the lens is on the first screen, and how far the page scrolls until it is out of sight. Where
 * the opening is pinned the lens does not move, and it is gone once the next act has come up over it.
 */
export function placeOf(host) {
  let pinned = host.parentElement;
  while (pinned && getComputedStyle(pinned).position !== "sticky") pinned = pinned.parentElement;
  const box = host.getBoundingClientRect();
  const frame = pinned?.getBoundingClientRect();
  const y = box.top + box.height * 0.52 - (pinned ? frame.top : -window.scrollY);
  return { x: box.left + box.width / 2, y, pinned: Boolean(pinned), gone: Math.max(1, pinned ? frame.height - y : y) };
}
