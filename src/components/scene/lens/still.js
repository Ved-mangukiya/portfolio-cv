import { asset } from "../../../config/portfolioData";

/** The photograph of the lens: square, transparent, lit from the top left. Nothing here loads three.js. */
export const lensStill = {
  src: asset("portfolio/stage/lens.webp"),
  srcSet: `${asset("portfolio/stage/lens-600.webp")} 600w, ${asset("portfolio/stage/lens.webp")} 1400w`,
  width: 1400,
  height: 1400,
};

/**
 * The iris closing in eight steps, photographed through the front glass, side by side in one file. The last one is
 * shut. For everyone who does not get the live model: phones, and computers without fast graphics.
 * `at` is where the glass lies on the picture above.
 */
export const lensShutter = {
  src: asset("portfolio/stage/lens-shutter.webp"),
  frames: 8,
  at: { left: 16.4, top: 27.6, width: 46.2, height: 49.6 },
};
