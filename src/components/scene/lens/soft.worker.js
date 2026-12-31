/**
 * The lens, drawn by the processor. It gets the photograph's own layers (tools/qa/render-lens.mjs --layers) and the numbers
 * the 3D model is made of, and puts a true view of the lens together for every frame:
 *
 *   1. the iris, the knurled grip and the engraved numbers go onto the bare lens, each turned as far as its ring has turned,
 *   2. every point moves by its own depth, so the front rim slides over the blades when the lens turns towards you,
 *   3. the cards of the studio are reflected in the five glass surfaces, worked out ray by ray, and the light of the
 *      visitor runs along the edges of the rings.
 *
 * All of it happens away from the page, on another core. The loop ends as soon as nothing moves any more.
 */
import { drawEngraving } from "./engraving";
import { SOFT } from "./layers";
import { FOCUS_TRAVEL, RING_PER_STOP, SHUT, STOPS, openingAt } from "./optics";
import { CARDS, GLASS, GLASSES, cross, norm } from "./room";
import { SHUTTER_MS, shutterTravel } from "./shutter";

const TAU = Math.PI * 2;
const S = SOFT.size;
/* The camera and the pose of the photograph, as in model.js. */
const REST = { yaw: -0.37, pitch: 0.13 };
const EYE = [4.6, 0.2, 430];
const TAN = 55 / EYE[2];
const PIVOT = 24;
/** Pixels of the layer for one millimetre at the depth of the pivot. */
const MM = S / 2 / 55;
const CENTRE = [S / 2 - EYE[0] * MM, S / 2 + EYE[1] * MM];
const HILL = Math.PI / 6;

/** Per value: how quickly it follows (per second), and the difference that no longer matters. */
const FOLLOW = {
  yaw: [5, 0.0004], pitch: [5, 0.0004], lightX: [6, 0.002], lightY: [6, 0.002], light: [4, 0.004],
  stop: [10, 0.01], focus: [7, 0.0015], gate: [5.2, 0.004],
};
const now = { yaw: 0, pitch: 0, lightX: 0, lightY: 0, light: 0, stop: 0, focus: 0, gate: 0 };
const goal = { ...now };

let canvas;
let screen;
let size = 0;
let awake = true;
let request = 0;
let last = 0;
let shutter = 0;
let fired = false;
let layers;
let told = false;

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (lo, hi, v) => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};
const nextFrame = globalThis.requestAnimationFrame ? (run) => requestAnimationFrame(run) : (run) => setTimeout(() => run(performance.now()), 16);

/** Lens to room: first the pitch, then the yaw. Rows of the matrix. */
function turned(yaw, pitch) {
  const [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
  return [cy, sy * sp, sy * cp, 0, cp, -sp, -sy, cy * sp, cy * cp];
}
const back = (m, x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];

/* ---------- What has to be known once ---------- */

const picture = async (url) => {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  return createImageBitmap(await answer.blob());
};
const pixels = (image, w = image.width, h = image.height) => {
  const c = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
  c.drawImage(image, 0, 0, w, h);
  return c.getImageData(0, 0, w, h).data;
};

/** For every pixel of the two engraved scales: where on its ring it lies. A scale is a cone round the axis of the lens. */
function scales() {
  const m = turned(REST.yaw, REST.pitch);
  const eye = back(m, ...EYE);
  eye[2] -= PIVOT;
  const index = [];
  const turn = [];
  const across = [];
  const ends = [];
  for (const [r1, z1, r2, z2, row] of [[42, -18.9, 37.6, -16.2, 0], [34.9, -12.2, 31.7, -9.2, 2]]) {
    const k = (r2 - r1) / (z2 - z1);
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const [dx, dy, dz] = back(m, (((x + 0.5) * 2) / S - 1) * TAN, (1 - ((y + 0.5) * 2) / S) * TAN, -1);
        const r0 = r1 + k * (eye[2] - z1);
        const a = dx * dx + dy * dy - k * k * dz * dz;
        const b = eye[0] * dx + eye[1] * dy - r0 * k * dz;
        const c = eye[0] * eye[0] + eye[1] * eye[1] - r0 * r0;
        const d = b * b - a * c;
        if (d < 0) continue;
        for (const t of [(-b - Math.sqrt(d)) / a, (-b + Math.sqrt(d)) / a]) {
          const z = eye[2] + t * dz;
          if (t < 0 || z < Math.min(z1, z2) || z > Math.max(z1, z2)) continue;
          const [px, py] = [eye[0] + t * dx, eye[1] + t * dy];
          index.push(y * S + x);
          turn.push(Math.atan2(px, py) / TAU + 0.5);
          across.push(row + clamp((Math.hypot(px, py) - r2) / (r1 - r2), 0.01, 0.99));
          break;
        }
      }
    }
    ends.push(index.length);
  }
  return { index: Int32Array.from(index), turn: Float32Array.from(turn), across: Float32Array.from(across), ends };
}

