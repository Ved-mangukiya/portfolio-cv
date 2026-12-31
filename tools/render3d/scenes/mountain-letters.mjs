/** Draws the two inscriptions of the mountain once, white on black, for mountain.mjs. Run again when the words change. */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { withSlot } from "../../lib/lock.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(HERE, "../../package.json"))("playwright-core");
const font = (name) => readFileSync(join(HERE, "../../../src/assets/fonts", name)).toString("base64");

await withSlot("look", 2, async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 1640, height: 900 } });
  // Drawn on a canvas and handed over as data: a screenshot would need the compositor, and that gives up on a busy computer.
  const png = await page.evaluate(async ([latin, local]) => {
    const load = async (name, data, extra) => document.fonts.add(await new FontFace(name, `url(data:font/woff2;base64,${data})`, { weight: "100 900", ...extra }).load());
    await load("A", latin, { stretch: "62% 125%" });
    await load("G", local);
    const board = Object.assign(document.createElement("canvas"), { width: 1640, height: 880 });
    const ctx = board.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 1640, 880);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fontStretch = "expanded";
    ctx.letterSpacing = "9px";
    ctx.font = "800 350px A";
    ctx.fillText("SECOND", 824, 288);
    ctx.fillText("CHECK", 824, 588);
    ctx.letterSpacing = "0px";
    ctx.fontStretch = "normal";
    ctx.font = "700 176px G";
    ctx.fillText("બીજું ચેકિંગ", 820, 806);
    return board.toDataURL("image/png").slice(22);
  }, [font("archivo-core.woff2"), font("noto-gujarati-var.woff2")]);
  writeFileSync(join(HERE, "mountain-letters.png"), Buffer.from(png, "base64"));
  await browser.close();
});
