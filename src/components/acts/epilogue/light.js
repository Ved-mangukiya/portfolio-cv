import { sheet } from "../../stage/craft";

/**
 * The light on the desk: a projector lamp with no film in the gate. It throws an empty frame.
 *
 * What is painted is the darkness around that frame, once, into one small canvas that lies over the desk and
 * everything on it. The left edge is in focus and the right edge is not, because the lamp stands to the left.
 */

/** Corners of the frame on the desk, clockwise from top left, as shares of the scene. */
export const FRAMES = {
  wide: [[0.305, 0.085], [0.915, 0.03], [0.982, 0.94], [0.243, 0.875]],
  tall: [[0.085, 0.045], [0.955, 0.018], [1.02, 0.915], [0, 0.872]],
};

const DARK = [18, 16, 14]; // --bronze
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t) => t * t * (3 - 2 * t);

/** From a point of the scene to its place in the frame, both 0…1. The inverse of the projection. */
function intoFrame([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const [ax, ay, bx, by] = [x1 - x2, y1 - y2, x3 - x2, y3 - y2];
  const [sx, sy] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3];
  const det = ax * by - bx * ay;
  const g = (sx * by - bx * sy) / det;
  const h = (ax * sy - sx * ay) / det;
  const [a, b, c] = [x1 - x0 + g * x1, x3 - x0 + h * x3, x0];
  const [d, e, f] = [y1 - y0 + g * y1, y3 - y0 + h * y3, y0];
  return [e - f * h, c * h - b, b * f - c * e, f * g - d, a - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d];
}

/** Worked out `width` pixels wide. `size` is how many the canvas gets, if it should be more. */
export function paintLight(canvas, corners, aspect, width, size = width) {
  const small = sheet(width, width / aspect);
  const [w, h] = [small.width, small.height];
  const m = intoFrame(corners.map(([x, y]) => [x * w, y * h]));
  const across = Math.hypot((corners[1][0] - corners[0][0]) * w, (corners[1][1] - corners[0][1]) * h);
  const down = Math.hypot((corners[3][0] - corners[0][0]) * w, (corners[3][1] - corners[0][1]) * h);
  const ratio = across / down;
  const radius = 0.062;
  const ctx = small.getContext("2d");
  const image = ctx.createImageData(w, h);
  const px = image.data;

  for (let y = 0, i = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1, i += 4) {
      const z = m[6] * x + m[7] * y + m[8];
      const s = (m[0] * x + m[1] * y + m[2]) / z;
      const t = (m[3] * x + m[4] * y + m[5]) / z;
      // distance to the edge of the gate, in frame heights
      const qx = Math.abs(s - 0.5) * ratio - ratio / 2 + radius;
      const qy = Math.abs(t - 0.5) - 0.5 + radius;
      const edge = Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - radius;
      const blur = 0.0042 + 0.05 * clamp(0.62 * s + 0.5 * t - 0.08) ** 1.5;
      const inside = ease(clamp(0.5 - edge / (2 * blur)));
      // a hot spot left of the middle, falling off as it does through a real lens
      const fall = 1 / (1 + 0.5 * (((s - 0.42) * ratio) ** 2 + (t - 0.4) ** 2)) ** 2;
      const out = Math.max(edge, 0);
      const spill = 0.02 * Math.exp(-out * 5.5) + 0.0075 * Math.exp(-out * 1.7);
      const light = (inside * fall + (1 - inside) * spill) ** 0.4545;
      // tungsten turns red before it turns black
      const ember = 1.5 * light * (1 - light);
      px[i] = DARK[0] + 16 * ember;
      px[i + 1] = DARK[1] + 3 * ember;
      px[i + 2] = DARK[2] - 6 * ember;
      px[i + 3] = 255 * (1 - light) + (Math.random() + Math.random() - 1) * 1.4;
    }
  }
  ctx.putImageData(image, 0, 0);
  canvas.width = size;
  canvas.height = Math.round(size / aspect);
  canvas.getContext("2d").drawImage(small, 0, 0, canvas.width, canvas.height);
}
