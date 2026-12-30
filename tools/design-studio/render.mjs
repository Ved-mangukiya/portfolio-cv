#!/usr/bin/env node
/**
 * Renders a design from its HTML template in headless Chrome, and checks it on the way.
 *
 *   node tools/design-studio/render.mjs <id>            draft: 1x previews to look at, plus a lint report
 *   node tools/design-studio/render.mjs <id> p2         only one board or page
 *   node tools/design-studio/render.mjs <id> --xray     draft with the framework from meta/<id>.json drawn on top
 *   node tools/design-studio/render.mjs <id> --final    2x render -> PNG master + 1400px WebP + 600px thumb
 *
 * Templates live in templates/<id>/. main.html is the board shown on the site; p1.html, p2.html …
 * are extra pages for the gallery. Each file states its size: <meta name="board" content="1600x1000">.
 *
 * Fonts may come from Google Fonts (cached on disk). Every other remote request is blocked.
 * A template that draws asynchronously (WebGL, canvas) sets window.__ready = false at the top
 * and window.__ready = true once the picture is finished.
 *
 * Lint opt-outs, for when it is on purpose:
 *   data-bleed    text may be cropped by the board or a frame
 *   data-overlap  text may sit on top of other text
 *   data-micro    very small text used as texture, not for reading
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { withSlot } from "../lib/lock.mjs";
import { writeSmall } from "../lib/small.mjs";
import { steadyScreenshot } from "../lib/tiled.mjs";
import { frameworkSvg } from "./xray.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = join(ROOT, "..", "..");
const CACHE = join(ROOT, "..", ".cache");
const PREVIEW = join(CACHE, "preview");
const FONTS = join(CACHE, "fonts");
const MASTERS = join(REPO, "public/portfolio/masters");
const POSTS = join(REPO, "public/portfolio/posts");

/**
 * The 1400px picture the site shows. Halftone, grain and riso speckle make a few of them far heavier than the
 * rest; there a lower quality saves 40% and costs about 1 dB, which nobody sees in a dot screen.
 */
async function writeDisplay(png, file) {
  const base = sharp(png, { limitInputPixels: false }).resize({ width: 1400, withoutEnlargement: true });
  let out;
  for (const quality of [86, 72, 60, 50]) {
    out = await base.clone().webp({ quality, ...(quality < 86 && { effort: 6, smartSubsample: true }) }).toBuffer({ resolveWithObject: true });
    if (out.info.size <= 420 * 1024) break;
  }
  writeFileSync(file, out.data);
  return out.info;
}

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const [id, ...only] = args.filter((a) => !a.startsWith("--"));
const final = flags.has("--final");
const xray = flags.has("--xray");

if (!id) {
  console.error("Usage: render.mjs <id> [main|p1|p2 …] [--xray] [--final]");
  process.exit(1);
}
const dir = join(ROOT, "templates", id);
if (!existsSync(join(dir, "main.html"))) {
  console.error(`render: ${join("templates", id, "main.html")} does not exist`);
  process.exit(1);
}
const boards = readdirSync(dir)
  .filter((f) => /^(main|p\d+)\.html$/.test(f))
  .map((f) => f.replace(".html", ""))
  .sort((a, b) => (a === "main" ? -1 : b === "main" ? 1 : Number(a.slice(1)) - Number(b.slice(1))))
  .filter((b) => !only.length || only.includes(b));

for (const d of [PREVIEW, FONTS, MASTERS, POSTS]) mkdirSync(d, { recursive: true });

async function serveFont(route) {
  const url = route.request().url();
  const base = join(FONTS, createHash("sha1").update(url).digest("hex"));
  if (existsSync(`${base}.json`)) {
    return route.fulfill({ ...JSON.parse(readFileSync(`${base}.json`, "utf8")), body: readFileSync(base) });
  }
  const res = await route.fetch({ timeout: 30000 });
  const body = await res.body();
  const head = {
    status: res.status(),
    headers: { "content-type": res.headers()["content-type"] || "", "access-control-allow-origin": "*" },
  };
  if (res.ok()) {
    writeFileSync(base, body);
    writeFileSync(`${base}.json`, JSON.stringify(head));
  }
  return route.fulfill({ ...head, body });
}

