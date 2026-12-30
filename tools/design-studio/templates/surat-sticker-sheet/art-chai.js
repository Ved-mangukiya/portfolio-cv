/* 04. Pixel art: everything, letters included, sits on one 84 x 92 grid. */
(() => {
  const PX = 6, GW = 84, GH = 92;
  const C = {
    k: "#1b1033", w: "#ffffff", v: "#cfe9ff", V: "#8fc4ea", t: "#12b7ab", T: "#55dcc9",
    a: "#ffb347", b: "#f08a24", c: "#c9601a", d: "#8f3c14", f: "#ffe2a8", F: "#fff4d6",
    n: "#2b2fa8", N: "#1d1f7d", y: "#ffe04a", p: "#ff5c8a", g: "#6fe07a", s: "#dfe6ff", S: "#a9b6f2",
  };
  const G = Array.from({ length: GH }, () => Array(GW).fill(null));
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < GW && y < GH) G[y][x] = c; };
  const box = (x, y, w, h, c) => { for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) put(x + i, y + j, c); };
  const sprite = (x, y, rows, map) => rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== "." && put(x + i, y + j, map[ch] || ch)));

  /* sunburst disc */
  const cx = 42, cy = 33, R = 27;
  for (let y = 0; y < GH; y += 1) for (let x = 0; x < GW; x += 1) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
    if (d < R) put(x, y, d > R - 1.6 ? "k" : Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 24 + 0.5) % 2 ? "T" : "t");
  }

  /* the glass: a fluted cutting-chai tumbler */
  const top = 25, rows = 30;
  for (let j = 0; j < rows; j += 1) {
    const hw = 14 - j * 0.145, y = top + j;
    const bulge = (u) => Math.sqrt(Math.max(0, 1 - u * u));
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw - 0.01); x += 1) {
      const u = (x + 0.5 - cx) / hw;
      const edge = Math.abs(u) > 1 - 1.35 / hw;
      const phi = Math.asin(clamp(u, -1, 1)) / Math.PI + 0.5;
      const fl = (phi * 9) % 1;
      const wet = j > 6 + bulge(u) * 1.6, base = j > 25 - (1 - bulge(u)) * 1.5;
      let c;
      if (edge) c = "k";
      else if (base) c = j > 28 ? "V" : fl < 0.25 ? "V" : fl < 0.62 ? "w" : "v";
      else if (!wet) c = u < -0.55 && u > -0.8 ? "w" : (x + y) % 2 && u > 0.35 ? "V" : "v";
      else {
        const shade = (fl < 0.2 ? 2 : fl < 0.5 ? 0 : 1) + (u > 0.42 ? 1 : 0) + (u > 0.72 ? 1 : 0) + ((x + y) % 2 && j > 18 ? 0.6 : 0) + ((x + y) % 2 && u > 0.2 && u <= 0.42 ? 0.6 : 0);
        c = ["a", "b", "c", "d"][clamp(Math.round(shade), 0, 3)];
      }
      put(x, y, c);
    }
    if (j === rows - 1) for (let x = Math.round(cx - hw) + 1; x < Math.round(cx + hw) - 1; x += 1) put(x, y, "k");
  }
  /* tea surface with froth, then the rim */
  for (let y = -3; y <= 3; y += 1) for (let x = -13; x < 13; x += 1) {
    const e = ((x + 0.5) / 12.3) ** 2 + (y / 2.6) ** 2;
    if (e < 1) put(cx + x, top + 7 + y, e > 0.72 ? "F" : (x * 7 + y * 13) % 5 === 0 ? "F" : "f");
  }
  for (let y = -4; y <= 4; y += 1) for (let x = -15; x < 15; x += 1) {
    const e = ((x + 0.5) / 14.4) ** 2 + (y / 3.6) ** 2;
    if (e >= 1) continue;
    const i = ((x + 0.5) / 12.6) ** 2 + (y / 2.3) ** 2;
    if (i < 1) put(cx + x, top + 1 + y, y < -0.5 ? "V" : "v");
    else put(cx + x, top + 1 + y, e > 0.74 && y < 1 ? "k" : "w");
  }
  /* highlight down one flute */
  for (let j = 10; j < 24; j += 1) if (![16, 17, 21].includes(j)) { put(cx - 9 + Math.floor(j / 14), top + j, "w"); if (j < 15) put(cx - 8 + Math.floor(j / 14), top + j, "F"); }

  /* steam that turns into "repeat" */
  const lx = cx, ly = 10.5, shape = new Set();
  const tri = (P, [A, B, D]) => { const q = (U, V) => (P[0] - V[0]) * (U[1] - V[1]) - (U[0] - V[0]) * (P[1] - V[1]); const a = q(A, B), b = q(B, D), c = q(D, A); return !((a < 0 || b < 0 || c < 0) && (a > 0 || b > 0 || c > 0)); };
  const polar = (rad, deg) => [lx + rad * Math.cos((deg * Math.PI) / 180), ly + rad * Math.sin((deg * Math.PI) / 180)];
  for (let y = 0; y < 24; y += 1) for (let x = 24; x < 60; x += 1) {
    const q = [x + 0.5, y + 0.5], d = Math.hypot(q[0] - lx, q[1] - ly), th = (Math.atan2(q[1] - ly, q[0] - lx) * 180) / Math.PI;
    for (const o of [0, 180]) {
      const rel = ((th - o + 540) % 360) - 180;
      if ((d > 5.6 && d < 9.2 && rel > -148 && rel < -50) || tri(q, [polar(2.4, -62 + o), polar(12.8, -50 + o), polar(8.6, -4 + o)])) shape.add(`${x},${y}`);
    }
  }
  shape.forEach((q) => { const [x, y] = q.split(",").map(Number); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!shape.has(`${x + i},${y + j}`)) put(x + i, y + j, "k"); });
  shape.forEach((q) => { const [x, y] = q.split(",").map(Number); put(x, y, !shape.has(`${x},${y + 1}`) ? "S" : !shape.has(`${x},${y + 2}`) ? "s" : "w"); });

  /* the dialogue box */
  const by = 53, bw = 80, bh = 38, bx = 2;
  box(bx + 1, by, bw - 2, bh, "k"); box(bx, by + 1, bw, bh - 2, "k");
  box(bx + 2, by + 1, bw - 4, bh - 2, "w"); box(bx + 1, by + 2, bw - 2, bh - 4, "w");
  box(bx + 2, by + bh - 3, bw - 4, 1, "S"); box(bx + bw - 3, by + 3, 1, bh - 5, "S");
  box(bx + 3, by + 3, bw - 6, bh - 6, "k"); box(bx + 4, by + 4, bw - 8, bh - 8, "n");
  for (let y = by + 4; y < by + bh - 4; y += 1) for (let x = bx + 4; x < bx + bw - 4; x += 1) if (y > by + 20 && (x + y) % 2 === 0) put(x, y, "N"); else if (y > by + 27) put(x, y, "N");
  const small = { S: "### #.. ### ..# ###", T: "### .#. .#. .#. .#.", E: "### #.. ##. #.. ###", P: "### #.# ### #.. #..", O: "### #.# #.# #.# ###", R: "##. #.# ##. #.# #.#", D: "##. #.# #.# #.# ##.", U: "#.# #.# #.# #.# ###", C: "### #.. #.. #.. ###" };
  const big = {
    C: ".####. ##..## ##.... ##.... ##.... ##..## .####.", H: "##..## ##..## ##..## ###### ##..## ##..## ##..##", A: ".####. ##..## ##..## ###### ##..## ##..## ##..##",
    I: "#### .##. .##. .##. .##. .##. ####", R: "#####. ##..## ##..## #####. ##.##. ##..## ##..##", E: "###### ##.... ##.... #####. ##.... ##.... ######",
    P: "#####. ##..## ##..## #####. ##.... ##.... ##....", T: "###### ..##.. ..##.. ..##.. ..##.. ..##.. ..##..", 1: ".##. ###. .##. .##. .##. .##. ####", 2: ".####. ##..## ....## ...##. ..##.. .##... ######", ".": ".. .. .. .. .. ## ##",
  };
  const write = (font, text, x, y, c, shadow) => {
    for (const ch of text) {
      if (ch === " ") { x += font === small ? 2 : 3; continue; }
      const g = font[ch].split(" ");
      if (shadow) sprite(x + 1, y + 1, g, { "#": shadow });
      sprite(x, y, g, { "#": c });
      x += g[0].length + 1;
    }
    return x;
  };
  write(small, "STEPS TO REPRODUCE", bx + 6, by + 6, "y");
  write(big, "1. CHAI", bx + 14, by + 14, "w", "k");
  write(big, "2. REPEAT", bx + 14, by + 24, "w", "k");
  sprite(bx + 7, by + 24, ["##...", "###..", "####.", "#####", "####.", "###..", "##..."], { "#": "p" });
  sprite(bx + 58, by + 14, ["......##", ".....##.", "#...##..", "##.##...", ".###....", "..#....."], { "#": "g" });
  sprite(bx + 71, by + 31, ["#####", ".###.", "..#.."], { "#": "y" });

  /* merge runs into rectangles */
  const paths = {};
  for (let y = 0; y < GH; y += 1) for (let x = 0; x < GW;) {
    const c = G[y][x]; let e = x + 1;
    while (e < GW && G[y][e] === c) e += 1;
    if (c) (paths[c] ||= []).push(`M${x * PX} ${y * PX}h${(e - x) * PX}v${PX + 0.4}h${-(e - x) * PX}z`);
    x = e;
  }
  /* the die line steps too */
  const on = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && G[y][x];
  const K = [[3, 1], [3, 0], [3, -1], [2, 2], [2, -2], [1, 3], [1, -3], [0, 3], [0, -3], [-1, 3], [-1, -3], [-2, 2], [-2, -2], [-3, 1], [-3, 0], [-3, -1], [0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  let die = "";
  for (let y = -3; y < GH + 3; y += 1) for (let x = -3; x < GW + 3;) {
    const hit = (q) => K.some(([a, b]) => on(q + a, y + b));
    if (!hit(x)) { x += 1; continue; }
    let e = x + 1; while (e < GW + 3 && hit(e)) e += 1;
    die += `M${x * PX} ${y * PX}h${(e - x) * PX}v${PX + 0.4}h${-(e - x) * PX}z`;
    x = e;
  }
  const inner = Object.values(paths).flat().join("");
  ART.chai = { w: GW * PX, h: GH * PX, raw: true, die, sil: `<path d="${inner}"/>`, art: `<g shape-rendering="crispEdges">${Object.entries(paths).map(([c, d]) => `<path d="${d.join("")}" fill="${C[c]}"/>`).join("")}</g>` };
})();
