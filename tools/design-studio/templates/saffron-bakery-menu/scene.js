/** The table, the blade and the saffron: shared by the inside and the outside of the menu. */

/** Cloth or steel, with flour on it. base: [r,g,b], dust: list of [x, y, radius, amount]. */
function table({ w, h, ss = SS, base, weave = 1, dust = [], seed = 3, flour = [255, 243, 220] }) {
  const [c, g] = layer(w, h, ss);
  const im = g.createImageData(c.width, c.height);
  const d = im.data;
  const n = noiseField(seed);
  const R = random(seed + 1);
  for (let y = 0; y < c.height; y += 1)
    for (let x = 0; x < c.width; x += 1) {
      const px = x / ss;
      const py = y / ss;
      const j = (y * c.width + x) * 4;
      const slub = (n(px / 34, py / 1.5) - 0.5) * 0.7 + (n(px / 1.5 + 70, py / 34) - 0.5) * 0.7;
      const thread = Math.sin(px * 2.35) * Math.sin(py * 2.35);
      const wide = n(px / 210 + 5, py / 210) - 0.5;
      const q = 1 + weave * (slub * 0.16 + thread * 0.07) + wide * 0.13;
      let f = 0;
      for (const [dx, dy, r, a] of dust) {
        const k = 1 - Math.hypot(px - dx, py - dy) / r;
        if (k > 0) f += k * k * a;
      }
      let speck = 0;
      if (f > 0) {
        const drift = 0.35 + 1.3 * n(px / 58 + 9, py / 58) * n(px / 21, py / 21 + 40);
        f *= drift;
        /* thrown by hand: solid where it is thick, then islands, then single grains */
        const cell = n(Math.floor(px / 0.9) + 17, Math.floor(py / 0.9) + 83);
        const grit = n(px / 7 + 3, py / 7) * 0.4 + n(px / 2.4 + 11, py / 2.4) * 0.34 + cell * 0.26;
        const cut = 0.88 - f * 0.62;
        speck = clamp(sstep(0, 1, f) * 0.36 + sstep(cut - 0.09, cut + 0.13, grit) * (0.42 + 0.4 * Math.min(1, f * 1.4)), 0, 0.92) * (0.84 + 0.2 * n(px / 3.4 + 50, py / 3.4));
      }
      for (let k = 0; k < 3; k += 1) d[j + k] = lerp(base[k] * q, flour[k], speck) + (R() - 0.5) * 6;
      d[j + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return c;
}

/** Threads of saffron: pale at the root, crimson, and frayed where the trumpet opens. list: [x, y, length px, turn, bend, curl]. */
function threads(list) {
  const R = random(41);
  return list
    .map(([x, y, l, a, b, curl = 1]) => {
      const mid = (t) => [l * t, b * l * Math.sin(t * Math.PI * curl)];
      const at = (t, w) => {
        const [px, py] = mid(t);
        const [qx, qy] = mid(t + 0.01);
        const d = Math.hypot(qx - px, qy - py);
        return [px - ((qy - py) / d) * w, py + ((qx - px) / d) * w];
      };
      const up = [];
      const low = [];
      for (let k = 0; k <= 22; k += 1) {
        const t = k / 22;
        const w = 0.9 + 1.6 * t ** 1.4 + 2.1 * sstep(0.8, 1, t) + (R() - 0.5) * 0.35;
        up.push(at(t, -w));
        low.push(at(t, w));
      }
      const lip = [-0.62, -0.25, 0.1, 0.45, 0.72].map((v, i) => at(1 + (i % 2 ? 0.004 : 0.016 + R() * 0.02), v * 4.6));
      const path = (pts) => pts.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L");
      const p = `M${path([...up, ...lip, ...low.reverse()])}Z`;
      const line = (w, from, to) => `M${path(Array.from({ length: 19 }, (_, k) => at(from + ((to - from) * k) / 18, w)))}`;
      return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="${p}" fill="#000" opacity=".5" transform="rotate(${-a}) translate(3 5) rotate(${a})" filter="url(#soft2)"/><path d="${p}" fill="url(#thread)"/><path d="${line(1.1, 0.12, 0.94)}" stroke="#4e0600" stroke-width="1.5" fill="none" opacity=".55"/><path d="${line(-0.9, 0.05, 0.9)}" stroke="#ff8a4a" stroke-width="1.1" fill="none" opacity=".8" stroke-linecap="round"/></g>`;
    })
    .join("");
}

/** A razor blade on a stick, the baker's lame, at life size. k = px per mm. Origin at the middle of the blade. */
function lame(k, { stick = 150 } = {}) {
  const m = (pts) => pts.map((v) => (v * k).toFixed(1));
  const out = `M${m([-18.6, -11])}L${m([18.6, -11])}L${m([18.6, -7.4])}Q${m([18.7, -6.6])} ${m([19.6, -6.6])}Q${m([21.4, -6.6])} ${m([21.4, -4.9])}V${4.9 * k}Q${m([21.4, 6.6])} ${m([19.6, 6.6])}Q${m([18.7, 6.6])} ${m([18.6, 7.4])}L${m([18.6, 11])}L${m([-18.6, 11])}L${m([-18.6, 7.4])}Q${m([-18.7, 6.6])} ${m([-19.6, 6.6])}Q${m([-21.4, 6.6])} ${m([-21.4, 4.9])}V${-4.9 * k}Q${m([-21.4, -6.6])} ${m([-19.6, -6.6])}Q${m([-18.7, -6.6])} ${m([-18.6, -7.4])}Z`;
  const slot = `M${m([-16.4, -1.1])}L${m([-14.6, -1.1])}V${-3 * k}H${-12.4 * k}V${-1.1 * k}H${-2.5 * k}A${2.7 * k} ${2.7 * k} 0 0 1 ${2.5 * k} ${-1.1 * k}H${12.4 * k}V${-3 * k}H${14.6 * k}V${-1.1 * k}H${16.4 * k}V${1.1 * k}H${14.6 * k}V${3 * k}H${12.4 * k}V${1.1 * k}H${2.5 * k}A${2.7 * k} ${2.7 * k} 0 0 1 ${-2.5 * k} ${1.1 * k}H${-12.4 * k}V${3 * k}H${-14.6 * k}V${1.1 * k}H${-16.4 * k}Z`;
  const rod = (x0, x1, w) => `<rect x="${x0 * k}" y="${-w * k}" width="${(x1 - x0) * k}" height="${2 * w * k}" rx="${w * k * 0.9}" fill="url(#wood)"/><rect x="${x0 * k + 4}" y="${-w * k * 0.55}" width="${(x1 - x0) * k - 8}" height="${w * k * 0.35}" rx="3" fill="#ffe7bd" opacity=".55"/>`;
  return {
    outline: out,
    art: `<path d="${out}${slot}" fill="url(#steel)" fill-rule="evenodd"/>
      <path d="M${m([-18.6, -11])}H${18.6 * k}V${-9.2 * k}H${-18.6 * k}Z" fill="url(#edgeA)"/><path d="M${m([-18.6, 11])}H${18.6 * k}V${9.2 * k}H${-18.6 * k}Z" fill="url(#edgeB)"/>
      <path d="${out}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".75"/><path d="${slot}" fill="none" stroke="#3b2a20" stroke-width="1.6" opacity=".8"/>
      <g filter="url(#rodshade)">${rod(-1.6, stick, 1.75)}</g>
      <path d="M${3.4 * k} ${-3.1 * k}H${11.6 * k}V${3.1 * k}H${3.4 * k}Z" fill="url(#steel)"/><path d="M${3.4 * k} ${-3.1 * k}V${3.1 * k}M${11.6 * k} ${-3.1 * k}V${3.1 * k}" stroke="#2b1a10" stroke-width="2" opacity=".55"/>`,
  };
}
const DEFS = `<defs>
  <linearGradient id="steel" gradientUnits="userSpaceOnUse" x1="-90" y1="-60" x2="90" y2="60"><stop offset="0" stop-color="#fbf4ea"/><stop offset=".3" stop-color="#c9b9a6"/><stop offset=".46" stop-color="#6d5a4a"/><stop offset=".55" stop-color="#e9a65a"/><stop offset=".68" stop-color="#d8cabb"/><stop offset="1" stop-color="#8f7c6b"/></linearGradient>
  <linearGradient id="edgeA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#a8988a"/><stop offset=".6" stop-color="#fff6ea"/><stop offset="1" stop-color="#d9cbbb"/></linearGradient>
  <linearGradient id="edgeB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b7767"/><stop offset=".4" stop-color="#f7ecdf"/><stop offset="1" stop-color="#6e5b4c"/></linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c489"/><stop offset=".45" stop-color="#b9813f"/><stop offset="1" stop-color="#5a3413"/></linearGradient>
  <linearGradient id="thread" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7a823"/><stop offset=".2" stop-color="#d63a0a"/><stop offset=".6" stop-color="#c21c06"/><stop offset="1" stop-color="#93100a"/></linearGradient>
  <filter id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="soft5" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="soft22" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
  <filter id="rodshade" x="-20%" y="-300%" width="140%" height="700%"><feDropShadow dx="2" dy="5" stdDeviation="3" flood-color="#2a0d02" flood-opacity=".6"/></filter>
</defs>`;
