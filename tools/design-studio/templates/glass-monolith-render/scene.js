/**
 * STILL — the sculpture, path traced in WebGL through Three.js.
 *
 * Three.js supplies the renderer, the camera, the vectors and the float targets. The light is
 * worked out in one fragment shader: every pass draws one jittered sample per pixel (lens, area
 * light, bounce direction, wavelength) and adds it to a running sum. After the last pass the soft
 * light is denoised and the concrete surface is multiplied in at full output resolution.
 *
 * Units are metres. x right, y up, z towards the viewer. The glass stands on the axis x = 0.
 */
import * as THREE from "../../../../node_modules/three/build/three.module.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DEG = Math.PI / 180;

/* ------------------------------------------------------------------ the built scene */

export const SCENE = {
  view: { left: -2.807, width: 5.3, bottom: -2.463, eye: V(-0.15, 1.9, 9.8) },
  wallZ: -2.3,
  recess: 0.46,
  boxes: {
    lower: { min: V(-1.74, 0, -1.05), max: V(1.82, 0.2, 1.02), id: 5 },
    upper: { min: V(-1.08, 0.2, -0.68), max: V(1.02, 0.4, 0.5), id: 6 },
    plate: { min: V(-1.98, 3.26, -0.71), max: V(2.72, 3.3, 0.77), id: 8 },
    block: { min: V(-2.0, 3.3, -0.75), max: V(2.74, 4.38, 0.75), id: 7 },
  },
  ball: { c: V(-1.42, 4.52, 0.59), r: 0.14 },
  glass: {
    y0: 0.4,
    y1: 3.26,
    // outward plan normals in degrees (0 = +x, 90 = towards the viewer) and distance from the axis
    faces: arrises([
      { a: 90, d: 0.2 }, // front
      { a: 180, d: 0.3 }, // left
      { a: -110, d: 0.235, name: "enter" }, // back, where the light goes in
      { a: 19, d: 0.33, name: "exit" }, // right, where the colours come out
    ]),
  },
  formwork: { w: 1.32, h: 2.16, x: 0.3, y: -0.38 },
  slot: { y: 7.3, x0: -7, x1: 7, z0: -2.3, z1: -1.55 },
  // One thin upright sheet of sunlight.
  sun: { az: 20, el: 28.6, width: 0.052, through: V(0.12, 0, -0.29) },
};

/** Grind a narrow flat along every upright edge, the way real glass blocks are finished. */
function arrises(main, cut = 0.007) {
  const f = [...main].sort((p, q) => p.a - q.a);
  const out = [];
  f.forEach((p, i) => {
    const q = f[(i + 1) % f.length];
    const qa = q.a > p.a ? q.a : q.a + 360;
    const n = (deg) => [Math.cos(deg * DEG), Math.sin(deg * DEG)];
    const [a1, b1] = n(p.a);
    const [a2, b2] = n(q.a);
    const det = a1 * b2 - a2 * b1;
    const x = (p.d * b2 - q.d * b1) / det;
    const z = (a1 * q.d - a2 * p.d) / det;
    const mid = (p.a + qa) / 2;
    const m = n(mid);
    out.push(p, { a: ((mid + 540) % 360) - 180, d: m[0] * x + m[1] * z - cut });
  });
  return out;
}

/* ------------------------------------------------------------------ dispersion */

// Dense flint glass SF11, Sellmeier coefficients from the public SCHOTT catalogue. Wavelength in µm.
const SELL_B = [1.73848403, 0.311168974, 1.17490871];
const SELL_C = [0.0136068604, 0.0615960463, 121.922711];
export const indexSF11 = (um) => {
  const x = um * um;
  return Math.sqrt(1 + SELL_B.reduce((s, b, i) => s + (b * x) / (x - SELL_C[i]), 0));
};

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function refract(d, n, eta) {
  const c = -dot(d, n);
  const k = 1 - eta * eta * (1 - c * c);
  if (k < 0) return null;
  const s = eta * c - Math.sqrt(k);
  return d.map((v, i) => eta * v + s * n[i]);
}

/** CIE 1931 colour matching, multi-lobe fit by Wyman, Sloan and Shirley (2013). nm in, linear sRGB out. */
function spectralRgb(nm) {
  const g = (x, m, a, b) => Math.exp(-0.5 * ((x - m) * (x < m ? a : b)) ** 2);
  const X = 1.056 * g(nm, 599.8, 0.0264, 0.0323) + 0.362 * g(nm, 442, 0.0624, 0.0374) - 0.065 * g(nm, 501.1, 0.049, 0.0382);
  const Y = 0.821 * g(nm, 568.8, 0.0213, 0.0247) + 0.286 * g(nm, 530.9, 0.0613, 0.0322);
  const Z = 1.217 * g(nm, 437, 0.0845, 0.0278) + 0.681 * g(nm, 459, 0.0385, 0.0725);
  return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
}

const LAM0 = 418;
const LAM1 = 690;
const LAMS = 256;

