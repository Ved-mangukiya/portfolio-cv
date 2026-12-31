/**
 * Prints the sheets of the miniature workers without a browser, in about a tenth of a second a figure.
 *
 *   node tools/render3d/scenes/crew-print.mjs rope,paint          into public/portfolio/stage/crew-<job>.webp
 *   … --look /some/folder                                        and a copy on grey, to look at
 *
 * The scenes are the same files that render.mjs would take. A figure as tall as a thumb has no use for a whole graphics
 * driver: this draws its triangles into a depth buffer three times as fine as the sheet, looks at them from four spots of
 * the lamp and from twelve sides of the sky to find the shadows, and shades every point once.
 */
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const [names, ...rest] = process.argv.slice(2);
const look = rest.includes("--look") ? rest[rest.indexOf("--look") + 1] : null;
const FINE = 3;
const MAP = 340;
const REACH = 1.9;

const norm = (v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
const basis = (w) => {
  const u = norm([w[2], 0, -w[0]]);
  return { u, v: [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w };
};
/** Four spots of the lamp, up on the left, and twelve sides of the sky. */
const LAMP = [[-4.9, 12.6, 6.4], [-2.9, 13.4, 7], [-4.6, 13, 9], [-3.4, 12, 8]].map((v) => basis(norm(v)));
const KEY = norm([-4.2, 13, 7.5]);
const SKY = Array.from({ length: 12 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 12) * 0.97;
  const a = i * 2.39996 + 0.4;
  return basis([r * Math.cos(a), Math.sqrt(1 - r * r), r * Math.sin(a)]);
});
/** What the paint and the brass mirror: the warm card over the left shoulder, a cool strip on the right, light from above. */
const CARDS = [
  { to: norm([-7, 8, 7]), wide: 0.52, soft: 0.2, light: [6.6, 5.9, 5] },
  { to: norm([9, 2.6, 5]), wide: 0.3, soft: 0.14, light: [3.1, 3.5, 4.2] },
  { to: norm([-1, 5, 12]), wide: 0.5, soft: 0.4, light: [0.8, 0.76, 0.7] },
];

function draw(X, Y, Z, tris, count, w, h, depth, hit) {
  depth.fill(-1e9);
  for (let t = 0; t < count; t += 1) {
    const a = tris[t * 3];
    const b = tris[t * 3 + 1];
    const c = tris[t * 3 + 2];
    const ax = X[a], ay = Y[a], bx = X[b], by = Y[b], cx = X[c], cy = Y[c];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (area === 0) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5));
    const x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
    const y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    if (x1 < x0 || y1 < y0) continue;
    const one = 1 / area;
    const az = Z[a], bz = Z[b] - az, cz = Z[c] - az;
    for (let y = y0; y <= y1; y += 1) {
      const py = y + 0.5 - ay;
      for (let x = x0; x <= x1; x += 1) {
        const px = x + 0.5 - ax;
        const v = (px * (cy - ay) - (cx - ax) * py) * one;
        if (v < 0) continue;
        const u = ((bx - ax) * py - px * (by - ay)) * one;
        if (u < 0 || u + v > 1) continue;
        const z = az + bz * v + cz * u;
        const i = y * w + x;
        if (z <= depth[i]) continue;
        depth[i] = z;
        if (hit) {
          hit.tri[i] = t;
          hit.v[i] = v;
          hit.u[i] = u;
        }
      }
    }
  }
}

const curve = (x) => Math.min(1, Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));
const encode = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055);

