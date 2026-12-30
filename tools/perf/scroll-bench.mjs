#!/usr/bin/env node
/**
 * Scroll-smoothness benchmark (spec part 23, P0-10).
 *
 *   node tools/perf/scroll-bench.mjs --url http://localhost:4173/ [--runs 3] [--mode wheel|step] [--mobile] [--headed]
 *                                    [--size 1920x950] [--software] [--lenis path/to/lenis.min.js]
 *
 * mode=wheel  sends real wheel input through the browser, so the compositor and any
 *             smooth-scroll library are exercised exactly as they are for a visitor.
 * mode=step   the window.scrollTo stepping loop from the spec.
 * --software  Chrome as it starts on a computer without a usable graphics chip.
 * --lenis     the same page with a tight smooth-scroll library on top, to compare it with native scrolling.
 *
 * Run it on an idle machine: other work on the CPU or GPU makes the numbers meaningless.
 */
import { chromium } from "playwright-core";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const next = process.argv[i + 1];
  return next === undefined || next.startsWith("--") ? true : next;
};

const url = arg("url", "http://localhost:4173/");
const runs = Number(arg("runs", 3));
const mode = arg("mode", "wheel");
const mobile = Boolean(arg("mobile", false));
const headed = Boolean(arg("headed", false));
const [width, height] = String(arg("size", mobile ? "390x844" : "1440x900")).split("x").map(Number);
const viewport = { width, height };
const software = Boolean(arg("software", false));
const lenis = arg("lenis", null);

const browser = await chromium.launch({
  channel: "chrome",
  headless: !headed,
  args: ["--mute-audio", ...(software ? [] : ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"])],
});

const results = [];
let gpu = "";

for (let run = 0; run < runs; run += 1) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    hasTouch: mobile,
    isMobile: mobile,
  });
  const page = await context.newPage();
  const consoleProblems = [];
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) consoleProblems.push(m.text().slice(0, 160));
  });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(2600);
  if (lenis) {
    await page.addScriptTag({ path: lenis });
    await page.evaluate(() => {
      const scroller = new window.Lenis({ lerp: 0.14, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
      const step = (now) => {
        scroller.raf(now);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  if (!gpu) {
    gpu = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl");
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
    });
  }

  await page.evaluate(() => {
    const state = { frames: [], long: [], cls: 0, on: true };
    window.__bench = state;
    let last = performance.now();
    const tick = (now) => {
      state.frames.push({ d: now - last, y: Math.round(window.scrollY) });
      last = now;
      if (state.on) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    try {
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => state.long.push({ d: Math.round(e.duration), y: Math.round(window.scrollY) }))
      ).observe({ type: "longtask" });
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => {
          if (!e.hadRecentInput) state.cls += e.value;
        })
      ).observe({ type: "layout-shift" });
    } catch {}
  });

  if (mode === "step") {
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 120) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 16));
      }
    });
  } else {
    await page.mouse.move(viewport.width / 2, viewport.height / 2);
    const deadline = Date.now() + 16000;
    for (;;) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(16);
      const done = await page.evaluate(
        () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      );
      if (done || Date.now() > deadline) break;
    }
  }

  const data = await page.evaluate(() => {
    window.__bench.on = false;
    return { ...window.__bench, height: document.documentElement.scrollHeight, reached: Math.round(window.scrollY) };
  });
  await context.close();

  const frames = data.frames.slice(3);
  const deltas = frames.map((f) => f.d);
  const sorted = [...deltas].sort((a, b) => a - b);
  const total = deltas.reduce((a, b) => a + b, 0);
  results.push({
    avgFps: Number((1000 / (total / deltas.length)).toFixed(1)),
    p95Ms: Number(sorted[Math.floor(sorted.length * 0.95)].toFixed(1)),
    p99Ms: Number(sorted[Math.floor(sorted.length * 0.99)].toFixed(1)),
    over25ms: deltas.filter((d) => d > 25).length,
    over32ms: deltas.filter((d) => d > 32).length,
    worstMs: Number(sorted.at(-1).toFixed(1)),
    longTasks: data.long.length,
    longTaskMs: data.long.reduce((a, b) => a + b.d, 0),
    cls: Number(data.cls.toFixed(4)),
    frames: deltas.length,
    pageHeight: data.height,
    reached: data.reached,
    worstAt: frames
      .filter((f) => f.d > 32)
      .sort((a, b) => b.d - a.d)
      .slice(0, 6)
      .map((f) => `${Math.round(f.d)}ms@y${f.y}`)
      .join(" "),
    consoleProblems: [...new Set(consoleProblems)].slice(0, 4),
  });
}
await browser.close();

const median = (key) => {
  const v = results.map((r) => r[key]).sort((a, b) => a - b);
  return v[Math.floor(v.length / 2)];
};
console.log(JSON.stringify({ url, mode, viewport, gpu, runs: results }, null, 1));
console.log(
  `MEDIAN ${mode} ${viewport.width}px: ${median("avgFps")} fps · p95 ${median("p95Ms")}ms · p99 ${median("p99Ms")}ms · >25ms ${median("over25ms")} · >32ms ${median("over32ms")} · worst ${median("worstMs")}ms · long tasks ${median("longTasks")} (${median("longTaskMs")}ms) · CLS ${median("cls")}`
);
