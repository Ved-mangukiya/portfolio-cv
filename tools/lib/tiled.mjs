import sharp from "sharp";

/**
 * On a busy computer Chrome sometimes hands back a screenshot in which one tile of the page is
 * repeated across the whole frame. True when the right half repeats the left, or the bottom the top.
 */
export async function isTiled(input) {
  const n = 128;
  const half = n / 2;
  const px = await sharp(input, { limitInputPixels: false }).greyscale().resize(n, n, { fit: "fill" }).raw().toBuffer();
  const repeats = (dx, dy) => {
    let diff = 0;
    let sum = 0;
    let squares = 0;
    let count = 0;
    for (let y = 0; y < n - dy; y += 1) {
      for (let x = 0; x < n - dx; x += 1) {
        const a = px[y * n + x];
        diff += Math.abs(a - px[(y + dy) * n + x + dx]);
        sum += a;
        squares += a * a;
        count += 1;
      }
    }
    const spread = Math.sqrt(squares / count - (sum / count) ** 2);
    return spread > 5 && diff / count < Math.min(1.5, spread * 0.12);
  };
  return repeats(half, 0) || repeats(0, half);
}

/** A screenshot that has been checked for it, taken again when needed. */
export async function steadyScreenshot(page, options = {}, attempts = 6) {
  for (let i = 1; ; i += 1) {
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    const png = await page.screenshot({ type: "png", ...options });
    if (!(await isTiled(png))) return png;
    if (i === attempts) throw new Error("Chrome kept returning a repeated tile instead of the page. Run it again when the computer is less busy.");
    await page.waitForTimeout(500 * i);
  }
}
