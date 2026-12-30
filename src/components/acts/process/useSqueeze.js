import { useEffect, useRef, useState } from "react";
import { fitToSize } from "./fitToSize";

const decoded = async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

/**
 * Re-encodes a picture to a limit in KB. `result` is { url, bytes } of the newest one, or null before the first.
 * While the visitor drags, only the newest limit is worked on; the ones in between are skipped.
 */
export function useSqueeze(src) {
  const original = useRef(null);
  const queue = useRef({ busy: false, next: null });
  const [result, setResult] = useState(null);

  // Runs when the next result is on screen, or when the act goes away.
  useEffect(() => () => result && URL.revokeObjectURL(result.url), [result]);

  async function squeeze(kb) {
    const q = queue.current;
    q.next = kb;
    if (q.busy) return;
    q.busy = true;
    try {
      original.current ??= await decoded(src);
      while (q.next !== null) {
        const limit = q.next;
        q.next = null;
        const blob = await fitToSize(original.current, limit);
        if (!blob) break;
        const url = URL.createObjectURL(blob);
        await decoded(url); // ready before it is shown, so the screen never goes blank
        setResult({ url, bytes: blob.size });
      }
    } catch {
      // No picture, no result: the monitor simply keeps showing what it has.
    }
    q.busy = false;
  }

  return { result, squeeze };
}

/** What the browser says it received for a picture, in bytes. */
export function weightOf(img) {
  const entry = performance.getEntriesByName(img.currentSrc).at(-1);
  return entry?.encodedBodySize || null;
}
