import {
  BufferAttribute, BufferGeometry, CanvasTexture, CustomBlending, DataTexture, Group, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter,
  Matrix3, Mesh, NoToneMapping, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, RedFormat, RepeatWrapping, RGFormat, Scene, ShaderMaterial, Vector2,
  Vector3, WebGLRenderer,
} from "three";
import { BLADE, BLADES, FOCUS_TRAVEL, NEAREST, RING_PER_MM, RING_PER_STOP, bladeTurn, extension, openingAt } from "./optics";
import { drawEngraving } from "./engraving";
import {
  FINISH, GLASS, KEY, bladeFragment, bladeVertex, glassFragment, glassVertex, lampFragment, lampVertex, metalFragment, metalVertex, shadowFragment,
} from "./shaders";

const TAU = Math.PI * 2;
const WEDGES = 144;
const FIXED = 0;
const FOCUS = 1;
const APERTURE = 2;

/** How the lens stands when nobody touches it. The still image is this pose. */
export const REST = { yaw: -0.37, pitch: 0.13, stop: 0, focus: 0 };
/** Half the height of the picture at the middle of the lens, in millimetres, and where the camera stands. */
export const FRAME = 55;
const DISTANCE = 430;
/** The lens turns about a point inside the barrel. */
const PIVOT = -24;

/* The profile of everything that is turned on a lathe, from the back of the barrel round the front to the
   iris: [radius, z] points with the finish of the face between them. Corners are broken by a small bevel,
   which is where metal catches light. `row` marks an engraved face. */
const PROFILE = [
  { ring: FIXED, points: [[40.2, -120], [40.2, -62], [41.2, -61], [41.2, -40]], finish: ["barrel", "satin", "satin"] },
  { ring: FOCUS, points: [[43, -21], [42, -18.9], [37.6, -16.2], [37.6, -18.4]], finish: ["satin", "scale", "satin"], row: [, 0] },
  { ring: FIXED, points: [[37.2, -18.4], [37.2, -15.6], [35.3, -14.3], [35.3, -16]], finish: ["satin", "scale", "satin"], row: [1, 1, 1] },
  { ring: APERTURE, points: [[34.9, -16], [34.9, -12.2], [31.7, -9.2], [31.7, -11]], finish: ["thread", "scale", "satin"], row: [, 2] },
  {
    ring: FIXED,
    points: [
      [31.3, -11], [31.3, -1.5], [30.8, -0.3], [30.1, -0.3], [29.8, -0.8], [29.8, -2.5], [26.7, -3.3], [26.2, -4.5],
      [26.2, -9.5], [25.9, -20.5], [BLADE.bore, -20.5], [BLADE.bore, -21.4],
    ],
    finish: ["satin", "lip", "lip", "lip", "thread", "name", "satin", "tube", "tube", "housing", "edge"],
    row: [, , , , , 3],
  },
  // the dark floor one sees between the rings
  { ring: FIXED, points: [[43, -21.2], [30, -21.2]], finish: ["satin"] },
];
const BEVEL = 0.17;

function faces() {
  const out = [];
  let run = 0;
  for (const { ring, points, finish, row = [] } of PROFILE) {
    const sides = finish.map((name, i) => {
      const [a, b] = [points[i], points[i + 1]];
      const d = [b[0] - a[0], b[1] - a[1]];
      const length = Math.hypot(...d);
      return { a, b, d: d.map((x) => x / length), length, normal: [d[1] / length, -d[0] / length], name, row: row[i] ?? -1 };
    });
    // Faces meet at sharp corners. The bevel that breaks a corner is a face of its own, drawn on top.
    sides.forEach((s, i) => {
      out.push({ ring, a: s.a, b: s.b, na: s.normal, nb: s.normal, name: s.name, row: s.row, run });
      run += s.length;
      const next = sides[i + 1];
      if (!next) return;
      const [back, on] = [Math.min(BEVEL, s.length * 0.3), Math.min(BEVEL, next.length * 0.3)];
      out.push({
        ring, bevel: true, a: s.b.map((x, k) => x - s.d[k] * back), b: next.a.map((x, k) => x + next.d[k] * on),
        na: s.normal, nb: next.normal, name: "edge", row: -1, run,
      });
    });
  }
  return out;
}

