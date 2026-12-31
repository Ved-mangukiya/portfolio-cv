/**
 * Photographs a prop for the site, frame by frame, on the processor. The site only plays the pictures.
 *
 *   node tools/render3d/render.mjs loupe --look 0,10,20 --samples 6      a contact sheet of a few frames, quickly
 *   node tools/render3d/render.mjs loupe --write                         every frame into public/portfolio/stage/
 *   … --out /some/where.png      where the contact sheet goes (default tools/.cache/render3d/<scene>.png)
 *   … --parts 2                  split the frames over two browsers
 *   … --slot name                wait in another queue than the other renders (two at a time in each)
 *   … --keep dir                 put every finished frame there, and take the ones that are there already: a render that was stopped goes on where it was
 */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { withSlot } from "../lib/lock.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const fromRoot = createRequire(join(ROOT, "package.json"));
const fromTools = createRequire(join(ROOT, "tools/package.json"));
const { build } = fromRoot("esbuild");
const sharp = fromTools("sharp");
const { chromium } = fromTools("playwright-core");

const [name, ...rest] = process.argv.slice(2);
const opt = (key, other) => (rest.includes(`--${key}`) ? rest[rest.indexOf(`--${key}`) + 1] : other);
const write = rest.includes("--write");
const keep = opt("keep");
if (keep) mkdirSync(keep, { recursive: true });

const { outputFiles } = await build({
  entryPoints: [join(HERE, "studio.js")],
  bundle: true,
  write: false,
  format: "iife",
  logLevel: "error",
  nodePaths: [join(ROOT, "node_modules")],
  alias: { SCENE: join(HERE, "scenes", `${name}.js`) },
  loader: { ".woff2": "dataurl", ".webp": "dataurl", ".png": "dataurl", ".glsl": "text" },
});

async function shoot(frames, samples) {
  return withSlot(opt("slot", "photo"), 2, async () => {
    const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
    try {
      const page = await browser.newPage();
      page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text()) && console.log(m.text().slice(0, 400)));
      page.on("pageerror", (e) => console.log("ERROR", e.stack?.slice(0, 800)));
      await page.setContent("<body style='margin:0;background:transparent'></body>");
      await page.addScriptTag({ content: outputFiles[0].text });
      const film = await page.evaluate(() => window.ready);
      const list = frames === "all" ? Array.from({ length: film.frames }, (_, i) => i) : typeof frames === "function" ? frames(film.frames) : frames;
      const shots = [];
      for (const i of list) {
        const file = keep && join(keep, `${i}.png`);
        const png = file && existsSync(file) ? readFileSync(file) : Buffer.from(await page.evaluate(([n, s]) => window.expose(n, s), [i, samples]), "base64");
        if (file) writeFileSync(file, png);
        shots.push([i, png]);
      }
      return { film, shots };
    } finally {
      await browser.close();
    }
  }, { timeoutMs: 900000 });
}

const started = Date.now();
const samples = Number(opt("samples", 0)) || 0;
const seconds = () => `${((Date.now() - started) / 1000).toFixed(1)} s`;

async function contact(film, shots, cols, file, ground) {
  const [w, h] = film.size;
  const across = Math.min(cols, shots.length);
  const layers = await Promise.all(shots.map(async ([, png], k) => ({ input: png, left: (k % across) * w, top: Math.floor(k / across) * h })));
  await sharp({ create: { width: across * w, height: Math.ceil(shots.length / across) * h, channels: 4, background: ground } }).composite(layers).png().toFile(file);
}

if (!write) {
  const look = opt("look", "");
  const { film, shots } = await shoot(look ? look.split(",").map(Number) : (n) => [...new Set([0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(p * (n - 1))))], samples || 8);
  const out = opt("out", join(ROOT, "tools/.cache/render3d", `${name}.png`));
  mkdirSync(dirname(out), { recursive: true });
  await contact(film, shots, Number(opt("cols", 3)), out, opt("ground", "#6b6b6b"));
  console.log(`${out}  ${shots.length} frames of ${film.frames}, ${seconds()}`);
} else {
  const parts = Number(opt("parts", 1));
  const done = await Promise.all(Array.from({ length: parts }, (_, k) => shoot((n) => Array.from({ length: n }, (_, i) => i).filter((i) => i % parts === k), samples)));
  const film = done[0].film;
  const shots = done.flatMap((d) => d.shots).sort((a, b) => a[0] - b[0]);
  const label = film.name || name;
  const stage = join(ROOT, "public/portfolio/stage");
  const webp = { quality: film.quality, alphaQuality: 90, effort: 5, smartSubsample: true };
  let bytes = 0;
  if (film.sheet) {
    const { cols } = film.sheet;
    const [w, h] = film.size;
    const rows = Math.ceil(shots.length / cols);
    const file = await sharp({ create: { width: cols * w, height: rows * h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite(shots.map(([, png], k) => ({ input: png, left: (k % cols) * w, top: Math.floor(k / cols) * h })))
      .webp(webp)
      .toFile(join(stage, `${label}.webp`));
    bytes = file.size;
    console.log(`portfolio/stage/${label}.webp  ${cols} × ${rows} cells of ${w} × ${h}, ${shots.length} frames`);
  } else {
    mkdirSync(join(stage, label), { recursive: true });
    const files = await Promise.all(shots.map(([i, png]) => sharp(png).webp(webp).toFile(join(stage, label, `${String(i).padStart(2, "0")}.webp`))));
    bytes = files.reduce((sum, f) => sum + f.size, 0);
    console.log(`portfolio/stage/${label}/00–${String(shots.length - 1).padStart(2, "0")}.webp  ${film.size.join(" × ")}`);
  }
  console.log(`${Math.round(bytes / 1024)} KB, ${seconds()}`);
}
