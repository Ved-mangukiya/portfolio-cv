/** Runs inside the page. Returns a list of plain-language problems. Self-contained on purpose. */
export function auditPage() {
  const out = [];
  const vw = document.documentElement.clientWidth;
  const name = (el) => {
    const cls = typeof el.className === "string" && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join(".")}` : "";
    return `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${cls}>`;
  };
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) < 0.05) return false;
    }
    return true;
  };

  const over = document.documentElement.scrollWidth - vw;
  if (over > 1) {
    const wide = [...document.body.querySelectorAll("*")].filter((el) => {
      if (el.getBoundingClientRect().right <= vw + 1 || !shown(el)) return false;
      for (let n = el.parentElement; n; n = n.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(n).overflowX) && n !== document.body && n !== document.documentElement) return false;
      return true;
    });
    out.push(`page is ${over}px wider than the screen, because of ${[...new Set(wide.map(name))].slice(0, 4).join(", ")}`);
  }

  for (const img of document.images) {
    if (img.complete && img.currentSrc && !img.naturalWidth) out.push(`broken image ${img.currentSrc.replace(location.origin, "")}`);
    if (!img.hasAttribute("alt")) out.push(`image without alt ${img.currentSrc.replace(location.origin, "")}`);
    if (!img.getAttribute("width") && getComputedStyle(img).aspectRatio === "auto") out.push(`image without a reserved size ${img.currentSrc.replace(location.origin, "")}`);
  }

  for (const el of document.querySelectorAll("a[href], button, input, [role=button], [role=tab]")) {
    if (!shown(el) || el.closest("p, li p")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) out.push(`tap target ${Math.round(r.width)}×${Math.round(r.height)} ${name(el)} "${(el.textContent || el.ariaLabel || "").trim().slice(0, 24)}"`);
    const label = (el.getAttribute("aria-label") || el.textContent || el.title || el.querySelector("img")?.alt || "").trim();
    if (!label && el.tagName !== "INPUT") out.push(`control without a name ${name(el)}`);
  }

  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgba = (css) => {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = "#000";
    probe.fillStyle = css;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const lum = (c) => {
    const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const mix = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent.trim();
    const el = walker.currentNode.parentElement;
    if (!text || !el || seen.has(el) || el.closest("script, style, noscript, svg, [aria-hidden=true], .sr-only") || !shown(el)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const size = parseFloat(s.fontSize);
    if (size < 12) out.push(`text at ${size}px "${text.slice(0, 32)}" ${name(el)}`);
    if (s.fontStyle === "italic") out.push(`italic text "${text.slice(0, 32)}" ${name(el)}`);
    const layers = [];
    let opacity = 1;
    let picture = false;
    for (let n = el; n; n = n.parentElement) {
      const c = getComputedStyle(n);
      opacity *= Number(c.opacity);
      if (c.backgroundImage !== "none" && !/grain|fibre/.test(c.backgroundImage)) picture = true;
      const bg = rgba(c.backgroundColor);
      if (bg[3] > 0) layers.push(bg);
      if (bg[3] >= 0.99 || picture) break;
    }
    if (picture || !layers.length) continue;
    let ground = layers.pop().slice(0, 3);
    while (layers.length) ground = mix(layers.pop(), ground);
    const ink = rgba(s.color);
    ink[3] *= opacity;
    const front = mix(ink, ground);
    const [hi, lo] = [lum(front), lum(ground)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) out.push(`contrast ${ratio.toFixed(2)}:1 "${text.slice(0, 32)}" ${name(el)}`);
  }
  return [...new Set(out)].slice(0, 30);
}