/** How much of the room a point of the profile sees: 1 in the open, less in a groove. */
function openness(point, normal, walls) {
  let seen = 0;
  let weight = 0;
  const base = Math.atan2(normal[1], normal[0]);
  const origin = [point[0] + normal[0] * 0.05, point[1] + normal[1] * 0.05];
  for (let i = 0; i < 25; i += 1) {
    const off = ((i + 0.5) / 25 - 0.5) * Math.PI;
    const dir = [Math.cos(base + off), Math.sin(base + off)];
    const w = Math.cos(off);
    let near = 1e9;
    for (const { a, b } of walls) {
      const e = [b[0] - a[0], b[1] - a[1]];
      const det = dir[0] * e[1] - dir[1] * e[0];
      if (Math.abs(det) < 1e-9) continue;
      const q = [a[0] - origin[0], a[1] - origin[1]];
      const t = (q[0] * e[1] - q[1] * e[0]) / det;
      const k = (q[0] * dir[1] - q[1] * dir[0]) / det;
      if (t > 0.02 && k >= 0 && k <= 1 && t < near) near = t;
    }
    seen += w * Math.min(1, near / 16);
    weight += w;
  }
  return seen / weight;
}

/** Collects quads for one wedge of a turned part. The graphics card repeats the wedge round the axis. */
function wedge() {
  const point = [];
  const facing = [];
  const face = [];
  const across = [];
  const index = [];
  return {
    corner(radius, z, angle, run, out, forward, clockwise, sky, finish, ring, engraved, bevel = [0, 0, 0]) {
      point.push(radius, z, angle, run);
      facing.push(out, forward, clockwise, sky);
      face.push(finish, ring, engraved);
      across.push(...bevel);
    },
    quad() {
      const n = point.length / 4 - 4;
      index.push(n, n + 2, n + 3, n, n + 3, n + 1);
    },
    build(count) {
      const g = new InstancedBufferGeometry();
      g.setAttribute("aPoint", new BufferAttribute(new Float32Array(point), 4));
      g.setAttribute("aFacing", new BufferAttribute(new Float32Array(facing), 4));
      g.setAttribute("aFace", new BufferAttribute(new Float32Array(face), 3));
      g.setAttribute("aAcross", new BufferAttribute(new Float32Array(across), 3));
      g.setIndex(index);
      g.instanceCount = count;
      return g;
    },
  };
}

function turnedParts(walls) {
  const w = wedge();
  const step = TAU / WEDGES;
  // Front first: what the front rings cover then never has to be coloured. Bevels go over the faces.
  for (const s of [...walls.filter((s) => !s.bevel).reverse(), ...walls.filter((s) => s.bevel).reverse()]) {
    const sky = [openness(s.a, s.na, walls), openness(s.b, s.nb, walls)];
    const across = (p) => {
      if (s.row < 0) return -1;
      const [inner, outer] = [Math.min(s.a[0], s.b[0]), Math.max(s.a[0], s.b[0])];
      return s.row + 0.002 + 0.996 * ((p[0] - inner) / (outer - inner));
    };
    const length = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    for (const [p, n, k, run, other, side] of [[s.a, s.na, sky[0], s.run, s.b, -1], [s.b, s.nb, sky[1], s.run + length, s.a, 1]]) {
      for (const corner of [0, 1]) w.corner(p[0], p[1], corner * step, run, n[0], n[1], 0, k, FINISH[s.name], s.ring, across(p), s.bevel && [...other, side]);
    }
    w.quad();
  }
  return w.build(WEDGES);
}

