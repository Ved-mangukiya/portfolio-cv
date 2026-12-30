/**
 * One house, drawn once. Units are millimetres of paper; the scale is 1:20, so 11.5 mm of ink is a
 * 230 mm brick wall and an A4 sheet is a room of 4.20 x 5.94 m. Every sheet clips this same drawing.
 * Ink is currentColor and the ground is var(--paper), so one plan works on white, pale and blue stock.
 */
export const SHEETS = {
  letter: { x: 0, y: 0, w: 210, h: 297 },
  slip: { x: 0, y: 300, w: 210, h: 99 },
  folder: { x: 213, y: 0, w: 225, h: 315 },
  door: { x: 213, y: 318, w: 90, h: 55 },
  card: { x: 306, y: 318, w: 90, h: 55 },
  front: { x: 441, y: 0, w: 229, h: 162 },
  back: { x: 441, y: 165, w: 229, h: 162 },
};
export const COURT = { x: 271, y: 80, w: 100, h: 100 }; // cut right through the folder

const line = (d, w = 0.55, extra = "") => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" ${extra}/>`;
const gap = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--paper)"/>`;
/** Window in a wall: the opening, two faces and the glass line. */
const windowH = (x, w, y, t) => gap(x, y - 0.2, w, t + 0.4) + line(`M${x},${y}h${w}M${x},${y + t}h${w}M${x},${y + t / 2}h${w}M${x},${y}v${t}M${x + w},${y}v${t}`);
const windowV = (y, h, x, t) => gap(x - 0.2, y, t + 0.4, h) + line(`M${x},${y}v${h}M${x + t},${y}v${h}M${x + t / 2},${y}v${h}M${x},${y}h${t}M${x},${y + h}h${t}`);
/** Door leaf from the hinge to the open end, and the quarter turn it makes. */
const swing = (hx, hy, ox, oy, cx, cy) => {
  const r = Math.hypot(ox - hx, oy - hy);
  const sweep = (ox - hx) * (cy - hy) - (oy - hy) * (cx - hx) > 0 ? 1 : 0;
  return line(`M${hx},${hy}L${ox},${oy}`, 1.7) + line(`M${ox},${oy}A${r},${r} 0 0 ${sweep} ${cx},${cy}`, 0.5);
};
const label = (x, y, gu, size, note = "", anchor = "start") =>
  `<text x="${x}" y="${y}" class="gu" font-size="${size}" text-anchor="${anchor}">${gu}</text>${note ? `<text x="${x}" y="${y + size * 0.98}" class="mono" font-size="${size * 0.56}" text-anchor="${anchor}">${note}</text>` : ""}`;