const BANDS = [
  [418, 0.12, 0.02, 0.3], [434, 0.26, 0.05, 0.78], [450, 0.14, 0.08, 1.0], [466, 0.02, 0.2, 1.0], [482, 0.0, 0.46, 0.95],
  [496, 0.0, 0.68, 0.62], [512, 0.01, 0.76, 0.2], [532, 0.12, 0.8, 0.03], [552, 0.46, 0.82, 0.01], [570, 0.9, 0.74, 0.0],
  [584, 1.0, 0.5, 0.0], [600, 1.0, 0.26, 0.0], [620, 0.98, 0.08, 0.01], [645, 0.8, 0.015, 0.012], [668, 0.42, 0.005, 0.008], [690, 0.1, 0.0, 0.0],
];
function bandColour(nm) {
  const i = Math.max(1, BANDS.findIndex((b) => b[0] >= nm));
  const [a, b] = [BANDS[i - 1], BANDS[i]];
  const t = Math.min(1, Math.max(0, (nm - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
}

/**
 * One row per wavelength: its colour on the floor, its direction inside the glass, its direction
 * after leaving it. The light is parallel and the faces are flat, so each wavelength has exactly one.
 */
function spectrumTable(sc) {
  const n1 = plan(face(sc, "enter").a);
  const n2 = plan(face(sc, "exit").a);
  const d0 = sunDir(sc);
  const rows = [];
  for (let i = 0; i < LAMS; i += 1) {
    const nm = LAM0 + ((i + 0.5) / LAMS) * (LAM1 - LAM0);
    const n = indexSF11(nm / 1000);
    const d1 = refract(d0, n1, 1 / n);
    const d2 = d1 && refract(d1, n2.map((v) => -v), n);
    if (!d2) throw new Error(`total internal reflection at ${nm.toFixed(0)} nm, change the glass angles`);
    rows.push({ nm, d1, d2, az: Math.atan2(d2[2], d2[0]) });
  }
  // The angles are the physics. The colours are the spectral ones brought inside what a screen or a press can hold.
  rows.forEach((r, i) => {
    const a = rows[Math.max(0, i - 1)].az;
    const b = rows[Math.min(LAMS - 1, i + 1)].az;
    const density = Math.abs(b - a) / (i === 0 || i === LAMS - 1 ? 1 : 2); // radians per step, so every band is equally strong
    r.rgb = bandColour(r.nm).map((v) => v * density * 1000);
  });
  const mean = [0, 1, 2].map((k) => rows.reduce((s, r) => s + spectralWhite(r.nm)[k], 0) / LAMS);
  const data = new Float32Array(LAMS * 4 * 4);
  rows.forEach((r, i) => {
    data.set([...r.rgb, indexSF11(r.nm / 1000)], i * 4);
    data.set([r.d2[0], r.d2[1], r.d2[2], 0], (LAMS + i) * 4);
    data.set([r.d1[0], r.d1[1], r.d1[2], 0], (LAMS * 2 + i) * 4);
    data.set([...spectralWhite(r.nm).map((v, k) => v / mean[k]), 0], (LAMS * 3 + i) * 4);
  });
  const az = rows.map((r) => r.az);
  return { data, azMin: Math.min(...az), azMax: Math.max(...az), rows };
}
// Weights for looking *through* the glass: they average to pure white over the whole range.
const spectralWhite = (nm) => spectralRgb(nm).map((v) => Math.max(v, 0));

const face = (sc, name) => sc.glass.faces.find((q) => q.name === name);
const plan = (a) => [Math.cos(a * DEG), 0, Math.sin(a * DEG)];
const sunDir = (sc) => [
  Math.cos(sc.sun.el * DEG) * Math.cos(sc.sun.az * DEG),
  -Math.sin(sc.sun.el * DEG),
  Math.cos(sc.sun.el * DEG) * Math.sin(sc.sun.az * DEG),
];

/** Plan corners of the glass, in order, by intersecting neighbouring faces. */
export function glassCorners(sc) {
  const f = [...sc.glass.faces].sort((p, q) => p.a - q.a);
  return f.map((p, i) => {
    const q = f[(i + 1) % f.length];
    const [a1, b1] = [Math.cos(p.a * DEG), Math.sin(p.a * DEG)];
    const [a2, b2] = [Math.cos(q.a * DEG), Math.sin(q.a * DEG)];
    const det = a1 * b2 - a2 * b1;
    return { x: (p.d * b2 - q.d * b1) / det, z: (a1 * q.d - a2 * p.d) / det, faces: [p.a, q.a] };
  });
}

/** Where the colours leave the glass, and the first and last direction they take across the floor. */
export function fanInPlan(sc, table) {
  const n1 = plan(face(sc, "enter").a);
  const n2 = plan(face(sc, "exit").a);
  const s = sc.sun.through;
  const mid = table.rows[Math.floor(LAMS / 2)];
  const d0 = sunDir(sc);
  const t0 = (face(sc, "enter").d - (n1[0] * s.x + n1[2] * s.z)) / (n1[0] * d0[0] + n1[2] * d0[2]);
  const p = [s.x + d0[0] * t0, s.z + d0[2] * t0];
  const t1 = (face(sc, "exit").d - (n2[0] * p[0] + n2[2] * p[1])) / (n2[0] * mid.d1[0] + n2[2] * mid.d1[2]);
  const dir = (a) => [Math.cos(a), Math.sin(a)];
  return { out: [p[0] + mid.d1[0] * t1, p[1] + mid.d1[2] * t1], min: dir(table.azMin), max: dir(table.azMax) };
}

/* ------------------------------------------------------------------ letters as a distance field */

// Outlines of S, T and L from Anton (SIL Open Font License), in font units: cap height 1760.
const OUTLINE = {
  S: { x0: 42, x1: 906, d: "M496 16Q255 16 148.5 -104Q42 -224 42 -486L42 -658L390 -658L390 -438Q390 -377 408.5 -342.5Q427 -308 473 -308Q521 -308 539.5 -336Q558 -364 558 -428Q558 -509 542 -563.5Q526 -618 486.5 -667.5Q447 -717 377 -783L219 -933Q42 -1100 42 -1315Q42 -1540 146.5 -1658Q251 -1776 449 -1776Q691 -1776 792.5 -1647Q894 -1518 894 -1255L536 -1255L536 -1376Q536 -1412 515.5 -1432Q495 -1452 460 -1452Q418 -1452 398.5 -1428.5Q379 -1405 379 -1368Q379 -1331 399 -1288Q419 -1245 478 -1189L681 -994Q742 -936 793 -871.5Q844 -807 875 -721.5Q906 -636 906 -513Q906 -265 814.5 -124.5Q723 16 496 16Z" },
  T: { x0: 20, x1: 790, d: "M229 0L229 -1422L20 -1422L20 -1760L790 -1760L790 -1422L581 -1422L581 0Z" },
  L: { x0: 78, x1: 792, d: "M78 0L78 -1760L430 -1760L430 -300L792 -300L792 0Z" },
};
const CAP = 1760;

/**
 * Letters are placed in the picture plane (z = 0) so they line up with the glass as a line of type,
 * then projected back on to the wall, where they are really cut.
 */
export function letterSdf(sc, letters) {
  const { eye } = sc.view;
  const k = (eye.z - sc.wallZ) / eye.z;
  const toWall = (x, y) => [eye.x + (x - eye.x) * k, eye.y + (y - eye.y) * k];
  const pad = 0.4;
  const [x0, y0] = toWall(Math.min(...letters.map((l) => l.x)), letters[0].y0);
  const [x1, y1] = toWall(Math.max(...letters.map((l) => l.x + l.w)), letters[0].y1);
  const area = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  const W = 1536;
  const H = Math.round((W * area.h) / area.w);
  const px = W / area.w;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d", { willReadFrequently: true });
  for (const l of letters) {
    const o = OUTLINE[l.ch];
    const [lx, ly] = toWall(l.x, l.y0);
    const [rx, ry] = toWall(l.x + l.w, l.y1);
    g.save();
    g.translate((lx - area.x) * px, H - (ly - area.y) * px);
    g.scale(((rx - lx) * px) / (o.x1 - o.x0), ((ry - ly) * px) / CAP);
    g.translate(-o.x0, 0);
    g.fill(new Path2D(o.d));
    g.restore();
  }
  const src = g.getImageData(0, 0, W, H).data;
  const INF = 1e12;
  const out = new Float64Array(W * H);
  const inn = new Float64Array(W * H);
  for (let i = 0; i < W * H; i += 1) {
    const a = src[i * 4 + 3] / 255;
    out[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, 0.5 - a) ** 2;
    inn[i] = a >= 1 ? INF : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  edt(out, W, H);
  edt(inn, W, H);
  const sdf = new Float32Array(W * H);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = y * W + x;
      sdf[(H - 1 - y) * W + x] = (Math.sqrt(out[i]) - Math.sqrt(inn[i])) / px; // metres, negative inside a letter
    }
  }
  return { sdf, W, H, area };
}

function edt(grid, W, H) {
  const n = Math.max(W, H);
  const f = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  const pass = (offset, stride, len) => {
    for (let q = 0; q < len; q += 1) f[q] = grid[offset + q * stride];
    let k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let q = 1; q < len; q += 1) {
      let s;
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k += 1;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < len; q += 1) {
      while (z[k + 1] < q) k += 1;
      const r = v[k];
      grid[offset + q * stride] = f[r] + (q - r) * (q - r);
    }
  };
  for (let x = 0; x < W; x += 1) pass(x, W, H);
  for (let y = 0; y < H; y += 1) pass(y * W, 1, W);
}

/* ------------------------------------------------------------------ concrete, as a tiling texture */

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** R broad cloudiness · G mid mottling · B fine sand · A air-bubble pits (0.5 = flat, dark top lip, light bottom lip) */
function concreteTexture(N = 1024) {
  const field = (seed, octaves) => {
    const out = new Float32Array(N * N);
    let total = 0;
    for (const [cells, amp] of octaves) {
      const r = rng(seed + cells * 7919);
      const lat = Float32Array.from({ length: cells * cells }, () => r());
      total += amp;
      const step = cells / N;
      for (let y = 0; y < N; y += 1) {
        const fy = y * step;
        const iy = Math.floor(fy);
        let ty = fy - iy;
        ty = ty * ty * (3 - 2 * ty);
        const r0 = (iy % cells) * cells;
        const r1 = ((iy + 1) % cells) * cells;
        for (let x = 0; x < N; x += 1) {
          const fx = x * step;
          const ix = Math.floor(fx);
          let tx = fx - ix;
          tx = tx * tx * (3 - 2 * tx);
          const x0 = ix % cells;
          const x1 = (ix + 1) % cells;
          const a = lat[r0 + x0] + (lat[r0 + x1] - lat[r0 + x0]) * tx;
          const b = lat[r1 + x0] + (lat[r1 + x1] - lat[r1 + x0]) * tx;
          out[y * N + x] += (a + (b - a) * ty) * amp;
        }
      }
    }
    for (let i = 0; i < out.length; i += 1) out[i] /= total;
    return out;
  };
  const broad = field(11, [[4, 1], [9, 0.7], [19, 0.45], [41, 0.25]]);
  const mid = field(23, [[24, 0.6], [53, 0.8], [111, 0.8], [223, 0.5]]);
  const sand = field(37, [[256, 0.7], [512, 1]]);
  const pits = new Float32Array(N * N);
  const r = rng(97);
  for (let i = 0; i < 620; i += 1) {
    const big = r() < 0.09;
    const rad = big ? 2.6 + r() * 3.4 : 0.9 + r() * r() * 2.2;
    const cx = r() * N;
    const cy = r() * N;
    const sq = 0.72 + r() * 0.5;
    const R = Math.ceil(rad + 2);
    for (let dy = -R; dy <= R; dy += 1) {
      for (let dx = -R; dx <= R; dx += 1) {
        const d = Math.hypot(dx * sq, dy) / rad;
        if (d > 1.25) continue;
        const fall = Math.min(1, Math.max(0, (1.25 - d) / 0.45));
        const x = (Math.floor(cx) + dx + N) % N;
        const y = (Math.floor(cy) + dy + N) % N;
        // y grows upwards in the texture, light comes from above: the upper lip is in shade.
        const v = fall * (-0.62 - 0.55 * (dy / rad));
        if (Math.abs(v) > Math.abs(pits[y * N + x])) pits[y * N + x] = v;
      }
    }
  }
  const data = new Uint8Array(N * N * 4);
  const u8 = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let i = 0; i < N * N; i += 1) {
    data[i * 4] = u8(broad[i]);
    data[i * 4 + 1] = u8(mid[i]);
    data[i * 4 + 2] = u8(sand[i]);
    data[i * 4 + 3] = u8(0.5 + pits[i] * 0.4);
  }
  return data;
}

