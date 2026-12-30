/* 05. Airbrush: soft light built from blurred strokes, clipped to a hard edge. 680 x 430 */
(() => {
  /* spine of the chilli: x, y, half-width */
  const spine = samp([[112, 176, 44], [150, 226, 59], [226, 286, 66], [326, 318, 64], [430, 304, 55], [520, 246, 39], [578, 166, 21], [606, 96, 8], [634, 62, 0.6]], false, 18);
  const nrm = spine.map((p, i) => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const len = spine.reduce((L, p, i) => { L.push(i ? L[i - 1] + Math.hypot(p[0] - spine[i - 1][0], p[1] - spine[i - 1][1]) : 0); return L; }, []);
  const total = len[len.length - 1];
  /** u along the body 0..1, v across it: -1 upper edge, +1 lower edge */
  const on = (u, v) => {
    const s = clamp(u) * total; let i = len.findIndex((q) => q >= s); if (i < 1) i = 1;
    const t = (s - len[i - 1]) / (len[i] - len[i - 1] || 1), m = (k) => lerp(spine[i - 1][k], spine[i][k], t), nx = lerp(nrm[i - 1][0], nrm[i][0], t), ny = lerp(nrm[i - 1][1], nrm[i][1], t);
    return [m(0) + nx * m(2) * v, m(1) + ny * m(2) * v];
  };
  const edge = (v, a = 0, b = 1, n = 60) => Array.from({ length: n + 1 }, (_, i) => on(lerp(a, b, i / n), v));
  const body = curve([...edge(-1, 0, 1, 40), ...edge(1, 0, 1, 40).reverse()], true);
  const along = (v, a, b, w, n = 14) => brush(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [...on(lerp(a, b, t), v), Math.max(0.4, w * Math.sin(Math.PI * Math.pow(t, 0.8)))]; }), 6);
  const stroke = (v, a, b) => poly(edge(v, a, b), false);

  const cap = curve([[92, 210], [76, 186], [78, 158], [94, 138], [118, 128], [146, 134], [160, 156], [176, 196], [152, 178], [150, 218], [130, 188], [112, 214], [108, 190]], true);
  const stemPts = [[116, 142, 25], [102, 112, 17], [84, 88, 14], [58, 76, 15]];
  const stem = brush(stemPts);
  const star = (n, R, r, rot = 0) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * TAU + rot, q = i % 2 ? r : R * (i % 4 ? 0.72 : 1); return [46 + Math.cos(a) * q, 72 + Math.sin(a) * q]; }));
  const bits = [[8, 16, 7], [92, 28, 5], [6, 118, 5], [70, 8, 4]].map(([x, y, s]) => `<path d="M${x} ${y - s * 1.6}L${x + s * 0.6} ${y}L${x} ${y + s * 1.6}L${x - s * 0.6} ${y}Z"`);

  const S = TYPE.spicy, k = (0.845 - 0.17) * total / (S.x1 - S.x0);
  const spicy = (dx = 0, dy = 0) => warp(S, (x, y) => { const u = 0.17 + ((x - S.x0) * k) / total; const q = on(u, ((y - (S.y0 + S.y1) / 2) / (S.y1 - S.y0)) * 1.36 - 0.02); return [q[0] + dx, q[1] + dy]; }, 6);
  /* SEVERITY: rides in the hollow, parallel to the back of the chilli */
  const V = TYPE.severity, vk = 0.6;
  const sev = (dx = 0, dy = 0) => warp(V, (x, y) => {
    const X = 200 + (x - V.x0) * vk, t = (X - 200) / ((V.x1 - V.x0) * vk);
    const base = 172 + 46 * Math.sin(Math.PI * (t * 0.92 + 0.1)) - 24 * t, slope = (46 * Math.PI * 0.92 * Math.cos(Math.PI * (t * 0.92 + 0.1)) - 24) / ((V.x1 - V.x0) * vk);
    const l = Math.hypot(1, slope), h = y * vk * (1 + 0.12 * Math.cos(t * TAU));
    return [X - (slope / l) * h + dx, base + h / l + dy];
  }, 6);
  const sevHull = `<path d="${sev()}" stroke-width="{+22}"/><path d="${sev(4, 5)}" stroke-width="{+22}"/>`;

  ART.chilli = {
    w: 680, h: 430,
    sil: `<path d="${body}"/><path d="${cap}"/><path d="${stem}"/><path d="${star(12, 52, 26)}"/>${bits.map((b) => `${b}/>`).join("")}${sevHull}<path d="M214 190L300 214L400 212L520 160L540 200L440 262L240 250Z"/>`,
    art: `<defs>
        <clipPath id="ch-b"><path d="${body}"/></clipPath><clipPath id="ch-s"><path d="${cap}"/><path d="${stem}"/></clipPath>
        <filter id="ch-3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><filter id="ch-8" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><filter id="ch-16" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="17"/></filter>
        <filter id="ch-g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 0  0 0 0 0 .02  0 0 0 -2.6 1.42"/></filter>
        <linearGradient id="ch-t" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#fffbe9"/><stop offset="1" stop-color="#ffd34d"/></linearGradient>
        <radialGradient id="ch-f"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff3a0"/><stop offset="1" stop-color="#ffc21a"/></radialGradient>
      </defs>
      <path d="${body}" fill="#e9160c" stroke="#4d0109" stroke-width="5" stroke-linejoin="round"/>
      <g clip-path="url(#ch-b)">
        <path d="${stroke(-0.35, 0, 1)}" fill="none" stroke="#ff4322" stroke-width="54" filter="url(#ch-16)"/>
        <path d="${stroke(1.02, 0, 1)}" fill="none" stroke="#6d0210" stroke-width="62" filter="url(#ch-16)"/>
        <path d="${stroke(1.05, 0, 1)}" fill="none" stroke="#4d0109" stroke-width="18" filter="url(#ch-8)"/>
        <path d="${stroke(-1.05, 0, 1)}" fill="none" stroke="#a10610" stroke-width="16" filter="url(#ch-8)"/>
        <path d="${stroke(0.86, 0.1, 0.9)}" fill="none" stroke="#ff7a3c" stroke-width="7" filter="url(#ch-3)" opacity=".85"/>
        <path d="M60 130L190 170L150 260L80 240Z" fill="#6d0210" filter="url(#ch-16)" opacity=".8"/>
        <path d="${along(-0.62, 0.08, 0.93, 30)}" fill="#ff9c86" filter="url(#ch-8)" opacity=".95"/>
        <rect width="680" height="430" filter="url(#ch-g)" opacity=".5"/>
      </g>
      <path d="${along(-0.74, 0.1, 0.52, 12)}" fill="#fff" filter="url(#ch-3)" opacity=".55"/><path d="${along(-0.76, 0.12, 0.46, 8.5)}" fill="#fff"/><path d="${along(-0.74, 0.5, 0.56, 8)}" fill="#fff"/><path d="${along(-0.62, 0.86, 0.97, 5)}" fill="#fff"/>
      <path d="${spicy(4, 6)}" fill="#4d0109"/><path d="${spicy()}" fill="url(#ch-t)" stroke="#4d0109" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="${stem}" fill="#1f9a3a" stroke="#07371b" stroke-width="5" stroke-linejoin="round"/><path d="${cap}" fill="#1f9a3a" stroke="#07371b" stroke-width="5" stroke-linejoin="round"/>
      <g clip-path="url(#ch-s)"><path d="M150 120L190 200L120 230L130 150Z" fill="#07502a" filter="url(#ch-8)"/><path d="${brush([[88, 172, 3], [92, 150, 11], [110, 134, 12], [104, 110, 6], [88, 88, 5], [62, 74, 4]])}" fill="#c4f27a" filter="url(#ch-3)"/><path d="${brush([[90, 166, 1], [95, 150, 5], [108, 138, 1]])}" fill="#fff"/></g>
      <path d="${star(12, 54, 27, 0.1)}" fill="#ff5a12" stroke="#4d0109" stroke-width="4" stroke-linejoin="round"/><path d="${star(12, 40, 20, 0.36)}" fill="#ffc21a"/><path d="${star(10, 25, 13, 0.2)}" fill="url(#ch-f)"/><circle cx="46" cy="72" r="8" fill="#fff"/>
      ${bits.map((b) => `${b} fill="#ff8a12" stroke="#4d0109" stroke-width="2.4"/>`).join("")}
      <path d="${sev(4, 5)}" fill="#4d0109" stroke="#4d0109" stroke-width="5" stroke-linejoin="round"/><path d="${sev()}" fill="#ffc21a" stroke="#4d0109" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>
      <clipPath id="ch-v"><path d="${sev()}"/></clipPath><path d="M190 100H560V150C500 186 420 206 340 196C270 188 220 176 190 158Z" fill="#fff1a8" clip-path="url(#ch-v)" opacity=".75"/>`,
  };
})();
