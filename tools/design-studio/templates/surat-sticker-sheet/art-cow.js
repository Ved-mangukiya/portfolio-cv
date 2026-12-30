/* 10. Road-sign pictogram: the highest severity there is. 360 x 430 */
(() => {
  const K = "#14110f", R = "#e3211c", W = "#fffef8", Y = "#ffcf14";
  const round = (P, r) => { let d = ""; const n = P.length; for (let i = 0; i < n; i += 1) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; const u = (p, q, k) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * k) / l, p[1] + ((q[1] - p[1]) * k) / l]; }; const s = u(b, a, r), e = u(b, c, r); d += `${i ? "L" : "M"}${n2(s[0])} ${n2(s[1])}Q${b[0]} ${b[1]} ${n2(e[0])} ${n2(e[1])}`; } return d + "Z"; };
  const tri = round([[180, 8], [352, 306], [8, 306]], 34), inner = round([[180, 66], [302, 277], [58, 277]], 16);
  /* a zebu, lying down, going nowhere */
  const cow = "M96 217C90 214 88 207 92 201C96 194 103 187 108 179C111 174 116 170 122 169C130 167 137 170 141 176C147 172 153 165 160 160C168 154 178 154 185 161C190 166 197 170 206 171C222 172 238 173 250 181C261 189 267 203 268 220C269 236 267 250 262 258C266 262 262 268 255 268H112C102 268 98 260 104 254C110 249 120 249 128 247C124 239 122 230 123 221C119 223 114 223 110 220C105 221 100 220 96 217Z";
  const horn = "M118 172C104 168 97 154 102 138C107 150 114 157 126 161ZM131 168C127 153 134 139 148 132C143 144 143 154 143 166Z";
  const ear = "M139 176C148 176 158 181 163 190C152 193 143 190 137 184Z";
  const cut = brush([[263, 208, 1], [248, 200, 3.6], [226, 204, 4.4], [212, 220, 4.6], [208, 240, 4], [214, 256, 2]]) + brush([[262, 252, 1.5], [238, 254, 3.8], [214, 256, 4], [190, 258, 2]]) + brush([[129, 247, 2], [148, 246, 4], [166, 250, 4], [176, 258, 2]]) + brush([[124, 221, 1], [132, 214, 3.4], [138, 203, 3.4], [139, 192, 1]]) + brush([[158, 168, 1], [168, 164, 3], [180, 168, 1]]);
  const tail = brush([[262, 196, 3], [276, 208, 7], [281, 228, 6], [276, 246, 6], [262, 252, 5], [250, 247, 8], [240, 242, 1]]);
  const face = `<path d="M103 199C107 197 111 197 114 200" stroke="${W}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M93 208L99 210" stroke="${W}" stroke-width="2.6" stroke-linecap="round"/><path d="M99 216C103 214 107 213 110 210" stroke="${W}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const comb = (() => { let d = ""; for (let j = 0; j < 32; j += 1) for (let i = 0; i < 36; i += 1) { const x = i * 10.4 + (j % 2) * 5.2, y = j * 9; d += `M${n2(x)} ${n2(y)}l5.2 3v6l-5.2 3l-5.2 -3v-6z`; } return d; })();
  ART.cow = {
    w: 360, h: 430,
    sil: `<path d="${tri}"/><path d="${round([[40, 322], [320, 322], [320, 402], [40, 402]], 12)}"/><path d="M60 290H300V340H60Z"/>`,
    art: `<defs><clipPath id="cw-i"><path d="${inner}"/></clipPath><clipPath id="cw-t"><path d="${tri}"/></clipPath></defs>
      <path d="${tri}" fill="${R}"/><path d="${tri}" fill="none" stroke="${K}" stroke-width="0"/>
      <path d="${round([[180, 22], [340, 299], [20, 299]], 28)}" fill="none" stroke="${W}" stroke-width="4"/>
      <path d="${inner}" fill="${W}"/>
      <g clip-path="url(#cw-t)"><path d="${comb}" fill="none" stroke="#000" stroke-width=".8" opacity=".13"/></g>
      <path d="${horn}${ear}" fill="${K}"/><path d="${cow}" fill="${K}"/><path d="${tail}" fill="${K}"/><path d="${cut}" fill="${W}"/>
      <path d="${ear}" fill="${K}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>${face}
      <path d="${brush([[128, 214, 5], [138, 219, 6], [149, 213, 5]])}" fill="${R}"/><path d="M133 219C133 213 145 213 145 219L148 230H130Z" fill="${Y}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="139" cy="232.5" r="3" fill="${K}"/>
      <path d="${round([[40, 322], [320, 322], [320, 402], [40, 402]], 12)}" fill="${Y}"/><path d="${round([[47, 329], [313, 329], [313, 395], [47, 395]], 8)}" fill="none" stroke="${K}" stroke-width="4.5"/>
      <text x="180" y="383" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="62" fill="${K}" textLength="236" lengthAdjust="spacingAndGlyphs">BLOCKER</text>
      ${[[180, 42], [38, 286], [322, 286]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0" fill="#c9ccd0"/>`).join("")}`,
  };
})();