/* ------------------------------------------------------------------ shaders */

const f = (n) => {
  const s = Number(n).toFixed(6);
  return s.includes(".") ? s : `${s}.0`;
};
const v3 = (v) => `vec3(${f(v.x)},${f(v.y)},${f(v.z)})`;
const rgb = (c) => `vec3(${c.map(f).join(",")})`;

/** Scene, camera and ray tests, written out as constants so the software renderer can fold them. */
function commonGlsl(sc, area) {
  const boxes = Object.values(sc.boxes).map((o) => ({
    c: o.min.clone().add(o.max).multiplyScalar(0.5),
    h: o.max.clone().sub(o.min).multiplyScalar(0.5),
    id: o.id,
  }));
  const faces = sc.glass.faces.map((q) => ({ x: Math.cos(q.a * DEG), z: Math.sin(q.a * DEG), d: q.d }));
  const { left, width, bottom, eye } = sc.view;
  return /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
#define FAR 1e6
const vec4 VW=vec4(${f(left)},${f(bottom)},${f(width)},${f((width * sc.aspect[1]) / sc.aspect[0])}); const vec3 EYE=${v3(eye)};
const float ZW=${f(sc.wallZ)}, DR=${f(sc.recess)}, GY0=${f(sc.glass.y0)}, GY1=${f(sc.glass.y1)};
const float CEIL=${f(sc.slot.y)}; const vec3 BC=${v3(sc.ball.c)}; const float BR=${f(sc.ball.r)};
uniform sampler2D uSdf;
vec3 camRay(vec2 uv){ return normalize(vec3(VW.xy+uv*VW.zw,0.)-EYE); }
vec2 screen(vec3 p){ float k=EYE.z/(EYE.z-p.z); return (EYE.xy+(p.xy-EYE.xy)*k-VW.xy)/VW.zw; }

// ---- letters cut into the wall
const vec4 SA=vec4(${f(area.x)},${f(area.y)},${f(1 / area.w)},${f(1 / area.h)});
float sdf(vec2 p){ vec2 u=(p-SA.xy)*SA.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return .4; return textureLod(uSdf,u,0.).r; }
vec2 sdfGrad(vec2 p){ const float e=.008; return normalize(vec2(sdf(p+vec2(e,0))-sdf(p-vec2(e,0)),sdf(p+vec2(0,e))-sdf(p-vec2(0,e)))+1e-6); }

// March inside a letter. Returns the distance to its side wall or back, -1 when the ray leaves through the opening.
float recess(vec3 p, vec3 d, float t0, out bool side){
  float sl=1./max(length(d.xy),1e-4), t=t0; side=false;
  float lim=d.z<0.?(ZW-DR-p.z)/d.z:(d.z>0.?(ZW-p.z)/d.z:FAR);
  for(int i=0;i<12;i++){ float s=-sdf(p.xy+d.xy*t); if(s<.002){ side=true; return t; } t+=s*sl*.98; if(t>=lim) break; }
  return d.z<0.?lim:-1.;
}

#define BOX(C,H,ID) { vec3 m=((C)-ro)*ird,k=abs(ird)*(H); vec3 a=m-k,b=m+k; float tn=max(max(a.x,a.y),a.z),tf=min(min(b.x,b.y),b.z); if(tn<tf&&tn>1e-4&&tn<t){t=tn;id=ID;n=-sign(rd)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);} }
#define OBOX(C,H) { vec3 m=((C)-ro)*ird,k=abs(ird)*(H); vec3 a=m-k,b=m+k; float tn=max(max(a.x,a.y),a.z),tf=min(min(b.x,b.y),b.z); hit=hit||(tn<tf&&tf>1e-4&&tn<tm); }

// Nearest solid thing. id: 1 floor 2 wall 3 letter back 4 letter side 5 lower slab 6 upper slab 7 block 8 steel plate 9 ball
float solid(vec3 ro, vec3 rd, out int id, out vec3 n){
  vec3 ird=1./(rd+vec3(1e-9)); float t=rd.y>0.?(CEIL-ro.y)*ird.y:FAR; id=0; n=vec3(0,1,0); bool side; float from=-1.;
  if(ro.z<ZW-.0005) from=0.;
  else {
    if(rd.y<0.){ t=-ro.y*ird.y; id=1; }
    ${boxes.map((o) => `BOX(${v3(o.c)},${v3(o.h)},${o.id})`).join("\n    ")}
    { vec3 oc=ro-BC; float b=dot(oc,rd),c=dot(oc,oc)-BR*BR,h=b*b-c; if(h>0.){ float s=-b-sqrt(h); if(s>1e-4&&s<t){ t=s; id=9; n=(ro+rd*s-BC)/BR; } } }
    if(rd.z<0.){ float s=(ZW-ro.z)*ird.z; if(s<t){ if(sdf(ro.xy+rd.xy*s)<0.) from=s; else { t=s; id=2; n=vec3(0,0,1); } } }
  }
  if(from>=0.){ float r=recess(ro,rd,from,side); if(r>=0.&&r<t){ t=r; id=side?4:3; n=side?vec3(-sdfGrad(ro.xy+rd.xy*r),0.):vec3(0,0,1); } }
  return t;
}
bool blocked(vec3 ro, vec3 rd, float tm){
  vec3 ird=1./(rd+vec3(1e-9)); bool hit=false;
  ${boxes.map((o) => `OBOX(${v3(o.c)},${v3(o.h)})`).join("\n  ")}
  vec3 oc=ro-BC; float b=dot(oc,rd),c=dot(oc,oc)-BR*BR,h=b*b-c; float s=-b-sqrt(max(h,0.)); return hit||(h>0.&&s>1e-4&&s<tm);
}

// ---- glass: a convex upright prism
const vec3 GF[${faces.length}]=vec3[${faces.length}](${faces.map((q) => `vec3(${f(q.x)},${f(q.z)},${f(q.d)})`).join(",")});
bool glass(vec3 ro, vec3 rd, out float tn, out vec3 nn, out float tf, out vec3 nf){
  float iy=1./(rd.y+1e-9); float a=(GY0-ro.y)*iy,b=(GY1-ro.y)*iy; float up=sign(rd.y);
  tn=min(a,b); tf=max(a,b); nn=vec3(0,-up,0); nf=vec3(0,up,0);
  for(int i=0;i<${faces.length};i++){ vec3 g=GF[i]; float dn=g.x*rd.x+g.y*rd.z; float t=(g.z-g.x*ro.x-g.y*ro.z)/(dn+1e-9);
    if(dn<0.){ if(t>tn){tn=t;nn=vec3(g.x,0,g.y);} } else if(t<tf){tf=t;nf=vec3(g.x,0,g.y);} }
  return tf>max(tn,1e-4);
}
`;
}

/** Tone of each surface, and how it varies from place to place (1.0 on average). */
const stoneGlsl = (sc, L) => /* glsl */ `
uniform sampler2D uStone;
vec3 tone(int id){ return id==1?${rgb(L.floor)}:(id==7?${rgb(L.block)}:(id>=5?${rgb(L.slab)}:(id>=3?${rgb(L.letter)}:${rgb(L.wall)}))); }
vec4 stone(vec2 u, float lod){ return textureLod(uStone,u,lod); }
float line(float x, float w, float px){ return 1.-smoothstep(w,w+px,abs(x)); }
vec3 concrete(vec3 p, vec3 n, int id, float px){
  vec3 an=abs(n); vec2 u=(an.y>.6?p.xz:(an.x>.6?p.zy:p.xy))+vec2(float(id)*1.37,float(id)*.71);
  float lod=max(0.,log2(px/.0024));
  vec4 a=stone(u*.4,lod), b=stone(u.yx*vec2(-.171,.143)+.37,max(0.,lod-1.2)), c=stone(u*vec2(.97,1.03)+vec2(.13,.61),lod+1.);
  float v=1.+(a.r-.5)*.42+(b.r-.5)*.5+(a.g-.5)*.26+(c.g-.5)*.2+(a.b-.5)*.16;
  float pit=(a.a-.5)+(id==1?0.:.7*(c.a-.5));
  if(id==2||id==3){
    // formwork: panels, joints and tie holes, set out like a cast wall
    vec2 P=vec2(${f(sc.formwork.w)},${f(sc.formwork.h)}); vec2 q=p.xy-vec2(${f(sc.formwork.x)},${f(sc.formwork.y)}); vec2 cell=floor(q/P); vec2 r=q-(cell+.5)*P;
    float h=fract(sin(dot(cell,vec2(12.99,78.23)))*43758.5);
    v*=1.+(h-.5)*.12;
    if(id==2){
      float j=max(line(abs(r.x)-P.x*.5,.0022,px),line(abs(r.y)-P.y*.5,.0022,px));
      v*=1.-j*.5; v*=1.+line(r.y+P.y*.5-.007,.003,px)*.1;
      vec2 tq=vec2(abs(r.x)-P.x*.27,(abs(r.y)-P.y*.34)*sign(r.y)); float td=length(tq);
      float hole=1.-smoothstep(.021,.021+px,td);
      v*=1.-hole*(.62+.3*smoothstep(-.018,.018,tq.y)); v*=1.+.2*(1.-smoothstep(.0,.006+px,abs(td-.025)))*step(tq.y,0.);
      float run=stone(vec2(p.x*.9,p.y*.035+.2),lod).g; v*=1.-.16*smoothstep(.55,.72,run)*smoothstep(P.y*.5,-P.y*.4,r.y);
    }
  } else if(id==1){
    v=1.+(v-1.)*.62+(stone(u*vec2(.09,.12)+.2,lod).r-.5)*.5;
  } else if(id==5||id==6||id==7){
    v=1.+(v-1.)*1.12;
    if(id==7&&an.z>.6){
      float ly=p.y+(a.r-.5)*.07; float band=ly/.36+.18; float h=fract(sin(floor(band+.5)*41.7)*917.3); v*=1.+(h-.5)*.22; v*=1.-.2*(1.-smoothstep(.0,.014,abs(fract(band)-.5)*.36));
      float salt=stone(vec2(p.x*.55+.21,p.y*.05+.43),lod).g; float top=4.38-p.y; v*=1.+.55*smoothstep(.54,.74,salt)*smoothstep(1.05,.05,top); // pale salts washed down from the top edge
      float seam=min(abs(p.x-.37),abs(p.x+1.21)); v*=1.-.42*line(seam,.0018,px);
    }
  }
  v*=1.+pit*.95;
  return max(vec3(v),vec3(.12))*mix(vec3(1.02,1.,.975),vec3(.975,1.,1.03),clamp(b.r*1.6-.3,0.,1.));
}`;

/** Light sources: the slot in the ceiling, the sheet of sun, and the dark room behind the viewer. */
function lightGlsl(sc, cfg) {
  const L = cfg.light;
  const d0 = sunDir(sc);
  const ns = [-Math.sin(sc.sun.az * DEG), Math.cos(sc.sun.az * DEG)];
  const corners = glassCorners(sc);
  const span = ({ a }) => {
    const t = [-Math.sin(a * DEG), Math.cos(a * DEG)];
    const s = corners.filter((c) => c.faces.includes(a)).map((c) => c.x * t[0] + c.z * t[1]);
    return { t, lo: Math.min(...s), hi: Math.max(...s) };
  };
  const inn = span(face(sc, "enter"));
  const ex = span(face(sc, "exit"));
  const n1 = plan(face(sc, "enter").a);
  const n2 = plan(face(sc, "exit").a);
  return /* glsl */ `
uniform int uPass; uniform float uPasses; uniform sampler2D uSpec;
// low-discrepancy numbers: one random offset per pixel, stepped by the golden ratio each pass
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 rnd(int dim){ uvec3 h=pcg(uvec3(gl_FragCoord.xy,uint(dim)*7u+3u)); return fract(vec3(h)*(1./4294967296.)+vec3(.8191725134,.6710436067,.5497004779)*float(uPass)); }
vec2 tent(vec2 u){ return vec2(u.x<.5?sqrt(2.*u.x)-1.:1.-sqrt(2.-2.*u.x),u.y<.5?sqrt(2.*u.y)-1.:1.-sqrt(2.-2.*u.y)); }

const vec3 SKY=${rgb(L.sky)}, AMB=${rgb(L.ambient)};
const vec4 SLOT=vec4(${f(sc.slot.x0)},${f(sc.slot.x1)},${f(sc.slot.z0)},${f(sc.slot.z1)}); const float SY=${f(sc.slot.y)};
const vec3 D0=${rgb(d0)}, N1=${rgb(n1)}, N2=${rgb(n2)}, S0=${v3(sc.sun.through)};
const vec2 NS=vec2(${ns.map(f).join(",")}), T1=vec2(${inn.t.map(f).join(",")}), T2=vec2(${ex.t.map(f).join(",")}), R1=vec2(${f(inn.lo)},${f(inn.hi)}), R2=vec2(${f(ex.lo)},${f(ex.hi)});
const vec2 OUT=vec2(${cfg.fan.out.map(f).join(",")}), W0=vec2(${cfg.fan.max.map(f).join(",")}), W1=vec2(${cfg.fan.min.map(f).join(",")}); // where the colours leave, and the two edges of the fan
const float SW=${f(sc.sun.width / 2)}, P1=${f(face(sc, "enter").d)}, P2=${f(face(sc, "exit").d)};

vec3 room(vec3 ro, vec3 rd, bool mirror){
  vec3 c=mix(${rgb(L.roomDark)},${rgb(L.roomFront)},smoothstep(-.3,.8,rd.z))*(1.15-.95*smoothstep(.05,.75,rd.y));
  if(mirror){
    if(rd.y>0.){ vec3 q=ro+rd*((SY-ro.y)/rd.y); if(q.x>SLOT.x&&q.x<SLOT.y&&q.z>SLOT.z&&q.z<SLOT.w) return SKY*.55; }
    if(rd.z>0.){ vec2 q=rd.xy/rd.z; c+=${rgb(L.window)}*smoothstep(.03,.0,abs(q.x+.62)-.1)*smoothstep(.04,.0,abs(q.y-.16)-.34)+${rgb(L.band)}*smoothstep(.05,.0,abs(q.y-.2)-.055); }
  }
  return c;
}
vec3 skylight(vec3 p, vec3 n, vec2 u){
  vec3 d=vec3(mix(SLOT.x,SLOT.y,u.x),SY,mix(SLOT.z,SLOT.w,u.y))-p; float r2=dot(d,d),r=sqrt(r2); d/=r;
  float c=dot(n,d); if(c<=0.||d.y<=0.) return vec3(0);
  if(p.z<ZW){ bool s; if(recess(p,d,0.,s)>=0.) return vec3(0); }
  if(blocked(p,d,r)) return vec3(0);
  float tn,tf; vec3 a,b; float g=glass(p,d,tn,a,tf,b)&&tn<r?.62:1.;
  return SKY*(g*c*d.y*(SLOT.y-SLOT.x)*(SLOT.w-SLOT.z)/(max(r2,.35)*3.14159265));
}
// The sheet of sun: white where it arrives, one direction per wavelength once it has been through the glass.
vec3 sunlight(vec3 p, vec3 n, vec3 u, bool bands){
  vec3 L=vec3(0); float c=-dot(n,D0);
  if(c>0.&&p.x<.4){
    float s=dot(p.xz-S0.xz,NS)+(u.x-.5)*.010;
    if(abs(s)<SW){ float tn,tf; vec3 a,b; if(!glass(p,-D0,tn,a,tf,b)&&!blocked(p,-D0,30.)) L+=${rgb(L.sun)}*c; }
  }
  float side=dot(N2,p)-P2;
  vec2 fan=p.xz-OUT;
  if(bands&&side>0.&&n.x+n.y+n.z>.2&&fan.x*W0.y-fan.y*W0.x>-.07&&fan.x*W1.y-fan.y*W1.x<.07){
    bool vis=false,asked=false;
    for(int i=0;i<${cfg.spectralTaps};i++){
      float l=(float(i)+u.z)/${f(cfg.spectralTaps)};
      vec3 d2=textureLod(uSpec,vec2(l,.375),0.).xyz; float cc=-dot(n,d2); if(cc<=0.) continue;
      float t=side/dot(N2,d2); vec3 q=p-d2*t; float w=dot(q.xz,T2); if(q.y<GY0||q.y>GY1||w<R2.x||w>R2.y) continue;
      vec3 d1=textureLod(uSpec,vec2(l,.625),0.).xyz; vec3 q1=q-d1*((dot(N1,q)-P1)/dot(N1,d1)); float w1=dot(q1.xz,T1);
      if(q1.y<GY0||q1.y>GY1||w1<R1.x||w1>R1.y||abs(dot(q1.xz-S0.xz,NS)+(u.x-.5)*.010)>SW) continue;
      if(!asked){ asked=true; vis=!blocked(p,-d2,t); }
      if(vis) L+=textureLod(uSpec,vec2(l,.125),0.).rgb*(cc*pow(t,${f(cfg.reach)})*${f(L.spectrum / cfg.spectralTaps)});
    }
  }
  return L;
}
`;
}

/** 1. What the camera sees at each pixel centre, glass left out: distance, id, normal. */
const guideGlsl = (sc, area) => `${commonGlsl(sc, area)}
layout(location=0) out vec4 o0; uniform vec2 uRes;
void main(){ int id; vec3 n; float t=solid(EYE,camRay(gl_FragCoord.xy/uRes),id,n); o0=vec4(t,float(id),n.xy); }`;

/** 2. Soft light: the ceiling slot as an area light, plus one gathered bounce. One sample per pass. */
const softGlsl = (sc, area, cfg) => `${commonGlsl(sc, area)}${stoneGlsl(sc, cfg.light)}${lightGlsl(sc, cfg)}
layout(location=0) out vec4 o0; uniform sampler2D uPrev,uG; uniform vec2 uRes;
void main(){
  ivec2 ip=ivec2(gl_FragCoord.xy); vec4 g=texelFetch(uG,ip,0); vec4 a=texelFetch(uPrev,ip,0); int id=int(g.y+.5);
  if(id==0||id>=8){ o0=a; return; }
  vec3 n=vec3(g.zw,sqrt(max(0.,1.-dot(g.zw,g.zw)))); vec3 p=EYE+camRay(gl_FragCoord.xy/uRes)*g.x+n*(id==4?.005:.0015);
  vec3 L=skylight(p,n,rnd(1).xy);
  vec2 u=rnd(2).xy; float r=sqrt(u.y),ph=6.2831853*u.x; vec3 tg=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0)));
  vec3 d=normalize((tg*cos(ph)+cross(n,tg)*sin(ph))*r+n*sqrt(max(0.,1.-u.y)));
  int i2; vec3 n2; float t=solid(p,d,i2,n2);
  if(i2==0) L+=room(p,d,false);
  else { vec3 q=p+d*t+n2*(i2==4?.005:.0015); vec3 u3=rnd(3); L+=(i2>=8?vec3(.45):tone(i2))*(min(skylight(q,n2,u3.xy),vec3(1.1))+min(sunlight(q,n2,rnd(4),false),vec3(${f(cfg.light.bleed)}))+AMB); }
  o0=a+vec4(min(L,vec3(8.)),1.);
}`;

/** 3. Edge-avoiding à-trous blur over the soft light. */
const cleanGlsl = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 o0; uniform sampler2D uSrc,uG; uniform int uStep; uniform float uFirst,uSigma; uniform vec2 uRes;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy),mx=ivec2(uRes)-1; vec4 c=texelFetch(uSrc,p,0),g=texelFetch(uG,p,0); float k0=uFirst>.5&&c.a>0.?1./c.a:1.; c.rgb*=k0;
  const vec3 Y=vec3(.2126,.7152,.0722); if(uFirst>.5){ float top=0.; for(int i=0;i<8;i++){ ivec2 o=i<3?ivec2(i-1,-1):(i<6?ivec2(i-4,1):ivec2(i==6?-1:1,0)); vec4 h=texelFetch(uG,clamp(p+o,ivec2(0),mx),0); if(abs(h.y-g.y)<.5) top=max(top,dot(texelFetch(uSrc,clamp(p+o,ivec2(0),mx),0).rgb,Y)*k0); } float l0=dot(c.rgb,Y); if(top>0.&&l0>top) c.rgb*=top/l0; }
  float lc=dot(c.rgb,Y); vec3 sum=c.rgb*.140625; float w=.140625;
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue;
    ivec2 q=clamp(p+ivec2(x,y)*uStep,ivec2(0),mx); vec4 h=texelFetch(uG,q,0);
    if(abs(h.y-g.y)>.5||abs(h.z-g.z)+abs(h.w-g.w)>.15||abs(h.x-g.x)>.05*float(uStep)*length(vec2(x,y))+.02) continue;
    vec3 s=texelFetch(uSrc,q,0).rgb*k0; float ls=dot(s,Y);
    float k=(x==0?.375:(abs(x)==1?.25:.0625))*(y==0?.375:(abs(y)==1?.25:.0625))*exp(-abs(ls-lc)/(uSigma*(.22*(ls+lc)+.01)));
    sum+=s*k; w+=k; }
  o0=vec4(sum/w,1.);
}`;

