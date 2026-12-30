#!/usr/bin/env node
/**
 * Photographs the lens (src/components/scene/lens) and writes the pictures the site shows: the still, and the iris
 * closing in eight steps. Needs the QA server on :5199. Every picture is the average of many slightly shifted frames,
 * which gives clean edges and a real depth of field, so software graphics are fine, only slow.
 *
 *   node tools/qa/render-lens.mjs                a quick draft to look at (tools/.cache/shots/lens.jpg)
 *   node tools/qa/render-lens.mjs --final        public/portfolio/stage/lens.webp and lens-600.webp
 *   node tools/qa/render-lens.mjs --shutter      public/portfolio/stage/lens-shutter.webp
 *   node tools/qa/render-lens.mjs --bench        what one frame of the live model costs, while scrolling
 *   After a change to the model run --final, --shutter and tools/lens-drawing.mjs: all three lie on top of each other.
 *
 *   --gpu            draw with Safari's engine instead of Chrome. On a Mac it reaches the real graphics card even
 *                    where Chrome only has software graphics. No window opens.
 *   --size 700       --frames 6      --name x      --bg "#161513"
 *   --poses '[{"stop":3},{"stop":8,"focus":1,"yaw":-0.2}]'   several drafts in one go
 *   --crop "0.2,0.2,0.4,0.4"   left, top, width and height as parts of the picture, drawn --size pixels wide
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { withSlot } from "../lib/lock.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const CACHE = join(HERE, "..", ".cache");
const SHOTS = join(CACHE, "shots");
const STAGE = join(HERE, "..", "..", "public/portfolio/stage");
const SERVER = "http://localhost:5199/";
mkdirSync(SHOTS, { recursive: true });
mkdirSync(STAGE, { recursive: true });

const argv = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};
const final = Boolean(opt("final", false));
const shutter = Boolean(opt("shutter", false));
const size = Number(opt("size", final ? 1400 : shutter ? 460 : 700));
const frames = Number(opt("frames", final || shutter ? 48 : 6));
const poses = JSON.parse(opt("poses", "[{}]"));
const crop = opt("crop", null)?.split(",").map((v) => Number(v) * 100);
const bg = opt("bg", "#161513");
const name = opt("name", shutter ? "lens-shutter" : "lens");

/* ---------- These two run in the page ---------- */

