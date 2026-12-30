/* The poster and the two ticket stubs lying on it. */
const C = { ink: "#0B0D0F", bone: "#E6E1D6", rust: "#B8422C", slate: "#4A5B6B", sodium: "#F59A38" };
const n = (v) => Math.round(v * 100) / 100;
function rand(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------------------------------------------------------------- title, standing in the water */
const letters = TITLE.map((t) => titlePath(t, TYPE, true)).join("");
/** Light in moving water comes apart at the edges: thin lenses that float free under each stem. */
function slivers() {
  const r = rand(26);
  let d = "";
  // [left, width, baseline] of the feet that stand over open water
  const stems = [
    [106, 150, 507], [326, 160, 507], [560, 130, 507], [778, 130, 507], [954, 58, 507], [1088, 58, 507], [1188, 56, 507], [1296, 60, 507],
    [560, 56, 907], [676, 58, 907], [764, 56, 907], [912, 56, 907], [992, 150, 907], [1204, 120, 907],
    [634, 176, 1320], [864, 130, 1320],
  ];
  for (const [x, w, y] of stems) {
    let gap = 9 + r() * 3;
    const many = r() < 0.3 ? 1 : r() < 0.6 ? 2 : 3;
    for (let k = 0; k < many; k += 1) {
      const h = [4.6, 2.8, 1.6][k] * (0.7 + r() * 0.6);
      const half = (w / 2) * [0.86, 0.6, 0.34][k] * (0.7 + r() * 0.4);
      const cx = x + w / 2 + (r() - 0.5) * w * 0.25;
      const cy = y + gap + swell(cx, y)[1];
      d += `M${n(cx - half)} ${n(cy)}Q${n(cx - half * 0.2)} ${n(cy - h)} ${n(cx + half)} ${n(cy + (r() - 0.5) * 3)}Q${n(cx + half * 0.1)} ${n(cy + h * 0.8)} ${n(cx - half)} ${n(cy)}Z`;
      gap += h + 7 + r() * 5;
    }
  }
  return d;
}

/* ---------------------------------------------------------------- the strip: Saturday on Screen 02, drawn to time */
const START = 13 * 60 + 30;
const PER_MIN = 3.3; // 600 minutes fill the edge of the poster
const at = (h, m) => (h * 60 + m - START) * PER_MIN;
const clock = (t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}:00`;
const REEL = [
  { h: 14, m: 0, run: 78, film: "Tin Roof, Side B" },
  { h: 15, m: 50, run: 101, film: "The Meter Reader’s Raincoat" },
  { h: 18, m: 0, run: 62, film: "Shorts About Rain" },
  { h: 19, m: 30, run: 94, film: "Nine Umbrellas for Seven People", now: true },
  { h: 21, m: 30, run: 88, film: "Low Pressure over the Ghats" },
];
function strip() {
  let o = `<rect width="68" height="1980" fill="#07090B" opacity=".95"/><rect x="67" width="1" height="1980" fill="#fff" opacity=".12"/>`;
  for (let k = 0; k < 120; k += 1) {
    const t = START + k * 5 + 2.5;
    const f = REEL.find((q) => t > q.h * 60 + q.m && t < q.h * 60 + q.m + q.run);
    o += `<rect x="9" y="${n(k * 16.5 + 3.4)}" width="13" height="9.6" rx="2.6" fill="${f ? (f.now ? C.sodium : "#A9B3B8") : "#2B363F"}"/>`;
  }
  REEL.forEach((f, i) => {
    const t = f.h * 60 + f.m;
    const y0 = at(f.h, f.m);
    const len = f.run * PER_MIN;
    const fill = f.now ? C.sodium : "#26323C";
    const text = f.now ? "#140A03" : C.bone;
    o += `<rect x="31" y="${n(y0)}" width="29" height="${n(len)}" fill="${fill}"/>`;
    o += `<g transform="translate(45.5 ${n(y0 + len)}) rotate(-90)" fill="${text}">
      <text class="bebas" x="10" y="7.2" font-size="20.5" letter-spacing=".5">${f.film}</text>
      <text class="mono" x="${n(len - 9)}" y="4.4" font-size="12" font-weight="500" text-anchor="end">${f.run} min</text></g>`;
    // timecodes sit in the dark between the films
    const next = REEL[i + 1];
    const gap = next ? next.h * 60 + next.m - (t + f.run) : 0;
    if (next) o += `<text class="mono" x="45.5" y="${n(y0 + len + (gap * PER_MIN) / 2 + 4)}" font-size="11" text-anchor="middle" fill="${C.bone}" opacity=".72">tea</text>`;
    o += `<text class="mono" x="45.5" y="${n(y0 - 7)}" font-size="10.5" text-anchor="middle" fill="${f.now ? C.sodium : C.bone}" font-weight="600">${clock(t).slice(0, 5)}</text>`;
    o += `<text class="mono" x="45.5" y="${n(y0 + len + 14)}" font-size="10.5" text-anchor="middle" fill="${C.bone}" opacity=".72">${clock(t + f.run).slice(0, 5)}</text>`;
  });
  return `<g>${o}</g>`;
}

