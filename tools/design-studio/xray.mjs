/** Draws a design's framework as an SVG string, for the studio's x-ray previews. */
import { frameworkLayer } from "../../src/utils/frameworkLayers.js";

const TONES = { brass: "#E5C996", faint: "rgba(229,201,150,0.5)", signal: "#E0523D" };
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function frameworkSvg(framework, w, h, layer = "primary") {
  const u = Math.max(w, h) / 1000;
  const font = `font-family="Menlo, monospace" font-size="${13 * u}"`;
  const draw = (s) => {
    const stroke = `stroke="${TONES[s.tone] || TONES.brass}" stroke-width="${(s.weight || 1) * 1.4 * u}" fill="none"${
      s.dash ? ` stroke-dasharray="${7 * u} ${5 * u}"` : ""
    }`;
    if (s.k === "line") return `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" ${stroke}/>`;
    if (s.k === "rect") {
      const fill = s.fill ? `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="rgba(229,201,150,0.12)"/>` : "";
      return `${fill}<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" ${stroke}/>`;
    }
    if (s.k === "circle") return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" ${stroke}/>`;
    if (s.k === "path") return `<path d="${s.d}" ${stroke}/>`;
    if (s.k === "text") {
      return `<text x="${s.x}" y="${s.y}" ${font} fill="${TONES[s.tone] || TONES.brass}" text-anchor="${s.anchor || "start"}">${esc(s.text)}</text>`;
    }
    if (s.k === "node") {
      const r = 11 * u;
      const tag = [s.n, s.label].filter(Boolean).join("  ");
      return `<circle cx="${s.x}" cy="${s.y}" r="${r}" fill="rgba(20,16,12,0.55)" stroke="${TONES.signal}" stroke-width="${2 * u}"/><circle cx="${s.x}" cy="${s.y}" r="${2.4 * u}" fill="${TONES.signal}"/><text x="${s.x + r * 1.5}" y="${s.y + 4 * u}" ${font} fill="#fff3dc" stroke="rgba(0,0,0,0.75)" stroke-width="${3 * u}" paint-order="stroke">${esc(tag)}</text>`;
    }
    return "";
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${frameworkLayer(layer, framework, w, h).map(draw).join("")}</svg>`;
}
