/* 06. Flat screen-print geometry with stippled shade. 560 x 640 */
(() => {
  const P = "#ff2f7d", O = "#ff9a1a", N = "#1f1a63", W = "#fffdf6", Y = "#ffe23d";
  const T = [270, 26], Rr = [520, 256], B = [270, 496], L = [20, 256], C = [270, 256];
  const tri = (a, b, c) => poly([a, b, c]);
  const kite = poly([T, Rr, B, L]);
  const fin = poly([[270, 452], [326, 560], [214, 560]]);
  /* the zero, with squared shoulders so it reads as a numeral, not a ring */
  const ell = (cx, cy, a, b, n = 2.5) => poly(Array.from({ length: 90 }, (_, i) => { const t = (i / 90) * TAU, c = Math.cos(t), s = Math.sin(t); return [cx + a * Math.sign(c) * Math.abs(c) ** (2 / n), cy + b * Math.sign(s) * Math.abs(s) ** (2 / n)]; }));
  const zy = 198, zero = ell(270, zy, 84, 108) + ell(270, zy, 34, 60, 2.7);
  const stip = (seed, n, fn, s0 = 1.5, s1 = 2.7) => { const r = rng(seed); let d = ""; for (let i = 0; i < n; i += 1) { const x = r() * 560, y = r() * 600, q = fn(x, y); if (q > r()) { const s = lerp(s0, s1, r()); d += `M${n2(x)} ${n2(y)}h${n2(s)}v${n2(s)}h${n2(-s)}z`; } } return d; };
  const inTL = (x, y) => x < 270 && y < 256, dist = (x, y) => (Math.abs(x - 270) + Math.abs(y - 256)) / 250;
  const shadeA = stip(3, 26000, (x, y) => (dist(x, y) > 1 ? 0 : x > 270 && y > 256 ? 0.15 + 0.75 * dist(x, y) ** 2 : x > 270 ? 0.85 * smooth(0.35, 1.05, (x - 270) / 250) : y > 256 ? 0.62 * smooth(0.2, 1, (y - 256) / 240) : 0));
  const lightA = stip(8, 12000, (x, y) => (dist(x, y) > 1 ? 0 : inTL(x, y) ? 0.6 * smooth(0.4, 1.1, dist(x, y)) : 0));
  const bow = (o = 0) => `M${L[0] + 14} ${L[1] - 4}C120 ${92 + o} 420 ${92 + o} ${Rr[0] - 14} ${Rr[1] - 4}`;
  const U = TYPE.openissues, uk = 254 / (U.x1 - U.x0);
  const issues = warp(U, (x, y) => [143 + (x - U.x0) * uk, 356 + y * uk * 1.22], 3);
  const G = TYPE.lapet, gk = 0.98;
  const lap = (dx = 0, dy = 0) => warp(G, (x, y) => { const X = (x - G.x0) * gk, Yy = y * gk; const a = -0.16; const bend = -10 * Math.sin((X / 236) * Math.PI); return [296 + X * Math.cos(a) - (Yy + bend) * Math.sin(a) + dx, 520 + X * Math.sin(a) + (Yy + bend) * Math.cos(a) + dy]; }, 5);
  const string = "M270 262C214 330 150 420 116 470C84 516 40 500 52 462C64 426 118 446 104 508C96 546 66 570 30 590";
  const tassel = [-22, -8, 8, 22].map((x, i) => brush([[270 + x * 1.7, 556, 7], [270 + x * 1.9, 578, 6], [270 + x * 1.7 + (i % 2 ? 5 : -5), 604, 3]])).join("");
  ART.kite = {
    w: 560, h: 640, corner: L,
    sil: `<path d="${kite}"/><path d="${fin}"/><path d="${tassel}"/><path d="${lap()}" stroke-width="{+16}"/><path d="${lap(5, 7)}" stroke-width="{+16}"/>`,
    art: `<defs><clipPath id="kt-k"><path d="${kite}"/></clipPath><clipPath id="kt-a"><path d="${tri(L, T, C)}${tri(C, Rr, B)}"/></clipPath><clipPath id="kt-b"><path d="${tri(T, Rr, C)}${tri(L, C, B)}"/></clipPath></defs>
      <path d="${tassel}" fill="${N}"/><path d="${fin}" fill="${N}"/><path d="M270 452L298 506L242 506Z" fill="${Y}"/>
      <g stroke="${N}" stroke-width="1"><path d="${tri(L, T, C)}" fill="${O}" stroke="none"/><path d="${tri(T, Rr, C)}" fill="${P}" stroke="none"/><path d="${tri(C, Rr, B)}" fill="${O}" stroke="none"/><path d="${tri(L, C, B)}" fill="${P}" stroke="none"/></g>
      <g clip-path="url(#kt-k)"><path d="${lightA}" fill="${Y}"/><path d="${shadeA}" fill="${N}" opacity=".78"/></g>
      <path d="${zero}" fill="${N}" fill-rule="evenodd" clip-path="url(#kt-a)"/><path d="${zero}" fill="${W}" fill-rule="evenodd" clip-path="url(#kt-b)"/>
      <g clip-path="url(#kt-k)"><path d="M${L[0]} ${L[1]}L${T[0]} ${T[1]}L${Rr[0]} ${Rr[1]}L${B[0]} ${B[1]}Z" fill="none" stroke="${N}" stroke-width="20"/><path d="M${L[0]} ${L[1]}L${T[0]} ${T[1]}L${Rr[0]} ${Rr[1]}L${B[0]} ${B[1]}Z" fill="none" stroke="${Y}" stroke-width="8"/></g>
      <path d="${bow()}" fill="none" stroke="${N}" stroke-width="8" stroke-linecap="round"/><path d="${bow(-1)}" fill="none" stroke="${Y}" stroke-width="3"/>
      <path d="M270 34V98M270 404V452" stroke="${N}" stroke-width="7"/>
      <path d="${issues}" fill="${N}" stroke="${N}" stroke-width="5" stroke-linejoin="round" transform="translate(2.5 3)"/><path d="${issues}" fill="${W}"/>
      <path d="${lap(5, 7)}" fill="${N}" stroke="${N}" stroke-width="16" stroke-linejoin="round"/><path d="${lap()}" fill="${N}" stroke="${N}" stroke-width="16" stroke-linejoin="round"/><path d="${lap()}" fill="${Y}"/>`,
  };
})();