/** Read the finished soft light at any point the camera can see; take one quick sample anywhere else. */
const litGlsl = /* glsl */ `
uniform sampler2D uSoft,uG;
vec3 lit(vec3 p, vec3 n, int id, vec2 u){
  vec2 s=screen(p); if(s.x>0.&&s.y>0.&&s.x<1.&&s.y<1.){ vec4 g=texelFetch(uG,ivec2(s*vec2(textureSize(uG,0))),0); if(int(g.y+.5)==id&&abs(g.x-length(p-EYE))<.1) return textureLod(uSoft,s,0.).rgb; }
  return skylight(p+n*.002,n,u)+AMB*2.2;
}`;

/** 4. The floor is ground and sealed, so it gives back a broken, blurred reflection. */
const glossGlsl = (sc, area, cfg) => `${commonGlsl(sc, area)}${stoneGlsl(sc, cfg.light)}${lightGlsl(sc, cfg)}${litGlsl}
layout(location=0) out vec4 o0; uniform sampler2D uPrev; uniform vec2 uRes;
void main(){
  ivec2 ip=ivec2(gl_FragCoord.xy); vec4 g=texelFetch(uG,ip,0),a=texelFetch(uPrev,ip,0); if(int(g.y+.5)!=1){ o0=a; return; }
  vec3 rd=camRay(gl_FragCoord.xy/uRes); vec3 p=EYE+rd*g.x+vec3(0,.001,0); vec3 h=rnd(1)-.5;
  vec3 m=normalize(vec3(h.x*.06,1.,h.y*.13)); vec3 r=reflect(rd,m); r.y=abs(r.y); float F=.04+.75*pow(1.-max(0.,-dot(rd,m)),5.);
  int id; vec3 n; float t=solid(p,r,id,n); float gn,gf; vec3 ga,gb; vec3 c;
  if(glass(p,r,gn,ga,gf,gb)&&gn<t) c=vec3(.09,.10,.11);
  else if(id==0) c=room(p,r,true); else if(id>=8) c=vec3(.25); else { vec3 q=p+r*t; c=tone(id)*(lit(q,n,id,rnd(2).xy)+min(sunlight(q,n,rnd(3),false),vec3(2.))); }
  o0=a+vec4(min(c,vec3(1.5))*F*${f(cfg.light.gloss)},1.);
}`;