async function print(job) {
  const started = Date.now();
  const film = (await import(`./crew-${job}.js`)).default;
  const [W, H] = film.size;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 200);
  const material = (base) => (o) => new THREE.MeshStandardMaterial({ ...base, ...(o && Object.fromEntries(Object.entries(o).filter(([k]) => ["color", "roughness", "metalness"].includes(k)))) });
  const mesh = (shape, stuff, parent = scene) => {
    const part = new THREE.Mesh(shape, stuff);
    parent.add(part);
    return part;
  };
  const nothing = () => ({});
  const studio = {
    THREE, scene, camera, W, H, mesh, RoundedBoxGeometry, softbox: nothing, sky: nothing, reflections: nothing, house: nothing, catcher: nothing, focus: nothing,
    stuff: {
      brass: material({ color: 0xe0b878, metalness: 1, roughness: 0.27 }),
      steel: material({ color: 0xc8ccd2, metalness: 1, roughness: 0.3 }),
      black: material({ color: 0x1b1b1d, metalness: 0.4, roughness: 0.4 }),
    },
  };
  const pose = await film.build(studio);
  const w = W * FINE;
  const h = H * FINE;
  const depth = new Float32Array(w * h);
  const hit = { tri: new Int32Array(w * h), u: new Float32Array(w * h), v: new Float32Array(w * h) };
  const maps = [...LAMP, ...SKY].map((b) => ({ ...b, depth: new Float32Array(MAP * MAP) }));
  const middle = [0, H / 88 / 2 - 0.15, 0];
  const reach = Math.max(REACH, H / 88 / 2 + 0.35);
  const scale = MAP / 2 / reach;
  const cells = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const m3 = new THREE.Matrix3();

  for (let i = 0; i < film.frames; i += 1) {
    pose(film.frames > 1 ? i / (film.frames - 1) : 0, i);
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const parts = [];
    scene.traverse((part) => part.isMesh && !part.material.isShadowMaterial && parts.push(part));
    let points = 0;
    let faces = 0;
    for (const { geometry: g } of parts) {
      points += g.attributes.position.count;
      faces += (g.index ? g.index.count : g.attributes.position.count) / 3;
    }
    const P = new Float32Array(points * 3);
    const N = new Float32Array(points * 3);
    const X = new Float32Array(points);
    const Y = new Float32Array(points);
    const Z = new Float32Array(points);
    const tris = new Uint32Array(faces * 3);
    const paint = new Uint8Array(faces);
    let at = 0;
    let face = 0;
    parts.forEach((part, k) => {
      const { position, normal } = part.geometry.attributes;
      const { index } = part.geometry;
      m3.getNormalMatrix(part.matrixWorld);
      for (let j = 0; j < position.count; j += 1) {
        p.fromBufferAttribute(position, j).applyMatrix4(part.matrixWorld).toArray(P, (at + j) * 3);
        n.fromBufferAttribute(normal, j).applyMatrix3(m3).normalize().toArray(N, (at + j) * 3);
        p.project(camera);
        X[at + j] = (p.x * 0.5 + 0.5) * w;
        Y[at + j] = (0.5 - p.y * 0.5) * h;
        Z[at + j] = -p.z;
      }
      const length = index ? index.count : position.count;
      for (let j = 0; j < length; j += 3) {
        for (let q = 0; q < 3; q += 1) tris[face * 3 + q] = at + (index ? index.getX(j + q) : j + q);
        paint[face] = k;
        face += 1;
      }
      at += position.count;
    });
    draw(X, Y, Z, tris, faces, w, h, depth, hit);
    const lx = new Float32Array(points);
    const ly = new Float32Array(points);
    const lz = new Float32Array(points);
    for (const { u, v, w: to, depth: map } of maps) {
      for (let j = 0; j < points; j += 1) {
        const x = P[j * 3] - middle[0], y = P[j * 3 + 1] - middle[1], z = P[j * 3 + 2] - middle[2];
        lx[j] = (x * u[0] + y * u[1] + z * u[2] + reach) * scale;
        ly[j] = (x * v[0] + y * v[1] + z * v[2] + reach) * scale;
        lz[j] = x * to[0] + y * to[1] + z * to[2];
      }
      draw(lx, ly, lz, tris, faces, MAP, MAP, map, null);
    }
    /** 1 when the light of a map reaches the point. */
    const reaches = (map, x, y, z, bias) => {
      const { u, v, w: to } = map;
      const dx = x - middle[0], dy = y - middle[1], dz = z - middle[2];
      const mx = ((dx * u[0] + dy * u[1] + dz * u[2] + reach) * scale) | 0;
      const my = ((dx * v[0] + dy * v[1] + dz * v[2] + reach) * scale) | 0;
      if (mx < 0 || my < 0 || mx >= MAP || my >= MAP) return 1;
      return dx * to[0] + dy * to[1] + dz * to[2] + bias >= map.depth[my * MAP + mx] ? 1 : 0;
    };
    const lamps = maps.slice(0, LAMP.length);
    const skies = maps.slice(LAMP.length);
    const eye = camera.position;
    const stuff = parts.map(({ material: { color, metalness, roughness } }) => ({ c: [color.r, color.g, color.b], metal: metalness, rough: roughness }));
    const out = new Float32Array(W * H * 4);
    const corner = new THREE.Vector3();
    const ray = (sx, sy) => corner.set((sx / w) * 2 - 1, 1 - (sy / h) * 2, 0.5).unproject(camera).sub(eye).normalize();
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const s = y * w + x;
        const o = (((y / FINE) | 0) * W + ((x / FINE) | 0)) * 4;
        if (depth[s] <= -1e8) {
          // The ground: nothing but the shadow on it.
          if (((x % FINE) + (y % FINE)) & 1) continue; // five points of nine are plenty for something this soft
          const d = ray(x + 0.5, y + 0.5);
          if (d.y > -0.01) continue;
          const far = -eye.y / d.y;
          const gx = eye.x + d.x * far;
          const gz = eye.z + d.z * far;
          const away = Math.hypot(gx, gz + 0.1);
          if (away > 1.15) continue;
          let dark = 0;
          for (const map of lamps) dark += (1 - reaches(map, gx, 0.012, gz, 0.012)) * 0.105;
          for (const map of skies) dark += (1 - reaches(map, gx, 0.012, gz, 0.012)) * map.w[1] * 0.052;
          const edge = Math.min(1, (1.15 - away) / 0.4);
          out[o + 3] += (dark * edge) / 5;
          continue;
        }
        const t = hit.tri[s];
        const [a, b, c] = [tris[t * 3], tris[t * 3 + 1], tris[t * 3 + 2]];
        const bv = hit.v[s];
        const bu = hit.u[s];
        const ba = 1 - bv - bu;
        const px = P[a * 3] * ba + P[b * 3] * bv + P[c * 3] * bu;
        const py = P[a * 3 + 1] * ba + P[b * 3 + 1] * bv + P[c * 3 + 1] * bu;
        const pz = P[a * 3 + 2] * ba + P[b * 3 + 2] * bv + P[c * 3 + 2] * bu;
        let nx = N[a * 3] * ba + N[b * 3] * bv + N[c * 3] * bu;
        let ny = N[a * 3 + 1] * ba + N[b * 3 + 1] * bv + N[c * 3 + 1] * bu;
        let nz = N[a * 3 + 2] * ba + N[b * 3 + 2] * bv + N[c * 3 + 2] * bu;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        let vx = eye.x - px, vy = eye.y - py, vz = eye.z - pz;
        const vl = Math.hypot(vx, vy, vz);
        vx /= vl; vy /= vl; vz /= vl;
        let nv = nx * vx + ny * vy + nz * vz;
        if (nv < 0) { nx = -nx; ny = -ny; nz = -nz; nv = -nv; }
        const qx = px + nx * 0.014, qy = py + ny * 0.014, qz = pz + nz * 0.014;
        const facing = nx * KEY[0] + ny * KEY[1] + nz * KEY[2];
        let lamp = 0;
        if (facing > 0) for (const map of lamps) lamp += reaches(map, qx, qy, qz, 0.012);
        lamp = (lamp / lamps.length) * Math.max(0, facing);
        let air = 0;
        for (const map of skies) {
          const f = nx * map.w[0] + ny * map.w[1] + nz * map.w[2];
          if (f > 0) air += f * reaches(map, qx, qy, qz, 0.012);
        }
        air /= skies.length * 0.62;
        const under = 0.5 - 0.5 * ny;
        const { c: ink, metal, rough } = stuff[paint[t]];
        // In the mirror of the surface.
        const rx = 2 * nv * nx - vx, ry = 2 * nv * ny - vy, rz = 2 * nv * nz - vz;
        const blur = 0.12 + rough * 0.75;
        const glow = [0.1 + 0.26 * Math.max(0, ry), 0.1 + 0.27 * Math.max(0, ry), 0.1 + 0.3 * Math.max(0, ry)];
        for (const { to, wide, soft, light } of CARDS) {
          const angle = Math.acos(Math.min(1, Math.max(-1, rx * to[0] + ry * to[1] + rz * to[2])));
          const k = Math.min(1, Math.max(0, 1 - (angle - wide + soft * 0.5 + blur * 0.25) / (soft + blur)));
          const share = (k * k * (3 - 2 * k)) / (1 + blur * 1.4);
          for (let q = 0; q < 3; q += 1) glow[q] += light[q] * share;
        }
        const shine = (0.35 + 0.65 * Math.min(1, air + lamp * 0.4)) * (1 - 0.35 * under);
        const rim = (1 - nv) ** 5;
        for (let q = 0; q < 3; q += 1) {
          const warm = [1.0, 0.93, 0.82][q];
          const cool = [0.9, 0.95, 1.06][q];
          const wood = [0.34, 0.27, 0.2][q];
          // Bare metal has no colour of its own to show in the shade, but the whole room is in it, out of focus.
          const matt = ink[q] * (metal ? 1.35 * warm * lamp + 0.72 * cool * air + 0.5 * wood * under + 0.12 : 2.05 * warm * lamp + 0.92 * cool * air + 0.42 * wood * under + 0.07);
          const base = 0.04 + (ink[q] - 0.04) * metal;
          const mirror = (base + (Math.max(1 - rough, base) - base) * rim) * glow[q] * shine;
          out[o + q] += curve((matt + mirror) * 0.86) / (FINE * FINE);
        }
        out[o + 3] += 1 / (FINE * FINE);
      }
    }
    const png = Buffer.alloc(W * H * 4);
    for (let j = 0; j < W * H; j += 1) {
      const a = Math.min(1, out[j * 4 + 3]);
      // Colours were added up already weighted by how much of the pixel they cover.
      for (let q = 0; q < 3; q += 1) png[j * 4 + q] = a > 0.002 ? Math.round(Math.min(1, encode(Math.min(1, out[j * 4 + q] / a))) * 255) : 0;
      png[j * 4 + 3] = Math.round(a * 255);
    }
    cells.push(png);
  }

  const { cols } = film.sheet;
  const rows = Math.ceil(cells.length / cols);
  const sheet = await sharp({ create: { width: cols * W, height: rows * H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(cells.map((input, k) => ({ input, raw: { width: W, height: H, channels: 4 }, left: (k % cols) * W, top: Math.floor(k / cols) * H })))
    .png()
    .toBuffer();
  const file = await sharp(sheet).webp({ quality: film.quality, alphaQuality: 88, effort: 5, smartSubsample: true }).toFile(join(ROOT, `public/portfolio/stage/crew-${job}.webp`));
  if (look) await sharp(sheet).flatten({ background: "#8a867d" }).png().toFile(join(look, `${job}.png`));
  console.log(`portfolio/stage/crew-${job}.webp  ${cells.length} frames, ${Math.round(file.size / 1024)} KB, ${((Date.now() - started) / 1000).toFixed(1)} s`);
}

for (const job of names.split(",")) await print(job);
