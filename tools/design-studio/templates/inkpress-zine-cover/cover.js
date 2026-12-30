/** Offset 08. The whole cover: one photograph, two plates, two inks. Needs press.js. */
const S = 2, W = 1400, H = 1850, MARGIN = 30;
const TEAL = [10, 98, 104], VERMILION = [255, 72, 40];
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const blank = (w, h) => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }); return [c, c.getContext("2d", { willReadFrequently: true })]; };
const sheet = (fill) => { const [c, x] = blank(W * S, H * S); if (fill) { x.fillStyle = fill; x.fillRect(0, 0, c.width, c.height); } x.scale(S, S); return [c, x]; };
const path = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); };

/* Traced from the photograph, in its own pixels. */
const OUTLINE = [[957, 1460], [1030, 1290], [1130, 1080], [1260, 870], [1400, 700], [1600, 530], [1800, 400], [2000, 300], [2270, 214], [2500, 202], [2700, 212], [2850, 252], [3000, 306], [3150, 396], [3300, 516], [3450, 676], [3565, 850], [3655, 1030], [3706, 1200], [3706, 1350], [3665, 1480], [3595, 1604], [3480, 1726], [3340, 1864], [3232, 1938], [3300, 1995], [3500, 1895], [3700, 1765], [3860, 1640], [3860, 2300], [3760, 2268], [3600, 2300], [3370, 2350], [3100, 2392], [2855, 2422], [2650, 2430], [2405, 2412], [2190, 2377], [1980, 2322], [1760, 2232], [1560, 2132], [1420, 2042], [1300, 1942], [1180, 1812], [1060, 1622]];
const TREADS = [[[2212, 492], [2468, 878]], [[2035, 615], [2335, 925]], [[1870, 755], [2222, 992]], [[1730, 910], [2122, 1102]], [[1625, 1080], [2052, 1204]], [[1535, 1270], [2002, 1320]], [[1485, 1465], [1976, 1440]], [[1465, 1680], [1971, 1570]], [[1475, 1895], [1986, 1695]], [[1540, 2110], [2032, 1820]], [[1760, 2230], [2102, 1930]], [[1975, 2320], [2192, 2030]], [[2190, 2375], [2322, 2115]], [[2405, 2410], [2482, 2180]], [[2625, 2425], [2652, 2245]], [[2855, 2420], [2846, 2270]], [[3100, 2390], [3076, 2275]], [[3370, 2350], [3312, 2252]]];