/** 5. Sun and spectrum on the matt surfaces, at full resolution. */
const sunGlsl = (sc, area, cfg) => `${commonGlsl(sc, area)}${lightGlsl(sc, cfg)}
layout(location=0) out vec4 o0; uniform sampler2D uPrev; uniform vec2 uRes;
void main(){
  vec4 a=texelFetch(uPrev,ivec2(gl_FragCoord.xy),0); vec3 rd=camRay((gl_FragCoord.xy+tent(rnd(0).xy)*.8)/uRes); int id; vec3 n; float t=solid(EYE,rd,id,n); vec3 L=vec3(0);
  if(id>0&&id<8) L=sunlight(EYE+rd*t+n*.0015,n,rnd(1),true);
  o0=a+vec4(L,1.);
}`;

/** 6. Glass, steel plate and ball: follow one wavelength at a time until it lands on something matt. */
const clearGlsl = (sc, area, cfg) => `${commonGlsl(sc, area)}${stoneGlsl(sc, cfg.light)}${lightGlsl(sc, cfg)}${litGlsl}
layout(location=0) out vec4 o0; uniform sampler2D uPrev; uniform vec2 uRes;
float fresnel(float ci, float eta, out float ct){ float k=1.-eta*eta*(1.-ci*ci); ct=sqrt(max(k,0.)); if(k<0.) return 1.; float a=(eta*ci-ct)/(eta*ci+ct),b=(ci-eta*ct)/(ci+eta*ct); return .5*(a*a+b*b); }
// Bounce around inside until the ray gets out. The block is convex, so once out it cannot come back in.
bool escape(inout vec3 ro, inout vec3 rd, inout vec3 thr, float ior){
  for(int k=0;k<${cfg.bounces};k++){
    float tn,tf,ct; vec3 nn,nf; if(!glass(ro,rd,tn,nn,tf,nf)) return true;
    ro+=rd*tf; thr*=exp(-${rgb(cfg.light.absorb)}*tf); float ci=dot(rd,nf); float F=fresnel(ci,ior,ct);
    if(F>.14&&rnd(20+k).x<F){ rd=reflect(rd,nf); ro-=nf*1e-4; } else { rd=normalize(rd*ior+nf*(ct-ior*ci)); ro+=nf*1e-4; return true; }
  }
  return false;
}
vec3 arrive(vec3 ro, vec3 rd, float px, bool bands){
  int id; vec3 n; float t=solid(ro,rd,id,n); vec3 veil=vec3(1);
  if(!bands){ float a,b; vec3 c,d; if(glass(ro,rd,a,c,b,d)&&a>1e-3&&a<t) veil=vec3(.60,.66,.66); } // the block, seen in the steel
  if(id==0) return veil*room(ro,rd,true);
  if(id>=8) return veil*vec3(.30,.32,.34)*(.3+.7*max(0.,n.y));
  vec3 p=ro+rd*t; return veil*tone(id)*concrete(p,n,id,px*1.5)*(lit(p,n,id,rnd(10).xy)+sunlight(p+n*.0015,n,rnd(11),bands));
}
void main(){
  vec4 a=texelFetch(uPrev,ivec2(gl_FragCoord.xy),0); vec3 j=rnd(0); vec3 rd=camRay((gl_FragCoord.xy+tent(j.xy)*.8)/uRes);
  float px=VW.z/uRes.x, lam=(float((uPass*${cfg.lambdaStep})%int(uPasses))+j.z)/uPasses;
  int id; vec3 n; float t=solid(EYE,rd,id,n); float tn,tf; vec3 nn,nf; bool g=glass(EYE,rd,tn,nn,tf,nf)&&tn<t; vec3 c=vec3(0); float cover=0.;
  if(id==8&&!g&&uPass%4!=1){ o0=a; return; } // the plate is smooth: a quarter of the passes, each counted four times
  vec3 p=EYE+rd*t, thr=vec3(1), go=rd, from=p; bool run=true;
  if(g){
    cover=1.; p=EYE+rd*tn; float ior=textureLod(uSpec,vec2(lam,.125),0.).a; float ct,ci=-dot(rd,nn); float F=fresnel(ci,1./ior,ct);
    if(uPass%4==0){ thr=vec3(F*4.); go=reflect(rd,nn); from=p+nn*1e-4; }
    else { thr=textureLod(uSpec,vec2(lam,.875),0.).rgb*((1.-F)/.75); go=normalize(rd/ior+nn*(ci/ior-ct)); from=p-nn*1e-4; run=escape(from,go,thr,ior); }
  } else if(id>=8){
    cover=id==8?4.:1.; vec3 h=rnd(2)-.5; vec3 m;
    if(id==9){ vec3 tg=normalize(cross(vec3(0,1,0),n)),bt=cross(n,tg); m=normalize(n+bt*h.x*.42+tg*h.y*.05); } // lathe marks run round the ball
    else m=normalize(n+vec3(h.y*.03,h.x*.30,0));
    go=reflect(rd,m); go=normalize(go-n*min(0.,dot(go,n))*1.6); from=p+n*1e-3; thr=mix(vec3(.60,.62,.64),vec3(1),pow(1.-max(0.,dot(-rd,m)),5.))*cover;
  }
  if(cover>0.) c=run?thr*arrive(from,go,px,g):thr*vec3(.05,.055,.06);
  o0=a+vec4(min(c,vec3(cover*6.)),cover);
}`;