async function open(files) {
  const [bare, inked, depth, iris, grip] = await Promise.all(["bare", "inked", "depth", "iris", "grip"].map((name) => picture(files[name])));
  const INK = 1536;
  const engraving = pixels(await drawEngraving(INK, () => {}));
  const rows = INK / 8;
  const cut = new Uint8Array(INK * rows);
  for (let i = 0; i < cut.length; i += 1) cut[i] = engraving[i * 4];

  // How far every point stands before the pivot. What stands in front keeps its edge: it is a little wider here than it is.
  const half = S / 2;
  const deep = pixels(depth);
  // The lamp lies further back than the blades that close in front of it. The blades are what one looks at, so the whole
  // opening gets their depth, and their edges stay clean curves at every stop.
  const LAMP = 130;
  const [x0, x1] = [SOFT.at.left, SOFT.at.left + SOFT.at.width].map((v) => (v / 100) * half);
  const [y0, y1] = [SOFT.at.top, SOFT.at.top + SOFT.at.height].map((v) => (v / 100) * half);
  for (let y = Math.floor(y0); y < y1; y += 1) {
    for (let x = Math.floor(x0); x < x1; x += 1) {
      const i = (y * half + x) * 4;
      if (Math.abs(deep[i] - LAMP) <= 2) deep[i] = LAMP + 30;
    }
  }
  const near = new Float32Array(half * half);
  for (let y = 0; y < half; y += 1) {
    for (let x = 0; x < half; x += 1) {
      let most = 0;
      for (let v = Math.max(0, y - 1); v <= Math.min(half - 1, y + 1); v += 1) for (let u = Math.max(0, x - 1); u <= Math.min(half - 1, x + 1); u += 1) most = Math.max(most, deep[(v * half + u) * 4]);
      near[y * half + x] = most ? Math.max(-32, (most / 255) * 104 - 64) : NaN;
    }
  }
  // The shadow on the wall follows its lens a little and then not at all, without a crease where the two meet.
  let edge = near;
  for (let n = 0; n < 26; n += 1) {
    const next = near.slice();
    for (let y = 1; y < half - 1; y += 1) {
      for (let x = 1; x < half - 1; x += 1) {
        const i = y * half + x;
        if (near[i] === near[i]) continue;
        let sum = 0;
        for (const j of [i - 1, i + 1, i - half, i + half]) sum += edge[j] === edge[j] ? edge[j] : 0;
        next[i] = sum / 4;
      }
    }
    edge = next;
  }
  for (let i = 0; i < near.length; i += 1) near[i] = edge[i] === edge[i] ? edge[i] : 0;
  // A rim in front of something far away is a step in the depth, and steps tear the picture. A short slope stretches it.
  for (let n = 0; n < 2; n += 1) {
    const from = near.slice();
    for (let y = 1; y < half - 1; y += 1) {
      for (let x = 1; x < half - 1; x += 1) {
        const i = y * half + x;
        near[i] = (from[i] * 4 + (from[i - 1] + from[i + 1] + from[i - half] + from[i + half]) * 2 + from[i - half - 1] + from[i - half + 1] + from[i + half - 1] + from[i + half + 1]) / 16;
      }
    }
  }
  const work = new OffscreenCanvas(S, S);
  return {
    bare, iris, grip, near, cut, INK, rows, work,
    pen: work.getContext("2d", { willReadFrequently: true }),
    inked: new Uint32Array(pixels(inked).buffer),
    rings: scales(),
    built: "",
    lens: null,
  };
}

