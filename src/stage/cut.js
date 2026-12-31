/**
 * Tells the props that a cut is happening, so that they can take part in it.
 *   "open"   a picture flies into the viewer        "close"  it flies back
 *   "wipe"   the iris closes and opens on another act
 */
export const cut = (kind) => dispatchEvent(new CustomEvent("vm-cut", { detail: kind }));

/** Returns a way to stop listening. */
export function onCut(hear) {
  const listen = (e) => hear(e.detail);
  addEventListener("vm-cut", listen);
  return () => removeEventListener("vm-cut", listen);
}