/** One picture. `pose.step` is a step of the shutter: only what lies behind the front glass. Returns straight-alpha pixels as base64. */
async function photograph({ size, frames, pose, crop }) {
  const { createLens, FRAME, REST } = await import("/src/components/scene/lens/model.js");
  const { SHUT, openingAt } = await import("/src/components/scene/lens/optics.js");
  const { lensShutter } = await import("/src/components/scene/lens/still.js");
  const { step } = pose;
  const { left, top, width: across, height: down } = step ? lensShutter.at : { left: crop?.[0] ?? 0, top: crop?.[1] ?? 0, width: crop?.[2] ?? 100, height: crop?.[3] ?? 100 };
  const width = size;
  const height = Math.round((size * down) / across);
  const full = (size * 100) / across;
  const look = { ...REST, ...pose };
  if (step) look.opening = openingAt(0) + ((SHUT - openingAt(0)) * step) / lensShutter.frames;

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, preserveDrawingBuffer: true });
  const lens = await createLens(canvas, { context: gl, size: 16 });
  const { camera, renderer } = lens;
  renderer.setSize(width, height, false);

  // The average is taken on the graphics card, in linear light: every frame is copied and added to a finer buffer.
  gl.getExtension("EXT_color_buffer_float");
  const buffer = (format) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (format === gl.RGBA16F) gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    return { texture, target };
  };
  const program = (body) => {
    const made = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, "void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0., 1.); }"],
      [gl.FRAGMENT_SHADER, `precision highp float; uniform sampler2D from; out vec4 c; void main() { c = texelFetch(from, ivec2(gl_FragCoord.xy), 0); ${body} }`],
    ]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, `#version 300 es\n${text}`);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return made;
  };
  const pass = (use, from, target, add) => {
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, width, height);
    for (const k of [gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST]) gl.disable(k);
    gl[add ? "enable" : "disable"](gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.colorMask(true, true, true, true);
    gl.useProgram(use);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, from);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const add = program(`c = vec4(mix(c.rgb / 12.92, pow((c.rgb + .055) / 1.055, vec3(2.4)), step(.04045, c.rgb)), c.a) / ${frames}.;`);
  const finish = program("c.rgb = mix(c.rgb * 12.92, 1.055 * pow(c.rgb, vec3(1. / 2.4)) - .055, step(.0031308, c.rgb)) / max(c.a, .002);");
  const [frame, sum, done] = [buffer(gl.RGBA8), buffer(gl.RGBA16F), buffer(gl.RGBA8)];

  const halton = (i, b) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };
  const eye = camera.position.clone();
  const perMm = full / 2 / FRAME;
  for (let i = 0; i < frames; i += 1) {
    // a tent filter for the edges, and a small round aperture for the depth of field; the front rim stays sharp
    const tent = (t) => (t < 0.5 ? Math.sqrt(2 * t) - 1 : 1 - Math.sqrt(2 - 2 * t));
    const dx = frames > 1 ? tent(halton(i + 1, 2)) * 0.75 : 0;
    const dy = frames > 1 ? tent(halton(i + 1, 3)) * 0.75 : 0;
    const a = halton(i + 1, 5) * Math.PI * 2;
    const r = frames > 1 ? Math.sqrt(halton(i + 1, 7)) * 2.2 : 0;
    const ex = Math.cos(a) * r;
    const ey = Math.sin(a) * r;
    camera.position.set(eye.x + ex, eye.y + ey, eye.z);
    camera.setViewOffset(full, full, (left / 100) * full + dx - ex * perMm, (top / 100) * full + dy + ey * perMm, width, height);
    renderer.resetState();
    lens.render(look);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, frame.texture);
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, width, height);
    pass(add, frame.texture, sum.target, true);
    if (i % 8 === 7) await new Promise((next) => setTimeout(next));
  }
  pass(finish, sum.texture, done.target, false);
  const out = new Uint8Array(width * height * 4);
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, out);
  if (gl.isContextLost()) return null; // the browser may replace its first graphics process while it warms up

  // The edge of the front glass on the picture, for cutting the steps of the shutter out along it.
  camera.position.copy(eye);
  camera.clearViewOffset();
  const inside = lens.scene.children.find((c) => c.isGroup).children[0];
  const edge = Array.from({ length: 90 }, (_, i) => {
    const p = eye.clone().set(Math.cos((i * Math.PI) / 45) * 25.9, Math.sin((i * Math.PI) / 45) * 25.9, -4.5);
    inside.localToWorld(p).project(camera);
    return [((p.x + 1) / 2 - left / 100) * full, ((1 - p.y) / 2 - top / 100) * full];
  });
  const info = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  let text = "";
  for (let i = 0; i < out.length; i += 32768) text += String.fromCharCode(...out.subarray(i, i + 32768));
  return { data: btoa(text), width, height, edge, info };
}

/** The scroll through the first screen, drawn as fast as it goes. Reading one pixel back makes every frame wait for the card. */
async function bench({ sizes }) {
  const { createLens, REST } = await import("/src/components/scene/lens/model.js");
  const canvas = document.createElement("canvas");
  document.body.append(canvas);
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  const names = gl.getExtension("WEBGL_debug_renderer_info");
  const pixel = new Uint8Array(4);
  const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  const clock = () => performance.now();
  let from = clock();
  const lens = await createLens(canvas, { context: gl, size: 64 });
  const build = clock() - from;
  from = clock();
  lens.render(REST);
  wait();
  const first = clock() - from;
  const middle = (list) => list.sort((a, b) => a - b)[list.length >> 1];
  const rows = sizes.map(([size, ratio]) => {
    lens.resize(size, ratio);
    const script = [];
    const whole = [];
    const empty = [];
    for (let i = 0; i < 90; i += 1) {
      const k = Math.max(0, i - 10) / 79;
      const a = clock();
      lens.render({ yaw: REST.yaw + 0.05 * k, pitch: REST.pitch, stop: 8 * k, focus: k });
      const b = clock();
      wait();
      const c = clock();
      gl.clear(gl.COLOR_BUFFER_BIT);
      wait();
      if (i >= 10) script.push(b - a), whole.push(c - a), empty.push(clock() - c);
    }
    return { size, ratio, script: middle(script), whole: middle(whole), empty: middle(empty), worst: Math.max(...whole) };
  });
  return { card: gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER), build, first, rows, info: { ...lens.renderer.info.render } };
}

/* ---------- Two ways to run them ---------- */

async function withChrome(work) {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--force-color-profile=srgb", "--disable-gpu-watchdog"] });
  try {
    const page = await browser.newPage();
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/GPU stall|GroupMarker/.test(m.text()) && console.log(`  ${m.type()}: ${m.text().slice(0, 1500)}`));
    page.on("pageerror", (e) => console.log(`  exception: ${e.message}`));
    await page.goto(`${SERVER}robots.txt`); // any plain page: the modules are imported by the tasks
    await page.evaluate(async () => {
      const gl = document.createElement("canvas").getContext("webgl2");
      for (let i = 0; i < 20 && !gl.isContextLost(); i += 1) await new Promise((done) => setTimeout(done, 100));
    });
    await work(async (task, input) => {
      let answer = null;
      for (let tries = 0; !answer && tries < 4; tries += 1) answer = await page.evaluate(task, input);
      return answer;
    });
  } finally {
    await browser.close();
  }
}