/* ---------- 1. The lens in the pose of the photograph ---------- */

function cell(strip, frames, box, i, alpha) {
  const w = Math.round((box.width / 100) * S);
  const across = Math.round(strip.width / w);
  const h = strip.height / Math.ceil(frames / across);
  const { pen } = layers;
  pen.globalAlpha = alpha;
  pen.drawImage(strip, (i % across) * w, Math.floor(i / across) * h, w, h, Math.round((box.left / 100) * S), Math.round((box.top / 100) * S), w, h);
}

function assemble(opening, stop, focus) {
  const { pen, bare, iris, grip, cut, INK, rows, inked, rings } = layers;
  const steps = clamp((openingAt(0) - opening) / (openingAt(0) - SHUT)) * SOFT.iris.frames;
  const spins = [focus, -stop * RING_PER_STOP];
  const key = `${steps.toFixed(2)} ${spins.map((v) => v.toFixed(4)).join(" ")}`;
  if (key === layers.built) return;
  layers.built = key;

  pen.globalAlpha = 1;
  pen.clearRect(0, 0, S, S);
  pen.drawImage(bare, 0, 0);
  const phase = ((((focus / HILL) % 1) + 1) % 1) * SOFT.grip.frames;
  const tooth = Math.floor(phase) % SOFT.grip.frames;
  cell(grip, SOFT.grip.frames, SOFT.grip.at, tooth, 1);
  if (phase % 1 > 0.02) cell(grip, SOFT.grip.frames, SOFT.grip.at, (tooth + 1) % SOFT.grip.frames, phase % 1);
  const whole = Math.floor(steps);
  if (whole > 0) cell(iris, SOFT.iris.frames, SOFT.at, whole - 1, 1);
  if (steps - whole > 0.02 && whole < SOFT.iris.frames) cell(iris, SOFT.iris.frames, SOFT.at, whole, steps - whole);

  // The numbers: paint in the cuts of the ring, as much of it as the cutter took away at this place of the ring.
  const drawn = pen.getImageData(0, 0, S, S);
  const lens = new Uint32Array(drawn.data.buffer);
  const red = (STOPS.length - 1) * (RING_PER_STOP / TAU) + 0.5;
  let from = 0;
  rings.ends.forEach((end, ring) => {
    const spin = spins[ring] / TAU;
    for (let n = from; n < end; n += 1) {
      let u = rings.turn[n] - spin;
      u -= Math.floor(u);
      const x = u * INK;
      const xi = x | 0;
      const y = rows - (rings.across[n] * rows) / 4;
      const yi = y | 0;
      const fx = x - xi;
      const fy = y - yi;
      const row = yi * INK;
      const low = Math.min(rows - 1, yi + 1) * INK;
      const xn = xi + 1 < INK ? xi + 1 : 0;
      const ink = (cut[row + xi] * (1 - fx) + cut[row + xn] * fx) * (1 - fy) + (cut[low + xi] * (1 - fx) + cut[low + xn] * fx) * fy;
      if (ink < 2) continue;
      const i = rings.index[n];
      const under = lens[i];
      const paint = inked[i];
      const k = Math.min(1, ink / 235);
      let [r, g, b] = [paint & 255, (paint >> 8) & 255, (paint >> 16) & 255];
      if (ring && Math.abs(u - red) < 0.014) [g, b] = [g * 0.3, b * 0.22];
      r = (under & 255) * (1 - k) + r * k;
      g = ((under >> 8) & 255) * (1 - k) + g * k;
      b = ((under >> 16) & 255) * (1 - k) + b * k;
      lens[i] = (under & 0xff000000) | (b << 16) | (g << 8) | r;
    }
    from = end;
  });
  layers.lens = lens;
}

