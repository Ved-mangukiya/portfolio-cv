import { writeFileSync } from "node:fs";
import sharp from "sharp";

const LIMIT = 150 * 1024;

/** The 600px copy of a board. Busy artwork gives up a little quality before it may weigh more than 150 KB. */
export async function writeSmall(source, file) {
  for (const quality of [80, 70, 60, 50]) {
    const small = await sharp(source).resize({ width: 600 }).webp({ quality }).toBuffer();
    if (small.length > LIMIT && quality > 50) continue;
    writeFileSync(file, small);
    return small.length;
  }
  return 0;
}
