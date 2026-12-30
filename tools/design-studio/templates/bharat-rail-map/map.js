/*
 * map.js: the route geometry, the names and the folds.
 * Each line is an axis (0, 45, 90 degrees only) plus a fixed place in the bundle, so five colours can run side by side
 * and peel off without ever crossing. Station order follows the route diagrams of each line.
 */
(async () => {
  const P = 18, WIDE = 15.4, R = 52;                       // strand pitch, strand width, bend radius on the axis
  const COL = { orange: "#f4761b", blue: "#1463cc", yellow: "#fabc05", red: "#d9281f", green: "#009150" };
  const OFF = { orange: -2, blue: -1, yellow: 0, red: 1, green: 2 };   // place in the bundle, left to right, leaving Surat
  // the trunk runs through the middle of the diamond, so all five leave by one face
  const SURAT = [880, 748], B2 = [1164, 464], B3 = [986, 286], B5 = [640, 286], B7 = [470, 456];
  const AXIS = {
    red: [[880, 1074], SURAT, B2, B3, [986, 62]],
    green: [[1525, 912], [880, 912], SURAT, [1252, 376], [1540, 376]],
    blue: [SURAT, B2, B3, B5, B7, [110, 456], [66, 412]],
    yellow: [SURAT, B2, B3, [700, 286], [616, 202], [290, 202], [240, 252], [160, 252], [85, 177]],
    orange: [SURAT, B2, B3, B5, B7, [470, 780], [537, 847]],
  };
  const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const right = (d) => [-d[1], d[0]];

  const strand = (pts, off) => { // parallel copy of the axis with concentric bends
    const seg = pts.slice(1).map((q, i) => unit(pts[i], q)), out = [];
    const s0 = right(seg[0]); let d = `M${pts[0][0] + s0[0] * off} ${pts[0][1] + s0[1] * off}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const a = seg[i - 1], b = seg[i], cross = a[0] * b[1] - a[1] * b[0], dot = a[0] * b[0] + a[1] * b[1], half = Math.acos(Math.max(-1, Math.min(1, dot))) / 2;
      const ra = right(a), k = off * Math.tan(half) * Math.sign(cross) * -1, c = [pts[i][0] + ra[0] * off + a[0] * k, pts[i][1] + ra[1] * off + a[1] * k];
      const r = R - off * Math.sign(cross), t = r * Math.tan(half);
      d += ` L${c[0] - a[0] * t} ${c[1] - a[1] * t} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${c[0] + b[0] * t} ${c[1] + b[1] * t}`; out.push(c);
    }
    const e = right(seg[seg.length - 1]), z = pts[pts.length - 1];
    return d + ` L${z[0] + e[0] * off} ${z[1] + e[1] * off}`;
  };

  const NS = "http://www.w3.org/2000/svg", svg = document.getElementById("map");
  const add = (tag, at) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); svg.appendChild(n); return n; };

  /* ---- the sea, cut at the same three angles ---- */
  const sea = (pts) => add("path", { d: "M" + pts.map((p) => p.join(" ")).join("L") + "Z", fill: "#dfe4e4" });
  sea([[0, 262], [56, 318], [262, 318], [292, 288], [372, 288], [404, 320], [354, 370], [38, 370], [22, 386], [22, 478], [380, 836], [622, 836], [712, 746], [712, 632], [744, 600], [768, 600], [800, 632], [800, 1120], [0, 1120]]);

  /* ---- lines ---- */
  for (const c of ["orange", "blue", "yellow", "red", "green"]) add("path", { d: strand(AXIS[c], OFF[c] * P), fill: "none", stroke: COL[c], "stroke-width": WIDE, "stroke-linejoin": "round" });

  /* ---- stations: name, Gujarati, axis point, heading, lines that stop, side the name goes ---- */
  const N = [0, -1], W = [-1, 0], S = [0, 1], E = [1, 0], q = Math.SQRT1_2, NE = [q, -q], NW = [-q, -q], SW = [-q, q], SE = [q, q];
  const all = ["orange", "blue", "yellow", "red", "green"], four = all.slice(0, 4), three = all.slice(0, 3);
  const stations = [
    ["Umargam Road", "ઉમરગામ રોડ", 880, 1066, N, ["red"], "r"], ["Vapi", "વાપી", 880, 1027, N, ["red"], "r"], ["Valsad", "વલસાડ", 880, 988, N, ["red"], "r"], ["Bilimora", "બીલીમોરા", 880, 949, N, ["red"], "r"], ["Navsari", "નવસારી", 880, 910, N, ["red"], "r"],
    ["Udhna", "ઉધના", 880, 838, N, ["red", "green"], "l"],
    ["Kosamba", "કોસંબા", 932, 696, NE, all, "nw"], ["Ankleshwar", "અંકલેશ્વર", 994, 634, NE, all, "nw"], ["Bharuch", "ભરૂચ", 1056, 572, NE, all, "nw"], ["Vadodara", "વડોદરા", 1118, 510, NE, all, "nw"],
    ["Anand", "આણંદ", 1106, 406, NW, four, "ne"], ["Nadiad", "નડિયાદ", 1062, 362, NW, four, "ne"], ["Ahmedabad", "અમદાવાદ", 1018, 318, NW, four, "ne"],
    ["Sabarmati", "સાબરમતી", 986, 238, N, ["red"], "r"], ["Kalol", "કલોલ", 986, 196, N, ["red"], "r"], ["Mahesana", "મહેસાણા", 986, 154, N, ["red"], "r"], ["Siddhpur", "સિદ્ધપુર", 986, 112, N, ["red"], "r"], ["Palanpur", "પાલનપુર", 986, 70, N, ["red"], "r"],
    ["Navapur", "નવાપુર", 1517, 912, W, ["green"], "b"], ["Ukai Songadh", "ઉકાઈ સોનગઢ", 1379, 912, W, ["green"], "b"], ["Vyara", "વ્યારા", 1241, 912, W, ["green"], "b"], ["Bardoli", "બારડોલી", 1103, 912, W, ["green"], "b"],
    ["Champaner Road", "ચાંપાનેર રોડ", 1182, 446, NE, ["green"], "se"], ["Godhra", "ગોધરા", 1332, 376, E, ["green"], "a"], ["Piplod", "પીપલોદ", 1432, 376, E, ["green"], "a"], ["Dahod", "દાહોદ", 1532, 376, E, ["green"], "a"],
    ["Sanand", "સાણંદ", 896, 286, W, three, "b"], ["Viramgam", "વિરમગામ", 720, 286, W, three, "b"],
    ["Dhrangadhra", "ધ્રાંગધ્રા", 654, 240, NW, ["yellow"], "ne"], ["Halvad", "હળવદ", 530, 202, W, ["yellow"], "a"], ["Samakhiali", "સામખિયાળી", 334, 202, W, ["yellow"], "a"], ["Gandhidham", "ગાંધીધામ", 200, 252, W, ["yellow"], "b"], ["Anjar", "અંજાર", 130, 222, NW, ["yellow"], "ne"], ["Bhuj", "ભુજ", 91, 183, NW, ["yellow"], "ne"],
    ["Surendranagar", "સુરેન્દ્રનગર", 598, 328, SW, ["orange", "blue"], "nw"], ["Wankaner", "વાંકાનેર", 550, 376, SW, ["orange", "blue"], "nw"], ["Rajkot", "રાજકોટ", 502, 424, SW, ["orange", "blue"], "nw"],
    ["Jamnagar", "જામનગર", 350, 456, W, ["blue"], "a"], ["Khambhalia", "ખંભાળિયા", 246, 456, W, ["blue"], "a"], ["Dwarka", "દ્વારકા", 146, 456, W, ["blue"], "a"], ["Okha", "ઓખા", 72, 418, NW, ["blue"], "a"],
    ["Gondal", "ગોંડલ", 470, 530, S, ["orange"], "r"], ["Jetalsar", "જેતલસર", 470, 586, S, ["orange"], "r"], ["Junagadh", "જૂનાગઢ", 470, 642, S, ["orange"], "r"], ["Keshod", "કેશોદ", 470, 698, S, ["orange"], "r"], ["Veraval", "વેરાવળ", 470, 754, S, ["orange"], "r"], ["Somnath", "સોમનાથ", 530, 840, SE, ["orange"], "ne"],
  ];
  const names = document.getElementById("names");
  // a name hangs off the outermost dot. On a diagonal it slides up or down so its near corner clears the line
  const HANG = { r: [1, 0, 16, -17], l: [-1, 0, 16, -17], ne: [1, 0, 17, -31], nw: [-1, 0, 17, -31], se: [1, 0, 18, -7], a: [0, -1, 0, -49], b: [0, 1, 0, 15] };
  for (const [en, gu, x, y, d, lines, side] of stations) {
    const r = right(d), dots = lines.map((c) => [x + r[0] * OFF[c] * P, y + r[1] * OFF[c] * P]), [hx, hy, dx, dy] = HANG[side];
    dots.forEach(([cx, cy]) => add("circle", { cx, cy, r: 5.1, fill: "#141414" }));
    const [cx, cy] = [...dots].sort((a, b) => (b[0] - a[0]) * hx + (b[1] - a[1]) * hy)[0], e = document.createElement("div");
    e.className = "st" + (hx < 0 ? " l" : hx ? "" : " c"); e.innerHTML = `${en}<i lang="gu">${gu}</i>`;
    e.style.cssText = hx > 0 ? `left:${cx + dx}px;top:${cy + dy}px` : hx < 0 ? `right:${1600 - cx + dx}px;top:${cy + dy}px` : `left:${cx - 90}px;width:180px;top:${cy + dy}px`;
    names.appendChild(e);
  }
  window.__count = stations.length + 1; document.getElementById("count").textContent = window.__count;

  /* ---- Surat: the one special mark, a cut stone at 45 degrees ---- */
  const [sx, sy] = SURAT, k = 66;
  add("path", { d: `M${sx} ${sy - k}L${sx + k} ${sy}L${sx} ${sy + k}L${sx - k} ${sy}Z`, fill: "#141414", stroke: "#f5f4f0", "stroke-width": 6 });
  add("path", { d: `M${sx - k / 2} ${sy - k / 2}h${k}v${k}h${-k}Z M${sx} ${sy - k / 2}l${k / 2} ${k / 2}l${-k / 2} ${k / 2}l${-k / 2} ${-k / 2}Z`, fill: "none", stroke: "#f5f4f0", "stroke-width": 3 });

  add("path", { d: "M1249 46l13.5 13.5l-13.5 13.5l-13.5 -13.5Z", fill: "#141414" }); // and once more, small, to head the table of distances
  const note = (cls, html, css) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; e.style.cssText = css; names.appendChild(e); };
  note("sea", "Gulf of Kutch<br><span lang='gu'>કચ્છનો અખાત</span>", "left:96px;top:326px");
  note("sea", "Arabian Sea<br><span lang='gu'>અરબી સમુદ્ર</span>", "left:46px;top:676px");
  note("sea", "Gulf of Khambhat<br><span lang='gu'>ખંભાતનો અખાત</span>", "left:668px;top:796px");

  /* ---- folded in eight, carried in a pocket ---- */
  const VX = [407, 800, 1193], HY = 560, X0 = 14, Y0 = 14, X1 = 1586, Y1 = 1106;
  const rng = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const noise2 = (seed) => { const r = rng(seed), v = Float32Array.from({ length: 65536 }, () => r() * 2 - 1), at = (x, y) => v[((y & 255) << 8) | (x & 255)]; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy); return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), w); }; };
  const n1 = noise2(1), n2 = noise2(2), n3 = noise2(3), n4 = noise2(4);
  const DPR = window.devicePixelRatio || 1, cv = document.getElementById("folds"); cv.width = 1600 * DPR; cv.height = 1120 * DPR;
  const g = cv.getContext("2d"), im = g.createImageData(cv.width, cv.height), d = im.data;
  const cut = document.createElement("canvas"); cut.width = cv.width; cut.height = cv.height; const cg = cut.getContext("2d"), cim = cg.createImageData(cv.width, cv.height), cd = cim.data; // where there is still paper
  // panel tilt: + faces the window, - faces away. Creases go valley, mountain, valley
  const tiltX = [0.03, -0.055, 0.036, -0.044], tiltY = [0.018, -0.024], crease = [1, -1, 1], PX = [X0, ...VX, X1], PY = [Y0, HY, Y1];
  const bumps = (e, k) => 0.075 * Math.sign(e) * k * Math.exp(-Math.abs(e) / 30) + 0.03 * Math.sign(e) * k * Math.exp(-Math.abs(e) / 120) - 0.2 * Math.exp(-((e + 0.7) ** 2) / 1.1) + 0.12 * Math.exp(-((e - 1.6) ** 2) / 1.7);
  const corners = [X0, X1].flatMap((x) => [Y0, Y1].map((y) => [x, y])), nicks = [...VX.flatMap((x) => [[x, Y0 + 1], [x, Y1 - 1]]), [X0 + 1, HY], [X1 - 1, HY]];
  const r5 = rng(5), wrinkles = Array.from({ length: 16 }, () => { const c = Math.floor(r5() * 4), w = Math.floor(r5() * 2), x = lerp(PX[c], PX[c + 1], r5()), y = lerp(PY[w], PY[w + 1], r5()), a = r5() * Math.PI, l = 26 + 70 * r5(); return { x, y, cx: Math.cos(a), cy: Math.sin(a), l, k: (r5() < 0.5 ? -1 : 1) * (0.02 + 0.03 * r5()), b: (r5() - 0.5) * 0.004 }; });
  for (let j = 0; j < cv.height; j++) for (let i = 0; i < cv.width; i++) {
    const x = i / DPR, y = j / DPR, wob = 1.1 * n1(y * 0.012, 3) + 0.5 * n2(y * 0.07, 9), wobh = 1.1 * n1(x * 0.012, 7) + 0.5 * n2(x * 0.07, 5);
    const col = x < VX[0] ? 0 : x < VX[1] ? 1 : x < VX[2] ? 2 : 3, row = y < HY ? 0 : 1, flip = col % 2 ? -1 : 1, p = (j * cv.width + i) * 4;
    let s = tiltX[col] + tiltY[row] * flip + 0.016 * n1(x * 0.004 + 5, y * 0.005) + 0.009 * n2(x * 0.016, y * 0.014) + 0.012 * n4(x * 1.1, y * 1.1), worn = 0, hole = 0;
    VX.forEach((vx, k) => { const e = x - vx - wob, a = Math.abs(e); if (a > 420) return; s += bumps(e, crease[k]) * (0.82 + 0.35 * n2(y * 0.05, k));
      if (a < 14) worn = Math.max(worn, Math.exp(-a / (1.5 + 1.7 * Math.max(0, n1(y * 0.02, 20 + k)))) * (0.62 + 0.75 * n3(x * 0.55, y * 0.42))); });
    { const e = y - HY - wobh, a = Math.abs(e); s += bumps(e, flip) * (0.82 + 0.35 * n2(x * 0.05, 4)) * (a > 300 ? 0.6 : 1); if (a < 14) worn = Math.max(worn, Math.exp(-a / (1.5 + 1.7 * Math.max(0, n1(x * 0.02, 31)))) * (0.62 + 0.75 * n3(x * 0.42, y * 0.55))); }
    // the packet was bent once, all eight layers together, so the same soft crease comes back mirrored in every panel
    { let u = (x - PX[col]) / (PX[col + 1] - PX[col]), v = (y - PY[row]) / (PY[row + 1] - PY[row]); if (col % 2) u = 1 - u; if (row) v = 1 - v;
      const e = (v - 0.47 - 0.16 * (u - 0.5) - 0.018 * Math.sin(u * 7) - 0.006 * n1(u * 9, col + 4 * row)) * 546, k = flip * (row ? -1 : 1) * (0.7 + 0.5 * n1(u * 5 + col, 60 + row)) * (0.75 + 0.25 * smooth(0.5, 0, Math.abs(u - 0.5)));
      s += k * (0.034 * Math.sign(e) * (1 - Math.exp(-Math.abs(e) / 3)) * Math.exp(-Math.abs(e) / 24) - 0.03 * Math.exp(-(e * e) / 5)); }
    for (const q of wrinkles) { const dx = x - q.x, dy = y - q.y, t = dx * q.cx + dy * q.cy; if (t < -q.l || t > q.l) continue; const e = dy * q.cx - dx * q.cy - q.b * t * t; if (Math.abs(e) > 16) continue; s += q.k * (1 - (t / q.l) ** 2) * Math.sign(e) * (1 - Math.exp(-Math.abs(e))) * Math.exp(-Math.abs(e) / 5); }
    for (const vx of VX) { const e = Math.hypot(x - vx, y - HY); if (e < 22) { const f = e + 2.4 * n3(x * 0.4, y * 0.4); worn = Math.max(worn, smooth(15, 3, f) * (0.7 + 0.5 * n4(x * 0.6, y * 0.6))); hole = Math.max(hole, smooth(4.8, 3.9, f + (vx === 800 ? -0.6 : 1.4))); } }
    for (const [cx, cy] of nicks) { const e = Math.hypot((x - cx) * (cy === HY ? 0.62 : 1.5), (y - cy) * (cy === HY ? 1.5 : 0.62)); if (e < 9) { hole = Math.max(hole, smooth(4.4, 3.6, e + 1.2 * n3(x * 0.5, y * 0.5))); worn = Math.max(worn, smooth(9, 4, e)); } }
    for (const [cx, cy] of corners) { const ax = Math.abs(x - cx), ay = Math.abs(y - cy); const R0 = 15; if (ax < R0 && ay < R0) { const e = Math.hypot(R0 - ax, R0 - ay) - R0, soft = smooth(0, 5, Math.min(R0 - ax, R0 - ay)); hole = Math.max(hole, smooth(-0.3, 0.5, e + 0.9 * soft * n2(x * 0.2, y * 0.2))); worn = Math.max(worn, soft * smooth(-5, 0, e)); } }
    const edge = Math.min(x - X0, X1 - x, y - Y0, Y1 - y); worn = Math.max(worn, smooth(3.4, 0, edge + 1.6 * n3(x * 0.3, y * 0.3)) * 0.8);
    // pocket dirt: on the two covers, and wherever a fold or an edge rubs
    const cover = row && col < 2 ? 1 : 0, rubs = Math.min(...VX.map((vx) => Math.abs(x - vx)), Math.abs(y - HY), Math.max(0, edge));
    const grime = (0.012 + 0.034 * cover) * smooth(-0.2, 0.8, n1(x * 0.009 + y * 0.006, y * 0.01 - x * 0.007 + 40) + 0.45 * n2(x * 0.021 - y * 0.014, y * 0.019 + x * 0.016) + 0.22 * n3(x * 0.041 + y * 0.034, y * 0.043 - x * 0.03)) + (0.035 + 0.035 * cover) * smooth(24, 0, rubs) * (0.5 + 0.7 * n2(x * 0.03, y * 0.03)) + 0.04 * smooth(18, 0, edge);
    cd[p + 3] = 255 * (1 - hole); if (hole >= 1) continue;
    // worn fibre sits on top as paper; everything else is shade or light
    const w = smooth(0.42, 0.62, worn), fleck = 1 + 0.03 * n4(x * 0.9, y * 0.9), v = s - grime, sh = Math.min(0.6, Math.abs(v)), tone = v < 0 ? [42, 36, 28] : [255, 255, 255], fib = [240 * fleck, 237 * fleck, 229 * fleck];
    const a = w + sh * (1 - w); if (a <= 0) continue;
    for (let c = 0; c < 3; c++) d[p + c] = (fib[c] * (1 + Math.min(0, v) * 0.8) * w + tone[c] * sh * (1 - w)) / a; d[p + 3] = 255 * a;
  }
  g.putImageData(im, 0, 0); cg.putImageData(cim, 0, 0);

  // the outline: panels that no longer lie flat
  const top = [[14, 15], [407, 18.5], [800, 12.5], [1193, 17.5], [1586, 13]], bottom = [[1586, 1105], [1193, 1101.5], [800, 1107.5], [407, 1102.5], [14, 1106]];
  const poly = [...top, [1583.5, 560], ...bottom, [16.5, 560]].map(([x, y]) => `${x}px ${y}px`).join(",");
  const holes = `url(${cut.toDataURL()})`;
  for (const e of [document.getElementById("sheet"), document.querySelector("#lift i")]) { e.style.clipPath = `polygon(${poly})`; e.style.webkitMaskImage = holes; e.style.webkitMaskSize = "1600px 1120px"; }
  await document.fonts.ready; await new Promise((r) => setTimeout(r, 400)); // let the mask decode
  window.__ready = true;
})();
