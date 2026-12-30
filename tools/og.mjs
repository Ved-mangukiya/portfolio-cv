#!/usr/bin/env node
/**
 * The picture people see when the address is shared: the real opening, set for 1200 × 630.
 * Needs the QA server (npx vite --config tools/qa/vite.config.js).
 *
 *   node tools/og.mjs        writes public/og.png
 */
import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { withSlot } from "./lib/lock.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public/og.png");
const [W, H] = [1200, 630];

await withSlot("lead", 1, async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--hide-scrollbars"] });
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
    await page.goto("http://localhost:5199/tools/qa/preview.html?c=acts/Opening&lamp=beam", { waitUntil: "load", timeout: 60000 });
    await page.waitForSelector("[data-torch-window] svg", { state: "attached", timeout: 60000 });
    await page.addStyleTag({
      content: `
        .opening { min-height: ${H}px; padding-top: 0; }
        .opening .opening__measure { --measure: 1096px; --head: 66px; min-height: ${H}px; }
        .opening .opening__lens { top: 30%; }
        .opening .opening__words { display: block; margin-top: 38px; }
        .opening .opening__thesis { max-width: none; font-size: 37px; line-height: 1.3; white-space: pre-line; }
        .opening__actions, .opening__billing { display: none !important; }`,
    });
    await page.evaluate(() => {
      document.querySelector(".opening__thesis").textContent =
        "I test software at Invica Infotech in Surat.\nI also design, cut films and build for the web.";
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);
    await page.mouse.move(700, 250);
    await page.mouse.move(655, 215, { steps: 8 });
    await page.waitForTimeout(3500);
    const shot = await page.screenshot();
    await sharp(shot).resize(W, H, { kernel: "lanczos3" }).png({ palette: true, colours: 256, dither: 0.7, effort: 9 }).toFile(OUT);
    console.log(`public/og.png  ${W}×${H}  ${Math.round(statSync(OUT).size / 1024)} KB`);
  } finally {
    await browser.close();
  }
});
