#!/usr/bin/env node
/**
 * Screenshots of one component, or of the whole site, with the checks a tester would run on the way.
 * Needs the QA server (npx vite --config tools/qa/vite.config.js), which is already running.
 *
 *   node tools/qa/shot.mjs acts/ActTwo                          full height at 1440 and 390
 *   node tools/qa/shot.mjs acts/ActTwo --w 1280,768 --lang gu   other widths, Gujarati
 *   node tools/qa/shot.mjs acts/ActTwo --at 0,0.4,1 --pad       viewport shots while scrolling through it
 *   node tools/qa/shot.mjs site --at "#work,#contact"           the real page, at given places (or 0…1)
 *
 *   --props '{"open":true}'  --x NamedExport  --bg paper|dark  --lamp beam|full  --gpu software
 *   --reduce        prefers-reduced-motion        --touch        phone-like pointer
 *   --press "l,x"   press keys first              --click ".sel" click first (repeatable, comma list)
 *   --hover ".sel"  hover first                   --wait 800     extra time before the shot (ms)
 *   --point 0.8,0.3 rest the pointer there, in parts of the screen (for the torch)
 *   --clip ".sel"   only that element             --scale 2      device pixel ratio
 *   --name x        name for the files            --h 900        viewport height
 *   --url http://…  another server, for example the built site
 *
 * Images go to tools/.cache/shots/. Look at them with the Read tool.
 */
import { mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { withSlot } from "../lib/lock.mjs";
import { auditPage } from "./audit.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", ".cache", "shots");
mkdirSync(OUT, { recursive: true });

const argv = process.argv.slice(2);
const target = argv.find((a, i) => !a.startsWith("--") && !(argv[i - 1] || "").startsWith("--"));
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};
if (!target) {
  console.error("Usage: shot.mjs <acts/Name|site> [options]. Options are listed at the top of the file.");
  process.exit(1);
}

const base = String(opt("url", "http://localhost:5199")).replace(/\/$/, "");
const widths = String(opt("w", "1440,390")).split(",").map(Number);
const heights = { 1920: 1080, 1440: 900, 1280: 720, 1024: 768, 768: 1024, 390: 844, 360: 740 };
const lang = opt("lang", "en");
const at = opt("at", null);
const site = target === "site";
const query = new URLSearchParams({ c: target, lang });
for (const k of ["props", "x", "bg", "lamp", "gpu"]) if (opt(k)) query.set(k, opt(k));
if (opt("pad")) query.set("pad", "1");
const url = site ? `${base}/${opt("query") ? `?${opt("query")}` : ""}` : `${base}/tools/qa/preview.html?${query}`;
const stem = opt("name", target.replace(/[^\w-]+/g, "-")) + (lang === "gu" ? "-gu" : "") + (opt("reduce") ? "-reduce" : "");