/** The focus ring: twelve knurled hills with a smooth hollow between them, so a finger finds it in the dark. */
const HILLS = 12;
function focusGrip() {
  const w = wedge();
  const step = TAU / HILLS;
  const outline = []; // [angle, radius] round one hill and one hollow
  const teeth = 9;
  const hill = 0.62;
  for (let i = 0; i < teeth; i += 1) {
    for (const [at, r] of [[0.06, 43.75], [0.24, 44.35], [0.66, 44.35], [0.84, 43.75]]) outline.push([((i + at) / teeth) * hill * step, r]);
  }
  for (let i = 0; i <= 8; i += 1) {
    const k = i / 8;
    outline.push([(hill + 0.015 + (0.97 - hill) * k) * step, 43.9 - 1.15 * Math.sin(Math.PI * k) ** 0.8]);
  }
  outline.push([step + outline[0][0], outline[0][1]]);
  const slopeAt = (i) => (outline[i + 1][1] - outline[i][1]) / ((outline[i + 1][0] - outline[i][0]) * 44);
  const hollow = (i) => i >= teeth * 4 && i < outline.length - 2;
  // rows from the back to the front chamfer: [z, inset, forward slope, open sky]
  const rows = [[-40, 0, 0, 0.75], [-22.6, 0, 0, 0.95], [-21.5, 0.75, 0.75, 0.8], [-21, 0.85, 0.99, 0.6]];
  for (let c = 0; c < outline.length - 1; c += 1) {
    const ends = [c, c + 1].map((i, side) => {
      // Knurls have flat flanks; the hollow between two hills is one smooth curve.
      const other = side ? c + 1 : c - 1;
      const rise = hollow(c) && hollow(other) ? (slopeAt(c) + slopeAt(other)) / 2 : slopeAt(c);
      return { angle: outline[i][0], radius: outline[i][1], rise, out: 1 / Math.hypot(1, rise) };
    });
    for (let r = 0; r < rows.length - 1; r += 1) {
      for (const [z, inset, slope, sky] of [rows[r], rows[r + 1]]) {
        const level = Math.sqrt(1 - Math.min(0.98, slope) ** 2);
        for (const { angle, radius, rise, out } of ends) {
          const deep = sky * (0.4 + 0.6 * Math.min(1, Math.max(0, (radius - 42.7) / 1.6)));
          w.corner(inset > 0.8 ? 43 : radius - inset, z, angle, z, out * level, slope, -rise * out * level, deep, FINISH.knurl, FOCUS, -1);
        }
      }
      w.quad();
    }
  }
  return w.build(HILLS);
}

function blades() {
  const at = [];
  const index = [];
  const along = 26;
  for (let i = 0; i <= along; i += 1) {
    for (const v of [0, 0.4, 1]) at.push(BLADE.from + ((BLADE.to - BLADE.from) * i) / along, v);
  }
  for (let i = 0; i < along; i += 1) {
    for (const j of [0, 1]) {
      const n = i * 3 + j;
      index.push(n, n + 1, n + 4, n, n + 4, n + 3);
    }
  }
  const g = new InstancedBufferGeometry();
  g.setAttribute("aBlade", new BufferAttribute(new Float32Array(at), 2));
  g.setIndex(index);
  g.instanceCount = BLADES;
  return g;
}

function dome() {
  const w = wedge();
  const curve = 60;
  const edge = GLASS;
  const height = (r) => -4.8 + Math.sqrt(curve * curve - r * r) - Math.sqrt(curve * curve - edge * edge);
  const rows = 7;
  for (let i = 0; i < rows; i += 1) {
    for (const k of [i + 1, i]) for (const c of [0, 1]) w.corner((edge * k) / rows, height((edge * k) / rows), (c * TAU) / 72, 0, 0, 1, 0, 1, 0, 0, -1);
    w.quad();
  }
  return w.build(72);
}

