/* Everything that is printed on the clay: back 0-750, spine 750-850, front 850-1600. */
const INK = "#2A1710", CHALK = "#EFECE5", CLAY = "#7C513D";
const n = (v) => Math.round(v * 100) / 100;

/* ---------------------------------------------------------------- ISBN-13 as a real EAN-13 barcode */
const ISBN = "978000123456"; // an invented number; the thirteenth digit is worked out, not typed
const check = (10 - ([...ISBN].reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0) % 10)) % 10;
const EAN = ISBN + check;
function bars(x, y, unit, height) {
  const A = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
  const G = A.map((s) => [...s].reverse().map((b) => (b === "1" ? "0" : "1")).join(""));
  const R = A.map((s) => [...s].map((b) => (b === "1" ? "0" : "1")).join(""));
  const PARITY = ["AAAAAA", "AAGAGG", "AAGGAG", "AAGGGA", "AGAAGG", "AGGAAG", "AGGGAA", "AGAGAG", "AGAGGA", "AGGAGA"][Number(EAN[0])];
  const digits = [...EAN].map(Number);
  let bits = "101";
  for (let i = 0; i < 6; i += 1) bits += (PARITY[i] === "A" ? A : G)[digits[i + 1]];
  bits += "01010";
  for (let i = 0; i < 6; i += 1) bits += R[digits[i + 7]];
  bits += "101";
  let d = "";
  [...bits].forEach((b, i) => {
    if (b !== "1") return;
    const guard = i < 3 || i > 91 || (i > 44 && i < 50);
    d += `M${n(x + i * unit)} ${y}h${unit}v${height + (guard ? 7 : 0)}h${-unit}z`;
  });
  const size = 13.4;
  const word = (s, from, to) => [...s].map((c, i) => `<text class="mo" x="${n(x + unit * (from + ((to - from) / s.length) * (i + 0.5)))}" y="${y + height + 13}" font-size="${size}" text-anchor="middle">${c}</text>`).join("");
  return `<g fill="${INK}"><path d="${d}"/>${word(EAN.slice(1, 7), 3, 45)}${word(EAN.slice(7), 50, 92)}<text class="mo" x="${x - 6}" y="${y + height + 13}" font-size="${size}" text-anchor="end">${EAN[0]}</text></g>`;
}

const lines = (cls, x, y, size, lead, list, extra = "") => list.map((t, i) => `<text class="${cls}" x="${x}" y="${n(y + i * lead)}" font-size="${size}" ${extra}>${t}</text>`).join("");

/* ---------------------------------------------------------------- the small vessel on the spine */
const vessel = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M-11 -20C-11 -22 11 -22 11 -20C11 -18 9 -17 9 -15C9 -11 17 -8 17 2C17 12 9 17 7 21L-7 21C-9 17 -17 12 -17 2C-17 -8 -9 -11 -9 -15C-9 -17 -11 -18 -11 -20Z"/>`;