/* ---------------------------------------------------------------- ticket stubs */
const SW = 316, SH = 214;
/** Outline of a stub: cut on three sides, torn along the perforation on the left. */
function stubShape(seed) {
  const r = rand(seed);
  const teeth = 17;
  const step = SH / teeth;
  let d = `M${SW} 0`;
  d += `L${SW} ${SH}L4 ${SH}`;
  for (let k = teeth - 1; k >= 0; k -= 1) {
    const y = k * step;
    // a round hole, then the little bridge of paper that was pulled apart
    const pull = 1.5 + r() * 4;
    const top = y + step * 0.56;
    d += `L${n(-pull * 0.6)} ${n(y + step * 0.96)}L${n(-pull)} ${n(y + step * (0.8 + r() * 0.1))}L${n(-pull * (0.4 + r() * 0.4))} ${n(y + step * 0.66)}L0 ${n(top)}`;
    d += `A${n(step * 0.29)} ${n(step * 0.29)} 0 0 0 0 ${n(y)}`;
  }
  return `${d}Z`;
}
function stub({ id, seat, seed, x, y, turn, lift, wet, size = 1.14 }) {
  const shape = stubShape(seed);
  const r = rand(seed + 5);
  let fibres = "";
  for (let k = 0; k < 17; k += 1) for (let j = 0; j < 3; j += 1) {
    const yy = ((k + 0.64 + r() * 0.3) * SH) / 17, l = 1 + r() * 2.6;
    fibres += `M${n(-0.5 - r() * 2)} ${n(yy)}l${n(-l)} ${n((r() - 0.5) * 2)}`;
  }
  // where the corner stood in the wet: an uneven edge with a tide mark
  const stain = `M${Array.from({ length: 220 }, (_, k) => {
    const t = (k / 220) * Math.PI * 2;
    const q = 74 + Math.sin(t * 2 + 1) * 8 + Math.sin(t * 5 + 2) * 4 + Math.sin(t * 9 + 0.4) * 2.2 + Math.sin(t * 17) * 0.9;
    return `${n(SW - 10 + Math.cos(t) * q * 1.3)} ${n(SH + 14 + Math.sin(t) * q)}`;
  }).join("L")}Z`;
  const face = `
    <path d="${shape}" fill="#E9E3D5"/>
    <g clip-path="url(#cut-${id})">
      <rect x="${SW - 46}" y="-4" width="60" height="${SH + 8}" fill="${C.rust}"/>
      <text class="bebas" transform="translate(${SW - 14} ${SH / 2}) rotate(-90)" text-anchor="middle" font-size="25" letter-spacing="1.6" fill="#F3EBDD">Deccan Frames 26</text>
      <text class="mono" x="20" y="30" font-size="13.4" font-weight="600" fill="#1A1C1E">SCREEN 02 · 19:30 · ROW F</text>
      <path d="M20 41H252" stroke="#1A1C1E" stroke-width="1.6"/>
      <text class="bebas" x="17" y="137" font-size="122" fill="${C.rust}">F${seat}</text>
      <g fill="#1A1C1E">
        <text class="bebas" x="176" y="83" font-size="38">19:30</text>
        <text class="mono" x="177" y="103" font-size="12.6" font-weight="500">Sat 12 Sep</text>
        <text class="mono" x="177" y="121" font-size="12.6" font-weight="500">₹180</text>
        <text class="inter" x="20" y="165" font-size="14.4" font-weight="600">Nine Umbrellas for Seven People</text>
        <text class="inter" x="20" y="189" font-size="12.2">Keep this half. It lets you back in</text>
        <text class="inter" x="20" y="204" font-size="12.2">after the interval.</text>
      </g>
      ${wet ? `<path d="${stain}" fill="#77654A" opacity=".17" style="mix-blend-mode:multiply"/><path d="${stain}" fill="none" stroke="#6A5538" stroke-width="1" opacity=".3" filter="url(#tide)"/>` : ""}
      <rect x="-12" width="${SW + 12}" height="${SH}" filter="url(#paper)" opacity=".5" style="mix-blend-mode:multiply"/>
      <rect x="-12" width="${SW + 12}" height="${SH}" fill="url(#bend-${id})"/>
    </g>
    <path d="${fibres}" stroke="#F4EFE4" stroke-width=".8" fill="none" opacity=".85"/>
    <path d="M${SW} 0.6H2" stroke="#fff" stroke-width="1.1" opacity=".75"/>
    <path d="M${SW - 0.6} 0V${SH - 0.6}H4" fill="none" stroke="#000" stroke-width="1.2" opacity=".28"/>`;
  // the shadow leans away from the light and opens up under the corner that has curled
  const [lx, ly] = lift;
  const cast = `M-4 4L${SW + 2} 6L${SW + 5 + lx} ${SH + 7 + ly}L2 ${SH + 7}Z`;
  return `
  <defs><clipPath id="cut-${id}"><path d="${shape}"/></clipPath>
    <linearGradient id="bend-${id}" x1="0" y1="0" x2="1" y2=".9">
      <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#1a120a" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/>
    </linearGradient></defs>
  <g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">
    <g transform="rotate(${-turn}) translate(13 20) rotate(${turn})"><path d="${cast}" fill="#000" opacity=".62" filter="url(#far)"/></g>
    <g transform="rotate(${-turn}) translate(4 6) rotate(${turn})"><path d="${shape}" fill="#000" opacity=".8" filter="url(#close)"/></g>
    ${face}
  </g>`;
}

