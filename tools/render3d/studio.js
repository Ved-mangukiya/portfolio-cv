/**
 * The room every prop of the site is photographed in. Runs in a browser page that render.mjs opens.
 *
 * One frame is the average of many exposures. For each of them the lights stand somewhere else on their own soft box,
 * the sky shines from another side, and the camera looks through another spot of its lens and of the pixel. Together
 * they give what one exposure cannot: soft shadows, dark corners, depth of field and clean edges.
 *
 * A scene file exports
 *   {
 *     size: [w, h], frames, samples = 24,
 *     sheet: { cols } | undefined      one picture with every frame on it, or one file a frame
 *     quality = 80, exposure = 1,
 *     build(studio) => (at 0–1, i) => void      puts things into studio.scene, returns the pose of a frame
 *   }
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import archivo from "../../src/assets/fonts/archivo-core.woff2";
import film from "SCENE";

const [W, H] = film.size;
const canvas = document.createElement("canvas");
document.body.append(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 200);
camera.position.set(0, 0, 10);

/** Repeatable randomness. */
export function seeded(seed = 1) {
  let s = (seed * 2654435761) | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Low-discrepancy points, so a few exposures already cover a lens evenly. */
const halton = (i, base) => {
  let f = 1;
  let r = 0;
  for (let n = i + 1; n > 0; n = Math.floor(n / base)) r += (n % base) * (f /= base);
  return r;
};
const disc = (u, v) => {
  const r = Math.sqrt(u);
  return [r * Math.cos(v * Math.PI * 2), r * Math.sin(v * Math.PI * 2)];
};

const lights = [];
const lens = { focus: null, open: 0 };

/** A soft box: a light that throws a shadow whose edge gets softer with the distance. `reach` is half the size of the lit area. */
function softbox({ from, to = [0, 0, 0], radius = 1, power = 3, colour = 0xffffff, reach = 4, map = 1024, bias = -0.0006 }) {
  const light = new THREE.DirectionalLight(colour, power);
  light.castShadow = true;
  light.shadow.mapSize.set(map, map);
  light.shadow.bias = bias;
  light.shadow.normalBias = 0.012;
  const box = light.shadow.camera;
  Object.assign(box, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: 80 });
  scene.add(light, light.target);
  const entry = { light, from: new THREE.Vector3(...from), to: new THREE.Vector3(...to), radius, sky: false };
  lights.push(entry);
  return entry;
}

/** Light from everywhere above. Corners and undersides stay darker, because every exposure lets it shine from another side. */
function sky({ power = 1.4, colour = 0xdfe6f0, reach = 4, up = [0, 1, 0], spread = 1, map = 1024, to = [0, 0, 0] } = {}) {
  const entry = softbox({ from: up.map((v) => v * 20), to, power, colour, reach, map });
  Object.assign(entry, { sky: true, up: new THREE.Vector3(...up).normalize(), spread });
  return entry;
}

/** What shiny things reflect: glowing cards in a dark room. [{ at, size: [w, h], power, colour }] */
function reflections(cards, { ground = 0x050505, level = 1 } = {}) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(ground);
  for (const { at, size, power = 5, colour = 0xffffff, round = false } of cards) {
    const shape = round ? new THREE.CircleGeometry(size[0] / 2, 48) : new THREE.PlaneGeometry(...size);
    const card = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side: THREE.DoubleSide }));
    card.position.set(...at);
    card.lookAt(0, 0, 0);
    room.add(card);
  }
  const baker = new THREE.PMREMGenerator(renderer);
  scene.environment = baker.fromScene(room, 0.012, 0.1, 200).texture;
  scene.environmentIntensity = level;
  baker.dispose();
}

