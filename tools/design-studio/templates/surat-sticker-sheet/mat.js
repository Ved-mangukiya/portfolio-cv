/* The cutting mat (1 cm = 40 px), the knife and the trimmings. */
(() => {
  const W = 1600, H = 1200, CM = 40, OX = 80, OY = 1120; // the ruler's zero sits bottom left
  const r = rng(2026);
  const G = "#7cc7a4";
  let fine = "", bold = "", ticks = "", nums = "";
  for (let x = OX; x <= W; x += CM) (((x - OX) / CM) % 5 ? (fine += `M${x} 0V${OY}`) : (bold += `M${x} 0V${OY}`));
  for (let y = OY; y >= 0; y -= CM) (((OY - y) / CM) % 5 ? (fine += `M${OX} ${y}H${W}`) : (bold += `M${OX} ${y}H${W}`));
  for (let i = 0; OX + i * 4 <= W; i += 1) ticks += `M${OX + i * 4} ${OY}v${i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6}`;
  for (let i = 0; OY - i * 4 >= 0; i += 1) ticks += `M${OX} ${OY - i * 4}h${-(i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6)}`;
  for (let i = 0; i <= 37; i += 1) nums += `<text x="${OX + i * CM}" y="${OY + 35}" text-anchor="middle">${i}</text>`;
  for (let i = 1; i <= 27; i += 1) nums += `<text x="${OX - 20}" y="${OY - i * CM + 5.5}" text-anchor="end">${i}</text>`;
  const ray = (deg) => { const a = (deg * Math.PI) / 180, l = 2200; return `M${OX} ${OY}L${n2(OX + l * Math.cos(a))} ${n2(OY - l * Math.sin(a))}`; };

  /* old cuts: a dark groove with a lit lower lip */
  const cuts = [];
  for (let i = 0; i < 46; i += 1) {
    const x = r() * W, y = r() * H, a = r() > 0.45 ? (r() - 0.5) * 0.12 + (r() > 0.5 ? 0 : Math.PI / 2) : r() * Math.PI, l = 40 + r() ** 2 * 420, b = (r() - 0.5) * (r() > 0.7 ? 80 : 6);
    const P = [[x, y, 0.3], [x + (Math.cos(a) * l) / 2 - Math.sin(a) * b, y + (Math.sin(a) * l) / 2 + Math.cos(a) * b, 0.7 + r() * 0.9], [x + Math.cos(a) * l, y + Math.sin(a) * l, 0.2]];
    cuts.push([brush(P, 10), 0.25 + r() * 0.45]);
  }
  let lint = "";
  for (let i = 0; i < 90; i += 1) { const x = r() * W, y = r() * H, a = r() * TAU, l = 2 + r() * 7; lint += brush([[x, y, 0.4], [x + Math.cos(a) * l, y + Math.sin(a) * l, 0.9], [x + Math.cos(a + 0.9) * l * 1.8, y + Math.sin(a + 0.9) * l * 1.8, 0.3]], 4); }

  window.MAT = {
    defs: `
      <filter id="mt-n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 .9 0 0 -.62"/></filter>
      <filter id="mt-b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="9" result="t"/><feDiffuseLighting in="t" surfaceScale="1.1" diffuseConstant="1" lighting-color="#fff"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting></filter>
      <filter id="mt-c" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .006" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 .06  0 0 0 0 .05  2.2 0 0 0 -.86"/></filter>
      <radialGradient id="mt-l" cx=".2" cy=".02" r="1.2"><stop offset="0" stop-color="#d9ffe9" stop-opacity=".17"/><stop offset=".3" stop-color="#9fe6c4" stop-opacity=".04"/><stop offset=".6" stop-color="#00180f" stop-opacity=".3"/><stop offset="1" stop-color="#000c08" stop-opacity=".72"/></radialGradient>
      <radialGradient id="mt-v" cx=".34" cy=".2" r="1.1"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000c08" stop-opacity=".34"/></radialGradient>`,
    base: `
      <rect width="${W}" height="${H}" fill="#0c4a34"/>
      <rect width="${W}" height="${H}" filter="url(#mt-c)" opacity=".5"/>
      <g fill="none" stroke="${G}"><path d="${fine}" stroke-width="1" opacity=".26"/><path d="${bold}" stroke-width="1.7" opacity=".5"/><path d="${ray(45)}${ray(60)}${ray(30)}" stroke-width="1.3" opacity=".42"/><path d="${ticks}" stroke-width="1.3" opacity=".75"/><path d="M${OX} 0V${OY}H${W}" stroke-width="3" opacity=".8"/>
        <path d="M${OX + 280} ${OY}A280 280 0 0 0 ${OX} ${OY - 280}" stroke-width="1.3" opacity=".42"/></g>
      <g font-family="Barlow Condensed" font-weight="500" font-size="17" fill="${G}" opacity=".85" data-overlap>${nums}</g>
      <g font-family="Barlow Condensed" font-weight="500" fill="${G}" opacity=".9" data-overlap><text x="424" y="1076" font-size="23">Self-healing surface.</text><text x="424" y="1099" font-size="23">Flaky tests not included.</text></g>
      <g style="mix-blend-mode:soft-light"><rect width="${W}" height="${H}" filter="url(#mt-b)" opacity=".55"/></g>
      ${cuts.map(([d, o]) => `<path d="${d}" fill="#b9f0d4" opacity="${n2(o * 0.42)}" transform="translate(.8 1.2)"/><path d="${d}" fill="#02241a" opacity="${n2(o)}"/>`).join("")}
      <path d="${lint}" fill="#e7fff4" opacity=".34"/>`,
    under: `<rect width="${W}" height="${H}" fill="url(#mt-l)"/>`,
    light: `<rect width="${W}" height="${H}" fill="url(#mt-v)"/>`,
  };

  /* ---- craft knife, drawn along x, blade to the right, 620 px = 15.5 cm ---- */
  const steel = [[0, "#4a5256"], [0.07, "#9ba5aa"], [0.17, "#f7fafb"], [0.27, "#dfe5e7"], [0.42, "#98a2a7"], [0.58, "#6b757a"], [0.72, "#a9b3b8"], [0.86, "#eef2f3"], [0.94, "#a4adb1"], [1, "#3b4246"]];
  const grad = (id, y0, y1, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  let knurl = "";
  for (let x = 292; x < 424; x += 5.2) for (let y = -15.6; y < 16; y += 5.2) { const sq = Math.sqrt(Math.max(0.05, 1 - (y / 16.5) ** 2)); knurl += `<path d="M${n2(x)} ${n2(y)}l2.6 ${n2(2.6 * sq)}l-2.6 ${n2(2.6 * sq)}l-2.6 ${n2(-2.6 * sq)}z"/>`; }
  const ring = (x, w = 3) => `<rect x="${x}" y="-16" width="${w}" height="32" fill="#20262a" opacity=".78"/><rect x="${x + w}" y="-16" width="1.4" height="32" fill="#fff" opacity=".5"/>`;
  const handle = "M10 -14C2 -13 0 -7 0 0C0 7 2 13 10 14L20 16H438L446 14L478 9.5V-9.5L446 -14L438 -16H20Z";
  const blade = "M470 -8.5L486 -10.5L621 -10.5L516 13L486 13L470 8Z";
  window.KNIFE = {
    defs: `${grad("kn-s", -16, 16, steel)}${grad("kn-c", -14, 14, [[0, "#3a4145"], [0.2, "#e6ecee"], [0.34, "#aeb8bc"], [0.55, "#5c666b"], [0.8, "#cdd6d9"], [1, "#2b3135"]])}
      <linearGradient id="kn-b" gradientUnits="userSpaceOnUse" x1="470" y1="-12" x2="600" y2="16"><stop offset="0" stop-color="#7c888e"/><stop offset=".22" stop-color="#cfd8dc"/><stop offset=".4" stop-color="#f4f8f9"/><stop offset=".52" stop-color="#8f9ba1"/><stop offset=".74" stop-color="#c3ced3"/><stop offset="1" stop-color="#eef4f6"/></linearGradient>
      <linearGradient id="kn-r" gradientUnits="userSpaceOnUse" x1="0" y1="-16" x2="0" y2="16"><stop offset="0" stop-color="#5d0f0a"/><stop offset=".18" stop-color="#ff7a5c"/><stop offset=".32" stop-color="#e8351f"/><stop offset=".62" stop-color="#9c1a0f"/><stop offset=".86" stop-color="#e24a33"/><stop offset="1" stop-color="#4b0a06"/></linearGradient>
      <filter id="kn-7" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="7"/></filter><filter id="kn-3" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="2.6"/></filter><clipPath id="kn-k"><rect x="292" y="-16" width="132" height="32"/></clipPath>`,
    outline: handle + blade, handle, blade,
    art: `
      <path d="${blade}" fill="url(#kn-b)"/><path d="M621 -10.5L516 13L486 13L487 8.5L512 8.5L598 -9Z" fill="#f7fbfc"/><path d="M512 8.5L598 -9.4" stroke="#56636a" stroke-width="1"/><path d="M486 -10.5L621 -10.5" stroke="#4d585e" stroke-width="1.2"/><path d="M500 -6L528 -6" stroke="#3b454b" stroke-width="3" stroke-linecap="round" opacity=".65"/>
      <path d="${handle}" fill="url(#kn-s)"/>
      <path d="M22 -16H252V16H22Z" fill="url(#kn-r)"/>
      <rect x="292" y="-16" width="132" height="32" fill="#2a3033" opacity=".5"/><g clip-path="url(#kn-k)" fill="url(#kn-s)">${knurl}</g><rect x="292" y="-16" width="132" height="32" fill="url(#kn-s)" opacity=".24"/>
      <path d="M438 -16L446 -14L478 -9.5V9.5L446 14L438 16Z" fill="url(#kn-c)"/><path d="M446 -1.5H478V1.5H446Z" fill="#15191c"/><path d="M450 -9L478 -6.2M450 9L478 6.2" stroke="#15191c" stroke-width="1.6" opacity=".7"/>
      ${ring(18)}${ring(252)}${ring(262)}${ring(284)}${ring(424)}${ring(434)}
      <path d="M30 -9.5H246" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`,
  };
})();