/** Runs inside the page. Finds the mistakes a tired designer misses. */
function lintPage() {
  const problems = [];
  const W = window.innerWidth;
  const H = window.innerHeight;
  const say = (el) => `"${(el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 44)}"`;

  document.querySelectorAll("img, svg image").forEach((img) => {
    if (img.tagName === "IMG" && img.naturalWidth === 0) problems.push(`broken image ${img.getAttribute("src")}`);
  });

  const loaded = new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, "")));
  const generic = /^(serif|sans-serif|monospace|system-ui|ui-monospace|menlo|georgia|arial|helvetica|cursive|fantasy|inherit)$/i;
  const missing = new Set();

  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    if (!node.data.trim() || !el || el.closest("script,style,defs,noscript")) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || Number(cs.opacity) === 0 || cs.display === "none") continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    if (!rects.length) continue;
    const box = {
      l: Math.min(...rects.map((r) => r.left)),
      t: Math.min(...rects.map((r) => r.top)),
      r: Math.max(...rects.map((r) => r.right)),
      b: Math.max(...rects.map((r) => r.bottom)),
    };
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    if (!generic.test(family) && !loaded.has(family)) missing.add(family);
    const size = parseFloat(cs.fontSize);
    const isSvg = Boolean(el.closest("svg"));
    texts.push({ el, box, size, isSvg });

    if (!el.closest("[data-bleed]")) {
      const slack = Math.max(2, size * 0.12);
      if (box.l < -slack || box.t < -slack || box.r > W + slack || box.b > H + slack) {
        problems.push(`text runs off the board ${say(el)}`);
      } else {
        for (let p = el; p && p !== document.body; p = p.parentElement) {
          const ps = getComputedStyle(p);
          if (ps.overflow === "visible" && ps.overflowX === "visible") continue;
          if (p.tagName.toLowerCase() === "svg") continue;
          const pr = p.getBoundingClientRect();
          if (box.r > pr.right + slack || box.b > pr.bottom + slack || box.l < pr.left - slack || box.t < pr.top - slack) {
            problems.push(`text clipped by its container ${say(el)}`);
            break;
          }
        }
      }
    }
    if (size < 9 && !isSvg && !el.closest("[data-micro]")) {
      problems.push(`${size.toFixed(1)}px text is too small to read ${say(el)}`);
    }
  }
  missing.forEach((f) => problems.push(`font "${f}" did not load, a fallback is showing`));

  const free = texts.filter((t) => !t.el.closest("[data-overlap]"));
  const seen = new Set();
  for (let i = 0; i < free.length; i += 1) {
    for (let j = i + 1; j < free.length; j += 1) {
      const a = free[i];
      const b = free[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.box.r, b.box.r) - Math.max(a.box.l, b.box.l);
      const h = Math.min(a.box.b, b.box.b) - Math.max(a.box.t, b.box.t);
      if (w <= 2 || h <= 2) continue;
      const area = (t) => (t.box.r - t.box.l) * (t.box.b - t.box.t);
      if ((w * h) / Math.min(area(a), area(b)) < 0.18) continue;
      const key = `${say(a.el)} and ${say(b.el)}`;
      if (!seen.has(key)) problems.push(`text overlaps: ${key}`);
      seen.add(key);
    }
  }
  if (document.documentElement.scrollWidth > W + 1 || document.documentElement.scrollHeight > H + 1) {
    problems.push(
      `content is ${document.documentElement.scrollWidth}×${document.documentElement.scrollHeight} on a ${W}×${H} board (fine if html/body hide overflow on purpose)`
    );
  }
  if (/lorem ipsum|dolor sit amet/i.test(document.body.innerText)) problems.push("placeholder lorem ipsum text");
  return [...new Set(problems)];
}

