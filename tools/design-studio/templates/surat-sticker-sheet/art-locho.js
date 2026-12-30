/* 07. Painted food illustration: the locho spells its own name. 480 x 480 */
(() => {
  const c = 240, D = "#0a1f66", B1 = "#2458ea", B2 = "#1a45c6", B3 = "#4d82ff";
  const G = TYPE.locho, k = 1.5;
  const word = warp(G, (x, y) => [c + (x - (G.x0 + G.x1) / 2) * k, 232 + (y - (G.y0 + G.y1) / 2) * k + 4 * Math.cos((x - 100) / 34)], 4);
  const probe = document.createElement("canvas").getContext("2d");
  const shape = new Path2D(word);
  const inWord = (x, y, pad = 0) => probe.isPointInPath(shape, x, y) && (!pad || [0, 1, 2, 3, 4, 5].every((i) => probe.isPointInPath(shape, x + pad * Math.cos(i * 1.047), y + pad * Math.sin(i * 1.047))));
  const r = rng(515);
  const place = (n, pad, fn) => { let s = "", got = 0, tries = 0; while (got < n && tries < 40000) { tries += 1; const x = 80 + r() * 320, y = 140 + r() * 190; if (!inWord(x, y, pad)) continue; s += fn(x, y); got += 1; } return s; };

  const sev = (x, y) => {
    const a = r() * TAU, l = 6 + r() * 7, b = (r() - 0.5) * 8, w = 2.5 + r() * 0.7;
    const P = [[x - Math.cos(a) * l, y - Math.sin(a) * l, w * 0.8], [x - Math.sin(a) * b, y + Math.cos(a) * b, w], [x + Math.cos(a) * l, y + Math.sin(a) * l, w * 0.75]];
    const sh = (dx, dy, q) => brush(P.map((p) => [p[0] + dx, p[1] + dy, p[2] * q]), 7);
    return `<path d="${sh(1.1, 1.9, 1.15)}" fill="#8f4300"/><path d="${sh(0, 0, 1)}" fill="${["#ffb51c", "#ffc93a", "#f9a00c"][Math.floor(r() * 3)]}"/><path d="${sh(-0.5, -0.9, 0.36)}" fill="#fff0a6"/>`;
  };
  const onion = (x, y) => { const a = r() * 90, s = 4.2 + r() * 2.8; return `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(a)})"><path d="M${-s + 1.4} ${-s * 0.7 + 2}h${2 * s}v${s * 1.5}h${-2 * s}z" fill="#7a3a12" opacity=".55"/><path d="M${-s} ${-s * 0.75}L${s} ${-s * 0.6}L${s * 0.9} ${s * 0.8}L${-s * 0.9} ${s * 0.7}Z" fill="#fff4f7"/><path d="M${-s} ${-s * 0.75}L${s} ${-s * 0.6}" stroke="#d8488f" stroke-width="2"/></g>`; };
  const leaf = (x, y, s = 1) => { const a = r() * 360; return `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(a)}) scale(${n2(s * (0.8 + r() * 0.45))})"><path d="M1.5 9C-2 6 -9 7 -9 1C-9 -3 -5 -4 -4 -3C-6 -9 -1 -11 1 -10C5 -11 8 -7 5 -3C9 -4 12 0 10 4C8 8 4 6 1.5 9Z" fill="#5b2a00" opacity=".5" transform="translate(1.2 1.8)"/><path d="M0 8C-3 5 -10 6 -10 0C-10 -4 -6 -5 -5 -4C-7 -10 -2 -12 0 -11C4 -12 7 -8 4 -4C8 -5 11 -1 9 3C7 7 3 5 0 8Z" fill="${r() > 0.45 ? "#25a53a" : "#0f8030"}"/><path d="M0 8L0 -7M0 1L-6 -1M0 0L6 -1" stroke="#b9f08a" stroke-width="1.1" fill="none"/></g>`; };
  const dust = (x, y) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(0.8 + r() * 1.3)}" fill="${r() > 0.3 ? "#c8320c" : "#7e1a05"}"/>`;

  const speck = (() => { const q = rng(41); let d = ""; for (let i = 0; i < 620; i += 1) { const a = q() * TAU, R = Math.sqrt(q()) * 208, s = 0.7 + q() ** 3 * 2.4; d += `M${n2(c + Math.cos(a) * R - s)} ${n2(c + Math.sin(a) * R)}a${n2(s)} ${n2(s * 0.85)} 0 1 0 ${n2(2 * s)} 0a${n2(s)} ${n2(s * 0.85)} 0 1 0 ${n2(-2 * s)} 0z`; } return d; })();
  const arc = (R, a, b) => { const p = (t) => `${n2(c + R * Math.cos((t * Math.PI) / 180))} ${n2(c + R * Math.sin((t * Math.PI) / 180))}`; return `M${p(a)}A${R} ${R} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${p(b)}`; };
  const T = TYPE.notabug, F = TYPE.afeature, tk = 0.5;
  const topT = warp(T, (x, y) => { const R = 171 - y * tk, a = -Math.PI / 2 + ((x - (T.x0 + T.x1) / 2) * tk) / 178; return [c + R * Math.cos(a), c + R * Math.sin(a)]; }, 4);
  const botT = warp(F, (x, y) => { const R = 206 + y * tk, a = Math.PI / 2 - ((x - (F.x0 + F.x1) / 2) * tk) / 196; return [c + R * Math.cos(a), c + R * Math.sin(a)]; }, 4);

  const katori = `<g transform="translate(312 352) scale(.86)"><ellipse cx="4" cy="7" rx="41" ry="40" fill="${D}" opacity=".7"/>
      <circle r="39" fill="#8b98a8"/><path d="M-39 0A39 39 0 0 1 20 -33.5L16 -27A31 31 0 0 0 -31 0Z" fill="#f4f8fb"/><path d="M39 0A39 39 0 0 1 -14 36.4L-11 29A31 31 0 0 0 31 0Z" fill="#c9d3dd"/><circle r="39" fill="none" stroke="#27313f" stroke-width="3"/>
      <circle r="30" fill="#2f8f22"/><path d="M-30 0A30 30 0 0 0 24 18C10 26 -16 22 -18 2C-18 -12 -8 -20 2 -22C-14 -28 -30 -18 -30 0Z" fill="#1b6b17"/><path d="M-6 -12C6 -20 20 -10 16 2C12 12 0 10 -2 4" fill="none" stroke="#7bd04a" stroke-width="6" stroke-linecap="round"/><path d="M8 -17C14 -15 17 -11 18 -6" fill="none" stroke="#e4ffc4" stroke-width="3.4" stroke-linecap="round"/><circle r="30" fill="none" stroke="#27313f" stroke-width="2.4"/></g>`;
  const lemon = `<g transform="translate(152 128) rotate(-34) scale(.86)"><path d="M-37 8A37 37 0 0 0 43 8Z" fill="${D}" opacity=".7"/><path d="M-38 0A38 36 0 0 0 38 0Z" fill="#f4c20d"/><path d="M-33 0A33 30.5 0 0 0 33 0Z" fill="#fffbe0"/>${[[-26, 14, -72], [-13, 23, -36], [0, 26, 0], [13, 23, 36], [26, 14, 72]].map(([, , a]) => `<path d="M0 3L5.6 20C4 27 -4 27 -5.6 20Z" fill="#ffe14a" transform="rotate(${a})"/>`).join("")}<path d="M-38 0H38" stroke="#fff" stroke-width="3"/></g>`;

  ART.locho = {
    w: 480, h: 480,
    sil: `<circle cx="${c}" cy="${c}" r="215"/>`,
    art: `<defs>
        <clipPath id="lc-c"><circle cx="${c}" cy="${c}" r="214"/></clipPath>
        <filter id="lc-b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
        <filter id="lc-f" x="50" y="120" width="380" height="230" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="8" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feGaussianBlur in="d" stdDeviation="1.5"/><feComponentTransfer result="hard"><feFuncA type="linear" slope="5" intercept="-1.9"/></feComponentTransfer>
          <feGaussianBlur in="hard" stdDeviation="6.5" result="puff"/>
          <feTurbulence type="fractalNoise" baseFrequency=".1" numOctaves="4" seed="3" result="n2"/>
          <feComposite in="puff" in2="n2" operator="arithmetic" k1="1.25" k2=".22" result="bump"/>
          <feDiffuseLighting in="bump" surfaceScale="12" diffuseConstant="1.18" lighting-color="#fff" result="lit"><feDistantLight azimuth="232" elevation="46"/></feDiffuseLighting>
          <feComponentTransfer in="lit" result="ramp"><feFuncR type="table" tableValues=".72 .97 1 1 1"/><feFuncG type="table" tableValues=".36 .66 .85 .93 .99"/><feFuncB type="table" tableValues=".02 .08 .24 .5 .84"/></feComponentTransfer>
          <feComposite in="ramp" in2="hard" operator="in"/>
        </filter>
      </defs>
      <circle cx="${c}" cy="${c}" r="214" fill="${B1}"/>
      <g clip-path="url(#lc-c)">
        <path d="${arc(196, 165, 290)}" fill="none" stroke="${B3}" stroke-width="30" filter="url(#lc-b)"/><path d="${arc(200, -20, 120)}" fill="none" stroke="#0f33a4" stroke-width="30" filter="url(#lc-b)"/>
      </g>
      <circle cx="${c}" cy="${c}" r="162" fill="${B2}"/><path d="${arc(155, 160, 320)}" fill="none" stroke="#0c2a8c" stroke-width="16" filter="url(#lc-b)"/><path d="${arc(152, -10, 130)}" fill="none" stroke="#3c70f5" stroke-width="14" filter="url(#lc-b)"/>
      <path d="${speck}" fill="#fff" opacity=".9"/>
      <path d="${arc(162, 20, 175)}" fill="none" stroke="#7ea6ff" stroke-width="3.5" stroke-linecap="round"/><path d="${arc(162, 190, 340)}" fill="none" stroke="${D}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="${c}" cy="${c}" r="211" fill="none" stroke="${D}" stroke-width="7"/><path d="${arc(204, 200, 262)}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>
      <path d="${topT}" fill="${D}" transform="translate(2.5 3.5)"/><path d="${topT}" fill="#fff"/><path d="${botT}" fill="${D}" transform="translate(2.5 3.5)"/><path d="${botT}" fill="#fff"/>
      <circle cx="54" cy="252" r="7" fill="#ffd23c"/><circle cx="426" cy="252" r="7" fill="#ffd23c"/>
      ${lemon}
      <path d="${word}" transform="translate(7 11)" fill="${D}" stroke="${D}" stroke-width="10" stroke-linejoin="round" opacity=".62" filter="url(#lc-b)"/>
      <path d="${word}" transform="translate(3 6)" fill="#8a4100" stroke="#8a4100" stroke-width="7" stroke-linejoin="round" style="filter:url(#lc-f) brightness(.55)"/>
      <path d="${word}" fill="#fc3" stroke="#fc3" stroke-width="7" stroke-linejoin="round" filter="url(#lc-f)"/>
      ${place(170, 2, dust)}${place(70, 9, sev)}${place(16, 8, onion)}${place(34, 8, sev)}${place(15, 9, (x, y) => leaf(x, y, 0.86))}
      ${katori}
      ${leaf(176, 344, 1.1)}${leaf(194, 354, 0.9)}${sev(214, 348)}${sev(154, 336)}${sev(250, 126)}${sev(268, 116)}${leaf(286, 122, 1)}${onion(232, 356)}${onion(222, 118)}`,
  };
})();
