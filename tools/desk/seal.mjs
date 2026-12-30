// A blob of crimson wax, pressed with a V, whole and broken along the edge of the flap.
import { OUT, raster, field, blur, save, hex, mix, clamp, smooth, fbm, noise, norm, dot, ggx } from "./lib.mjs";
const S = Number(process.argv[3] || 15), M = 30, N = Math.round(M * S), c = N / 2;
const V = "M260.2 0 11.5 686.4H173.2L321.4 247.9Q325.4 237.3 330 221.7T339.7 191 348.3 163.8H354Q357.6 174.7 362.1 189.1T371.3 218.9 380.1 247.1L527.7 686.4H682.5L434 0Z";
const vh = 8.6, k = vh / 686.4;
const mono = await raster(N, N, `<g transform="translate(15 ${15 + vh / 2 + 0.15}) scale(${k} ${-k}) translate(-347 0)"><path d="${V}" fill="#fff"/></g>`, `0 0 ${M} ${M}`);
const die = 8.35; // radius of the pressed face, mm
const ang = (x, y) => Math.atan2(y - c, x - c), rad = (x, y) => Math.hypot(x - c, y - c) / S;
const lob = (a) => 11.1 + 0.62 * noise(Math.cos(a) * 1.3 + 9, Math.sin(a) * 1.3 + 4) * 1.5 + 0.35 * noise(Math.cos(a) * 3.1 + 2, Math.sin(a) * 3.1) + 0.55 * Math.exp(-((((a + 7.1) % 6.283) - 3.6) ** 2) / 0.05) + 0.4 * Math.exp(-((((a + 6.9) % 6.283) - 5.4) ** 2) / 0.09);
const v1 = blur(mono, 0.19 * S), v2 = blur(mono, 0.42 * S);
// Height in mm
const height = field(N, N, (x, y) => {
  const r = rad(x, y), a = ang(x, y), R = lob(a), t = R - r;
  if (t <= 0) return 0;
  const bead = Math.sqrt(clamp(1 - (1 - clamp(t / 1.7)) ** 2)) * 1.75;               // steep rounded shoulder
  const swell = 0.42 * noise(Math.cos(a) * 2.2 + 30, Math.sin(a) * 2.2 + 12) + 0.22;  // squeezed out more on some sides
  const rim = bead + swell * smooth(0, 1.6, t);
  const press = smooth(die + 0.42, die - 0.12, r + 0.10 * noise(Math.cos(a) * 4, Math.sin(a) * 4 + 7));
  const i = y * N + x, tiltX = (x - c) / S * 0.012, tiltY = (y - c) / S * -0.016;
  const ring = 0.2 * smooth(0.36, 0.1, Math.abs(r - 7.15));
  const face = 0.86 + tiltX + tiltY + 0.62 * v1.d[i] + 0.14 * v2.d[i] + ring + 0.035 * fbm(x / S / 2.4, y / S / 2.4, 3);
  return mix(rim, face, press) + 0.012 * noise(x / S * 2.1, y / S * 2.1) - 0.10 * Math.max(0, noise(x / S * 1.7 + 50, y / S * 1.7) - 0.72);
});
const Hs = blur(height, 0.1 * S);

/* Where it breaks: along the flap's edge, wandering as wax does. x, y in mm from the centre. */
const crackY = (x) => 3.7 - Math.abs(x - 0.4) * (x < 0.4 ? 0.62 : 0.78) + 0.55 * noise(x * 0.9 + 3, 2) + 0.26 * noise(x * 2.7, 8) + 0.1 * noise(x * 7.1, 5);
const side = (x, y) => crackY((x - c) / S) - (y - c) / S; // positive: stays on the flap

