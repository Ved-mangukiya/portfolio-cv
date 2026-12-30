/* 09. Truck-back sign painting: "Works on my PC, though!" in Gujarati. 620 x 420 */
(() => {
  const N = "#17206b", R = "#ef3124", Y = "#ffd21c", Yo = "#ff9d0a", W = "#fffdf4", T = "#0fb5a6";
  const A = TYPE.mara, B = TYPE.chale;
  const rot = (p, a, c = [310, 200]) => { const [x, y] = [p[0] - c[0], p[1] - c[1]]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const tilt = -0.075;
  /* first line arches up, second line hangs down: together they swell like a painted panel */
  const l1 = (dx = 0, dy = 0) => warp(A, (x, y) => { const t = (x - A.x0) / (A.x1 - A.x0), X = 58 + t * 486, s = Math.sin(Math.PI * t); const q = rot([X, 176 - 22 * s + y * (1.12 + 0.24 * s)], tilt); return [q[0] + dx, q[1] + dy]; }, 5);
  const l2 = (dx = 0, dy = 0) => warp(B, (x, y) => { const t = (x - B.x0) / (B.x1 - B.x0), X = 72 + t * 470, s = Math.sin(Math.PI * t); const q = rot([X, 300 + 16 * s + y * (1.02 + 0.22 * s)], tilt); return [q[0] + dx, q[1] + dy]; }, 5);
  const face = l1() + l2();
  const band = (y1, b1, y2, b2) => { const top = [], bot = []; for (let i = 0; i <= 30; i += 1) { const t = i / 30, s = Math.sin(Math.PI * t); top.push(rot([30 + t * 560, y1 - b1 * s + 5 * Math.sin(t * 19)], tilt)); bot.push(rot([30 + t * 560, y2 - b2 * s], tilt)); } return poly([...top, ...bot.reverse()]); };
  const swash = brush([[70, 366, 2], [150, 382, 13], [280, 372, 9], [400, 352, 15], [520, 338, 10], [586, 296, 3]].map(([x, y, w]) => [x, y + 8, w]));
  const curl = brush([[70, 374, 2], [44, 366, 7], [40, 342, 8], [60, 336, 6], [66, 352, 2]]);
  const lotus = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${[-64, 64, -34, 34, 0].map((q, i) => `<path d="M0 6C-13 -8 -11 -28 0 -40C11 -28 13 -8 0 6Z" transform="rotate(${q})" fill="${i === 4 ? "#ff9fb7" : i > 1 ? "#ff5f8f" : R}" stroke="${N}" stroke-width="4.5" stroke-linejoin="round"/>`).join("")}<path d="M-16 6C-8 14 8 14 16 6Z" fill="${T}" stroke="${N}" stroke-width="4"/></g>`;
  const ribbon = "M196 346C290 352 380 338 466 318L474 352C388 374 292 386 202 380Z";
  ART.mara = {
    w: 620, h: 420,
    sil: `<path d="${face}" stroke-width="{+22}"/><path d="${l1(13, 15)}${l2(13, 15)}" stroke-width="{+18}"/><path d="${swash}${curl}"/><path d="M150 130H470V260H150Z"/><g transform="translate(590 262) rotate(40)"><circle r="32" cy="-14"/></g><path d="M540 280L600 260L590 310L520 340Z"/><path d="${ribbon}"/><path d="M90 330L520 300L520 350L90 380Z"/>`,
    art: `<defs><clipPath id="mr-f"><path d="${face}"/></clipPath><path id="mr-p" d="${face}"/></defs>
      <path d="${swash}${curl}" fill="${R}" stroke="${N}" stroke-width="5" stroke-linejoin="round"/>
      <g fill="${N}" stroke="${N}" stroke-width="18" stroke-linejoin="round">${Array.from({ length: 8 }, (_, i) => `<use href="#mr-p" x="${(i * 13) / 7}" y="${(i * 15) / 7}"/>`).join("")}</g>
      <g fill="${R}" stroke="${R}" stroke-width="5" stroke-linejoin="round">${Array.from({ length: 6 }, (_, i) => `<use href="#mr-p" x="${3 + i * 1.5}" y="${3.5 + i * 1.7}"/>`).join("")}</g>
      <use href="#mr-p" fill="${N}" stroke="${N}" stroke-width="5" stroke-linejoin="round"/>
      <g clip-path="url(#mr-f)"><rect width="620" height="420" fill="${W}"/><use href="#mr-p" x="3.5" y="4.5" fill="${Y}"/><path d="${band(140, 26, 240, 0)}${band(272, -16, 400, -10)}" fill="${Yo}"/><path d="${band(140, 26, 150, 27)}${band(272, -16, 281, -17)}" fill="${W}" opacity=".85"/></g>
      ${lotus(590, 262, 0.92, 40)}
      <path d="${ribbon}" fill="${T}" stroke="${N}" stroke-width="5" stroke-linejoin="round"/>
      <path id="mr-t" d="M206 372C294 377 386 364 468 344" fill="none"/><text font-family="Lilita One" font-size="27" fill="${W}" letter-spacing="1.4" data-overlap><textPath href="#mr-t" startOffset="50%" text-anchor="middle">WORKS ON MY PC</textPath></text>`,
  };
})();
