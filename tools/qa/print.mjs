#!/usr/bin/env node
/**
 * The printed CV as a real PDF, with the checks that matter on paper.
 *
 *   node tools/qa/print.mjs [--lang gu] [--url http://localhost:4173]
 *
 * Without --url it prints the component from the QA server. With --url it opens the built site and
 * presses P, the way a visitor would. Output: tools/.cache/print/cv-<lang>.pdf and one PNG per sheet.
 * Fails if there are not exactly four pages, if a sheet is not white, if anything runs past it, or if a picture is missing.
 */
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { withSlot } from "../lib/lock.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", ".cache", "print");
mkdirSync(OUT, { recursive: true });
const opt = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? null : process.argv[i + 1];
};
const lang = opt("lang") || "en";
const site = opt("url");

await withSlot("print", 1, async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.6 });
    const problems = [];
    page.on("pageerror", (e) => problems.push(`exception: ${e.message.slice(0, 300)}`));
    page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text().slice(0, 300)}`));
    await page.addInitScript((l) => {
      localStorage.setItem("vm-lang", l);
      window.print = () => (window.__printed = document.title);
    }, lang);
    if (site) {
      await page.goto(site, { waitUntil: "load" });
      await page.waitForTimeout(1500);
      await page.keyboard.press("p");
      await page.waitForFunction(() => window.__printed, null, { timeout: 25000 });
      console.log(`file name offered: ${await page.evaluate(() => window.__printed)}`);
    } else {
      await page.goto(`http://localhost:5199/tools/qa/preview.html?c=sections/PrintCV&lang=${lang}&props=${encodeURIComponent(JSON.stringify({ lang }))}`, { waitUntil: "load" });
      await page.waitForSelector("#print-cv", { state: "attached", timeout: 25000 });
    }
    await page.emulateMedia({ media: "print" });
    // Only the CV's own pictures: a lazy one elsewhere on the site never loads in print, and waiting for it takes for ever.
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.querySelectorAll("#print-cv img")].map((i) => i.decode().catch(() => {}))]));
    await page.waitForTimeout(400);
    problems.push(
      ...(await page.evaluate(() => {
        const out = [];
        const mm = (px) => `${((px / 96) * 25.4).toFixed(1)}mm`;
        document.querySelectorAll(".cv-sheet").forEach((sheet, i) => {
          const box = sheet.getBoundingClientRect();
          const foot = sheet.querySelector(".cv-foot").getBoundingClientRect();
          if (sheet.scrollHeight > sheet.clientHeight + 1) out.push(`sheet ${i + 1} is ${mm(sheet.scrollHeight - sheet.clientHeight)} too tall`);
          const last = foot.top - Math.max(...[...sheet.children].slice(0, -1).map((c) => c.getBoundingClientRect().bottom));
          console.info(`sheet ${i + 1}: ${mm(last)} free above the footer`);
          for (const el of sheet.querySelectorAll("p,h1,h2,h3,li,dt,dd,a,b,span,img,svg")) {
            const r = el.getBoundingClientRect();
            if (r.width && (r.right > box.right - 40 || r.left < box.left + 40)) out.push(`sheet ${i + 1}: <${el.tagName.toLowerCase()}> "${el.textContent.slice(0, 40)}" leaves the margins`);
            const size = parseFloat(getComputedStyle(el).fontSize) * 0.75;
            if (el.childElementCount === 0 && el.textContent.trim() && size < 6.3) out.push(`sheet ${i + 1}: ${size.toFixed(1)}pt text "${el.textContent.slice(0, 30)}"`);
          }
        });
        for (const img of document.querySelectorAll("#print-cv img")) if (!img.naturalWidth) out.push(`missing picture ${img.getAttribute("src")}`);
        return out;
      }))
    );
    const sheets = page.locator(".cv-sheet");
    for (let i = 0; i < (await sheets.count()); i += 1) {
      const shot = await sheets.nth(i).screenshot({ path: join(OUT, `cv-${lang}-${i + 1}.png`) });
      // The site is dark, the paper never is: the four corners must be pure white.
      const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const pixel = (x, y) => [...data.subarray((y * info.width + x) * 3, (y * info.width + x) * 3 + 3)];
      const corners = [[8, 8], [info.width - 9, 8], [8, info.height - 9], [info.width - 9, info.height - 9]].map(([x, y]) => pixel(x, y));
      if (corners.some((c) => c.some((v) => v < 255))) problems.push(`sheet ${i + 1} is not white: ${JSON.stringify(corners)}`);
    }
    const free = await page.evaluate(() =>
      [...document.querySelectorAll(".cv-sheet")].map((s) => {
        const foot = s.querySelector(".cv-foot").getBoundingClientRect();
        return (((foot.top - Math.max(...[...s.children].slice(0, -1).map((c) => c.getBoundingClientRect().bottom))) / 96) * 25.4).toFixed(1);
      })
    );
    const pdf = join(OUT, `cv-${lang}.pdf`);
    await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
    const count = readFileSync(pdf, "latin1").match(/\/Type\s*\/Page[^s]/g)?.length;
    if (count !== 4) problems.push(`the PDF has ${count} pages, not 4`);
    console.log(`cv-${lang}.pdf  ${count} pages, ${(statSync(pdf).size / 1e6).toFixed(2)} MB, free space above the footers: ${free.join(", ")} mm`);
    console.log(problems.length ? `✗ ${[...new Set(problems)].join("\n✗ ")}` : "✓ nothing runs over, no missing pictures, no tiny text");
    process.exitCode = problems.length ? 1 : 0;
  } finally {
    await browser.close();
  }
});