let failed = false;
// QA_SLOT=name uses a queue of its own instead of the shared one.
await withSlot(process.env.QA_SLOT || "render", process.env.QA_SLOT ? 1 : 2, async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--hide-scrollbars", "--mute-audio"] });
  try {
    for (const width of widths) {
      const height = Number(opt("h", heights[width] || 900));
      const touch = Boolean(opt("touch")) || width < 768;
      const scale = Number(opt("scale", width < 768 ? 2 : 1));
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: scale,
        reducedMotion: opt("reduce") ? "reduce" : "no-preference",
        hasTouch: touch,
        isMobile: touch,
      });
      const page = await context.newPage();
      const problems = [];
      page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/WebGL|GPU stall|GroupMarker/.test(m.text()) && problems.push(`console ${m.type()}: ${m.text().slice(0, 300)}`));
      page.on("pageerror", (e) => problems.push(`exception: ${e.message.slice(0, 300)}`));
      page.on("response", (r) => r.status() >= 400 && problems.push(`HTTP ${r.status()} ${r.url().replace(base, "")}`));
      if (site) await page.addInitScript((l) => localStorage.setItem("vm-lang", l), lang);
      await page.goto(url, { waitUntil: "load", timeout: 45000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(site ? 1900 : 500);
      for (const key of opt("press") ? String(opt("press")).split(",") : []) {
        await page.keyboard.press(key);
        await page.waitForTimeout(500);
      }
      for (const sel of opt("click") ? String(opt("click")).split(",") : []) {
        await page.locator(sel).first().click({ timeout: 5000 });
        await page.waitForTimeout(600);
      }
      if (opt("hover")) await page.locator(String(opt("hover"))).first().hover({ timeout: 5000 });
      if (opt("point")) {
        const [px, py] = String(opt("point")).split(",").map(Number);
        await page.mouse.move(width * px - 40, height * py - 20);
        await page.mouse.move(width * px, height * py, { steps: 6 });
      }

      // Under load Chrome sometimes hands back its old 500px window repeated to fill the frame.
      const tiled = async (buffer) => {
        const { data, info } = await sharp(buffer, { limitInputPixels: false }).extract({ left: 0, top: 0, width: width * scale, height: Math.min(600, height * scale) }).greyscale().raw().toBuffer({ resolveWithObject: true });
        const shift = 500;
        if (info.width <= shift + 40) return false;
        let same = 0;
        let count = 0;
        let varied = 0;
        for (let y = 0; y < info.height; y += 7) {
          for (let x = shift; x < info.width; x += 5) {
            const a = data[y * info.width + x];
            const b = data[y * info.width + x - shift];
            count += 1;
            if (Math.abs(a - b) <= 2) same += 1;
            if (Math.abs(a - data[0]) > 24) varied += 1;
          }
        }
        return varied > count * 0.03 && same > count * 0.985;
      };
      const capture = async (options) => {
        for (let attempt = 0; ; attempt += 1) {
          await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
          const buffer = await page.screenshot(options);
          if (attempt === 4 || width >= 500 || !(await tiled(buffer))) return buffer;
          await page.waitForTimeout(400);
        }
      };
      const save = async (buffer, suffix) => {
        const file = join(OUT, `${stem}-${width}${suffix}.jpg`);
        const img = sharp(buffer, { limitInputPixels: false });
        const { width: w, height: h } = await img.metadata();
        await img.resize({ width: Math.min(w, 1440), height: h > 9000 ? 9000 : undefined, fit: "inside" }).jpeg({ quality: 84 }).toFile(file);
        console.log(`  ${relative(process.cwd(), file)}  ${w}×${h}`);
      };
      console.log(`${target} ${width}×${height}${lang === "gu" ? " gu" : ""}`);

      if (opt("clip")) {
        await page.locator(String(opt("clip"))).first().scrollIntoViewIfNeeded();
        await page.waitForTimeout(Number(opt("wait", 1300)));
        await save(await page.locator(String(opt("clip"))).first().screenshot(), "");
      } else if (at !== null) {
        for (const stop of String(at).split(",")) {
          await page.evaluate((s) => {
            const el = s.startsWith("#") && document.querySelector(s.split("+")[0]);
            const y = el ? el.getBoundingClientRect().top + scrollY + Number(s.split("+")[1] || 0) : Number(s) * (document.documentElement.scrollHeight - innerHeight);
            scrollTo({ top: y, behavior: "instant" });
          }, stop);
          await page.waitForTimeout(Number(opt("wait", 1300)));
          await save(await capture(), `-at${stop.replace(/[^\w]+/g, "_")}`);
        }
      } else {
        // Walk down once so everything that waits for the viewport has appeared.
        const steps = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight / innerHeight));
        for (let i = 1; i <= Math.min(steps, 24); i += 1) {
          await page.evaluate((n) => scrollTo({ top: n * innerHeight * 0.9, behavior: "instant" }), i);
          await page.waitForTimeout(110);
        }
        await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
        await page.waitForTimeout(Number(opt("wait", 1300)));
        await save(await capture({ fullPage: true }), "");
      }
      problems.push(...(await page.evaluate(auditPage)));
      const unique = [...new Set(problems)];
      failed ||= unique.length > 0;
      console.log(unique.length ? unique.map((p) => `  ✗ ${p}`).join("\n") : "  ✓ no console errors, overflow, broken images, low contrast or tiny targets");
      await context.close();
    }
  } finally {
    await browser.close();
  }
});
process.exitCode = failed ? 1 : 0;