/** Wear, as a small repeating texture: plain noise, and dust that gathers in places, with a fibre here and there. */
function wear() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const spread = () => (rand() + rand() + rand() - 1.5) * 110;
  const places = Array.from({ length: 7 }, () => [rand() * size, rand() * size]);
  c.fillStyle = c.strokeStyle = "#fff";
  for (let i = 0; i < 190; i += 1) {
    const [x, y] = i % 5 < 3 ? places[i % 7].map((p) => p + spread()) : [rand() * size, rand() * size];
    const big = rand() ** 5;
    c.globalAlpha = 0.25 + 0.6 * rand();
    c.beginPath();
    c.ellipse(x, y, 0.4 + 1.7 * big, 0.35 + big, rand() * 3, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 0.55;
  c.lineWidth = 0.6;
  for (let i = 0; i < 4; i += 1) {
    const [x, y] = [rand() * 460, 30 + rand() * 440];
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 8 + rand() * 14, y + spread() * 0.2, x + 12 + rand() * 30, y + spread() * 0.16);
    c.stroke();
  }
  const drawn = c.getImageData(0, 0, size, size).data;
  const data = new Uint8Array(size * size * 2);
  for (let i = 0; i < size * size; i += 1) {
    data[i * 2] = rand() * 256;
    data[i * 2 + 1] = drawn[i * 4 + 3];
  }
  const texture = new DataTexture(data, size, size, RGFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function plate(half, z) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array([-half, half, z, -half, -half, z, half, -half, z, half, half, z]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

/**
 * Builds the lens on a canvas. Work is cut into short steps with `breathe()` between them, so the page
 * stays responsive while it starts. Every part has been drawn once when it is ready, so render() is quick from the start.
 */
export async function createLens(canvas, { context, size, pixelRatio = 1, ink = 4096, breathe = () => {} }) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.toneMapping = NoToneMapping; // the film curve is in the shaders
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(size, size, false);
  renderer.setClearColor(0x000000, 0);
  await breathe();

  const scene = new Scene();
  const lens = new Group();
  const parts3d = new Group();
  parts3d.position.z = -PIVOT;
  lens.add(parts3d);
  scene.add(lens);
  const camera = new PerspectiveCamera((Math.atan(FRAME / DISTANCE) * 2 * 360) / TAU, 1, 330, 620);
  camera.position.set(4.6, 0.2, DISTANCE);

  const engraving = new CanvasTexture(await drawEngraving(ink, breathe));
  engraving.format = RedFormat;
  engraving.minFilter = LinearMipmapLinearFilter;
  engraving.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  await breathe();
  renderer.initTexture(engraving);
  await breathe();
  const worn = wear();
  await breathe();
  renderer.initTexture(worn);
  await breathe();

  const shared = {
    uInk: { value: engraving },
    uWear: { value: worn },
    uKey: { value: new Vector3() },
    uEye: { value: new Vector3() },
    uOut: { value: new Matrix3() },
    uSpin: { value: [0, 0, 0] },
    uTurn: { value: 0 },
    uGlow: { value: 1 },
    uShadow: { value: 1 },
    uHalf: { value: new Vector2() },
  };
  // Everything goes through one ordered list, back to front, with premultiplied alpha.
  const material = (vertexShader, fragmentShader, options, own) =>
    new ShaderMaterial({
      vertexShader, fragmentShader, uniforms: { ...shared, ...own },
      transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, ...options,
    });

  const walls = faces();
  const parts = [
    [plate(150, 0), material(lampVertex, shadowFragment, { depthWrite: false, depthTest: false }), scene],
    [turnedParts(walls), material(metalVertex, metalFragment, {}, { uStep: { value: TAU / WEDGES } }), parts3d],
    [focusGrip(), material(metalVertex, metalFragment, {}, { uStep: { value: TAU / HILLS } }), parts3d],
    [plate(26, -27), material(lampVertex, lampFragment, {}), parts3d],
    [blades(), material(bladeVertex, bladeFragment, {}), parts3d],
    [dome(), material(glassVertex, glassFragment, { depthWrite: false }, { uStep: { value: TAU / 72 } }), parts3d],
  ];
  const meshes = parts.map(([geometry, mat, parent], i) => {
    const mesh = new Mesh(geometry, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = i;
    parent.add(mesh);
    return mesh;
  });
  meshes[0].position.z = -85;
  await breathe();

  const point = new Vector3();
  /** focus runs from the nearest distance (0) to infinity (1); opening overrides the stop, for the shutter */
  const render = ({ yaw, pitch, stop, focus, opening = openingAt(stop), shadow = 1 }) => {
    lens.rotation.set(pitch, yaw, 0, "YXZ");
    lens.updateMatrixWorld();
    shared.uOut.value.setFromMatrix4(parts3d.matrixWorld);
    shared.uKey.value.set(...KEY).applyMatrix3(shared.uOut.value.clone().transpose());
    camera.getWorldPosition(point);
    shared.uEye.value.copy(parts3d.worldToLocal(point));
    shared.uSpin.value[FOCUS] = FOCUS_TRAVEL - extension(focus < 1 ? NEAREST / (1 - focus) : Infinity) * RING_PER_MM;
    shared.uSpin.value[APERTURE] = -stop * RING_PER_STOP;
    shared.uTurn.value = bladeTurn(opening);
    shared.uGlow.value = Math.min(1, Math.max(0, opening / openingAt(0)) ** 2);
    shared.uShadow.value = shadow;
    renderer.getDrawingBufferSize(shared.uHalf.value).multiplyScalar(0.5);
    renderer.render(scene, camera);
  };

  // Safari finishes a program only when it is first used, and the page stands still meanwhile. So one part at a time.
  for (const mesh of meshes) {
    await renderer.compileAsync(mesh, camera, scene);
    for (const other of meshes) other.visible = other === mesh;
    render(REST);
    await breathe();
  }
  for (const mesh of meshes) mesh.visible = true;

  return {
    renderer,
    scene,
    camera,
    render,
    resize(next, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(next, next, false);
    },
    dispose() {
      for (const mesh of meshes) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      engraving.dispose();
      worn.dispose();
      renderer.dispose();
      if (!context.isContextLost()) renderer.forceContextLoss(); // gives the memory back now, not some time later
    },
  };
}