const copyGlsl = `precision highp float; precision highp sampler2D; layout(location=0) out vec4 o0; uniform sampler2D uSrc; uniform float uGain; void main(){ o0=texelFetch(uSrc,ivec2(gl_FragCoord.xy),0)*uGain; }`;

/** 6b. Glass again: keep the drawing (lightness), smooth the speckle in its colour. */
const calmGlsl = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 o0; uniform sampler2D uSrc; uniform int uStep; uniform float uFirst; uniform vec2 uRes;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy),mx=ivec2(uRes)-1; vec4 c=texelFetch(uSrc,p,0)*uFirst; const vec3 Y=vec3(.2126,.7152,.0722);
  if(c.a<.98){ o0=c; return; }
  float lc=dot(c.rgb,Y)+1e-4; vec3 hue=c.rgb/lc*.14; float w=.14,l=lc*.14,wl=.14;
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; vec4 s=texelFetch(uSrc,clamp(p+ivec2(x,y)*uStep,ivec2(0),mx),0)*uFirst; if(s.a<.98) continue;
    float ls=dot(s.rgb,Y)+1e-4; float k=(x==0?.375:(abs(x)==1?.25:.0625))*(y==0?.375:(abs(y)==1?.25:.0625)); float d=abs(ls-lc)/(ls+lc);
    float a=k*exp(-d*7.); hue+=s.rgb/ls*a; w+=a; float b=k*exp(-d*22.); l+=ls*b; wl+=b; }
  o0=vec4(hue/w*(l/wl),c.a);
}`;

/** 6c. The steel edge was brushed along its length, so its light runs sideways in streaks. */
const brushGlsl = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 o0; uniform sampler2D uSrc; uniform vec2 uRes;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(uSrc,p,0); vec4 s=vec4(0); float w=0.;
  for(int x=-24;x<=24;x++){ vec4 q=texelFetch(uSrc,ivec2(clamp(p.x+x,0,int(uRes.x)-1),p.y),0); float k=exp(-float(x*x)/220.); s+=q*k; w+=k; }
  float row=fract(sin(float(p.y)*12.9898)*43758.5453); o0=s.a>0.?vec4(s.rgb/s.a*(.86+.28*row),1.)*c.a:c; }`;

