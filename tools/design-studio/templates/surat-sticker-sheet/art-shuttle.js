/* 08. Linocut: one black block, one orange block, gouged by hand. 590 x 330 */
(() => {
  const K = "#15110f", O = "#ff6a1a", W = "#fffaf0";
  const cx = 292, cy = 122, A = 246, B = 47;
  const r = rng(808);
  /* boat-shaped body with drawn-out tips */
  const hh = (t) => B * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.35)), 0.72);
  const outline = (d = 0, n = 70) => { const up = [], dn = []; for (let i = 0; i <= n; i += 1) { const t = -1 + (2 * i) / n; const x = cx + t * (A + d * 1.35), h = hh(t) + d * Math.sqrt(Math.max(0, 1 - t ** 4)); up.push([x, cy - h]); dn.push([x, cy + h]); } return [up, dn]; };
  const [u0, d0] = outline();
  const body = poly([...u0, ...[...d0].reverse()]);
  const tipL = poly([...u0.slice(0, 11), ...d0.slice(0, 11).reverse()]), tipR = poly([...u0.slice(-11), ...d0.slice(-11).reverse()]);
  /* gouge marks that echo the shape outwards */
  let gouge = "";
  for (let ring = 1; ring <= 13; ring += 1) {
    const [u, d] = outline(9 + ring * 12.5, 120);
    for (const side of [u, d]) {
      let i = 2 + Math.floor(r() * 6);
      while (i < side.length - 6) {
        const l = 6 + Math.floor(r() * 15), j = Math.min(side.length - 2, i + l), m = Math.floor((i + j) / 2);
        const w = 2.6 + r() * 4.2, jig = () => (r() - 0.5) * 3;
        gouge += brush([[side[i][0], side[i][1] + jig(), 0.6], [side[m][0], side[m][1] + jig(), w], [side[j][0], side[j][1] + jig(), 0.8]], 6);
        i = j + 2 + Math.floor(r() * 6);
      }
    }
  }
  /* wood grain, cut as white-line and black-line */
  let grain = "";
  for (let q = -5; q <= 5; q += 1) {
    if (!q) continue;
    let t = -0.8 + r() * 0.1;
    while (t < 0.76) {
      const e = Math.min(0.8, t + 0.12 + r() * 0.42), pt = (s) => [cx + s * A, cy + (hh(s) * q) / 6.1];
      grain += brush([[...pt(t), 0.5], [...pt((t + e) / 2), 1.8 + r() * 2.4], [...pt(e), 0.5]], 8);
      t = e + 0.03 + r() * 0.05;
    }
  }
  const x0 = 168, x1 = 412;
  const slot = `M${x0} ${cy - 23}L${x1 - 8} ${cy - 24}Q${x1 + 8} ${cy} ${x1 - 8} ${cy + 24}L${x0} ${cy + 23}Q${x0 - 12} ${cy} ${x0} ${cy - 23}Z`;
  /* the pirn: thread wound on a tapering bobbin */
  const ph = (x) => lerp(17.5, 7, smooth(200, 392, x)) * (x < 206 ? 0.72 + 0.28 * smooth(196, 206, x) : 1);
  const pirn = poly([...Array.from({ length: 40 }, (_, i) => { const x = 196 + i * 4.9; return [x, cy - ph(x)]; }), ...Array.from({ length: 40 }, (_, i) => { const x = 387 - i * 4.9; return [x, cy + ph(x)]; })]);
  let wind = "";
  for (let x = 200; x < 384; x += 7.4) wind += brush([[x, cy - ph(x) - 1, 1.2], [x + 3.4, cy, 2.9], [x + 9, cy + ph(x + 9) + 1, 1.2]], 5);
  /* thread: out of the eye, round the word and into the cloth */
  const thread = [[388, cy, 5], [430, cy + 4, 5], [470, 150, 5.5], [534, 158, 6], [552, 206, 6], [536, 262, 6], [548, 292, 5.5]];
  const T1 = TYPE.thread, S1 = TYPE.safe, r2 = rng(5);
  const tw = 0.915, letter = (word, ox) => word.g.map((g) => { const a = (r2() - 0.5) * 0.05, dy = (r2() - 0.5) * 4; const xs = g.flat().filter((v) => typeof v === "number"); const mx = xs.filter((_, i) => i % 2 === 0).reduce((s, v, _, l) => s + v / l.length, 0); return warp({ g: [g] }, (x, y) => { const X = (x - mx) * tw, Y = (y + 36) * tw; return [ox + mx * tw + X * Math.cos(a) - Y * Math.sin(a), 232 + X * Math.sin(a) + Y * Math.cos(a) + dy]; }, 3); }).join("");
  const text = letter(T1, 34) + letter(S1, 339);
  /* plain weave along the foot of the block */
  let weft = "", warpT = "";
  const wy = 284, cell = 13;
  for (let i = 0; i < 43; i += 1) for (let j = 0; j < 2; j += 1) { const x = 17 + i * cell, y = wy + j * cell; if ((i + j) % 2) weft += `M${x - 1.5} ${y + 2.4}h${cell + 2}v${cell - 5}h${-cell - 2}z`; else warpT += `M${x + 2.4} ${y - 1.5}h${cell - 5}v${cell + 2}h${-(cell - 5)}z`; }
  const block = "M12 16L120 11L300 15L470 10L577 14L580 120L576 230L581 318L420 322L250 318L110 323L10 319L14 200L9 90Z";
  let salt = ""; for (let i = 0; i < 1100; i += 1) { const x = 12 + r() * 566, y = 12 + r() * 308, e = Math.min(x, 590 - x, y, 330 - y) / 60; if (r() > 0.75 - 0.5 * clamp(1 - e)) { const s = 0.7 + r() ** 3 * 2.6; salt += `M${n2(x)} ${n2(y)}l${n2(s)} ${n2(-s * 0.4)}l${n2(s * 0.5)} ${n2(s)}l${n2(-s * 1.2)} ${n2(s * 0.3)}z`; } }

  ART.shuttle = {
    w: 590, h: 330,
    sil: `<path d="${block}"/>`,
    art: `<defs><filter id="sh-r" x="-3%" y="-5%" width="106%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="2" seed="12" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="6" xChannelSelector="R" yChannelSelector="G" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="1" seed="2" result="c"/><feDisplacementMap in="b" in2="c" scale="2.2" xChannelSelector="G" yChannelSelector="R"/></filter>
        <clipPath id="sh-k"><path d="M18 20H572V190H18Z"/></clipPath><clipPath id="sh-b"><path d="${body}"/></clipPath><mask id="sh-m"><rect width="590" height="330" fill="#fff"/><path d="${poly([...outline(9)[0], ...[...outline(9)[1]].reverse()])}" fill="#000"/><path d="${brush(thread.map((q) => [q[0], q[1], 22]))}" fill="#000"/></mask></defs>
      <path d="${block}" fill="${W}"/>
      <g filter="url(#sh-r)">
        <path d="${block}" fill="${K}"/>
        <g clip-path="url(#sh-k)"><path d="${gouge}" fill="${W}" mask="url(#sh-m)"/></g>
        <path d="${body}" fill="${O}"/>
        <path d="${grain}" fill="${K}" clip-path="url(#sh-b)"/>
        <path d="${brush([[92, 104, 1], [150, 86, 5], [290, 80, 7], [430, 86, 4], [486, 102, 1]])}" fill="${W}"/>
        <path d="${tipL}${tipR}" fill="${W}"/><path d="${brush([[56, 126, 1], [84, 131, 7], [128, 140, 2]])}${brush([[528, 126, 1], [500, 131, 7], [458, 140, 2]])}${brush([[129, 96, 5], [126, 122, 5], [130, 150, 5]])}${brush([[456, 96, 5], [459, 122, 5], [455, 150, 5]])}" fill="${K}"/>
        <path d="${slot}" fill="${K}"/><path d="M${x0 - 2} ${cy - 5}H200V${cy + 5}H${x0 - 2}Z" fill="${O}"/>
        <path d="${pirn}" fill="${W}"/><path d="${wind}" fill="${K}"/>
        <path d="${brush(thread.map((q) => [q[0], q[1], q[2] + 7]))}" fill="${K}"/><path d="${brush(thread)}" fill="${O}"/><circle cx="432" cy="${cy + 4}" r="8" fill="${W}"/><circle cx="432" cy="${cy + 4}" r="3.6" fill="${K}"/>
        <path d="${text}" fill="${W}"/>
        <path d="${weft}" fill="${O}"/><path d="${warpT}" fill="${W}"/>
        <path d="${salt}" fill="${W}" opacity=".9"/>
      </g>`,
  };
})();