function render(part) {
  const gap = 0.07;
  const cut = (x, y) => { const d = side(x, y); return part === 0 ? 1 : smooth(-0.1, 0.1, part === 1 ? d - gap : -d - gap); };
  const Z = part === 0 ? Hs : field(N, N, (x, y) => Hs.d[y * N + x] * cut(x, y));
  const at = (x, y) => Z.d[clamp(y, 0, N - 1) * N + clamp(x, 0, N - 1)] * S;
  const wide = blur(Z, 0.9 * S);
  // a big soft lamp, top left, sampled as a disc
  const L0 = norm([-0.52, -0.62, 0.86]), T1 = norm([L0[1], -L0[0], 0]), T2 = [L0[1] * T1[2] - L0[2] * T1[1], L0[2] * T1[0] - L0[0] * T1[2], L0[0] * T1[1] - L0[1] * T1[0]];
  const lamps = []; for (const [r, n] of [[0, 1], [0.09, 6], [0.19, 10]]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + r * 9; lamps.push(norm([0, 1, 2].map((q) => L0[q] + r * (Math.cos(a) * T1[q] + Math.sin(a) * T2[q])))); }
  const eye = norm([0, 0.3, 1]);
  const lx = L0[0] / Math.hypot(L0[0], L0[1]), ly = L0[1] / Math.hypot(L0[0], L0[1]), rise = L0[2] / Math.hypot(L0[0], L0[1]);
  const deep = hex("#8c1e19"), thin = hex("#d3432f"), raw = hex("#b5503f");
  const colour = (x, y) => {
    const i = y * N + x, h0 = Z.d[i];
    const n = norm([(at(x - 1, y) - at(x + 1, y)) / 2, (at(x, y - 1) - at(x, y + 1)) / 2, 1]);
    let occ = 0; for (let t = 1.5; t < 3.4 * S; t *= 1.22) { const over = at(Math.round(x + lx * t), Math.round(y + ly * t)) - (h0 * S + t * rise); if (over > 0) occ = Math.max(occ, clamp(over / (0.5 + t * 0.2))); }
    const lit = 1 - 0.8 * occ, ao = clamp(1 - 0.75 * Math.max(0, wide.d[i] - h0), 0.3, 1);
    const nl = dot(n, L0), wrap = [0.42, 0.12, 0.1].map((w) => Math.max(0, (nl + w) / (1 + w)) / L0[2]);
    const glow = Math.exp(-h0 / 0.62) * 0.55, broken = part === 0 ? 0 : smooth(0.42, 0.1, Math.abs(side(x, y)) - gap) * smooth(0.02, 0.2, h0);
    let spec = 0; for (const l of lamps) spec += ggx(n, l, eye, broken > 0.4 ? 0.62 : 0.3, 0.05); spec *= (3.1 / lamps.length) * lit;
    // the room: a faint warm bounce from the desk, low on the right
    const bounce = ggx(n, norm([0.72, 0.5, 0.42]), eye, 0.36, 0.05) * 0.42 * ao;
    return [0, 1, 2].map((q) => { const base = mix(mix(deep[q], thin[q], clamp(glow)), raw[q], broken * 0.8); return (base * (wrap[q] * mix(1, lit, [0.72, 0.95, 0.95][q]) * 0.92 + 0.12) * ao + (spec + bounce) * [1, 0.86, 0.68][q]); });
  };
  const body = field(N, N, (x, y) => smooth(-0.03, 0.07, lob(ang(x, y)) - rad(x, y)) * (part === 0 ? 1 : smooth(0, 0.09, (part === 1 ? side(x, y) : -side(x, y)) - gap)));
  // its shadow on the paper, down and to the right
  const tight = blur(field(N, N, (x, y) => { const X = Math.round(x - 0.8 * S), Y = Math.round(y - 0.95 * S); return X < 0 || Y < 0 ? 0 : body.d[Y * N + X]; }), 0.42 * S);
  const contact = blur(body, 0.3 * S);
  const sh = (i) => clamp(0.52 * tight.d[i] + 0.34 * contact.d[i]);
  const ink = hex("#1d0c07");
  const A = (x, y) => { const i = y * N + x, b = body.d[i]; return b + (1 - b) * sh(i); };
  return { rgb: (x, y) => { const i = y * N + x, b = body.d[i], a = A(x, y); if (a < 0.002) return ink; const col = b > 0 ? colour(x, y) : ink; return [0, 1, 2].map((q) => (col[q] * b + ink[q] * (1 - b) * sh(i)) / a); }, A };
}
for (const [part, name] of [[0, "seal"], [1, "seal-flap"], [2, "seal-pocket"]]) { const r = render(part); await save(OUT + name + ".webp", N, N, r.rgb, { alpha: r.A, quality: 82, alphaQuality: 85, scale: 0.76 }); }