/** A texture drawn by hand. */
function texture(w, h, draw, { colour = true, repeat = false } = {}) {
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  draw(sheet.getContext("2d"), w, h);
  const map = new THREE.CanvasTexture(sheet);
  map.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  map.anisotropy = 8;
  if (repeat) map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

const shadowed = (object) => {
  object.traverse((part) => {
    if (!part.isMesh) return;
    part.castShadow = true;
    part.receiveShadow = true;
  });
  return object;
};
const mesh = (geometry, material, parent = scene) => {
  const part = new THREE.Mesh(geometry, material);
  part.castShadow = true;
  part.receiveShadow = true;
  parent.add(part);
  return part;
};
/** An invisible floor or wall that only shows the shadow on it. */
const catcher = ({ size = 40, at = [0, 0, 0], tilt = -Math.PI / 2, strength = 0.5 } = {}) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ opacity: strength }));
  floor.rotation.x = tilt;
  floor.position.set(...at);
  floor.receiveShadow = true;
  scene.add(floor);
  return floor;
};

/** The house light: a warm soft box from the top left, a cool strip on the right, a dim sky. Every prop of the site stands in it. */
function house({ power = 3.6, reach = 4, fill = 1.2, level = 1.15 } = {}) {
  softbox({ from: [-7, 10, 9], radius: 2.4, power, colour: 0xffecd2, reach });
  sky({ power: fill, reach });
  reflections(
    [
      { at: [-7, 8, 7], size: [8, 6], power: 7, colour: 0xffead0 },
      { at: [9, 2, 5], size: [2, 10], power: 4.2, colour: 0xd4e2ff },
      { at: [0, -9, 4], size: [16, 5], power: 0.5, colour: 0xc9a57a },
      { at: [-1, 3, 14], size: [10, 6], power: 0.8, colour: 0xfff4e6 },
      { at: [4, 12, -3], size: [9, 3], power: 3, colour: 0xffffff },
    ],
    { ground: 0x14110e, level }
  );
}
/** The materials of the props that are already on the page. */
const stuff = {
  brass: (o) => new THREE.MeshPhysicalMaterial({ color: 0xe0b878, metalness: 1, roughness: 0.27, clearcoat: 0.25, clearcoatRoughness: 0.2, ...o }),
  steel: (o) => new THREE.MeshPhysicalMaterial({ color: 0xc8ccd2, metalness: 1, roughness: 0.3, ...o }),
  black: (o) => new THREE.MeshPhysicalMaterial({ color: 0x1b1b1d, metalness: 0.55, roughness: 0.4, clearcoat: 0.25, ...o }),
  rubber: (o) => new THREE.MeshStandardMaterial({ color: 0x151515, metalness: 0, roughness: 0.82, ...o }),
  crimson: (o) => new THREE.MeshPhysicalMaterial({ color: 0xa63a2e, metalness: 0, roughness: 0.45, clearcoat: 0.4, ...o }),
  linen: (o) => new THREE.MeshStandardMaterial({ color: 0xe4e0d6, metalness: 0, roughness: 0.9, ...o }),
};

const studio = {
  THREE, scene, camera, renderer, RoundedBoxGeometry, mergeGeometries, W, H,
  softbox, sky, reflections, house, stuff, texture, shadowed, mesh, catcher, seeded,
  /** What is sharp, and how far the lens is open (in scene units). */
  focus: (point, open = 0) => Object.assign(lens, { focus: point && new THREE.Vector3(...point), open }),
};

