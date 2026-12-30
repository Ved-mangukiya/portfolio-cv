/* Everything the pages claim about the font is measured here, in the page, from the font itself. */
window.__ready = false;
const NS = "http://www.w3.org/2000/svg";
const RED = "#D43B27", BLACK = "#111111", PAPER = "#F5F3EE";
const el = (name, attrs, parent, text) => { const n = document.createElementNS(NS, name); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text !== undefined) n.textContent = text; if (parent) parent.append(n); return n; };
const face = (wght, wdth) => `font-weight:${wght};font-stretch:${wdth}%`;

/* a line's width in thousandths of the type size */
const ruler = document.createElement("span");
ruler.style.cssText = 'position:absolute;left:-9000px;top:0;white-space:pre;font-family:"Archivo";font-size:1000px;line-height:1';
function width(text, wght, wdth, { kern = true, features = "normal" } = {}) {
  ruler.style.fontWeight = wght; ruler.style.fontStretch = wdth + "%"; ruler.style.fontKerning = kern ? "normal" : "none"; ruler.style.fontFeatureSettings = features;
  ruler.textContent = text;
  return ruler.getBoundingClientRect().width;
}
/* cap height, x-height and the rest, read off a canvas at 1000 px */
function metrics(wght = 400) {
  const c = document.createElement("canvas").getContext("2d"); c.font = `${wght} 1000px Archivo`;
  const up = (t) => Math.round(c.measureText(t).actualBoundingBoxAscent), down = (t) => Math.round(c.measureText(t).actualBoundingBoxDescent), line = c.measureText("H");
  return { cap: up("H"), x: up("x"), ascender: Math.round(line.fontBoundingBoxAscent), descender: Math.round(line.fontBoundingBoxDescent), over: down("a") };
}
async function begin(draw) {
  document.body.append(ruler);
  await Promise.all([100, 300, 400, 500, 600, 700, 800, 900].map((w) => document.fonts.load(`${w} 40px Archivo`, "Aa09")).concat([document.fonts.load('500 20px "IBM Plex Mono"', "a0")]));
  await document.fonts.ready;
  await draw();
  ruler.remove();
  await document.fonts.ready;
  window.__ready = true;
}
