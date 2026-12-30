/**
 * One chair, one joint, one set of numbers.
 * Every page reads its sizes from MM, and every face takes its grain from the same solid block of wood,
 * so a ring that runs off the top of the leg carries on down its side.
 *
 * Joint space, in millimetres: the leg fills x 0-60, y 0-60. x runs along the front rail, y along the
 * side rail, t runs down from the top of the leg.
 */
const MM = {
  leg: 60, legLen: 440, rail: 44, railH: 80, seat: 12, tenon: 28,
  a: [24, 80], b: [36, 68], // side-rail tenon and front-rail tenon, measured down from the leg top
  pin: 16, pinShort: 112, pinLong: 416, open: 240, bite: 64,
  wide: 480, backH: 112, seatPanel: 464, notch: 52,
};
const IN = (MM.leg - MM.rail) / 2; // rail face sits 8 mm in from the leg face
const T0 = (MM.leg - MM.tenon) / 2; const T1 = T0 + MM.tenon; // 16 to 44
const MID = MM.leg / 2;

/* ---------- wood ---------- */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const lattice = (i, j, k, s) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 2147483647) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise3(x, y, z, s) {
  const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z); const f = (v) => v * v * (3 - 2 * v);
  const u = f(x - i); const v = f(y - j); const w = f(z - k); const L = (a, b, t) => a + (b - a) * t;
  const g = (a, b, c) => lattice(i + a, j + b, k + c, s);
  return L(L(L(g(0, 0, 0), g(1, 0, 0), u), L(g(0, 1, 0), g(1, 1, 0), u), v), L(L(g(0, 0, 1), g(1, 0, 1), u), L(g(0, 1, 1), g(1, 1, 1), u), v), w) * 2 - 1;
}

/**
 * A length of timber. `along` is the axis the tree grew in; `pith` is where the middle of the tree lies in
 * the other two axes; `lean` tilts it so flat-sawn faces show cathedrals. Returns the ring number at a point.
 */
function timber({ along, pith, gap = 3, lean = [0, 0], wild = 3, seed = 1 }) {
  const [p, q] = [0, 1, 2].filter((i) => i !== along);
  return (pt) => {
    const w = pt[along]; const a = pt[p]; const b = pt[q];
    const sway = noise3(w / 160, 0.5, seed, seed) * wild * 2; const sway2 = noise3(w / 130, 7.5, seed, seed + 3) * wild * 1.4;
    const da = a - pith[0] - lean[0] * w - sway; const db = b - pith[1] - lean[1] * w - sway2;
    const r = Math.hypot(da, db) + noise3(a / 26, b / 26, w / 240, seed + 9) * wild * 0.5 + noise3(a / 9, b / 9, w / 90, seed + 11) * 0.28;
    const n = r / gap; return n + 0.42 * Math.sin(n * 0.83 + seed) + 0.25 * Math.sin(n * 0.31 + seed * 2.7);
  };
}

/** Lines of equal value on a grid, joined into runs. value(u, v) in mm. */
function contours(value, u0, u1, v0, v1, step, shift = 0) {
  const nu = Math.max(2, Math.ceil((u1 - u0) / step)); const nv = Math.max(2, Math.ceil((v1 - v0) / step));
  const du = (u1 - u0) / nu; const dv = (v1 - v0) / nv; const g = new Float32Array((nu + 1) * (nv + 1)); let lo = Infinity; let hi = -Infinity;
  for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) { const v = value(u0 + i * du, v0 + j * dv) + shift; g[j * (nu + 1) + i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
  const runs = [];
  for (let level = Math.ceil(lo); level <= hi; level += 1) {
    const at = new Map(); const segs = [];
    const add = (ka, pa, kb, pb) => { const id = segs.length; segs.push([ka, pa, kb, pb]); for (const k of [ka, kb]) { if (!at.has(k)) at.set(k, []); at.get(k).push(id); } };
    for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) {
      const c = [g[j * (nu + 1) + i], g[j * (nu + 1) + i + 1], g[(j + 1) * (nu + 1) + i + 1], g[(j + 1) * (nu + 1) + i]];
      const hit = [];
      for (let e = 0; e < 4; e += 1) {
        const a = c[e]; const b = c[(e + 1) % 4]; if ((a < level) === (b < level)) continue; const f = (level - a) / (b - a);
        const P = e === 0 ? [i + f, j] : e === 1 ? [i + 1, j + f] : e === 2 ? [i + 1 - f, j + 1] : [i, j + 1 - f];
        const key = e === 0 ? `h${i},${j}` : e === 1 ? `v${i + 1},${j}` : e === 2 ? `h${i},${j + 1}` : `v${i},${j}`;
        hit.push([key, [u0 + P[0] * du, v0 + P[1] * dv]]);
      }
      for (let h = 0; h + 1 < hit.length; h += 2) add(hit[h][0], hit[h][1], hit[h + 1][0], hit[h + 1][1]);
    }
    const used = new Uint8Array(segs.length);
    const walk = (id, from) => { const out = []; let k = from; let s = id; while (s !== undefined && !used[s]) { used[s] = 1; const [ka, pa, kb, pb] = segs[s]; const go = ka === k; out.push(go ? pb : pa); k = go ? kb : ka; s = (at.get(k) || []).find((q) => !used[q]); } return out; };
    for (let s = 0; s < segs.length; s += 1) if (!used[s]) { const [ka, pa, kb] = segs[s]; const fwd = walk(s, ka); const back = (at.get(ka) || []).filter((q) => !used[q]); const tail = back.length ? walk(back[0], ka).reverse() : []; runs.push([...tail, pa, ...fwd]); void kb; }
  }
  return runs;
}