export function plan() {
  const out = [];
  // floors
  let tiles = "";
  const s = 7.5;
  for (let i = 0; 203.75 + i * s < 327.5; i++) for (let j = 0; 339 - (j + 1) * s > 291; j++) if ((i + j) % 2) tiles += `M${203.75 + i * s},${339 - (j + 1) * s}h${s}v${s}h${-s}z`;
  out.push(`<path d="${tiles}" fill="currentColor" opacity=".3"/>`);
  let slabs = "M12,391H222V350.5";
  for (let x = 132; x < 222; x += 30) slabs += `M${x},350.5V391`;
  slabs += "M12,350.5V391";
  out.push(line(slabs, 0.4));
  let grid = "";
  for (let x = 450; x < 644; x += 30) grid += `M${x},23.5V144.5`;
  for (let y = 54.5; y < 144; y += 30) grid += `M420.25,${y}H644.5`;
  out.push(line(grid, 0.3, 'opacity=".55"'));

  // walls
  out.push('<path fill="currentColor" fill-rule="evenodd" d="M12,12H656V156H426V303H384V350.5H12Z M23.5,23.5V339H372.5V291.5H414.5V144.5H644.5V23.5Z"/>');
  out.push('<path fill="currentColor" d="M222,23.5h5.75V291.75H222Z M23.5,286H227.75v5.75H23.5Z M198,291.75h5.75V339H198Z M414.5,23.5h5.75V144.5h-5.75Z"/>');

  // doors
  out.push(gap(221.8, 85, 6.2, 90), swing(222, 85, 177, 85, 222, 130), swing(222, 175, 177, 175, 222, 130), line("M222,85V175M227.75,85V175", 0.35));
  out.push(gap(414.3, 84, 6.2, 45), swing(420.25, 129, 465.25, 129, 420.25, 84), line("M414.5,84v45", 0.35));
  out.push(gap(60, 285.8, 45, 6.2), swing(105, 291.75, 105, 336.75, 60, 291.75), line("M60,286h45", 0.35));
  out.push(gap(197.8, 296, 6.2, 40), swing(198, 296, 158, 296, 198, 336), line("M203.75,296v40", 0.35));
  out.push(gap(230, 338.8, 56, 11.9), swing(230, 339, 230, 311, 258, 339), swing(286, 339, 286, 311, 258, 339), line("M230,339H286M230,350.5H286", 0.35));
  // windows
  out.push(windowH(84, 44, 12, 11.5), windowV(96, 66, 12, 11.5), windowH(34, 60, 339, 11.5), windowH(128, 46, 339, 11.5), windowH(520, 62, 12, 11.5), windowH(322, 40, 339, 11.5), windowV(200, 54, 414.5, 11.5), windowH(290, 62, 12, 11.5));

  // stair, crossing from the folder to the card
  let treads = "";
  for (let y = 339 - 12.5; y > 218; y -= 12.5) treads += `M327.5,${y}H372.5`;
  out.push(line(`${treads}M327.5,226V339`, 0.55), line("M350,331V236M345.5,243L350,235L354.5,243", 0.7), '<circle cx="350" cy="332" r="1.7" fill="currentColor"/>');

  // courtyard edge: one step down, four posts
  const c = COURT;
  out.push(line(`M${c.x - 6},${c.y - 6}h${c.w + 12}v${c.h + 12}h${-c.w - 12}z`, 0.5));
  for (const [x, y] of [[c.x - 13, c.y - 13], [c.x + c.w + 5, c.y - 13], [c.x - 13, c.y + c.h + 5], [c.x + c.w + 5, c.y + c.h + 5]]) out.push(`<rect x="${x}" y="${y}" width="8" height="8" fill="currentColor"/>`);

  // kitchen
  out.push(gap(480, 23.5, 164.5, 30), gap(614.5, 23.5, 30, 96));
  out.push(line("M480,23.5V53.5H614.5V119.5H644.5", 0.8), line("M536,29.5h36v18h-36zM619,72h20v28h-20zM622,75h14v22h-14z", 0.5));
  for (const x of [545, 563]) out.push(line(`M${x - 6.4},38.5a6.4,6.4 0 1 0 12.8,0a6.4,6.4 0 1 0 -12.8,0M${x - 3},38.5a3,3 0 1 0 6,0a3,3 0 1 0 -6,0`, 0.5));
  out.push(gap(446, 23.5, 32, 32), line("M446,23.5v32h32v-32M446,23.5l32,32M478,23.5l-32,32", 0.5));

  // the hinchko: a swing seat, with the arc it needs kept clear
  out.push(gap(137, 361, 58, 21), line("M137,361h58v21h-58zM137,366.2h58M137,371.4h58M137,376.6h58", 0.5), line("M137,358.4C152,355 180,355 195,358.4M137,384.6C152,388 180,388 195,384.6", 0.45, 'stroke-dasharray="2.2 1.8"'));
  return out.join("");
}

/** The back of an envelope is already a roof: four slopes that meet at one point. */
export function roof() {
  const { x, y, w, h } = SHEETS.back;
  const p = [x + w / 2, y + 92];
  const corners = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const slopes = corners.map((a, i) => [a, corners[(i + 1) % 4], p]);
  return slopes.map((tri, i) => {
    let d = "";
    const step = 4.6;
    if (i % 2 === 0) for (let k = x + step; k < x + w; k += step) d += `M${k},${y}V${y + h}`;
    else for (let k = y + step; k < y + h; k += step) d += `M${x},${k}H${x + w}`;
    return { points: tri.map((q) => q.join(",")).join(" "), hatch: d, side: ["top", "right", "bottom", "left"][i] };
  });
}

/** Courtyard floor, seen through the cut: paving, a tulsi in its square planter, a drain. */
export function court() {
  const c = COURT, m = [c.x + c.w / 2, c.y + c.h / 2];
  let d = "";
  for (let k = 20; k < 100; k += 20) d += `M${c.x + k},${c.y - 4}V${c.y + c.h + 4}M${c.x - 4},${c.y + k}H${c.x + c.w + 4}`;
  let leaves = "";
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3, r = i % 2 ? 6.4 : 8.2;
    leaves += `<ellipse cx="${m[0] + Math.cos(a) * r}" cy="${m[1] + Math.sin(a) * r}" rx="4.4" ry="2.5" transform="rotate(${(a * 180) / Math.PI} ${m[0] + Math.cos(a) * r} ${m[1] + Math.sin(a) * r})" fill="currentColor"/>`;
  }
  return line(d, 0.4) + `<rect x="${m[0] - 17}" y="${m[1] - 17}" width="34" height="34" fill="var(--paper)" stroke="currentColor" stroke-width="2.6"/><rect x="${m[0] - 12.6}" y="${m[1] - 12.6}" width="25.2" height="25.2" fill="none" stroke="currentColor" stroke-width=".45"/>${leaves}` + line(`M${c.x + 87},${c.y + 90}a3,3 0 1 0 6,0a3,3 0 1 0 -6,0M${c.x + 87},${c.y + 90}h6M${c.x + 90},${c.y + 87}v6`, 0.45);
}