/* ---------------------------------------------------------------- printed information */
const NIGHTS = [
  ["Thu 10", "A Loan of Salt", 82],
  ["Fri 11", "Everyone Left at Interval", 97],
  ["Sat 12", "Nine Umbrellas for Seven People", 94],
  ["Sun 13", "Last Bus to Low Tide", 106],
];
function info() {
  const x = 100;
  let o = `<g fill="${C.bone}">
    <text class="inter" x="${x}" y="1684" font-size="27" font-weight="600">Four nights at the tail end of the monsoon.</text>
    <text class="inter" x="${x}" y="1720" font-size="27" font-weight="600">Wet umbrellas go in the bucket by the door.</text>`;
  NIGHTS.forEach(([d, film, run], i) => {
    const y = 1767 + i * 27;
    o += `<text class="mono" x="${x}" y="${y}" font-size="17" font-weight="500" fill="${C.sodium}">${d}</text>
      <text class="inter" x="${x + 88}" y="${y}" font-size="17.5" font-weight="500">${film}</text>
      <text class="mono" x="${x + 470}" y="${y}" font-size="15.5" text-anchor="end" opacity=".78">${run} min</text>`;
  });
  o += `<g class="inter" font-size="15.5" opacity=".9">
      <text x="${x}" y="1888">Screen 02, 19:30 every night. ₹180, or ₹120 with a student card, wet or dry.</text>
      <text x="${x}" y="1911">Chhatri Talkies, Station Road. The strip on the left is Saturday, one hole for every five minutes.</text>
    </g>
    <text class="inter" x="${x}" y="1949" font-size="12.5" opacity=".62">Photograph by JasonParis (CC BY 2.0), relit for the night and printed upside down.</text></g>`;
  return o;
}

document.getElementById("poster").innerHTML = `
<defs>
  <mask id="sea" maskUnits="userSpaceOnUse" x="0" y="0" width="1400" height="1980"><image href="water.png?5" width="1400" height="1980"/></mask>
  <mask id="words" maskUnits="userSpaceOnUse" x="0" y="0" width="1400" height="1980"><g fill="#fff" filter="url(#wetedge)"><path d="${letters}"/><path d="${slivers()}" opacity=".85"/></g></mask>
  <filter id="wetedge" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".55"/></filter>
  <filter id="smear" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="3 46"/></filter>
  <filter id="halo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="tide"><feGaussianBlur stdDeviation=".5"/></filter>
  <filter id="close" x="-10%" y="-10%" width="120%" height="125%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="far" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>
  <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55 .7" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .3  0 0 0 0 .22  0 0 0 .75 -.33"/></filter>
  <linearGradient id="foldH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".47" stop-color="#fff" stop-opacity=".09"/><stop offset=".5" stop-color="#fff" stop-opacity=".3"/><stop offset=".515" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="foldV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".47" stop-color="#fff" stop-opacity=".08"/><stop offset=".5" stop-color="#fff" stop-opacity=".26"/><stop offset=".515" stop-color="#000" stop-opacity=".46"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
</defs>
<image href="plate.jpg?5" width="1400" height="1980"/>
<g mask="url(#sea)">
  <path d="${letters}" fill="#E8761B" opacity=".26" filter="url(#halo)" style="mix-blend-mode:screen"/>
  <path d="${letters}" fill="#F08A2A" opacity=".36" filter="url(#smear)" style="mix-blend-mode:screen"/>
  <g mask="url(#words)"><image href="lit.jpg?5" width="1400" height="1980"/></g>
</g>
<g fill="${C.bone}" class="inter">
  <text x="100" y="66" font-size="27" font-weight="600">Independent film festival</text>
  <text x="100" y="101" font-size="27" font-weight="600">10 to 13 September 2026</text>
</g>
${strip()}
${info()}
<rect y="972" width="1400" height="36" fill="url(#foldH)" opacity=".42"/>
<rect x="682" width="36" height="1980" fill="url(#foldV)" opacity=".38"/>
${stub({ id: "b", seat: 12, seed: 31, x: 988, y: 1470, turn: 9, lift: [16, 20], wet: true })}
${stub({ id: "a", seat: 11, seed: 12, x: 836, y: 1704, turn: -5.5, lift: [8, 10], wet: false })}
`;

Promise.all([document.fonts.load('20px "Bebas Neue"'), document.fonts.load('600 20px "Inter"'), document.fonts.load('500 20px "IBM Plex Mono"'), ...[...document.querySelectorAll("image")].map((i) => { const im = new Image(); im.src = i.getAttribute("href"); return im.decode().catch(() => {}); })])
  .then(() => document.fonts.ready)
  .then(() => requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; })));