/** 7. The print: soft light upsampled along the true edges, times concrete, plus sun, glass and steel. */
const printGlsl = (sc, area, cfg) => `${commonGlsl(sc, area)}${stoneGlsl(sc, cfg.light)}
layout(location=0) out vec4 o0; uniform sampler2D uSoft,uG,uGloss,uSun,uClear; uniform vec2 uOut; uniform float uSunPasses;
void at(vec2 uv, float t, int id, vec3 n, out vec3 E, out vec3 S){
  ivec2 sz=textureSize(uG,0); vec2 q=uv*vec2(sz)-.5; ivec2 b=ivec2(floor(q)); vec2 fr=q-vec2(b); E=vec3(0); S=vec3(0); float w=0.;
  for(int ring=0;ring<2;ring++){
    for(int y=-ring;y<2+ring;y++) for(int x=-ring;x<2+ring;x++){
      ivec2 c=clamp(b+ivec2(x,y),ivec2(0),sz-1); vec4 g=texelFetch(uG,c,0); if(int(g.y+.5)!=id||abs(g.z-n.x)+abs(g.w-n.y)>.3||abs(g.x-t)>.3) continue;
      vec2 d=abs(vec2(x,y)-fr); float k=ring==0?max(0.,1.-d.x)*max(0.,1.-d.y)+1e-4:exp(-dot(d,d)); E+=texelFetch(uSoft,c,0).rgb*k; S+=texelFetch(uGloss,c,0).rgb*k; w+=k; }
    if(w>1e-3) break;
  }
  if(w>0.){ E/=w; S/=w; } else E=textureLod(uSoft,uv,0.).rgb;
}
// Cast edges are never sharp: a worn arris that catches the light from above and loses it below.
float arris(vec3 p, vec3 n, int id, float px){
  float e=1.;
  ${Object.values(sc.boxes)
    .filter((o) => o.id !== 8)
    .map(
      (o) =>
        `if(id==${o.id}&&n.z>.5){ float chip=stone(vec2(p.x*.9,.3+float(id)*.1),0.).g; float r=.008+.012*smoothstep(.5,.8,chip); e+=1.5*(1.-smoothstep(0.,r+px,${f(o.max.y)}-p.y))-.45*(1.-smoothstep(0.,r+px,p.y-${f(o.min.y)})); }`
    )
    .join("\n  ")}
  if(id==2){ float d=sdf(p.xy); if(d<.012){ vec2 g=sdfGrad(p.xy); e+=(1.-d/.012)*(-g.y)*.55; } }
  return e;
}
vec3 curve(vec3 x){ x*=${f(cfg.exposure)}; const float a=2.35,b=.02,c=2.25,d=.62,e=.10; return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.,1.); }
void main(){
  vec2 uv=gl_FragCoord.xy/uOut; float px=VW.z/uOut.x; vec4 cl=textureLod(uClear,uv,0.); vec3 sun=textureLod(uSun,uv,0.).rgb/uSunPasses; vec3 k=vec3(0);
  float taps=1.;
  if(cl.a<.999){
    ivec2 sz=textureSize(uG,0), q=ivec2(uv*vec2(sz)); vec4 g0=texelFetch(uG,q,0); bool edge=false;
    for(int i=0;i<8;i++){ ivec2 o=i<3?ivec2(i-1,-1):(i<6?ivec2(i-4,1):ivec2(i==6?-1:1,0)); vec4 g1=texelFetch(uG,clamp(q+o,ivec2(0),sz-1),0); if(abs(g1.y-g0.y)>.5||abs(g1.z-g0.z)+abs(g1.w-g0.w)>.2) edge=true; }
    int m=edge?${cfg.detailTaps}:1; taps=float(m);
    for(int i=0;i<m;i++){ vec2 o=m==1?vec2(0.):vec2(i<2?-.27:.27,(i&1)==0?-.27:.27); vec2 u=(gl_FragCoord.xy+o)/uOut;
      vec3 rd=camRay(u); int id; vec3 n; float t=solid(EYE,rd,id,n); if(id==0||id>=8) continue; vec3 p=EYE+rd*t; vec3 E,S; at(u,t,id,n,E,S);
      k+=tone(id)*concrete(p,n,id,px*max(1.,t/EYE.z)/max(.3,sqrt(abs(dot(n,rd)))))*(E*arris(p,n,id,px)+sun)+S; }
  }
  vec3 c=k/taps*(1.-cl.a)+cl.rgb;
  vec2 v=uv-vec2(.5,.55); c*=1.-${f(cfg.vignette)}*smoothstep(.2,.8,length(v*vec2(.9,1.)));
  c=curve(c); c=mix(c,c*vec3(.955,.995,1.045),1.-smoothstep(0.,.5,dot(c,vec3(.3333)))); c=pow(c,vec3(1./2.2));
  uint h=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+89u; h=(h^61u)^(h>>16u); h*=9u; h^=h>>4u; h*=0x27d4eb2du; h^=h>>15u;
  o0=vec4(c+(float(h)*(1./4294967296.)-.5)*${f(cfg.grain)},1.);
}`;

/* ------------------------------------------------------------------ running it */

/** Where a point in the room lands on the board, in percent from the top left. */
export function toBoard(sc, p) {
  const { left, width, bottom, eye } = sc.view;
  const height = (width * sc.aspect[1]) / sc.aspect[0];
  const k = eye.z / (eye.z - p.z);
  return [((eye.x + (p.x - eye.x) * k - left) / width) * 100, (1 - (eye.y + (p.y - eye.y) * k - bottom) / height) * 100];
}

/**
 * @param {object} o
 * @param {HTMLCanvasElement} o.canvas   2D canvas the finished picture is copied to
 * @param {[number, number]} o.size      output pixels
 * @param {[number, number]} o.soft      resolution of the soft light
 * @param {[number, number]} o.crisp     resolution of sun, glass and steel
 * @param {{soft:number,gloss:number,sun:number,clear:number}} o.passes
 * @returns the four stages to call in order: soft, sun, glass, print
 */
