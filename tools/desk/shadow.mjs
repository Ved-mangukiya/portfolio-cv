// A soft shadow for things lying on the desk: 100 x 70 mm of dark with a 9 mm margin to fade in.
import { OUT, raster, blur, save, hex } from "./lib.mjs";
const w = 236, h = 176, k = 2;
const m = await raster(w, h, `<rect x="${9 * k}" y="${9 * k}" width="200" height="140" fill="#fff"/>`);
const near = blur(m, 1.0 * k), far = blur(m, 2.7 * k);
await save(OUT + "shadow.webp", w, h, () => hex("#140a05"), { alpha: (x, y) => 0.45 * near.d[y * w + x] + 0.42 * far.d[y * w + x], quality: 30, alphaQuality: 88 });
