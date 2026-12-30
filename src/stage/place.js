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

addEventListener("pagehide", () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ y: Math.round(scrollY), tall: document.documentElement.scrollHeight }));
  } catch {
    // Private windows may refuse storage. The page then starts from the top.
  }
});