/* ---------- 2. Turned towards the visitor ---------- */

let view;
/** The depth between four stored points. x and y are in pixels of the layer. */
function depthAt(near, x, y) {
  const half = S / 2;
  const u = Math.min(half - 1.01, Math.max(0, x / 2 - 0.25));
  const v = Math.min(half - 1.01, Math.max(0, y / 2 - 0.25));
  const xi = u | 0;
  const yi = v | 0;
  const fx = u - xi;
  const i = yi * half + xi;
  const top = near[i] + (near[i + 1] - near[i]) * fx;
  return top + (near[i + half] + (near[i + half + 1] - near[i + half]) * fx - top) * (v - yi);
}
function fit(next) {
  size = next;
  canvas.width = canvas.height = size;
  const scale = S / size;
  const depth = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) depth[y * size + x] = depthAt(layers.near, (x + 0.5) * scale - 0.5, (y + 0.5) * scale - 0.5) * MM;
  const image = new ImageData(size, size);
  view = { depth, image, out: new Uint32Array(image.data.buffer), scale };
}

/** Looks up, for every pixel, where its point of the lens stood in the photograph. */
function turn(dYaw, dPitch) {
  const { depth, out, scale } = view;
  const { lens, near } = layers;
  const M = 0xff00ff;
  const side = Math.sin(-REST.yaw);
  const level = Math.cos(REST.yaw);
  const roll = dPitch * side;
  const rise = dPitch * level;
  const top = S - 2;
  for (let y = 0, i = 0; y < size; y += 1) {
    const v = (y + 0.5) * scale - 0.5;
    const fromY = v - CENTRE[1];
    for (let x = 0; x < size; x += 1, i += 1) {
      const u = (x + 0.5) * scale - 0.5;
      const z = depth[i];
      const fromX = u - CENTRE[0];
      let sx = u - dYaw * z - roll * fromY;
      let sy = v + roll * fromX - rise * z;
      // Once more with the depth of the place it came from, so that edges stay where they belong.
      const deep = (depthAt(near, sx, sy) * MM + z) / 2;
      sx = u - dYaw * deep - roll * fromY;
      sy = v + roll * fromX - rise * deep;
      if (sx < 0) sx = 0;
      else if (sx > top) sx = top;
      if (sy < 0) sy = 0;
      else if (sy > top) sy = top;
      const xi = sx | 0;
      const yi = sy | 0;
      const at = yi * S + xi;
      const a = lens[at];
      const b = lens[at + 1];
      const c = lens[at + S];
      const d = lens[at + S + 1];
      if (a === b && a === c && a === d) {
        out[i] = a;
        continue;
      }
      // Four neighbours, mixed in sevenths of a bit: two colours at a time fit into one number.
      const fx = ((sx - xi) * 128) | 0;
      const fy = ((sy - yi) * 128) | 0;
      const wd = (fx * fy) >> 7;
      const wb = fx - wd;
      const wc = fy - wd;
      const wa = 128 - fx - fy + wd;
      const rb = (Math.imul(a & M, wa) + Math.imul(b & M, wb) + Math.imul(c & M, wc) + Math.imul(d & M, wd)) >>> 7;
      const ga = (Math.imul((a >>> 8) & M, wa) + Math.imul((b >>> 8) & M, wb) + Math.imul((c >>> 8) & M, wc) + Math.imul((d >>> 8) & M, wd)) >>> 7;
      out[i] = (rb & M) | ((ga & M) << 8);
    }
  }
  screen.globalCompositeOperation = "copy";
  screen.putImageData(view.image, 0, 0);
}

/* ---------- 3. Light ---------- */