document.getElementById("jacket").innerHTML = `
<defs>
  <linearGradient id="spine" x1="0" x2="1"><stop offset="0" stop-color="#1E0F08" stop-opacity=".3"/><stop offset=".05" stop-color="#1E0F08" stop-opacity=".12"/><stop offset=".24" stop-color="#1E0F08" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".07"/><stop offset=".72" stop-color="#1E0F08" stop-opacity=".04"/><stop offset=".95" stop-color="#1E0F08" stop-opacity=".17"/><stop offset="1" stop-color="#1E0F08" stop-opacity=".36"/></linearGradient>
  <linearGradient id="hingeL" x1="1" x2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".04" stop-color="#fff" stop-opacity=".05"/><stop offset=".16" stop-color="#1E0F08" stop-opacity=".1"/><stop offset=".3" stop-color="#1E0F08" stop-opacity=".15"/><stop offset=".5" stop-color="#1E0F08" stop-opacity=".05"/><stop offset="1" stop-color="#1E0F08" stop-opacity="0"/></linearGradient>
  <linearGradient id="hingeR" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".04" stop-color="#fff" stop-opacity=".07"/><stop offset=".16" stop-color="#1E0F08" stop-opacity=".12"/><stop offset=".3" stop-color="#1E0F08" stop-opacity=".2"/><stop offset=".5" stop-color="#1E0F08" stop-opacity=".06"/><stop offset="1" stop-color="#1E0F08" stop-opacity="0"/></linearGradient>
  <linearGradient id="calm" x1="0" x2="1"><stop offset="0" stop-color="#1C0D07" stop-opacity=".5"/><stop offset=".72" stop-color="#1C0D07" stop-opacity=".34"/><stop offset="1" stop-color="#1C0D07" stop-opacity="0"/></linearGradient>
  <filter id="rough" x="-3%" y="-5%" width="106%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012 .22" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="13" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs>
<image href="plate.jpg?3" width="1600" height="1000"/>
<image href="slip.png?3" width="1600" height="1000"/>

<!-- back: chalk half -->
<g fill="${INK}">
  ${lines("co", 60, 108, 57, 58, ["The first hundred bowls", "belong to the bucket."], 'font-weight="600" letter-spacing="-.6"')}
  <text class="co" x="61" y="202" font-size="22" font-weight="600">Chapter one, page 9</text>
</g>
<!-- back: clay half -->
<g fill="${CHALK}">
  <text class="co" x="58" y="520" font-size="50" font-weight="700" letter-spacing="-.5">Kora means unused.</text>
  ${lines("in", 60, 560, 17, 27, [
    "It is what you call a clay pot before the first",
    "water goes in. This book follows one pottery",
    "through one year: 412 bowls thrown, 144 put back",
    "in the bucket, 268 fired. Nine of those are still on",
    "the high shelf, because nobody agrees about the glaze.",
  ], 'font-weight="500"')}
  ${lines("in", 60, 866, 14.6, 22, [
    "Ila Renge has thrown pots in the same",
    "tin-roofed shed for nineteen years.",
    "Cover photograph: Swapnil Dwivedi.",
    "₹1,950",
  ], 'font-weight="500"')}
</g>

<!-- spine -->
<rect x="750" width="100" height="1000" fill="url(#spine)"/>
${vessel(800, 74, 1.12, INK)}
<text class="co" transform="translate(779 378) rotate(90)" font-size="66" font-weight="700" fill="${CHALK}" letter-spacing="1">KORA KILN</text>
<g fill="none" stroke="${CHALK}" stroke-width="1.6"><ellipse cx="800" cy="938" rx="22" ry="22"/><ellipse cx="800" cy="938" rx="14.5" ry="14.5"/><ellipse cx="800" cy="938" rx="6.5" ry="6.5"/></g>

<!-- front -->
<g fill="${INK}">
  ${lines("co", 888, 84, 31, 34, ["Handmade stoneware", "from one wheel, one kiln", "and one very full bucket"], 'font-weight="600" letter-spacing="-.2"')}
  <text class="in" x="889" y="208" font-size="17" font-weight="600">Ila Renge</text>
</g>

<!-- barcode on a dab of dry slip -->
<rect x="500" y="800" width="200" height="136" fill="${CHALK}" filter="url(#rough)"/>
${bars(526, 838, 1.6, 58)}
<text class="mo" x="520" y="827" font-size="12.4" font-weight="500" fill="${INK}">ISBN 978-0-00-123456-${check}</text>

<!-- hinges -->
<rect x="690" width="60" height="1000" fill="url(#hingeL)"/>
<rect x="850" width="66" height="1000" fill="url(#hingeR)"/>
`;

Promise.all([document.fonts.load('600 20px "Cormorant"'), document.fonts.load('700 20px "Cormorant"'), document.fonts.load('500 20px "Inter"'), document.fonts.load('500 20px "IBM Plex Mono"'), ...["plate.jpg?3", "slip.png?3"].map((src) => { const im = new Image(); im.src = src; return im.decode().catch(() => {}); })])
  .then(() => document.fonts.ready)
  .then(() => requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; })));
