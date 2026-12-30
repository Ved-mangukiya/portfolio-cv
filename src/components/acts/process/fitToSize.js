const encode = (canvas, quality) => new Promise((done) => canvas.toBlob(done, "image/jpeg", quality));

/** Below this quality the squares of a JPEG begin to show, and a smaller picture looks better than a rougher one. */
const DECENT = 0.4;

/**
 * The best JPEG of a picture that is not heavier than `kb`, the way an upload form wants it.
 * Gives up a fifth of the width at a time until a decent quality fits, then goes as high as the limit allows.
 * The last and smallest size takes whatever quality is left.
 */
export async function fitToSize(picture, kb) {
  const limit = kb * 1024;
  const canvas = document.createElement("canvas");
  for (let scale = 1; scale > 0.25; scale *= 0.8) {
    canvas.width = Math.round(picture.naturalWidth * scale);
    canvas.height = Math.round(picture.naturalHeight * scale);
    const pen = canvas.getContext("2d");
    pen.imageSmoothingQuality = "high";
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height);

    let low = scale > 0.3 ? DECENT : 0;
    let high = 0.95;
    let best = await encode(canvas, low);
    if (!best) return null;
    if (best.size > limit) continue;
    for (let i = 0; i < 6; i += 1) {
      const quality = (low + high) / 2;
      const blob = await encode(canvas, quality);
      if (blob?.size <= limit) {
        best = blob;
        low = quality;
      } else {
        high = quality;
      }
    }
    return best;
  }
  return null;
}
