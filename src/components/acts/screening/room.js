/**
 * A small cinema, lit by nothing but the picture on its screen.
 *
 * The poster is cut into a grid of lamps, and every point of floor, wall and ceiling adds up the light it gets from
 * them. Change the poster and the room changes with it. One frame, drawn once, at 2 pixels per vh.
 *
 * Units: vh on the screen wall (z = 1). The eye is at the origin and looks at the height VANISH.
 */
export const VANISH = 30;
const WIDE = 240;
const TALL = 100;
const RES = 2;
const COLS = 6;
const ROWS = 9;
const WALL = 0.66;
const CEILING = 0.262;
/** The floor drops towards the screen, like every raked cinema. At depth z it lies FLOOR + RAKE * z below the eye. */
const FLOOR = 0.1456;
export const RAKE = 0.352;

const toLinear = (v) => (v / 255) ** 2.2;

function lampsFrom(img, box) {
  const c = document.createElement("canvas");
  const n = 8;
  c.width = COLS * n;
  c.height = ROWS * n;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  const lamps = [];
  for (let r = 0; r < ROWS; r += 1) {
    for (let q = 0; q < COLS; q += 1) {
      const sum = [0, 0, 0];
      for (let y = r * n; y < (r + 1) * n; y += 1) {
        for (let x = q * n; x < (q + 1) * n; x += 1) {
          const i = (y * c.width + x) * 4;
          for (let k = 0; k < 3; k += 1) sum[k] += toLinear(data[i + k]);
        }
      }
      lamps.push({
        x: box.x + ((q + 0.5) / COLS) * box.w,
        y: box.y - ((r + 0.5) / ROWS) * box.h,
        light: sum.map((v) => v / (n * n)),
      });
    }
  }
  /** The picture as the beam carries it: linear light at u across and v down, smooth between pixels. */
  const beam = (u, v, k) => {
    const x = Math.min(c.width - 1.001, Math.max(0, u * c.width - 0.5));
    const y = Math.floor(Math.min(c.height - 1, v * c.height));
    const i = (y * c.width + Math.floor(x)) * 4 + k;
    const f = x % 1;
    return toLinear(data[i]) * (1 - f) + toLinear(data[i + 4]) * f;
  };
  return { lamps, beam };
}

/** `top` and `height` of the picture in vh, `ratio` width over height. Resolves to the colour of the light, for rims. */
export async function lightRoom(canvas, img, { top, height, ratio }) {
  const w = (height * ratio) / 100;
  const h = height / 100;
  const box = { x: -w / 2, y: (VANISH - top) / 100, w, h };
  const { lamps, beam } = lampsFrom(img, box);
  const mean = [0, 1, 2].map((k) => lamps.reduce((s, l) => s + l.light[k], 0) / lamps.length);
  const power = mean[0] * 0.3 + mean[1] * 0.59 + mean[2] * 0.11;
  const gain = 0.62 / Math.max(0.02, power) ** 0.72;
  const area = (w * h) / lamps.length;

  canvas.width = WIDE * RES;
  canvas.height = TALL * RES;
  // Opaque, so nothing behind it has to be drawn while the scene moves.
  const ctx = canvas.getContext("2d", { alpha: false });
  const out = ctx.createImageData(canvas.width, canvas.height);
  const mid = box.y - h / 2;
  let clock = performance.now();

  for (let py = 0; py < canvas.height; py += 1) {
    if (performance.now() - clock > 7) {
      await new Promise((next) => setTimeout(next));
      clock = performance.now();
    }
    for (let px = 0; px < canvas.width; px += 1) {
      const dx = ((px + 0.5) / RES - WIDE / 2) / 100;
      const dy = (VANISH - (py + 0.5) / RES) / 100;
      let z = 1;
      let hit = "screen";
      if (Math.abs(dx) > WALL) {
        z = WALL / Math.abs(dx);
        hit = "side";
      }
      if (dy > 0 && CEILING / dy < z) {
        z = CEILING / dy;
        hit = "ceiling";
      }
      const slope = -dy - RAKE;
      if (slope > 0 && FLOOR / slope < z) {
        z = FLOOR / slope;
        hit = "floor";
      }
      const X = dx * z;
      const Y = dy * z;
      let r = 0;
      let g = 0;
      let b = 0;
      for (const l of lamps) {
        const ax = l.x - X;
        const ay = l.y - Y;
        const az = 1 - z;
        const d2 = ax * ax + ay * ay + az * az + 0.0012;
        let e;
        if (hit === "screen") {
          // Light that scatters in the lens and the dusty air, seen as a halo on the wall itself.
          e = 0.021 / (d2 + 0.004) + 0.045 * Math.exp(-d2 * 9);
        } else {
          const facing = hit === "side" ? Math.abs(ax) : hit === "floor" ? ay : -ay;
          e = (Math.max(0, facing) * az) / (d2 * d2);
        }
        r += l.light[0] * e;
        g += l.light[1] * e;
        b += l.light[2] * e;
      }
      let albedo = 0.34;
      if (hit === "side") {
        // Acoustic panels: one joint every 0.07 of the room's depth.
        const joint = (z / 0.07) % 1;
        albedo = joint < 0.12 ? 0.12 : 0.24 + 0.1 * joint;
      } else if (hit === "floor") {
        albedo = 0.3;
      } else if (hit === "screen") {
        albedo = 0.17;
      }
      let k = albedo * area * gain * 3.1;
      r *= k;
      g *= k;
      b *= k;

      // The projector stands above and behind us. Where the eye looks through its beam, the dust lights up.
      const u = dx / w + 0.5;
      if (u > 0 && u < 1) {
        for (let s = 0.12; s < z; s += 0.11) {
          const v = 0.5 - (dy - 0.1 / s - (mid - 0.1)) / h;
          if (v <= 0 || v >= 1) continue;
          k = (0.0021 * gain * Math.min(1, u * 5, (1 - u) * 5, v * 7, (1 - v) * 7)) / (0.25 + s * s);
          r += beam(u, v, 0) * k;
          g += beam(u, v, 1) * k;
          b += beam(u, v, 2) * k;
        }
      }

      const i = (py * canvas.width + px) * 4;
      const grain = (Math.random() + Math.random() - 1) * 1.3;
      out.data[i] = 7 + 248 * (1 - Math.exp(-r)) ** 0.4545 + grain;
      out.data[i + 1] = 8 + 247 * (1 - Math.exp(-g)) ** 0.4545 + grain;
      out.data[i + 2] = 10 + 245 * (1 - Math.exp(-b)) ** 0.4545 + grain;
      out.data[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  const top3 = Math.max(...mean, 0.001);
  return `rgb(${mean.map((v) => Math.round(255 * (v / top3) ** 0.4545)).join(" ")})`;
}
