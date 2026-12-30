import { RAKE, VANISH } from "./room";

/** One metre at the screen wall is 6vh; anything nearer is larger by 1 / depth. */
const METRE = 6;
const n = (v) => Math.round(v * 100) / 100;

/** Back rows and front rows of the same raked floor. `depth` 1 is the screen, 0 is the eye. */
export function seatRow(depth) {
  const top = VANISH + (100 * (0.0886 + RAKE * depth)) / depth;
  const metre = METRE / depth;
  const pitch = 0.56 * metre;
  const aisle = 0.86 * metre;
  const tall = 0.98 * metre;
  const count = Math.ceil((120 - aisle) / pitch);
  let body = "";
  let rim = "";
  for (const side of [-1, 1]) {
    for (let i = 0; i < count; i += 1) {
      const mid = side * (aisle + (i + 0.5) * pitch);
      const x = (u) => n(120 + mid + u * pitch);
      const y = (v) => n(v * metre);
      const crown = `${x(-0.42)} ${y(0.2)}C${x(-0.42)} ${y(0.04)} ${x(-0.36)} ${y(0)} ${x(-0.22)} ${y(0)}H${x(0.22)}C${x(0.36)} ${y(0)} ${x(0.42)} ${y(0.04)} ${x(0.42)} ${y(0.2)}`;
      body += `M${crown}L${x(0.45)} ${n(tall)}H${x(-0.45)}Z`;
      body += `M${x(0.4)} ${y(0.36)}h${n(pitch * 0.2)}v${n(tall)}h${n(-pitch * 0.2)}z`;
      rim += `M${crown}`;
    }
  }
  return { depth, top: n(top), tall: n(tall), body, rim, line: n(0.02 * metre) };
}
