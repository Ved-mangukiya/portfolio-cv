/**
 * One picture makes way for another inside the viewer. Both functions are called while the old picture is still there. They
 * leave a copy of it behind and return what is to be done once the new one stands in its place.
 */

const VELVET = "cubic-bezier(0.22, 1, 0.36, 1)";

/** A copy of the picture without anything one could press, on exactly the same spot. */
function copyOf(art) {
  const from = art.querySelector("img");
  if (!from || !art.offsetWidth) return null;
  const copy = document.createElement("span");
  copy.className = "viewer__copy";
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, { left: `${art.offsetLeft}px`, top: `${art.offsetTop}px`, width: `${art.offsetWidth}px`, height: `${art.offsetHeight}px`, background: art.style.background });
  copy.append(Object.assign(new Image(), { alt: "", decoding: "sync", draggable: false, src: from.currentSrc || from.src }));
  // Somebody leafing quickly: only the newest copy is worth seeing.
  art.parentElement.querySelectorAll(".viewer__copy").forEach((old) => old.remove());
  art.parentElement.append(copy);
  return copy;
}
const andGo = (copy, frames, options) => {
  const gone = () => copy.remove();
  copy.animate(frames, { fill: "forwards", ...options }).finished.then(gone, gone);
};

/** To the next design (by = 1) or the one before: the old one swings away on one side, the new one comes round from the other. */
export function passBy(art, by) {
  const copy = copyOf(art);
  if (copy) {
    andGo(
      copy,
      [
        { transform: "none", opacity: 1 },
        { opacity: 0.9, offset: 0.35 },
        { transform: `translate3d(${by * -46}%, 0, -420px) rotateY(${by * 34}deg)`, opacity: 0 },
      ],
      { duration: 420, easing: "cubic-bezier(0.4, 0.1, 0.7, 0.9)" }
    );
  }
  return (next, panel) => {
    next.animate(
      [
        { transform: `translate3d(${by * 52}%, 0, -460px) rotateY(${by * -36}deg)`, opacity: 0 },
        { opacity: 1, offset: 0.45 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 560, easing: VELVET }
    );
    [...(panel?.children || [])].slice(0, 6).forEach((el, i) =>
      el.animate([{ opacity: 0, transform: `translate3d(${by * 26}px, 0, 0)` }, { opacity: 1, transform: "none" }], { duration: 420, delay: 60 + i * 45, easing: VELVET, fill: "backwards" })
    );
  };
}

/** A page of the same piece, turned about its left edge like a page. */
export function leaf(art, by) {
  const copy = copyOf(art);
  const over = "rotateY(-104deg)";
  if (copy && by > 0) {
    copy.style.transformOrigin = "0 50%";
    andGo(copy, [{ transform: "none", opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: over, opacity: 0 }], { duration: 520, easing: "cubic-bezier(0.45, 0, 0.35, 1)" });
    return (next) => next.animate([{ transform: "translate3d(0, 0, -90px)", opacity: 0.35 }, { transform: "none", opacity: 1 }], { duration: 480, easing: VELVET });
  }
  if (copy) {
    copy.style.zIndex = -1;
    andGo(copy, [{ transform: "none", opacity: 1 }, { transform: "translate3d(0, 0, -90px)", opacity: 0 }], { duration: 520, easing: "ease-in" });
  }
  return (next) => {
    next.style.transformOrigin = "0 50%";
    const back = () => (next.style.transformOrigin = "");
    next.animate([{ transform: over, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "none", opacity: 1 }], { duration: 520, easing: "cubic-bezier(0.3, 0.1, 0.2, 1)" }).finished.then(back, back);
  };
}