/** One stored pixel of the glass stands for this many of the layer. Reflections have soft edges. */
const COARSE = 4;
const pane = {
  left: Math.floor(((SOFT.at.left - 4) / 100) * S), top: Math.floor(((SOFT.at.top - 3) / 100) * S),
  w: Math.ceil(((SOFT.at.width + 9) / 100) * (S / COARSE)), h: Math.ceil(((SOFT.at.height + 6) / 100) * (S / COARSE)),
};
let mirror;
const SRGB = Uint8Array.from({ length: 1025 }, (_, i) => {
  const c = i / 1024;
  return 255 * (c < 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) + 0.5;
});
const film = (c) => (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.432951) + 0.238081);

/** The cards of the studio. The large one in front is in the visitor's hand. */
function studio(x, y) {
  return CARDS.map(({ dir, size: [w, h], colour }, i) => {
    const n = norm(i === 0 ? [dir[0] + x * 0.62, dir[1] - y * 0.5, dir[2]] : i === 2 ? [dir[0] + x * 0.24, dir[1] - y * 0.12, dir[2]] : dir);
    const u = norm(cross([0, 1, 0], n));
    const v = cross(n, u);
    return { n, centre: n.map((c) => c * 300), u: u.map((c) => c / w), v: v.map((c) => c / h), colour };
  });
}

