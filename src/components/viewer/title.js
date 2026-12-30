/** "IGNIS — 70mm Film One-Sheet" is a name and what it is. They are set in two voices, without the dash. */
export function splitTitle(title) {
  const [name, ...rest] = title.split(/\s+[—–]\s+/);
  const kind = rest.join(", ");
  return [name, kind && kind[0].toUpperCase() + kind.slice(1)];
}