export function renderStill({ canvas, scene: sc, letters, size, soft, crisp, passes, light, extra = {} }) {
  const t0 = performance.now();
  const log = { errors: [] };
  const mark = (name) => {
    log[name] = (performance.now() - t0) / 1000;
  };
  const cfg = { exposure: 1.32, vignette: 0.24, grain: 0.02, detailTaps: 4, spectralTaps: 8, reach: 0.6, bounces: 7, sigma: 1.2, light, ...extra };
  // Visit the wavelengths out of order, so any part of the sum is already close to white.
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  cfg.lambdaStep = Math.max(1, Math.round(passes.clear * 0.381966));
  while (gcd(cfg.lambdaStep, passes.clear) !== 1) cfg.lambdaStep += 1;

  const table = spectrumTable(sc);
  cfg.fan = fanInPlan(sc, table);

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, depth: false, stencil: false });
  renderer.debug.onShaderError = (gl, program, vs, fs) => log.errors.push(`${gl.getError()} ${gl.isContextLost() ? "context lost" : ""} ${gl.getShaderInfoLog(fs)} ${gl.getProgramInfoLog(program)}`.slice(0, 900));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;

  const dataTexture = (data, w, h, format, type, filter) => {
    const t = new THREE.DataTexture(data, w, h, format, type);
    t.minFilter = t.magFilter = filter;
    t.needsUpdate = true;
    return t;
  };
  const field = letterSdf(sc, letters);
  const sdfTex = dataTexture(field.sdf, field.W, field.H, THREE.RedFormat, THREE.FloatType, THREE.LinearFilter);
  const stoneTex = dataTexture(concreteTexture(), 1024, 1024, THREE.RGBAFormat, THREE.UnsignedByteType, THREE.LinearFilter);
  stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping;
  stoneTex.minFilter = THREE.LinearMipmapNearestFilter;
  stoneTex.generateMipmaps = true;
  const specTex = dataTexture(table.data, LAMS, 4, THREE.RGBAFormat, THREE.FloatType, THREE.LinearFilter);
  mark("textures");

  const target = ([w, h], type = THREE.FloatType) => {
    const t = new THREE.WebGLRenderTarget(w, h, { type, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    renderer.setRenderTarget(t);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    return t;
  };
  const quad = new THREE.BufferGeometry();
  quad.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const material = (fragmentShader, uniforms) =>
    new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: "in vec3 position; void main(){ gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader,
      uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
  const sheet = new THREE.Mesh(quad);
  sheet.frustumCulled = false;
  const stage = new THREE.Scene();
  stage.add(sheet);
  const cam = new THREE.Camera();
  const probe = { [THREE.FloatType]: new Float32Array(4), [THREE.UnsignedByteType]: new Uint8Array(4) };
  const draw = (mat, to, areas = [null]) => {
    sheet.material = mat;
    for (const r of areas) {
      to.scissorTest = Boolean(r);
      if (r) to.scissor.set(r[0], r[1], r[2], r[3]);
      renderer.setRenderTarget(to);
      renderer.render(stage, cam);
      renderer.readRenderTargetPixels(to, 0, 0, 1, 1, probe[to.texture.type]); // wait for the software renderer
    }
    to.scissorTest = false;
  };
  const v2 = ([x, y]) => new THREE.Vector2(x, y);
  /** Add up n passes, swapping two targets. */
  const accumulate = (mat, res, n, areas) => {
    let a = target(res);
    let b = target(res);
    for (let i = 0; i < n; i += 1) {
      mat.uniforms.uPass.value = i;
      mat.uniforms.uPrev.value = a.texture;
      draw(mat, b, typeof areas === "function" ? areas(i) : areas);
      [a, b] = [b, a];
    }
    b.dispose();
    return a.texture;
  };
  const clean = (source, res, guide, first, steps, sigma) => {
    const mat = material(cleanGlsl, { uSrc: source, uG: guide, uStep: 1, uFirst: first, uSigma: sigma, uRes: v2(res) });
    let a = target(res);
    let b = target(res);
    steps.forEach((s, i) => {
      mat.uniforms.uStep.value = s;
      mat.uniforms.uFirst.value = i ? 0 : first;
      mat.uniforms.uSigma.value = sigma / (1 + i * 0.5);
      draw(mat, a);
      mat.uniforms.uSrc.value = a.texture;
      [a, b] = [b, a];
    });
    return b.texture;
  };
  /** Board rectangle (percent) to a scissor box in pixels, a little padded. */
  const box = ([w, h], x0, y0, x1, y1) => {
    const L = Math.max(0, Math.floor((x0 / 100) * w) - 4);
    const R = Math.min(w, Math.ceil((x1 / 100) * w) + 4);
    const T = Math.max(0, Math.floor((1 - y1 / 100) * h) - 4);
    const B = Math.min(h, Math.ceil((1 - y0 / 100) * h) + 4);
    return [L, T, Math.max(1, R - L), Math.max(1, B - T)];
  };
  const around = (res, points) => {
    const p = points.map((q) => toBoard(sc, q));
    return box(res, Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1])));
  };

  const shared = { uSdf: sdfTex, uStone: stoneTex, uSpec: specTex };
  let softTex;
  let glossTex;
  let sunTex;
  let glassTex;
  const guideRt = target(soft);
  const uG = guideRt.texture;
  const stages = {
    soft() {
      draw(material(guideGlsl(sc, field.area), { uSdf: sdfTex, uRes: v2(soft) }), guideRt);
      mark("guide");
      const softSum = accumulate(material(softGlsl(sc, field.area, cfg), { ...shared, uG, uPrev: null, uPass: 0, uPasses: passes.soft, uRes: v2(soft) }), soft, passes.soft);
      mark("soft");
      softTex = clean(softSum, soft, uG, 1, cfg.cleanSteps || [1, 2, 4, 8], cfg.sigma);
      mark("clean");
    },
    sun() {
      const floorTop = toBoard(sc, V(0, 0, sc.wallZ))[1];
      const glossSum = accumulate(
        material(glossGlsl(sc, field.area, cfg), { ...shared, uG, uSoft: softTex, uPrev: null, uPass: 0, uPasses: passes.gloss, uRes: v2(soft) }),
        soft,
        passes.gloss,
        [box(soft, 0, floorTop - 1, 100, 100)]
      );
      glossTex = clean(glossSum, soft, uG, 1, [1, 2], cfg.sigma);
      mark("gloss");
      sunTex = accumulate(material(sunGlsl(sc, field.area, cfg), { ...shared, uPrev: null, uPass: 0, uPasses: passes.sun, uRes: v2(crisp) }), crisp, passes.sun, cfg.sunAreas.map((r) => box(crisp, ...r)));
      mark("sun");
    },
    glass() {
      const g = glassCorners(sc).flatMap((c) => [V(c.x, sc.glass.y0, c.z), V(c.x, sc.glass.y1, c.z)]);
      const pl = sc.boxes.plate;
      const bl = sc.ball;
      const steelStrip = [V(pl.min.x, pl.min.y, pl.max.z), V(pl.max.x, pl.max.y, pl.max.z), V(pl.min.x, pl.min.y, pl.min.z), V(pl.max.x, pl.min.y, pl.min.z)];
      const ballBox = [V(bl.c.x - bl.r, bl.c.y - bl.r, bl.c.z + bl.r), V(bl.c.x + bl.r, bl.c.y + bl.r, bl.c.z + bl.r)];
      const clearTex = accumulate(
        material(clearGlsl(sc, field.area, cfg), { ...shared, uG, uSoft: softTex, uPrev: null, uPass: 0, uPasses: passes.clear, uRes: v2(crisp) }),
        crisp,
        passes.clear,
        [around(crisp, g), around(crisp, steelStrip), around(crisp, ballBox)]
      );
      const boxes = [around(crisp, g), around(crisp, steelStrip), around(crisp, ballBox)];
      glassTex = target(crisp);
      let spare = target(crisp);
      const calm = material(calmGlsl, { uSrc: null, uStep: 1, uFirst: 1, uRes: v2(crisp) });
      const copy = material(copyGlsl, { uSrc: clearTex, uGain: 1 / passes.clear });
      draw(copy, glassTex);
      copy.uniforms.uGain.value = 1;
      const refine = (mat, areas) => {
        copy.uniforms.uSrc.value = mat.uniforms.uSrc.value = glassTex.texture;
        draw(copy, spare);
        draw(mat, spare, areas);
        [glassTex, spare] = [spare, glassTex];
      };
      [1, 2, 1].forEach((st) => {
        calm.uniforms.uStep.value = st;
        refine(calm, boxes);
      });
      const [bx, by, bw, bh] = around(crisp, [V(pl.min.x, pl.min.y, pl.max.z), V(pl.max.x, pl.max.y, pl.max.z)]);
      refine(material(brushGlsl, { uSrc: null, uRes: v2(crisp) }), [[bx, by + 3, bw, Math.max(1, bh - 6)]]);
      mark("glass");
    },
    print() {
      const page = target(size, THREE.UnsignedByteType);
      const strips = Array.from({ length: 12 }, (_, i) => [0, Math.floor((i * size[1]) / 12), size[0], Math.ceil(size[1] / 12) + 1]); // one long draw could look like a hang
      draw(
        material(printGlsl(sc, field.area, cfg), { ...shared, uG, uSoft: softTex, uGloss: glossTex, uSun: sunTex, uClear: glassTex.texture, uOut: v2(size), uSunPasses: passes.sun }),
        page,
        strips
      );
      const [W, H] = size;
      const bytes = new Uint8Array(W * H * 4);
      renderer.readRenderTargetPixels(page, 0, 0, W, H, bytes);
      canvas.width = W;
      canvas.height = H;
      const img = new ImageData(W, H);
      for (let y = 0; y < H; y += 1) img.data.set(bytes.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
      canvas.getContext("2d").putImageData(img, 0, 0);
      mark("print");
      renderer.dispose();
    },
  };
  return { stages, log, table, gl: renderer.getContext() };
}