async function writeMaster(png, file) {
  const base = sharp(png).resize({ width: 1800, withoutEnlargement: true }).removeAlpha();
  const lossless = await base.clone().png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
  if (lossless.length <= 2.2e6) {
    writeFileSync(file, lossless);
    return { bytes: lossless.length, kind: "lossless" };
  }
  const indexed = await base.clone().png({ palette: true, colours: 256, dither: 1, effort: 8 }).toBuffer();
  writeFileSync(file, indexed);
  return { bytes: indexed.length, kind: "256-colour" };
}

const kb = (n) => `${Math.round(n / 1024)}KB`;
let failed = false;

await withSlot("render", 2, async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--allow-file-access-from-files", "--use-angle=metal", "--ignore-gpu-blocklist", "--force-color-profile=srgb"],
  });
  try {
    for (const board of boards) {
      const file = join(dir, `${board}.html`);
      const size = readFileSync(file, "utf8").match(/<meta\s+name=["']board["']\s+content=["'](\d+)\s*x\s*(\d+)["']/i);
      if (!size) {
        console.log(`✗ ${id}/${board}: add <meta name="board" content="WIDTHxHEIGHT">`);
        failed = true;
        continue;
      }
      const viewport = { width: Number(size[1]), height: Number(size[2]) };
      const page = await browser.newPage({ viewport, deviceScaleFactor: final ? 2 : 1 });
      const problems = [];
      page.on("pageerror", (e) => problems.push(`script error: ${e.message.slice(0, 160)}`));
      page.on("requestfailed", (r) => {
        if (!r.url().startsWith("data:")) problems.push(`could not load ${r.url().slice(-90)}`);
      });
      await page.route(/^https?:/, (route) =>
        /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(route.request().url())
          ? serveFont(route).catch(() => route.abort())
          : route.abort()
      );
      await page.goto(pathToFileURL(file).href, { waitUntil: "load", timeout: 60000 });
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      await page
        .waitForFunction(() => window.__ready !== false, null, { timeout: 45000 })
        .catch(() => problems.push("window.__ready never became true"));
      await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
      problems.push(...(await page.evaluate(lintPage)));

      const png = await steadyScreenshot(page);
      await page.close();

      const name = board === "main" ? id : `${id}-${board}`;
      let picture = sharp(png);
      if (xray && board === "main") {
        const metaFile = join(ROOT, "meta", `${id}.json`);
        if (existsSync(metaFile)) {
          const scale = final ? 2 : 1;
          const svg = frameworkSvg(JSON.parse(readFileSync(metaFile, "utf8")).framework, viewport.width * scale, viewport.height * scale);
          picture = sharp(await sharp(png).modulate({ brightness: 0.72 }).composite([{ input: Buffer.from(svg) }]).png().toBuffer());
        } else {
          problems.push(`no meta/${id}.json yet, so there is no framework to draw`);
        }
      }
      const previewFile = join(PREVIEW, `${name}${xray ? "-xray" : ""}.jpg`);
      await picture.resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 84 }).toFile(previewFile);

      let written = "";
      if (final) {
        const master = await writeMaster(png, join(MASTERS, `${name}.png`));
        const display = await writeDisplay(png, join(POSTS, `${name}.webp`));
        written = ` | master ${kb(master.bytes)} ${master.kind} | webp ${kb(display.size)} ${display.width}×${display.height}`;
        written += ` | small ${kb(await writeSmall(png, join(POSTS, `${name}-600.webp`)))}`;
      }
      console.log(`${problems.length ? "✗" : "✓"} ${name} ${viewport.width}×${viewport.height}${written}\n  LOOK AT: ${previewFile}`);
      problems.slice(0, 14).forEach((p) => console.log(`  - ${p}`));
      if (problems.length > 14) console.log(`  - … and ${problems.length - 14} more`);
      if (problems.length) failed = true;
    }
  } finally {
    await browser.close();
  }
});
if (failed) process.exitCode = 1;
