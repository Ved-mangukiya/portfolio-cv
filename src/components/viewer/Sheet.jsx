import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef } from "react";
import "./Sheet.css";

const stillness = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const stack = [];
/** The page stands still while a sheet lies on it. */
function holdPage() {
  const root = document.documentElement;
  root.classList.toggle("modal-open", stack.length > 0);
  // Where scrollbars take room, the page keeps that strip free and shows its own ground there: give it the sheet's.
  root.style.backgroundColor = stack.length ? getComputedStyle(stack.at(-1)).backgroundColor : "";
}

const FADE = [{ opacity: 0 }, { opacity: 1 }];

/**
 * On the way back to an address that names an act (#work) the browser scrolls to the top of that act and drops the focus.
 * But nobody went anywhere: the page has to stand exactly where it was under the sheet.
 */
function keepPlace(y, opener) {
  const put = () => {
    if (stack.length) return;
    if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });
    if (document.activeElement === document.body && opener?.isConnected) opener.focus({ preventScroll: true });
  };
  requestAnimationFrame(put);
  addEventListener("hashchange", put, { once: true });
  setTimeout(() => removeEventListener("hashchange", put), 400);
}

/**
 * A full-screen sheet on the native <dialog>: the browser traps focus, keeps the page behind inert and
 * stacks one sheet over another. Mount it to open it. It plays its own way out before it calls onClose.
 *
 *   ref.close()   the same way out as Esc
 *   enter, exit   keyframes, transform and opacity only. exit={null} leaves at once: something else says goodbye
 *   onKey(event)  keys pressed in this sheet, not in one that lies on top of it
 *   data-autofocus on a child marks where focus starts (default: the sheet itself)
 */
export default function Sheet({ ref, className = "", tone = "dark", labelledBy, enter = FADE, exit, time = 260, onClose, onKey, children, ...rest }) {
  const node = useRef(null);
  const leaving = useRef(false);
  const done = useRef(onClose);
  useLayoutEffect(() => {
    done.current = onClose;
  });

  const close = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    const finish = () => done.current?.();
    if (stillness() || exit === null) return finish();
    const way = node.current.animate(exit || [...enter].reverse(), { duration: Math.min(time, 220), easing: "ease-in", fill: "forwards" });
    way.finished.then(finish, finish);
  }, [enter, exit, time]);
  useImperativeHandle(ref, () => ({ close, node: node.current }), [close]);

  useLayoutEffect(() => {
    const dialog = node.current;
    const opener = document.activeElement;
    leaving.current = false;
    dialog.showModal();
    (dialog.querySelector("[data-autofocus]") || dialog).focus({ preventScroll: true });
    stack.push(dialog);
    holdPage();
    dialog.style.setProperty("--page-gutter", `${innerWidth - dialog.offsetWidth}px`);
    if (!stillness()) dialog.animate(enter, { duration: time, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    return () => {
      const y = scrollY;
      stack.splice(stack.indexOf(dialog), 1);
      holdPage();
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      if (!stack.length) keepPlace(y, opener);
    };
    // Only on mount: a sheet opens once.
  }, []);

  // A button that hides or switches itself off drops the focus on the page behind, and the keys with it. Take it back.
  useEffect(() => {
    const dialog = node.current;
    const on = document.activeElement;
    if (stack.at(-1) === dialog && (!dialog.contains(on) || on.disabled || !on.getClientRects().length)) dialog.focus({ preventScroll: true });
  });

  return (
    <dialog
      {...rest}
      ref={node}
      className={`sheet ${className}`}
      data-tone={tone}
      aria-labelledby={labelledBy}
      tabIndex={-1}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        close();
      }}
      // A browser may close a dialog without asking (Android's second back gesture).
      onClose={(e) => e.target === e.currentTarget && !e.target.open && !leaving.current && done.current?.()}
      onKeyDown={(e) => e.target.closest("dialog") === node.current && onKey?.(e)}
    >
      {children}
    </dialog>
  );
}
