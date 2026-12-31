/**
 * The lens taken apart by tools/qa/render-lens.mjs --layers and put together again by soft.worker.js. All layers lie on
 * the same square, `size` pixels wide, in the pose of the photograph. Boxes are in percent of it.
 */
export const SOFT = {
  size: 640,
  /** Behind the front glass: the iris, from one step closed to shut. */
  at: { left: 16.4, top: 27.6, width: 46.2, height: 49.6 },
  iris: { frames: 20 },
  /** The knurled ring, turning by one of its twelve hills. */
  grip: { frames: 20, at: { left: 36, top: 1, width: 58, height: 90 } },
};