/* ---- many exposures, one picture ---- */
const float = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true };
const one = new THREE.WebGLRenderTarget(W, H, float);
const all = new THREE.WebGLRenderTarget(W, H, { ...float, type: THREE.FloatType, depthBuffer: false });
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pass = (fragmentShader, uniforms, extra) => {
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: "varying vec2 at; void main(){ at = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra })
  );
  quad.frustumCulled = false;
  const stage = new THREE.Scene();
  stage.add(quad);
  return { stage, uniforms };
};
const add = pass("uniform sampler2D map; uniform float share; varying vec2 at; void main(){ gl_FragColor = min(texture2D(map, at), vec4(24.)) * share; }", { map: { value: one.texture }, share: { value: 1 } }, {
  transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
});
// Tone curve: a filmic shoulder that keeps hues (AgX would grey the brass). Then the sRGB curve, premultiplied for the canvas.
const develop = pass(
  `uniform sampler2D map; uniform float exposure; varying vec2 at;
   vec3 curve(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
   void main(){
     vec4 c = texture2D(map, at);
     float a = clamp(c.a, 0., 1.);
     vec3 k = a > .0005 ? c.rgb / a : vec3(0.);
     k = curve(k * exposure * .62);
     k = mix(k * 12.92, 1.055 * pow(max(k, vec3(.0031308)), vec3(1. / 2.4)) - .055, step(.0031308, k));
     gl_FragColor = vec4(k * a, a);
   }`,
  { map: { value: all.texture }, exposure: { value: film.exposure ?? 1 } },
  { transparent: true, blending: THREE.NoBlending }
);

const right = new THREE.Vector3();
const above = new THREE.Vector3();
const away = new THREE.Vector3();
let pose;

window.expose = async (i, samples) => {
  const count = samples || film.samples || 24;
  pose(film.frames > 1 ? i / (film.frames - 1) : 0, i);
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const home = camera.position.clone();
  const turn = camera.quaternion.clone();
  camera.matrixWorld.extractBasis(right, above, away);
  renderer.setRenderTarget(all);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  for (let n = 0; n < count; n += 1) {
    for (const { light, from, to, radius, sky: open, up, spread } of lights) {
      const [a, b] = disc(halton(n, 2), halton(n, 3));
      away.copy(from).sub(to).normalize();
      const side = Math.abs(away.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const x = side.clone().cross(away).normalize();
      const y = away.clone().cross(x);
      if (open) {
        // Cosine-weighted over the half dome.
        const lift = Math.sqrt(Math.max(0.02, 1 - (a * a + b * b) * spread * spread));
        light.position.copy(to).addScaledVector(x, a * spread * 20).addScaledVector(y, b * spread * 20).addScaledVector(up, lift * 20);
      } else light.position.copy(from).addScaledVector(x, a * radius).addScaledVector(y, b * radius);
      light.target.position.copy(to);
      light.target.updateMatrixWorld();
      light.updateMatrixWorld();
    }
    camera.setViewOffset(W, H, halton(n, 5) - 0.5, halton(n, 7) - 0.5, W, H);
    if (lens.focus && lens.open) {
      const [a, b] = disc(halton(n, 11), halton(n, 13));
      camera.matrixWorld.extractBasis(right, above, away);
      camera.position.copy(home).addScaledVector(right, a * lens.open).addScaledVector(above, b * lens.open);
      // Turn just enough that the sharp point stays where it was.
      const before = lens.focus.clone().sub(home).normalize();
      const after = lens.focus.clone().sub(camera.position).normalize();
      camera.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(before, after)).multiply(turn);
    }
    camera.updateMatrixWorld(true);
    renderer.setRenderTarget(one);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(all);
    renderer.autoClear = false;
    add.uniforms.share.value = 1 / count;
    renderer.render(add.stage, flat);
    renderer.autoClear = true;
    camera.position.copy(home);
    camera.quaternion.copy(turn);
  }
  camera.clearViewOffset();
  renderer.setRenderTarget(null);
  renderer.clear();
  renderer.render(develop.stage, flat);
  return canvas.toDataURL("image/png").slice(22);
};

window.ready = (async () => {
  const face = new FontFace("Archivo", `url(${archivo})`, { weight: "100 900", stretch: "62% 125%" });
  document.fonts.add(await face.load());
  pose = (await film.build(studio)) || (() => {});
  return { size: film.size, frames: film.frames, sheet: film.sheet, quality: film.quality ?? 80, name: film.name };
})();
