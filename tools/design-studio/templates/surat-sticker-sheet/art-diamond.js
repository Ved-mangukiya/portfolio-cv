/* 02. Hard-edged vector: a true round brilliant (58 facets), projected and shaded facet by facet. */
(() => {
  const RR = 236, CX = 290, CY = 214, E = (21 * Math.PI) / 180;
  const TURN = (9 * Math.PI) / 180, CROWN = Math.tan((34.5 * Math.PI) / 180), PAV = Math.tan((40.75 * Math.PI) / 180);
  const rT = 0.6, g = 0.27, c22 = Math.cos(Math.PI / 8);
  const P = (a, r, z) => [r * Math.cos(a + TURN), r * Math.sin(a + TURN), z];
  const A = (k) => (k * Math.PI) / 4;
  const rs = rT * c22 + 0.5 * (1 - rT * c22), rl = 0.24;
  const T = (k) => P(A(k), rT, (1 - rT) * CROWN);
  const S = (k) => P(A(k + 0.5), rs, (1 - rs * c22) * CROWN);
  const Gt = (k) => P(A(k), 1, 0), Gb = (k) => P(A(k), 1, -g);
  const L = (k) => P(A(k + 0.5), rl, -g - (1 - rl * c22) * PAV);
  const C = [0, 0, -g - PAV];
  /* world: x right, y towards the viewer, z up */
  const proj = ([x, y, z]) => [CX + x * RR, CY - (z * Math.cos(E) - y * Math.sin(E)) * RR];
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  const eye = [0, Math.cos(E), Math.sin(E)];

  const facets = [{ kind: "table", v: [0, 1, 2, 3, 4, 5, 6, 7].map(T) }];
  for (let k = 0; k < 8; k += 1) {
    facets.push({ kind: "star", k, v: [T(k), T(k + 1), S(k)] });
    facets.push({ kind: "bezel", k, v: [T(k), S(k), Gt(k), S(k - 1)] });
    facets.push({ kind: "upper", k, v: [S(k), Gt(k), Gt(k + 0.5)] }, { kind: "upper", k: k + 0.5, v: [S(k), Gt(k + 0.5), Gt(k + 1)] });
    facets.push({ kind: "main", k, v: [Gb(k), L(k), C, L(k - 1)] });
    facets.push({ kind: "lower", k, v: [L(k), Gb(k), Gb(k + 0.5)] }, { kind: "lower", k: k + 0.5, v: [L(k), Gb(k + 0.5), Gb(k + 1)] });
  }
  /* 57 built here, the culet is the 58th */
  const seen = facets.map((f) => {
    let n = unit(cross(sub(f.v[1], f.v[0]), sub(f.v[2], f.v[0])));
    const mid = f.v.reduce((a, p) => a.map((q, i) => q + p[i] / f.v.length), [0, 0, 0]);
    if (dot(n, [mid[0], mid[1], f.kind === "table" ? 1 : mid[2] + (mid[2] < -g ? 0 : 0.2)]) < 0) n = n.map((q) => -q);
    return { ...f, n, mid, pts: f.v.map(proj) };
  }).filter((f) => dot(f.n, eye) > 0.02);

  const ICE = ["#ffffff", "#e4fbff", "#b4f0fd", "#74dcf8", "#35bdf0", "#1493dd", "#0d66bd", "#0a4191", "#072a66"];
  const r = rng(77);
  const l1 = unit([-0.55, 0.5, 0.75]), l2 = unit([0.8, 0.35, -0.4]);
  const tone = (f) => {
    const a = clamp(dot(f.n, l1)), b = clamp(dot(f.n, l2));
    let v = 6.3 - a * 5.6 - b * 3.2;
    if (f.kind === "upper" || f.kind === "lower") v += (f.k * 2) % 2 ? 1.7 : -0.6;
    if (f.kind === "star") v -= 0.9;
    if (f.kind === "main") v += f.k % 2 ? 1.2 : -1;
    if (f.mid[0] < -0.45 && f.mid[2] > -g) v += 0.9; // keep the crown's lit side off the white border
    return clamp(Math.round(v + 0.35 + (r() - 0.5) * 0.9), 0, 8);
  };
  const bad = seen.filter((f) => f.kind === "bezel").sort((a, b) => Math.abs(a.mid[0] - 0.42) - Math.abs(b.mid[0] - 0.42) - (a.mid[1] - b.mid[1]) * 0.5)[0];
  const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  let body = "";
  for (const f of seen) {
    const t = f === bad ? null : tone(f);
    const c = f === bad ? "#ff3527" : ICE[t];
    body += `<path d="${poly(f.pts)}" fill="${c}" stroke="${c}" stroke-width=".8"/>`;
    /* light bouncing about inside: a sliver of another tone along one edge of each facet */
    if (f.kind !== "table") {
      const m = f.pts.length;
      const [a, b, d] = [f.pts[0], f.pts[1], f.pts[m - 1]];
      const s = f === bad ? "#ff7a63" : ICE[clamp(t + (r() > 0.5 ? -2 : 2), 0, 8)];
      body += `<path d="${poly([a, b, mix(b, d, 0.34 + r() * 0.2)])}" fill="${s}" opacity="${f === bad ? 0.9 : 0.75}"/>`;
    }
  }
  /* the table: pavilion facets seen through it, as an eight-pointed star */
  const tab = seen[0].pts, tc = tab.reduce((a, p) => [a[0] + p[0] / 8, a[1] + p[1] / 8], [0, 0]);
  let inside = "";
  for (let k = 0; k < 8; k += 1) {
    const a = tab[k], b = tab[(k + 1) % 8], m = mix(a, b, 0.5);
    const lit = [1, 3, 5, 4, 2, 0, 1, 2][k];
    inside += `<path d="${poly([tc, a, mix(tc, m, 0.62)])}" fill="${ICE[lit]}"/><path d="${poly([tc, b, mix(tc, m, 0.62)])}" fill="${ICE[clamp(lit + 3, 0, 8)]}"/><path d="${poly([a, b, mix(tc, m, 0.62)])}" fill="${ICE[clamp(lit + 1, 0, 8)]}"/>`;
  }
  /* clean white facet edges */
  const edges = seen.map((f) => `<path d="${poly(f.pts)}"/>`).join("");

  /* the girdle: a frosted band, laser-inscribed like a real graded stone */
  const band = [];
  for (let i = 0; i <= 60; i += 1) band.push(i / 60 * Math.PI);
  const rim = (z) => band.map((a) => proj([Math.cos(a), Math.sin(a), z]));
  const girdle = poly([...rim(0), ...rim(-g).reverse()]);
  const slats = [];
  for (let i = 0; i < 32; i += 1) {
    const a0 = (i / 32) * Math.PI, a1 = ((i + 1) / 32) * Math.PI;
    const v = 0.5 + 0.5 * Math.cos((a0 - 2.35) * 1.7);
    slats.push(`<path d="${poly([proj([Math.cos(a0), Math.sin(a0), 0]), proj([Math.cos(a1), Math.sin(a1), 0]), proj([Math.cos(a1), Math.sin(a1), -g]), proj([Math.cos(a0), Math.sin(a0), -g])])}" fill="${["#04143a", "#061d4c", "#0a2a66", "#0d3780"][clamp(Math.round(v * 3 + (i % 2 ? 0.4 : -0.4)), 0, 3)]}"/>`);
  }
  /* letters cut like stones: every corner is a chamfer */
  const GL = {
    E: [6, [[1.3, 0], [6, 0], [6, 2.4], [2.7, 2.4], [2.7, 3.8], [5.4, 3.8], [5.4, 6.1], [2.7, 6.1], [2.7, 7.6], [6, 7.6], [6, 10], [1.3, 10], [0, 8.7], [0, 1.3]]],
    D: [6.6, [[0, 0], [4.5, 0], [6.6, 2.1], [6.6, 7.9], [4.5, 10], [0, 10]], [[2.7, 2.4], [2.7, 7.6], [3.5, 7.6], [4, 7.1], [4, 2.9], [3.5, 2.4]]],
    G: [6.6, [[1.9, 0], [6.4, 0], [6.4, 2.4], [3.1, 2.4], [2.7, 2.8], [2.7, 7.2], [3.1, 7.6], [4, 7.6], [4, 6.4], [3.3, 6.4], [3.3, 4.3], [6.6, 4.3], [6.6, 8.1], [4.7, 10], [1.9, 10], [0, 8.1], [0, 1.9]]],
    C: [6.3, [[1.9, 0], [6.3, 0], [6.3, 2.4], [3.1, 2.4], [2.7, 2.8], [2.7, 7.2], [3.1, 7.6], [6.3, 7.6], [6.3, 10], [1.9, 10], [0, 8.1], [0, 1.9]]],
    A: [7, [[2.3, 0], [4.7, 0], [7, 3], [7, 10], [4.4, 10], [4.4, 7.3], [2.6, 7.3], [2.6, 10], [0, 10], [0, 3]], [[3.1, 2.5], [2.6, 3.2], [2.6, 5], [4.4, 5], [4.4, 3.2], [3.9, 2.5]]],
    S: [6.3, [[1.7, 0], [6, 0], [6, 2.4], [2.9, 2.4], [2.6, 2.7], [2.6, 3.7], [4.7, 3.7], [6.3, 5.3], [6.3, 8.4], [4.7, 10], [0.3, 10], [0.3, 7.6], [3.4, 7.6], [3.7, 7.3], [3.7, 6.1], [1.7, 6.1], [0, 4.4], [0, 1.7]]],
  };
  const word = "EDGE CASE";
  const total = [...word].reduce((w, c) => w + (c === " " ? 3.2 : GL[c][0] + 1.15), -1.15);
  const span = (132 * Math.PI) / 180;
  const at = (x, y) => { const th = Math.PI / 2 + span * (0.5 - x / total); return proj([Math.cos(th) * 1.002, Math.sin(th) * 1.002, -g * (0.17 + 0.66 * (y / 10))]); };
  let x0 = 0, letters = "";
  for (const c of word) {
    if (c === " ") { x0 += 3.2; continue; }
    const [w, ...rings] = GL[c];
    letters += rings.map((ring) => poly(ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length]; return [0, 1, 2, 3].map((k) => at(x0 + lerp(p[0], q[0], k / 4), lerp(p[1], q[1], k / 4))); }))).join("");
    x0 += w + 1.15;
  }
  const spark = (x, y, s, a = 0) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 -34C3 -10 10 -3 34 0C10 3 3 10 0 34C-3 10 -10 3 -34 0C-10 -3 -3 -10 0 -34Z"`;
  const sparks = [[84, 120, 1.25, 0], [516, 398, 0.86, 0]];
  const all = [...seen.flatMap((f) => f.pts), ...rim(0), ...rim(-g)].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => list.reduce((h, p) => { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); return h; }, []).slice(0, -1);
  const hull = [...half(all), ...half([...all].reverse())];
  const bp = bad.pts, bc = bp.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]);
  const tag = `<g transform="translate(296 452) rotate(-3)">`;
  const strip = (x = "") => `<path d="M-268 -28L268 -28L268 29L-268 29Z" ${x}/>`;

  ART.diamond = {
    w: 580, h: 500, facets: facets.length + 1,
    sil: `<path d="${poly(hull)}"/>${tag}${strip()}</g>${sparks.map((s) => `${spark(...s)}/>`).join("")}`,
    art: `<path d="${poly(hull)}" fill="#0d66bd" stroke="#0d66bd" stroke-width="5" stroke-linejoin="round"/><clipPath id="dm-t"><path d="${poly(tab)}"/></clipPath>
      <g>${body}<g clip-path="url(#dm-t)">${inside}<path d="${poly([[tc[0] - 150, tc[1] + 60], [tc[0] - 60, tc[1] - 70], [tc[0] - 14, tc[1] - 70], [tc[0] - 104, tc[1] + 60]])}" fill="#fff" opacity=".78"/><path d="${poly([[tc[0] - 84, tc[1] + 60], [tc[0] + 6, tc[1] - 70], [tc[0] + 20, tc[1] - 70], [tc[0] - 70, tc[1] + 60]])}" fill="#fff" opacity=".6"/></g>
      <g fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-opacity=".92">${edges}</g>
      <path d="${girdle}" fill="#061d4c"/>${slats.join("")}
      <path d="${letters}" fill="#02102e" fill-rule="evenodd" transform="translate(1.5 2.5)"/><path d="${letters}" fill="#fff" fill-rule="evenodd"/>
      <path d="M${rim(0).map((p) => p.map(n2).join(" ")).join("L")}M${rim(-g).map((p) => p.map(n2).join(" ")).join("L")}" fill="none" stroke="#fff" stroke-width="2.4"/>
      <path d="${poly(bp)}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M${bc[0] - 11} ${bc[1] - 8}l22 16m0 -16l-22 16" stroke="#fff" stroke-width="7" stroke-linecap="square"/></g>
      ${tag}${strip(`fill="#0b0f14"`)}
        <text x="0" y="8.5" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="23.5" fill="#f2f5f7" xml:space="preserve"><tspan>Facets: </tspan><tspan fill="#ff5a4a">1 failed</tspan><tspan>, </tspan><tspan fill="#4fe08a">57 passed</tspan><tspan>, 58 total</tspan></text></g>
      ${sparks.map((s) => `${spark(...s)} fill="#bff3ff"/>${spark(s[0], s[1], s[2] * 0.55)} fill="#19a9ea"/>`).join("")}`,
  };
})();
