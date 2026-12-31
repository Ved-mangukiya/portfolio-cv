import { topOf } from "../../../stage/useRunningOrder";

/** The menu bar, and some air under it. */
const BAR = 104;
const frame = () => new Promise(requestAnimationFrame);

/**
 * Stands the page at another place at once. For a cut in the dark, where nobody should see it travel.
 * Takes the first of the places that is on the page, waits a moment if the film is still on its way, and hands the focus
 * to the heading there, so whoever listens to the page arrives too.
 */
export async function landOn(...places) {
  const find = () => places.map((place) => document.querySelector(place)).find(Boolean);
  for (let tries = 0; tries < 90 && !find(); tries += 1) await frame();
  const target = find();
  if (!target) return;
  // Everything on the way there gets its real height first.
  document.querySelectorAll("[data-far]").forEach((block) => block.removeAttribute("data-far"));
  const stand = () => scrollTo({ top: Math.max(0, Math.round(topOf(target) - (target.id ? 0 : BAR))), behavior: "instant" });
  stand();
  const heading = target.querySelector("h2, h3") || target;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  // What has just come into view may settle at another height than was reserved for it.
  await frame();
  await frame();
  stand();
}
