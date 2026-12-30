/** Cuts the loose spice out of the three photographs. Chillies lie on a blue sheet, the others on white. */
const loadImage = (src) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** crop = [x, y, w, h] in photo pixels, scale = output pixels per photo pixel. */
function cutout(img, crop, scale, key, grade) {
  const w = Math.round(crop[2] * scale);
  const h = Math.round(crop[3] * scale);
  const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const x = c.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingQuality = "high";
  x.drawImage(img, ...crop, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h);
  const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    let r = p[i] / 255; let g = p[i + 1] / 255; let b = p[i + 2] / 255;
    let a;
    if (key === "blue") {
      const over = b - Math.max(r, g * 0.92);
      a = 1 - smooth(-0.015, 0.075, over);
      if (b > Math.min(r, g) + 0.02) b = Math.min(b, Math.max(g, r * 0.32));
    } else {
      const max = Math.max(r, g, b); const min = Math.min(r, g, b);
      const sat = max ? (max - min) / max : 0;
      a = Math.max(smooth(key.sat[0], key.sat[1], sat), 1 - smooth(key.dark[0], key.dark[1], max));
    }
    [r, g, b] = grade(r, g, b);
    p[i] = Math.max(0, Math.min(255, r * 255)); p[i + 1] = Math.max(0, Math.min(255, g * 255)); p[i + 2] = Math.max(0, Math.min(255, b * 255));
    p[i + 3] = a * 255;
  }
  x.putImageData(d, 0, 0);
  return c;
}

/** Keep only what is inside a traced outline (photo pixels), cropped tight, edges a hair soft. */
function trace(cut, crop, scale, outline) {
  const pts = outline.map(([px, py]) => [(px - crop[0]) * scale, (py - crop[1]) * scale]);
  const x0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[0])) - 2)); const y0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[1])) - 2));
  const x1 = Math.min(cut.width, Math.ceil(Math.max(...pts.map((p) => p[0])) + 2)); const y1 = Math.min(cut.height, Math.ceil(Math.max(...pts.map((p) => p[1])) + 2));
  const c = Object.assign(document.createElement("canvas"), { width: x1 - x0, height: y1 - y0 });
  const x = c.getContext("2d");
  x.translate(-x0, -y0);
  x.filter = "blur(0.8px)";
  x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.closePath(); x.fill();
  x.filter = "none"; x.globalCompositeOperation = "source-in"; x.drawImage(cut, 0, 0);
  return c;
}

/** Chillies that lie clear enough of their neighbours to be lifted out whole. */
const CHILLIES = {
  trio: [[2085, 2900], [2085, 2860], [2050, 2760], [2075, 2700], [2060, 2650], [2005, 2610], [1995, 2520], [2040, 2445], [2120, 2420], [2220, 2445], [2330, 2485], [2435, 2495], [2455, 2420], [2495, 2335], [2550, 2310], [2555, 2265], [2605, 2195], [2720, 2112], [2860, 2022], [2955, 1945], [3000, 1880], [3005, 1760], [3050, 1660], [3090, 1625], [3150, 1640], [3170, 1720], [3155, 1860], [3135, 1960], [3062, 2060], [2962, 2130], [2900, 2188], [3060, 2222], [3120, 2243], [3300, 2250], [3480, 2295], [3645, 2385], [3672, 2425], [3560, 2425], [3700, 2436], [3790, 2490], [3870, 2560], [3870, 2900]],
  long: [[735, 1450], [715, 1650], [725, 1800], [735, 1900], [640, 2100], [555, 2300], [550, 2420], [600, 2475], [700, 2475], [778, 2432], [850, 2262], [905, 2140], [965, 2050], [945, 1900], [985, 1800], [1000, 1600], [1045, 1480], [1052, 1400], [1030, 1260], [980, 1160], [880, 1135], [790, 1185], [740, 1300]],
  fat: [[1330, 1680], [1440, 1690], [1500, 1700], [1530, 1790], [1515, 1900], [1480, 2035], [1350, 2085], [1280, 2130], [1222, 2250], [1140, 2330], [1000, 2420], [860, 2465], [775, 2442], [795, 2380], [895, 2285], [1045, 2175], [1115, 2030], [1185, 1880], [1285, 1755]],
};
/** Two pods that had rolled clear of the heap. */
const PODS = [
  [[296, 1368], [360, 1372], [470, 1420], [560, 1500], [600, 1600], [596, 1650], [530, 1650], [430, 1590], [350, 1500], [300, 1410]],
  [[336, 1650], [420, 1630], [520, 1670], [590, 1750], [625, 1812], [560, 1842], [450, 1820], [370, 1750], [334, 1690]],
];

