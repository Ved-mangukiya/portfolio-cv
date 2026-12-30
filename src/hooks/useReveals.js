import { useEffect } from "react";

/**
 * One observer for every [data-reveal] on the page, including ones mounted later.
 * Marks each with data-in once, then forgets it. No scroll listeners.
 */
export function useReveals() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.documentElement.classList.remove("js");
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          entry.target.setAttribute("data-in", "");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
    );
    const watch = (root) => {
      if (root.nodeType !== 1) return;
      if (root.matches("[data-reveal]:not([data-in])")) io.observe(root);
      root.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => io.observe(el));
    };
    watch(document.body);
    const mo = new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach(watch)));
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}
