#!/usr/bin/env node
/**
 * Draws the lens the way its maker would: the same rings, barrel and blades as the 3D model, seen through
 * the same camera, so the drawing lies exactly under the photograph of the lens.
 *
 *   node tools/lens-drawing.mjs            writes src/components/acts/opening/lensDrawing.js
 *   node tools/lens-drawing.mjs --check    also lays it over the still: tools/.cache/shots/lens-drawing.png
 *
 * Run it again whenever the model or its resting pose changes. A circle seen through a camera is always an
 * ellipse, so every ring is one exact SVG arc. Units: the picture of the lens is 1000 wide.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LENS = join(ROOT, "src/components/scene/lens");
const OUT = join(ROOT, "src/components/acts/opening/lensDrawing.js");
const esbuild = createRequire(join(ROOT, "package.json"))("esbuild");

/** The model keeps most of its numbers to itself, so read them out of a copy with a few more exports. */
const wanted = { "model.js": ["PROFILE", "DISTANCE", "PIVOT"], "optics.js": [] };
const { outputFiles } = await esbuild.build({
  stdin: { contents: `export * from "./model.js"; export * from "./optics.js";`, resolveDir: LENS },
  bundle: true, format: "esm", write: false, logLevel: "error",
  plugins: [{
    name: "open-up",
    setup: (b) => b.onLoad({ filter: /lens[\\/](model|optics)\.js$/ }, ({ path }) => ({
      contents: `${readFileSync(path, "utf8")}\n${wanted[path.split(/[\\/]/).pop()].length ? `export { ${wanted[path.split(/[\\/]/).pop()].join(", ")} };` : ""}`,
      resolveDir: LENS,
    })),
  }],
});
const { PROFILE, DISTANCE, PIVOT, FRAME, REST, BLADE, BLADES, FOCAL, openingAt, bladeTurn } =
  await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`);

/* ---------- The camera ---------- */
const EYE = [4.6, 0.2, DISTANCE];
const [cy, sy, cp, sp] = [Math.cos(REST.yaw), Math.sin(REST.yaw), Math.cos(REST.pitch), Math.sin(REST.pitch)];
const turned = ([x, y, z]) => {
  const [y1, z1] = [y * cp - z * sp, y * sp + z * cp];
  return [x * cy + z1 * sy, y1, -x * sy + z1 * cy];
};
/** A point of the lens in homogeneous picture coordinates. */
const cast = ([x, y, z], w = 1) => {
  const [X, Y, Z] = turned([x, y, z - PIVOT * w]);
  const k = DISTANCE / FRAME;
  const depth = EYE[2] * w - Z;
  return [500 * depth + 500 * k * (X - EYE[0] * w), 500 * depth - 500 * k * (Y - EYE[1] * w), depth];
};
const project = (p) => {
  const [x, y, w] = cast(p);
  return [x / w, y / w];
};
/** Where the eye is, seen from the lens. Decides which side of the barrel shows. */
const eye = (() => {
  const [x, y, z] = EYE;
  const [x1, z1] = [x * cy - z * sy, x * sy + z * cy];
  return [x1, y * cp + z1 * sp, -y * sp + z1 * cp + PIVOT];
})();

/* ---------- Circles become ellipses ---------- */
const inverse = (m) => {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((v) => v / det);
};
function ellipse([x, y, z], r) {
  const cols = [cast([1, 0, 0], 0), cast([0, 1, 0], 0), cast([x, y, z])];
  const n = inverse([cols[0][0], cols[1][0], cols[2][0], cols[0][1], cols[1][1], cols[2][1], cols[0][2], cols[1][2], cols[2][2]]);
  // Conic: a circle u² + v² = r² carried through the camera.
  const q = [1, 1, -r * r];
  const c = (i, j) => [0, 1, 2].reduce((s, k) => s + n[k * 3 + i] * q[k] * n[k * 3 + j], 0);
  const [A, B, C, D, E, F] = [c(0, 0), 2 * c(0, 1), c(1, 1), 2 * c(0, 2), 2 * c(1, 2), c(2, 2)];
  const det = B * B - 4 * A * C;
  const cx = (2 * C * D - B * E) / det, cyy = (2 * A * E - B * D) / det;
  const inner = 2 * (A * E * E + C * D * D - B * D * E + det * F);
  const root = Math.hypot(A - C, B);
  const rx = -Math.sqrt(inner * (A + C + root)) / det, ry = -Math.sqrt(inner * (A + C - root)) / det;
  const turn = B === 0 ? (A < C ? 0 : 90) : (Math.atan2(C - A - root, B) * 180) / Math.PI;
  return { cx, cy: cyy, rx, ry, turn };
}

/* ---------- Drawing ---------- */
const f = (v) => String(Math.round(v * 10) / 10);
const pt = (p) => `${f(p[0])} ${f(p[1])}`;
const onRing = (r, z, a) => [r * Math.cos(a), r * Math.sin(a), z];
/** Part of a circle, drawn as one arc. Angles run anticlockwise as you look at the front of the lens. */
function arc(centre, r, from, to, move = true) {
  const e = ellipse(centre, r);
  const at = (a) => project([centre[0] + r * Math.cos(a), centre[1] + r * Math.sin(a), centre[2]]);
  const size = `${f(e.rx)} ${f(e.ry)} ${f(e.turn)}`;
  const span = to - from;
  if (Math.abs(span) > Math.PI * 1.99) return `M${pt(at(from))}A${size} 0 0 ${pt(at(from + Math.PI))}A${size} 0 0 ${pt(at(from))}Z`;
  return `${move ? `M${pt(at(from))}` : ""}A${size} ${Math.abs(span) > Math.PI ? 1 : 0} ${span > 0 ? 0 : 1} ${pt(at(to))}`;
}
const ring = (r, z) => arc([0, 0, z], r, 0, Math.PI * 2);

/** The edges you can see from the front: both rims of every engraved face, the lip, and the housing of the iris. */
const fronts = [[43, -21], [BLADE.bore, -20.5]];
for (const { points, finish, row = [] } of PROFILE.slice(1, 5)) {
  finish.forEach((name, i) => row[i] !== undefined && name !== "satin" && fronts.push(points[i], points[i + 1]));
  const lip = finish.indexOf("lip");
  if (lip > 0) fronts.push(points[lip + 1], points.find(([, z]) => z === -20.5));
}

/** The outline of a cylinder: where its surface turns away from the eye. The same two angles all along it. */
function edges(r) {
  const [d, at] = [Math.hypot(eye[0], eye[1]), Math.atan2(eye[1], eye[0])];
  const half = Math.acos(r / d);
  return [at - half, at + half];
}
const inside = (e, [x, y]) => {
  const t = (-e.turn * Math.PI) / 180;
  const [dx, dy] = [x - e.cx, y - e.cy];
  return ((dx * Math.cos(t) - dy * Math.sin(t)) / e.rx) ** 2 + ((dx * Math.sin(t) + dy * Math.cos(t)) / e.ry) ** 2 < 1;
};
const GRIP = 44.35;
const barrel = [];
const hidden = [];
const lip = ellipse([0, 0, -40], GRIP);
for (const [r, z0, z1] of [[GRIP, -22.6, -40], [41.2, -40, -61], [40.2, -62, -120]]) {
  const [a, b] = edges(r);
  for (const side of [a, b]) {
    // Leave out what the wider ring in front covers.
    let from = z0;
    while (r < GRIP && from > z1 && inside(lip, project(onRing(r, from, side)))) from -= 0.25;
    if (from > z1) barrel.push(`M${pt(project(onRing(r, from, side)))}L${pt(project(onRing(r, z1, side)))}`);
  }
  barrel.push(arc([0, 0, z1], r, a, b));
  if (z1 === -120) hidden.push(arc([0, 0, z1], r, b, a + Math.PI * 2));
}
const grip = Array.from({ length: 12 }, (_, i) => {
  // Twelve knurled hills with a hollow between them, seen from the front of the ring.
  const step = (Math.PI * 2) / 12;
  const a = -(i * step) - 0.02;
  const [from, to, next] = [a, a - 0.62 * step, a - step];
  const dip = project(onRing(41.2, -22.6, (to + next) / 2));
  return `${arc([0, 0, -22.6], GRIP, from, to)}Q${pt(dip)} ${pt(project(onRing(GRIP, -22.6, next)))}`;
}).join("");

/** Nine blades wide open. Each edge runs from the housing to where the next blade covers it. */
const turn = bladeTurn(openingAt(REST.stop));
const centre = [BLADE.pivot * (1 - Math.cos(turn)), -BLADE.pivot * Math.sin(turn)];
const spin = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const above = spin(centre, -(Math.PI * 2) / BLADES);
let seen = [];
for (let i = 0; i <= 2000; i += 1) {
  const a = BLADE.from + ((BLADE.to - BLADE.from) * i) / 2000 + turn;
  const q = [centre[0] + BLADE.arc * Math.cos(a), centre[1] + BLADE.arc * Math.sin(a)];
  if (Math.hypot(...q) <= BLADE.bore && Math.hypot(q[0] - above[0], q[1] - above[1]) < BLADE.arc) seen.push(a);
}
const blades = Array.from({ length: BLADES }, (_, i) => {
  const place = ((i + 0.25) / BLADES) * Math.PI * 2;
  return arc([...spin(centre, place), -22.4], BLADE.arc, seen[0] + place, seen.at(-1) + place);
});

const axis = [project([0, 0, 150]), project([0, 0, -150])];
const open = openingAt(REST.stop) * 2;
const across = [Math.PI * 0.75, Math.PI * 1.75].map((a) => project(onRing(open / 2, -22.4, a)));
const deg = (r) => Math.round(Math.abs((r * 180) / Math.PI));

const drawing = {
  rings: fronts.sort((a, b) => b[0] - a[0]).map(([r, z]) => ring(r, z)).join(""),
  grip,
  barrel: barrel.join(""),
  hidden: hidden.join(""),
  blades: blades.join(""),
  axis: `M${pt(axis[0])}L${pt(axis[1])}`,
  open: `M${pt(across[0])}L${pt(across[1])}`,
  centre: project([0, 0, -22.4]).map(Math.round),
  focal: FOCAL,
  opening: Math.round(open * 10) / 10,
  turned: deg(REST.yaw),
};
const lines = Object.entries(drawing).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`);
writeFileSync(OUT, `/* Written by tools/lens-drawing.mjs from the 3D model. Units: the picture of the lens is 1000 wide. Lengths are in mm. */
export const lensDrawing = {
${lines.join("\n")}
};
`);
console.log(`lens drawing: ${(Buffer.byteLength(lines.join("\n")) / 1024).toFixed(1)} KB, ${fronts.length} rings, ${BLADES} blades`);