/** Lay one cut-out on the floor: its own cast shadow, its contact line, then the thing itself. */
function lay(target, cut, o, sunOnFloor, inFront) {
  const { width: W, height: H } = target.canvas;
  // Work on a copy, so whatever stands in front can be cut back in afterwards.
  const layer = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = layer.getContext("2d"); ctx.drawImage(target.canvas, 0, 0);
  const u = W / 1600; // all positions below are board pixels
  const sheet = () => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }); return [c, c.getContext("2d")]; };
  const place = (x, dx = 0, dy = 0) => {
    x.save(); x.scale(u, u); x.translate(o.x + dx, o.y + dy); x.rotate(((o.turn || 0) * Math.PI) / 180);
    x.scale(o.flip ? -1 : 1, o.squash || 1); x.drawImage(cut, -o.w / 2, (-o.w * cut.height) / cut.width / 2, o.w, (o.w * cut.height) / cut.width); x.restore();
  };
  // Cast shadow: the outline swept away from the sun, only where the floor is still lit.
  const [sh, s] = sheet();
  const steps = 9;
  for (let i = 1; i <= steps; i += 1) place(s, (o.high * 0.9 * i) / steps, (-o.high * 0.36 * i) / steps);
  s.globalCompositeOperation = "source-in"; s.fillStyle = "#000"; s.fillRect(0, 0, W, H);
  s.globalCompositeOperation = "destination-in"; s.drawImage(sunOnFloor, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.filter = `blur(${1.1 * u}px)`;
  const [tint, t] = sheet(); t.drawImage(sh, 0, 0); t.globalCompositeOperation = "source-in"; t.fillStyle = "rgb(133,112,120)"; t.fillRect(0, 0, W, H);
  ctx.drawImage(tint, 0, 0); ctx.restore();
  // Contact.
  const [co, c] = sheet(); place(c); c.globalCompositeOperation = "source-in"; c.fillStyle = "rgb(120,60,20)"; c.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 0.55; ctx.filter = `blur(${7 * u}px)`; ctx.drawImage(co, 3 * u, 4 * u); ctx.restore();
  // The thing itself, dimmed where a tin stands between it and the sun.
  const [me, m] = sheet(); place(m);
  const [dim, d] = sheet(); place(d); d.globalCompositeOperation = "destination-out"; d.drawImage(sunOnFloor, 0, 0);
  d.globalCompositeOperation = "source-in"; d.fillStyle = "rgb(112,84,92)"; d.fillRect(0, 0, W, H);
  m.globalCompositeOperation = "multiply"; m.drawImage(dim, 0, 0);
  ctx.drawImage(me, 0, 0);
  if (inFront) { ctx.globalCompositeOperation = "destination-out"; ctx.drawImage(inFront, 0, 0); }
  target.drawImage(layer, 0, 0);
}

/** White = lit becomes opaque = lit, so the map can be used as a stencil. */
function asStencil(map) {
  const x = map.getContext("2d"); const d = x.getImageData(0, 0, map.width, map.height);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = d.data[i]; d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; }
  x.putImageData(d, 0, 0); return map;
}
