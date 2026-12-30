#!/usr/bin/env node
/**
 * What scrolling costs, act by act: processor time per frame, read from Chrome's own trace.
 * Unlike a frame rate this can also be measured while the machine is busy, so it finds the expensive places early.
 * The final word on smoothness is scroll-bench.mjs on an idle machine.
 *
 *   node tools/perf/scroll-cost.mjs [--url http://localhost:4173/] [--mobile] [--from 0] [--to 99999] [--top 6] [--gu]
 *
 *   main     script, style, layout and paint on the page's main thread
 *   comp     the compositor thread that answers the wheel
 *   raster   painting new tiles and decoding pictures, on helper threads
 *   draw     putting the layers together into a frame. Done by the processor on machines without usable graphics
 *
 * A frame has 16.7 ms. main, comp and draw each run on a thread of their own, so the largest of them sets the pace.
 */
import { chromium } from "playwright-core";

const opt = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = process.argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};
const url = opt("url", "http://localhost:4173/");
const mobile = Boolean(opt("mobile"));
const [W, H] = mobile ? [390, 844] : [1440, 900];
const STEP = 100;

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--mute-audio"] });
const context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: mobile, hasTouch: mobile });
const page = await context.newPage();
if (opt("gu")) await page.addInitScript(() => localStorage.setItem("vm-lang", "gu"));
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(3500);
const parts = await page.evaluate(() => {
  const found = [...document.querySelectorAll("main > *, .over-opening > *")].filter((el) => !el.classList.contains("over-opening") && el.offsetHeight > 40);
  return found.map((el) => ({ name: el.id || el.className.split(" ").at(-1).replace("scurtain--", "→ ") || el.tagName.toLowerCase(), top: Math.round(el.getBoundingClientRect().top + scrollY) }));
});
const from = Number(opt("from", 0));
const end = Math.min(Number(opt("to", 1e9)), await page.evaluate(() => document.documentElement.scrollHeight - innerHeight));
await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), from);
await page.waitForTimeout(800);

const cdp = await browser.newBrowserCDPSession();
const chunks = [];
cdp.on("Tracing.dataCollected", ({ value }) => chunks.push(...value));
await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["toplevel", "devtools.timeline", "blink.user_timing", "cc", "viz", "disabled-by-default-devtools.timeline"], excludedCategories: ["*"] } });
await page.mouse.move(W / 2, H / 2);
const mark = (y) => page.evaluate((v) => performance.mark(`y:${v}`), y);
let y = from;
await mark(y);
while (y < end) {
  for (let i = 0; i < 3; i += 1) {
    await page.mouse.wheel(0, STEP);
    await page.waitForTimeout(16);
  }
  const now = await page.evaluate(() => Math.round(scrollY));
  await mark(now);
  if (now === y && y >= end - 4) break;
  y = now;
}
const done = new Promise((resolve) => cdp.once("Tracing.tracingComplete", resolve));
await cdp.send("Tracing.end");
await done;
await browser.close();

const names = new Map(chunks.filter((e) => e.name === "thread_name").map((e) => [`${e.pid}:${e.tid}`, e.args.name]));
const marks = chunks.filter((e) => /^y:\d+$/.test(e.name)).map((e) => [e.ts, Number(e.name.slice(2))]).sort((a, b) => a[0] - b[0]);
const renderer = chunks.find((e) => /^y:\d+$/.test(e.name))?.pid;
const at = (ts) => {
  let i = marks.findIndex((m) => m[0] > ts);
  if (i <= 0) i = i === 0 ? 1 : marks.length;
  return marks[i - 1][1];
};
const lane = (e) => {
  const n = names.get(`${e.pid}:${e.tid}`) || "";
  if (e.pid === renderer) return n === "CrRendererMain" ? "main" : n === "Compositor" ? "comp" : null;
  return /VizCompositor|CrGpuMain/.test(n) ? "draw" : null;
};
const sections = parts.map((p, i) => ({ ...p, to: parts[i + 1]?.top ?? 1e9, frames: 0, worst: 0, main: 0, comp: 0, raster: 0, draw: 0, what: {} }));
const sectionAt = (pos) => sections.findLast((s) => s.top <= pos + H * 0.5) || sections[0];
const DETAIL = new Set(["Paint", "Layout", "UpdateLayoutTree", "PrePaint", "Layerize", "Commit", "FunctionCall", "FireAnimationFrame", "EventDispatch", "IntersectionObserverController::computeIntersections", "Animation::Update", "HitTest", "TimerFire", "RunMicrotasks"]);
const RASTER = new Set(["RasterTask", "ImageDecodeTask", "Decode Image"]);
for (const e of chunks) {
  if (e.ph !== "X" || !marks.length || e.ts < marks[0][0] || e.ts > marks.at(-1)[0]) continue;
  const s = sectionAt(at(e.ts));
  const cpu = (e.tdur ?? e.dur ?? 0) / 1000;
  if (e.pid === renderer && RASTER.has(e.name)) s.raster += cpu;
  if (e.name === "Display::DrawAndSwap") {
    s.frames += 1;
    s.worst = Math.max(s.worst, cpu);
  }
  const l = lane(e);
  if (!l) continue;
  if (e.name === "ThreadControllerImpl::RunTask") s[l] += cpu;
  if (DETAIL.has(e.name)) s.what[e.name] = (s.what[e.name] || 0) + cpu;
}
const columns = ["screens", "frames", "main", "comp", "raster", "draw", "worst"];
const line = (name, px, s, what = "") => {
  const n = Math.max(1, s.frames);
  const cells = [(px / H).toFixed(1), String(s.frames), ...["main", "comp", "raster", "draw"].map((k) => (s[k] / n).toFixed(1)), s.worst.toFixed(0)];
  console.log(`${name.slice(0, 17).padEnd(18)}${cells.map((t) => t.padStart(8)).join("")}   ${what}`);
};
const last = marks.at(-1)?.[1] ?? 0;
console.log(`${url} ${W}×${H}, processor ms per frame ("worst": the slowest single draw)`);
console.log(`${"".padEnd(18)}${columns.map((t) => t.padStart(8)).join("")}`);
const total = { px: 0, frames: 0, main: 0, comp: 0, raster: 0, draw: 0, worst: 0 };
for (const s of sections) {
  const px = Math.max(0, Math.min(s.to, last + H * 0.5) - Math.max(s.top, from + H * 0.5));
  if (px < 60) continue;
  total.px += px;
  for (const k of ["frames", "main", "comp", "raster", "draw"]) total[k] += s[k];
  total.worst = Math.max(total.worst, s.worst);
  line(s.name, px, s, Object.entries(s.what).sort((x, y2) => y2[1] - x[1]).slice(0, Number(opt("top", 4))).map(([k, v]) => `${k.replace("IntersectionObserverController::computeIntersections", "observers")} ${(v / Math.max(1, s.frames)).toFixed(1)}`).join(", "));
}
line("ALL", total.px, total);
