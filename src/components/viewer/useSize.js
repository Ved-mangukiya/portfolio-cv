import { useLayoutEffect, useState } from "react";

/** The inner size of an element, kept up to date. Zero until it is measured, which happens before the first paint. */
export function useSize(ref) {
  const [size, setSize] = useState([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current;
    const read = () => {
      const s = getComputedStyle(el);
      const next = [el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), el.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)];
      setSize((was) => (was[0] === next[0] && was[1] === next[1] ? was : next));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}