function glass(m, eye, cards, glow) {
  mirror ||= Object.assign(new OffscreenCanvas(pane.w, pane.h), { image: new ImageData(pane.w, pane.h) });
  const { data } = mirror.image;
  const edge = Math.sqrt(3600 - GLASS * GLASS);
  for (let j = 0, o = 0; j < pane.h; j += 1) {
    const wy = (1 - ((pane.top + (j + 0.5) * COARSE) * 2) / S) * TAN;
    for (let k = 0; k < pane.w; k += 1, o += 4) {
      const wx = (((pane.left + (k + 0.5) * COARSE) * 2) / S - 1) * TAN;
      // The ray into the lens, and where it meets the dome of the front element.
      const dx = m[0] * wx + m[3] * wy - m[6];
      const dy = m[1] * wx + m[4] * wy - m[7];
      const dz = m[2] * wx + m[5] * wy - m[8];
      const [ax, ay] = [dx / dz, dy / dz];
      let z = -2;
      let px = 0;
      let py = 0;
      let r2 = 0;
      for (let n = 0; n < 3; n += 1) {
        px = eye[0] + ax * (z - eye[2]);
        py = eye[1] + ay * (z - eye[2]);
        r2 = px * px + py * py;
        if (r2 > GLASS * GLASS) break;
        z = -4.8 + Math.sqrt(3600 - r2) - edge;
      }
      // Beside the glass there is nothing to add, not even black: the wall shows through there.
      if (r2 > GLASS * GLASS) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
        continue;
      }
      data[o + 3] = 255;
      const long = 1 / Math.hypot(dx, dy, dz);
      const [lx, ly, lz] = [dx * long, dy * long, dz * long];
      let red = 0;
      let green = 0;
      let blue = 0;
      for (const { z: depth, curve, wide, coat, soft, shows } of GLASSES) {
        const zs = depth === null ? z : depth;
        const qx = px + ax * (zs - z);
        const qy = py + ay * (zs - z);
        const q2 = qx * qx + qy * qy;
        const r = Math.sqrt(q2);
        if (r > wide) continue;
        const on = smooth(wide, wide - 0.5, r) || (r < wide - 0.5 ? 1 : 0);
        const nx = qx / curve;
        const ny = qy / curve;
        const nz = Math.sqrt(Math.max(1 - q2 / (curve * curve), 0.02));
        const twice = 2 * (lx * nx + ly * ny + lz * nz);
        const [rx, ry, rz] = [lx - twice * nx, ly - twice * ny, lz - twice * nz];
        // Out into the room.
        const Rx = m[0] * rx + m[1] * ry + m[2] * rz;
        const Ry = m[3] * rx + m[4] * ry + m[5] * rz;
        const Rz = m[6] * rx + m[7] * ry + m[8] * rz;
        const Px = m[0] * qx + m[1] * qy + m[2] * zs;
        const Py = m[3] * qx + m[4] * qy + m[5] * zs;
        const Pz = m[6] * qx + m[7] * qy + m[8] * zs;
        for (const which in shows) {
          const { n, centre, u, v, colour } = cards[which];
          const d = Rx * n[0] + Ry * n[1] + Rz * n[2];
          if (d < 0.05) continue;
          const cx = centre[0] - Px;
          const cy = centre[1] - Py;
          const cz = centre[2] - Pz;
          const t = (cx * n[0] + cy * n[1] + cz * n[2]) / d;
          const hx = Rx * t - cx;
          const hy = Ry * t - cy;
          const hz = Rz * t - cz;
          const a = hx * u[0] + hy * u[1] + hz * u[2];
          const b = hx * v[0] + hy * v[1] + hz * v[2];
          const far = 0.55 + Math.hypot(Math.max(Math.abs(a) - 0.55, 0), Math.max(Math.abs(b) - 0.55, 0));
          if (far > 1 + soft) continue;
          const share = on * shows[which] * (1 - smooth(1 - soft, 1 + soft, far)) * (0.42 + 0.58 * smooth(-1, 1, b) + 1.1 * Math.exp(-3.5 * (a * a + b * b)));
          red += share * coat[0] * colour[0];
          green += share * coat[1] * colour[1];
          blue += share * coat[2] * colour[2];
        }
      }
      const veil = 0.035 * glow * Math.exp(-Math.sqrt(r2) / 8);
      red += veil;
      green += veil * 0.56;
      blue += veil * 0.22;
      if (red + green + blue < 0.0004) {
        data[o] = data[o + 1] = data[o + 2] = 0;
        continue;
      }
      const a = film(0.59719 * red + 0.35458 * green + 0.04823 * blue);
      const b = film(0.076 * red + 0.90834 * green + 0.01566 * blue);
      const c = film(0.0284 * red + 0.13383 * green + 0.83777 * blue);
      data[o] = SRGB[(clamp(1.60475 * a - 0.53108 * b - 0.07367 * c) * 1024) | 0];
      data[o + 1] = SRGB[(clamp(-0.10208 * a + 1.10813 * b - 0.00605 * c) * 1024) | 0];
      data[o + 2] = SRGB[(clamp(-0.00327 * a - 0.07276 * b + 1.07602 * c) * 1024) | 0];
    }
  }
  mirror.getContext("2d").putImageData(mirror.image, 0, 0);
  const k = size / S;
  screen.globalCompositeOperation = "lighter";
  screen.globalAlpha = 1;
  screen.imageSmoothingEnabled = true;
  screen.imageSmoothingQuality = "high";
  screen.drawImage(mirror, pane.left * k, pane.top * k, pane.w * COARSE * k, pane.h * COARSE * k);
}

/** Where a point of the lens lies on the canvas. */
function spot(m, x, y, z) {
  const deep = z + PIVOT;
  const X = m[0] * x + m[1] * y + m[2] * deep;
  const Y = m[3] * x + m[4] * y + m[5] * deep;
  const Z = m[6] * x + m[7] * y + m[8] * deep;
  const k = size / 2 / ((EYE[2] - Z) * TAN);
  return [size / 2 + (X - EYE[0]) * k, size / 2 - (Y - EYE[1]) * k];
}

