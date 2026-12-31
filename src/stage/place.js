/**
 * Where the visitor was when this tab last left the page. The acts arrive a moment after the opening, so until then
 * the page is kept as tall as it was: that is all a browser needs to put someone back after a reload.
 */
const KEY = "vm-place";

const saved = () => {
  if (performance.getEntriesByType("navigation")[0]?.type === "navigate") return null;
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
};

export const place = saved() || { y: 0, tall: 0 };

/**
 * Puts the visitor back into the same act, as far down in it as before. Blocks above may have been shorter or taller when
 * the place was written down, because far ones get their real height a moment later. Whoever has scrolled since stays there.
 */
export function backToPlace() {
  const act = place.act && !location.hash && Math.abs(scrollY - place.y) < 3 && document.getElementById(place.act);
  if (act) scrollTo({ top: Math.round(act.getBoundingClientRect().top + scrollY + place.into), behavior: "instant" });
}

addEventListener("pagehide", () => {
  const act = [...document.querySelectorAll("#main section[id]:not(#top)")].findLast((el) => el.getBoundingClientRect().top <= innerHeight / 2);
  try {
    sessionStorage.setItem(
      KEY,
      JSON.stringify({ y: Math.round(scrollY), tall: document.documentElement.scrollHeight, act: act?.id, into: act && Math.round(-act.getBoundingClientRect().top) })
    );
  } catch {
    // Private windows may refuse storage. The page then starts from the top.
  }
});
