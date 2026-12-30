/* Puts the stickers on the mat. Order in the list is the stacking order. */
(async () => {
  await document.fonts.ready;
  /* at: point on the board, pin: the matching point inside the drawing */
  const SET = [
    { name: "kite", at: [560, 366], pin: [270, 198], r: 5, k: 0.84 },
    { name: "mara", at: [270, 196], pin: [310, 210], r: -2, k: 0.78 },
    { name: "chai", at: [186, 556], pin: [252, 276], r: -4, k: 0.67 },
    { name: "chilli", at: [1322, 192], pin: [340, 215], r: 3, k: 0.78 },
    { name: "cow", at: [806, 164], pin: [180, 215], r: -7, k: 0.71 },
    { name: "locho", at: [1404, 968], pin: [240, 240], r: 9, k: 0.73 },
    { name: "diamond", at: [1140, 384], pin: [366, 176], r: 3, k: 0.84 },
    { name: "jar", at: [1428, 580], pin: [215, 295], r: 5, k: 0.72 },
    { name: "rickshaw", at: [490, 812], pin: [236, 250], r: 1, k: 0.93 },
    { name: "shuttle", at: [206, 1078], pin: [295, 165], r: 3.5, k: 0.64 },
    { name: "qc", at: [1232, 752], pin: [115, 80], r: -13, k: 0.62 },
  ];
  const BORDER = 12;
  const NS = document.getElementById("board");
  const rad = (d) => (d * Math.PI) / 180;
  const fwd = (s) => `translate(${s.at[0]} ${s.at[1]}) rotate(${s.r}) scale(${s.k}) translate(${-s.pin[0]} ${-s.pin[1]})`;
  const inv = (s) => `translate(${s.pin[0]} ${s.pin[1]}) scale(${1 / s.k}) rotate(${-s.r}) translate(${-s.at[0]} ${-s.at[1]})`;
  const toBoard = (s, [x, y]) => { const a = rad(s.r), dx = (x - s.pin[0]) * s.k, dy = (y - s.pin[1]) * s.k; return [s.at[0] + dx * Math.cos(a) - dy * Math.sin(a), s.at[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const sil = (s, border) => ART[s.name].sil.replace(/\{\+(\d+)\}/g, (_, q) => n2((2 * border) / s.k + Number(q)));
  const contour = (s, x = "") => {
    const a = ART[s.name], b = a.thin ? 6 : BORDER;
    return `<g transform="${fwd(s)}" fill="#fff" ${a.raw ? "" : `stroke="#fff" stroke-width="${n2((2 * b) / s.k)}" stroke-linejoin="round" stroke-linecap="round"`} ${x}>${a.raw ? `<path d="${a.die}"/>` : sil(s, b)}</g>`;
  };

  const die = (id, smoothIt, tint, shadow) => `<filter id="${id}" x="-18%" y="-18%" width="142%" height="142%" color-interpolation-filters="sRGB">
      ${smoothIt ? `<feGaussianBlur in="SourceAlpha" stdDeviation="3.6"/><feComponentTransfer result="c"><feFuncA type="linear" slope="11" intercept="-5"/></feComponentTransfer>` : `<feOffset in="SourceAlpha" dx="0" dy="0" result="c"/>`}
      ${shadow ? `<feGaussianBlur in="c" stdDeviation="13"/><feOffset dx="11" dy="17" result="a"/><feFlood flood-color="#00140d" flood-opacity=".44"/><feComposite in2="a" operator="in" result="s1"/>
      <feGaussianBlur in="c" stdDeviation="2.4"/><feOffset dx="2.6" dy="4.2" result="b"/><feFlood flood-color="#00140d" flood-opacity=".6"/><feComposite in2="b" operator="in" result="s2"/>` : ""}
      <feFlood flood-color="${tint}"/><feComposite in2="c" operator="in" result="w"/>
      <feOffset in="c" dx="-1.3" dy="-1.9" result="o"/><feComposite in="c" in2="o" operator="out" result="e"/><feFlood flood-color="#7f938c" flood-opacity=".8"/><feComposite in2="e" operator="in" result="edge"/>
      <feMerge>${shadow ? `<feMergeNode in="s1"/><feMergeNode in="s2"/>` : ""}<feMergeNode in="w"/><feMergeNode in="edge"/></feMerge></filter>`;

  /* one window, reflected in every sticker at a slightly different tilt */
  const sheen = `<g id="sheen"><g transform="rotate(24)">
      ${[[-120, 150], [60, 34], [560, 210], [800, 44], [1180, 170], [1384, 40], [1700, 160]].map(([x, w]) => `<rect x="${x}" y="-1000" width="${w}" height="2800" fill="url(#sh-g)"/>`).join("")}</g></g>`;
  const defs = `<defs>${MAT.defs}${KNIFE.defs}
      ${die("die", true, "#fdfefc", true)}${die("die-raw", false, "#fdfefc", true)}${die("die-liner", true, "#efe6cd", true)}
      <linearGradient id="sh-g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff" stop-opacity=".17"/><stop offset=".55" stop-color="#fff" stop-opacity=".09"/><stop offset=".93" stop-color="#fff" stop-opacity=".17"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      ${sheen}
      ${SET.map((s) => `<mask id="m-${s.name}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="800"><g fill="#fff" stroke="none">${sil(s, 0).replace(/stroke-width="[^"]*"/g, "")}</g></mask>`).join("")}
    </defs>`;

  const r = rng(99);
  const sticker = (s) => {
    const a = ART[s.name], jig = `translate(${n2((r() - 0.5) * 120)} 0) rotate(${n2((r() - 0.5) * 7)} ${s.at[0]} ${s.at[1]})`;
    return `<g filter="url(#${a.raw ? "die-raw" : "die"})">${contour(s)}</g><g transform="${fwd(s)}">${a.art}</g>
      <g transform="${fwd(s)}" mask="url(#m-${s.name})"><g transform="${inv(s)}"><use href="#sheen" transform="${jig}"/></g></g>`;
  };

  /* The kite's right corner has let go: fold it back over itself and show the backing paper. */
  const peel = (s) => {
    const A = toBoard(s, [457, 60]), B = toBoard(s, [437, 398]);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [d[1], -d[0]]; // n points at the loose corner
    const corner = (t) => { const o = [A[0] + n[0] * t, A[1] + n[1] * t], q = [B[0] + n[0] * t, B[1] + n[1] * t]; return poly([o, [o[0] + n[0] * 180, o[1] + n[1] * 180], [q[0] + n[0] * 150 - d[0] * 66, q[1] + n[1] * 150 - d[1] * 66], q]); };
    const inner = (t) => { const o = [A[0] - d[0] * 90 + n[0] * t, A[1] - d[1] * 90 + n[1] * t], q = [B[0] + d[0] * 90 + n[0] * t, B[1] + d[1] * 90 + n[1] * t]; return poly([o, [o[0] - n[0] * 200, o[1] - n[1] * 200], [q[0] - n[0] * 200, q[1] - n[1] * 200], q]); };
    const a = d[0] ** 2 - d[1] ** 2, b = 2 * d[0] * d[1];
    const mir = `matrix(${a} ${b} ${b} ${-a} ${A[0] - a * A[0] - b * A[1]} ${A[1] - b * A[0] + a * A[1]})`;
    const along = (id, from, to, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${A[0] + n[0] * from}" y1="${A[1] + n[1] * from}" x2="${A[0] + n[0] * to}" y2="${A[1] + n[1] * to}">${stops.map(([o, c, q]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${q ?? 1}"/>`).join("")}</linearGradient>`;
    const T = (x, y) => toBoard(s, [x, y]).map(n2).join(" ");
    return `<defs><clipPath id="pl-keep"><path clip-rule="evenodd" d="M0 0H1600V1200H0Z${corner(0)}"/></clipPath><clipPath id="pl-off"><path d="${corner(0)}"/></clipPath>
        <mask id="pl-flap" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1200"><g transform="${mir}"><g clip-path="url(#pl-off)"><g filter="url(#die-white)">${contour(s)}</g></g></g></mask>
        <filter id="die-white" x="-18%" y="-18%" width="142%" height="142%"><feGaussianBlur in="SourceAlpha" stdDeviation="3.6"/><feComponentTransfer result="c"><feFuncA type="linear" slope="11" intercept="-5"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="c" operator="in"/></filter>
        <filter id="pl-b" x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="7"/></filter>
        ${along("pl-g", 3, -80, [[0, "#6f7f7c"], [0.05, "#b9c5c2"], [0.13, "#ffffff"], [0.24, "#f3f6f5"], [0.42, "#d3dcda"], [0.72, "#eef2f1"], [1, "#ffffff"]])}
        ${along("pl-s", 0, 38, [[0, "#04130d", 0.66], [0.35, "#04130d", 0.3], [1, "#04130d", 0]])}</defs>
      <g filter="url(#die-liner)">${contour(s)}</g>
      <g clip-path="url(#pl-off)"><mask id="pl-lm" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1200"><g filter="url(#die-white)">${contour(s)}</g></mask>
        <g mask="url(#pl-lm)"><path d="${corner(0)}" fill="url(#pl-s)"/></g>
        <g font-family="Reenie Beanie" font-size="27" fill="#c3170f" stroke="#c3170f" stroke-width="1" text-anchor="middle" data-overlap><text transform="translate(${T(478, 226)}) rotate(${s.r - 5})">+1</text><text transform="translate(${T(483, 254)}) rotate(${s.r - 5})">corner</text><text transform="translate(${T(476, 281)}) rotate(${s.r - 5})">case</text></g></g>
      <g clip-path="url(#pl-keep)">${sticker(s)}</g>
      <g clip-path="url(#pl-keep)"><g transform="translate(9 13)" opacity=".62" filter="url(#pl-b)"><g transform="${mir}"><g clip-path="url(#pl-off)">${contour(s).replace(/#fff/g, "#00140d")}</g></g></g></g>
      <g mask="url(#pl-flap)"><path d="${inner(3)}" fill="url(#pl-g)"/></g>`;
  };
  const drawing = SET.map((s) => (s.name === "kite" ? peel(s) : sticker(s))).join("");
  /* what the knife cut away: strips of border that twist as they fall */
  const twist = (pts, w, turns, phase) => {
    const c = samp(pts, false, 40), N = c.length;
    const runs = [];
    c.forEach((p, i) => {
      const q = c[Math.min(N - 1, i + 1)], o = c[Math.max(0, i - 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, t = i / (N - 1);
      const cs = Math.cos(phase + turns * Math.PI * t), h = (w / 2) * Math.max(0.09, Math.abs(cs)) * Math.min(1, t * 14, (1 - t) * 14 + 0.05);
      const side = cs >= 0;
      if (!runs.length || runs[runs.length - 1].side !== side) { const prev = runs[runs.length - 1]; runs.push({ side, L: prev ? [prev.L[prev.L.length - 1]] : [], R: prev ? [prev.R[prev.R.length - 1]] : [] }); }
      const run = runs[runs.length - 1], nx = -(q[1] - o[1]) / l, ny = (q[0] - o[0]) / l;
      run.L.push([p[0] + nx * h, p[1] + ny * h]); run.R.push([p[0] - nx * h, p[1] - ny * h]);
    });
    const d = runs.map((k) => poly([...k.L, ...[...k.R].reverse()]));
    const all = d.join("");
    return `<path d="${all}" fill="#00120b" opacity=".55" transform="translate(6 10)" filter="url(#kn-3)"/><path d="${all}" fill="#00120b" opacity=".55" transform="translate(1.6 2.6)"/>${runs.map((k, i) => `<path d="${d[i]}" fill="${k.side ? "#fbfdfb" : "#c4d0cb"}"/><path d="${poly(k.side ? k.L : k.R, false)}" fill="none" stroke="${k.side ? "#9fb0a9" : "#eef3f1"}" stroke-width="1.1"/>`).join("")}`;
  };
  const scraps = twist([[1128, 1184], [1168, 1150], [1222, 1146], [1262, 1172], [1310, 1178]], 13, 1.7, 0.5) + twist([[1562, 762], [1582, 800], [1566, 846], [1584, 894]], 12, 1.5, 0.3) + twist([[26, 806], [70, 826], [104, 868], [156, 872], [184, 916]], 14, 2.2, 0.9)
    + twist([[1010, 1040], [1034, 1052], [1046, 1078]], 9, 0.8, 0.2);
  const kn = { x: 648, y: 1158, r: -5.5 };
  const knife = `<g transform="translate(${kn.x + 17} ${kn.y + 24}) rotate(${kn.r})"><path d="${KNIFE.outline}" fill="#00120b" opacity=".6" filter="url(#kn-7)"/></g>
      <g transform="translate(${kn.x + 5} ${kn.y + 9}) rotate(${kn.r})"><path d="${KNIFE.outline}" fill="#00120b" opacity=".62" filter="url(#kn-3)"/></g>
      <g transform="translate(${kn.x} ${kn.y}) rotate(${kn.r})">${KNIFE.art}</g>`;

  /* the gallery close-ups are the same table, with the camera moved in */
  const cam = window.CAMERA, view = cam ? `translate(800 600) rotate(${cam.turn}) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})` : "";
  NS.innerHTML = `${defs}<g ${view ? `transform="${view}"` : ""}>${MAT.base}${MAT.under}${scraps}${drawing}${knife}${MAT.light}</g>`;
  await document.fonts.ready;
  window.__ready = true;
})();