if (process.argv.includes("--check")) {
  const sharp = createRequire(join(ROOT, "tools/package.json"))("sharp");
  const shots = join(ROOT, "tools/.cache/shots");
  mkdirSync(shots, { recursive: true });
  const at = process.argv[process.argv.indexOf("--check") + 1];
  const still = [at, join(ROOT, "public/portfolio/stage/lens.webp")].find((p) => p && existsSync(p));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 0 1500 1000" width="1500" height="1000" fill="none" stroke="#6fd3ff" stroke-width="1.6">
    <path d="${drawing.rings}${drawing.grip}${drawing.barrel}"/><path d="${drawing.blades}${drawing.open}" stroke="#ff7a5c"/>
    <path d="${drawing.hidden}" stroke-dasharray="8 6" opacity=".6"/><path d="${drawing.axis}" stroke-dasharray="26 7 5 7"/></svg>`;
  const photo = await sharp(still).resize(1000, 1000).flatten({ background: "#161513" }).toBuffer();
  await sharp({ create: { width: 1500, height: 1000, channels: 3, background: "#161513" } })
    .composite([{ input: photo, left: 150, top: 0 }, { input: Buffer.from(svg), left: 0, top: 0 }])
    .png().toFile(join(shots, "lens-drawing.png"));
  console.log("→ tools/.cache/shots/lens-drawing.png");
}