async function withWebKit(work) {
  const source = join(HERE, "render-lens.swift");
  const program = join(CACHE, "render-lens");
  if (!existsSync(program) || statSync(program).mtimeMs < statSync(source).mtimeMs) execFileSync("swiftc", ["-O", source, "-o", program]);
  await work(async (task, input) => {
    const script = join(CACHE, `render-lens-${process.pid}.js`);
    writeFileSync(script, `const answer = await (${task})(${JSON.stringify(input)}).catch((e) => console.error(e, e.stack));
      webkit.messageHandlers.answer.postMessage(JSON.stringify(answer ?? null));`);
    const answer = JSON.parse(execFileSync(program, [script, SERVER, "800", "800", "240"], { maxBuffer: 2 ** 28, stdio: ["ignore", "pipe", "inherit"] }));
    rmSync(script);
    if (!answer) throw new Error("The page gave no picture. Its messages are above.");
    return answer;
  });
}

/* ---------- The jobs ---------- */

async function draw(run) {
  const strip = [];
  const list = shutter ? Array.from({ length: Number(opt("steps", 8)) }, (_, i) => ({ step: i + 1 })) : poses;
  for (const [i, pose] of list.entries()) {
    const started = Date.now();
    const { data, width, height, edge, info } = await run(photograph, { size, frames, pose, crop });
    const picture = () => sharp(Buffer.from(data, "base64"), { raw: { width, height, channels: 4 } }).flip(); // rows arrive bottom first
    const file = join(SHOTS, `${name}${list.length > 1 ? `-${i + 1}` : ""}.jpg`);
    await picture().flatten({ background: bg }).jpeg({ quality: 92 }).toFile(file);
    console.log(`${relative(process.cwd(), file)}  ${width}x${height}, ${frames} frames, ${((Date.now() - started) / 1000).toFixed(1)}s · ${info.triangles} triangles, ${info.calls} draw calls`);
    if (shutter) {
      const cut = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><polygon points="${edge.map((p) => p.map((v) => v.toFixed(1))).join(" ")}"/></svg>`;
      const mask = await sharp(Buffer.from(cut)).blur(1.2).png().toBuffer();
      strip.push({ width, height, input: await picture().flatten({ background: "#000" }).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer() });
    }
    if (final && i === 0) {
      for (const [wide, quality, out] of [[1400, 82, "lens.webp"], [600, 80, "lens-600.webp"]]) {
        const webp = await picture().resize({ width: wide, withoutEnlargement: true }).webp({ quality, alphaQuality: 90, effort: 6, smartSubsample: true }).toBuffer();
        writeFileSync(join(STAGE, out), webp);
        console.log(`  public/portfolio/stage/${out}  ${Math.round(webp.length / 1024)}KB`);
      }
    }
  }
  if (shutter) {
    const { width, height } = strip[0];
    const webp = await sharp({ create: { width: width * strip.length, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite(strip.map(({ input }, i) => ({ input, left: i * width, top: 0 })))
      .webp({ quality: Number(opt("quality", 74)), alphaQuality: 80, effort: 6 })
      .toBuffer();
    writeFileSync(join(STAGE, "lens-shutter.webp"), webp);
    console.log(`  public/portfolio/stage/lens-shutter.webp  ${width * strip.length}x${height}, ${Math.round(webp.length / 1024)}KB`);
  }
}

async function time(run) {
  const { card, build, first, rows, info } = await run(bench, { sizes: [[300, 1], [480, 1], [640, 1], [640, 1.5]] });
  const ms = (v) => `${v.toFixed(1)} ms`.padStart(9);
  console.log(`${card} · ${info.triangles} triangles, ${info.calls} draw calls · building ${ms(build)}, first picture ${ms(first)}`);
  console.log("  size          script     whole frame, of that waiting only     slowest");
  for (const r of rows) console.log(`  ${`${r.size} x${r.ratio}`.padEnd(9)} ${ms(r.script)}     ${ms(r.whole)}      ${ms(r.empty)}             ${ms(r.worst)}`);
}

const gpu = Boolean(opt("gpu", false));
// Real graphics hardly need the processor, so they do not queue with the browsers that draw in software.
await withSlot(gpu ? "gpu" : "render", gpu ? 1 : 2, () => (gpu ? withWebKit : withChrome)(opt("bench", false) ? time : draw), { timeoutMs: 1800000 });