/* ---------- projection ---------- */
const C30 = Math.sqrt(3) / 2;
const iso = (k, ox, oy) => ([x, y, t]) => [ox + (x - y) * C30 * k, oy + (x + y) * 0.5 * k + t * k];
const flat = (k, ox, oy, u, v) => (p) => [ox + p[u] * k, oy + p[v] * k];
const n1 = (v) => Math.round(v * 10) / 10;
const line = (pts, close) => pts.map(([x, y], i) => `${i ? "L" : "M"}${n1(x)} ${n1(y)}`).join("") + (close ? "Z" : "");
const ring2 = (cx, cy, r, n = 44) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)]);
const box2 = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

let ids = 0;
/**
 * One flat face of a piece of wood.
 * plane: [axis, value] is the face; the other two axes, in order, are its u and v.
 * outline / holes: polygons in u, v. tone: { fill, line, soft }.
 */
function woodFace({ P, k, plane, outline, holes = [], wood, tone, along, seed = 1, step = 1.6, detail = 1, veil = "", edge = true, dark = 0 }) {
  const [ax, val] = plane; const [u, v] = [0, 1, 2].filter((i) => i !== ax);
  const at = (a, b) => { const p = [0, 0, 0]; p[ax] = val; p[u] = a; p[v] = b; return p; };
  const shape = [outline, ...holes].map((poly) => line(poly.map(([a, b]) => P(at(a, b))), true)).join("");
  const us = outline.map((p) => p[0]); const vs = outline.map((p) => p[1]); const U = [Math.min(...us), Math.max(...us)]; const V = [Math.min(...vs), Math.max(...vs)];
  const id = `f${(ids += 1)}`; const end = ax === along; let g = "";
  const f = (a, b) => wood(at(a, b));
  // Each ring: a hard late-wood line with two softer ones behind it.
  const passes = [[0, 0.42, 0.92], [0.13, 0.62, 0.42], [0.29, 0.85, 0.2]];
  for (const [shift, w, o] of passes) {
    const d = contours(f, U[0], U[1], V[0], V[1], step, shift).filter((r) => r.length > 2).map((r) => line(r.map(([a, b]) => P(at(a, b))))).join("");
    g += `<path d="${d}" fill="none" stroke="${tone.line}" stroke-width="${n1(w * k * 10) / 10}" stroke-opacity="${o}" stroke-linejoin="round"/>`;
  }
  // Open pores: dashes along the length, dots on the end.
  const rnd = rng(seed * 977 + ids); const area = (U[1] - U[0]) * (V[1] - V[0]); let pores = ""; let rays = "";
  const count = Math.min(5200, area * (end ? 0.62 : 0.17) * detail);
  for (let i = 0; i < count; i += 1) {
    const a = U[0] + rnd() * (U[1] - U[0]); const b = V[0] + rnd() * (V[1] - V[0]); const n = f(a, b); const phase = n - Math.floor(n);
    if (rnd() < phase * 1.25) continue;
    if (end) { const [x, y] = P(at(a, b)); pores += `M${n1(x)} ${n1(y)}h.01`; } else { const l = 1.5 + rnd() * rnd() * 11; const q = u === along ? at(a + l, b) : at(a, b + l); if ((u === along ? a + l > U[1] : b + l > V[1])) continue; pores += line([P(at(a, b)), P(q)]); }
  }
  if (pores) g += `<path d="${pores}" fill="none" stroke="${tone.line}" stroke-width="${n1((end ? 0.36 : 0.2) * k * 10) / 10}" stroke-linecap="round" stroke-opacity="${end ? 0.5 : 0.55}"/>`;
  if (end && wood.pith) {
    for (let i = 0; i < area * 0.05 * detail; i += 1) {
      const a = U[0] + rnd() * (U[1] - U[0]); const b = V[0] + rnd() * (V[1] - V[0]); const an = Math.atan2(b - wood.pith[1], a - wood.pith[0]); const l = 4 + rnd() * 16;
      rays += line([P(at(a, b)), P(at(a + Math.cos(an) * l, b + Math.sin(an) * l))]);
    }
    g += `<path d="${rays}" fill="none" stroke="${tone.ray || tone.fill}" stroke-width="${n1(0.22 * k * 10) / 10}" stroke-opacity=".7"/>`;
  }
  const cover = dark ? `<path d="${shape}" fill="${tone.shade || "#1a100a"}" fill-opacity="${dark}" fill-rule="evenodd"/>` : "";
  return `<g${veil}><clipPath id="${id}"><path d="${shape}" clip-rule="evenodd"/></clipPath><path d="${shape}" fill="${tone.fill}" fill-rule="evenodd"/><g clip-path="url(#${id})">${g}</g>${cover}</g>${edge ? `<path d="${shape}" fill="none" stroke="${tone.edge}" stroke-width="${tone.edgeW || 2}" stroke-linejoin="round"/>` : ""}`;
}
const cut = (spec) => { const w = timber(spec); w.pith = spec.pith; return w; };

/** The four sticks a corner is made of. Legs are rift-sawn, so the rings cross the end from corner to corner. */
const STOCK = {
  leg: { along: 2, pith: [-46, -30], gap: 3.3, lean: [0.012, 0.008], wild: 2.2, seed: 4 },
  side: { along: 1, pith: [92, 46], gap: 3.5, lean: [-0.05, 0.02], wild: 5, seed: 12 }, // x, t
  front: { along: 0, pith: [96, 58], gap: 3.4, lean: [-0.06, 0.02], wild: 5, seed: 21 }, // y, t
};