/** The visitor's light on the broken edges of the rings: a bevel always has one place where the angle is right. */
const EDGES = [[30.8, -0.3, 0.17, 1.5, 0.95], [34.9, -12.2, 0.42, 1.1, 0.34], [37.2, -15.6, 0.36, 0.9, 0.2], [42, -18.9, 0.5, 1.3, 0.42], [26.6, -3.4, 0.24, 0.9, 0.4]];
function glints(m, card, strength) {
  if (strength < 0.01) return;
  const h = back(m, ...norm([card.n[0], card.n[1], card.n[2] + 1]));
  const angle = Math.atan2(h[0], h[1]);
  screen.globalCompositeOperation = "lighter";
  screen.lineCap = "butt";
  for (const [radius, z, spread, wide, power] of EDGES) {
    const steps = 22;
    let from = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = (i / steps) * 2 - 1;
      const a = angle + t * spread * 2.4;
      const to = spot(m, Math.sin(a) * radius, Math.cos(a) * radius, z);
      if (from) {
        const light = Math.exp(-((t * 2.4) ** 2)) * power * strength;
        screen.strokeStyle = `rgba(255,236,206,${light.toFixed(3)})`;
        screen.lineWidth = (wide * size) / 540;
        screen.beginPath();
        screen.moveTo(...from);
        screen.lineTo(...to);
        screen.stroke();
      }
      from = to;
    }
  }
  // The bulb itself, on the front rim.
  const [x, y] = spot(m, Math.sin(angle) * 30.8, Math.cos(angle) * 30.8, -0.3);
  const wide = size * 0.05;
  const flare = screen.createRadialGradient(x, y, 0, x, y, wide);
  flare.addColorStop(0, `rgba(255,240,214,${(0.6 * strength).toFixed(3)})`);
  flare.addColorStop(0.18, `rgba(255,226,180,${(0.2 * strength).toFixed(3)})`);
  flare.addColorStop(1, "rgba(255,214,160,0)");
  screen.fillStyle = flare;
  screen.fillRect(x - wide, y - wide, wide * 2, wide * 2);
}

/* ---------- The loop ---------- */

function draw(time) {
  request = 0;
  if (!awake || !layers || !size) {
    last = 0;
    return;
  }
  const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60;
  last = time;
  let moving = false;
  for (const key in FOLLOW) {
    const [speed, enough] = FOLLOW[key];
    now[key] += (goal[key] - now[key]) * (1 - Math.exp(-dt * speed));
    if (Math.abs(goal[key] - now[key]) > enough) moving = true;
    else now[key] = goal[key];
  }
  let opening = openingAt(now.stop);
  opening += (SHUT - opening) * now.gate;
  if (fired) shutter = time;
  fired = false;
  if (shutter) {
    const t = (time - shutter) / SHUTTER_MS;
    if (t < 1) opening += (SHUT - opening) * shutterTravel(t);
    else shutter = 0;
    moving = true;
  }
  assemble(opening, now.stop, now.focus);
  turn(now.yaw, now.pitch);
  const m = turned(REST.yaw + now.yaw, REST.pitch + now.pitch);
  const eye = back(m, ...EYE);
  eye[2] -= PIVOT;
  const cards = studio(now.lightX, now.lightY);
  glass(m, eye, cards, clamp(Math.max(0, opening / openingAt(0)) ** 2));
  glints(m, cards[0], now.light);
  if (!told) {
    told = true;
    postMessage({ type: "ready" });
  }
  if (moving) request = nextFrame(draw);
  else last = 0;
}
const wake = () => {
  if (!request && awake && layers) request = nextFrame(draw);
};

const answers = {
  async start({ canvas: given, files, size: first, state }) {
    canvas = given;
    screen = canvas.getContext("2d", { desynchronized: false });
    Object.assign(goal, state);
    Object.assign(now, state);
    try {
      layers = await open(files);
      fit(first);
      wake();
    } catch (error) {
      postMessage({ type: "failed", reason: String(error) });
    }
  },
  go({ state }) {
    Object.assign(goal, state);
    wake();
  },
  size({ size: next }) {
    if (!layers || next === size) return;
    fit(next);
    wake();
  },
  fire() {
    fired = true;
    wake();
  },
  rest({ on }) {
    awake = on;
    wake();
  },
};
onmessage = ({ data }) => answers[data.type]?.(data);