function stairwell(photo) {
  const k = 0.5; const [c, x] = blank(1920, 1456);
  x.scale(k, k);
  x.filter = "grayscale(1) contrast(1.3) brightness(1.02)"; x.drawImage(photo, 0, 0); x.filter = "none";
  // Burn each tread from its nosing back, the way you would under an enlarger.
  for (let i = 0; i < TREADS.length - 1; i += 1) {
    const [a, b] = TREADS[i]; const [d, e] = TREADS[i + 1];
    const g = x.createLinearGradient((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (d[0] + e[0]) / 2, (d[1] + e[1]) / 2);
    g.addColorStop(0, "rgba(0,0,0,.80)"); g.addColorStop(0.22, "rgba(0,0,0,.46)"); g.addColorStop(0.7, "rgba(0,0,0,.06)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.save(); path(x, [a, b, e, d]); x.closePath(); x.clip();
    x.globalCompositeOperation = "soft-light"; x.fillStyle = "#fff"; x.globalAlpha = 0.75; x.fillRect(0, 0, 3840, 2912);
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 0.34; x.fillRect(0, 0, 3840, 2912);
    x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, 3840, 2912); x.restore();
  }
  // Hold the rim of the well, so the loop of the 8 closes, and let the stair run out into paper.
  x.save(); path(x, OUTLINE); x.closePath(); x.clip();
  x.filter = "blur(26px)"; x.strokeStyle = "rgba(0,0,0,.62)"; x.lineWidth = 150; path(x, OUTLINE.slice(9, 25)); x.stroke(); x.filter = "none";
  const out = x.createLinearGradient(3080, 2300, 3700, 2060); out.addColorStop(0, "rgba(255,255,255,0)"); out.addColorStop(1, "#fff");
  x.fillStyle = out; path(x, [[3000, 2060], [3300, 2010], [3860, 1640], [3860, 2320], [3000, 2460]]); x.closePath(); x.fill(); x.restore();
  // Paper everywhere outside the traced edge.
  x.save(); x.beginPath(); x.rect(-10, -10, 3870, 2932); OUTLINE.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath();
  x.fillStyle = "#fff"; x.fill("evenodd"); x.restore();
  return c;
}

/** Prints the sheet. Turned, it is the very same sheet picked up by the other end. */
async function printCover(turned = false) {
  const [photo] = await Promise.all([
    load("../../photos/inkpress-zine-cover/stairwell.jpg"),
    ...["800 200px \"Bricolage Grotesque\"", "500 20px \"IBM Plex Mono\"", "600 20px \"IBM Plex Mono\"", "700 20px \"IBM Plex Mono\""].map((f) => document.fonts.load(f, "OFFSET ₹280 / g")),
  ]);
  const well = stairwell(photo);

  // One plate, printed twice: the second drum gets it upside down.
  const tone = (half) => {
    const [c, x] = sheet("#fff");
    x.beginPath(); x.rect(MARGIN, MARGIN, W - 2 * MARGIN, H - 2 * MARGIN); x.clip();
    const lean = -9.3 * Math.PI / 180, inside = 330, scale = 0.38;
    x.translate(W / 2, H / 2); x.rotate(half * Math.PI - 75 * Math.PI / 180 - lean); x.scale(scale, scale);
    x.translate(-(957 + Math.cos(lean) * inside), -(1460 + Math.sin(lean) * inside));
    x.drawImage(well, 0, 0, 3840, 2912);
    return c;
  };

  const SIDES = [
    { head: "This way up,\ngoing up.", list: [["2", "Why the seventh step creaks"], ["6", "One stairwell, drawn from memory by nine people"], ["11", "Fold a staircase from one sheet of A4"], ["16", "The lift mechanic who walks"]], note: "Issue 8 is stairs: eighteen pages up, then turn it over for eighteen down." },
    { head: "This way up,\ncoming down.", list: [["2", "In praise of the bottom step"], ["5", "Banisters, rubbed in pencil"], ["10", "Falling, frame by frame"], ["15", "How to get a fridge down from the fourth floor"]], note: "Issue 8 is stairs: eighteen pages down, then turn it over for eighteen up." },
  ];
  const wrap = (x, text, left, y, width, lh) => {
    let line = "";
    for (const word of text.split(" ")) { const next = line ? `${line} ${word}` : word; if (x.measureText(next).width > width && line) { x.fillText(line, left, y); y += lh; line = word; } else line = next; }
    x.fillText(line, left, y); return y + lh;
  };
  const type = (half) => {
    const [c, x] = sheet(); const side = SIDES[half];
    if (half) { x.translate(W, H); x.rotate(Math.PI); }
    x.fillStyle = "#000";
    x.font = '800 404px "Bricolage Grotesque"';
    x.save(); x.translate(334, 1806); x.rotate(-Math.PI / 2); x.letterSpacing = "-4px"; x.fillText("OFFSET", 0, 0); x.restore();
    x.font = '800 40px "Bricolage Grotesque"'; x.letterSpacing = "-0.6px";
    side.head.split("\n").forEach((l, i) => x.fillText(l, 48, 82 + i * 40));
    x.letterSpacing = "0px"; let y = 166;
    for (const [n, t] of side.list) {
      x.font = '700 17px "IBM Plex Mono"'; x.fillText(n, 48, y);
      x.font = '500 17px "IBM Plex Mono"'; y = wrap(x, t, 82, y, 288, 22) + 8;
    }
    y = wrap(x, side.note, 48, y + 10, 322, 22);
    if (half) { x.font = '800 40px "Bricolage Grotesque"'; x.letterSpacing = "-0.6px"; x.fillText("₹280, either way", 48, 456); }
    return c;
  };
  // The edition line is printed; the number is put in by hand with a rubber stamp, off the red pad.
  const stamp = (canvas, half) => {
    const x = canvas.getContext("2d"); const mono = (w, s) => { x.font = `${w} ${s}px "IBM Plex Mono"`; };
    x.setTransform(S, 0, 0, S, 0, 0); x.fillStyle = "#000"; x.strokeStyle = "#000";
    if (!half) {
      x.lineWidth = 2.5; x.strokeRect(49.25, 421.25, 268, 46);
      mono(700, 21); x.fillText("EDITION", 62, 451.5); x.fillText("/ 250", 241, 451.5);
    } else { x.translate(194, 445); x.rotate(-0.075); mono(700, 38); x.textAlign = "center"; x.fillText("008", 0, 12); }
  };

  const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lines = [type(0), type(1)]; lines.forEach(stamp);
  const teal = printPlate({ tone: tone(0), solid: lines[0], ink: TEAL, angle: 15, pitch: 8 * S, seed: 11, dry: (x, y) => ease(520, 40, y) * 0.62 * ease(420, 760, x) });
  const red = printPlate({ tone: tone(1), solid: lines[1], ink: VERMILION, angle: 75, pitch: 8 * S, seed: 23, dry: (x, y) => ease(1330, 1810, y) * 0.62 * ease(980, 640, x) });
  teal.className = "ink"; red.className = "ink second";
  const page = Object.assign(document.createElement("div"), { className: "sheet" });
  page.append(paper(W * S, H * S, [244, 240, 230], 5), teal, red); if (turned) page.style.transform = "rotate(180deg)";
  document.body.append(page);
  window.__ready = true;
}
