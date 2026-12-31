/**
 * Heavy velvet, worked out again for every frame.
 *
 * Each half hangs in broad rounded lobes with narrow creases between them. Whoever pulls the leading edge pushes the
 * lobes together, the first ones most: they get narrower and deeper, their lit sides brighter and their creases black.
 * The hem is heavy and comes after the rail. Light grazes the cloth from the top left, footlights warm it from below.
 *
 * The cloth itself is a very small picture (a few hundred columns, some forty rows), because velvet has no sharp edges.
 * Only what is sharp is drawn sharp: the leading edge, the hem with its brass rod, the valance with its fringe.
 */
import { brass } from "./DeskBits";
import { clamp, noiseField, seeded, sheet, smooth } from "./craft";

/** Cloth px of one half that exist. More than any stage needs. */
const LENGTH = 2400;
const ROWS = 40;
const HEM_ROWS = 22;
/** How much of its width the cloth keeps where it is pushed together most. */
const TIGHT = 0.15;
/** Cells of the slow wandering of the folds down the cloth. */
const CELL = 32;

/** From the rail (0) to the hem (1): how much of the trailing a height takes part in. */
const lag = (v) => v * v * (1.65 - 0.65 * v);

/** Lobes side by side, no two the same width. */
function lobes(rand, narrow, wide) {
  const z = new Float32Array(LENGTH + 4);
  for (let x = 0; x < z.length; ) {
    const width = narrow + (wide - narrow) * rand() ** 1.5;
    const height = 0.55 + 0.45 * rand() * (0.6 + (0.4 * width) / wide);
    const lean = 0.75 + rand() * 0.55;
    const ripple = rand() * 0.16;
    for (let k = 0; k < width && x < z.length; k += 1, x += 1) {
      const t = (k / width) ** lean;
      z[x] = height * Math.sin(Math.PI * t) ** 0.72 * (1 - ripple * Math.sin(Math.PI * 3 * t) ** 2);
    }
  }
  return z;
}

let bolt;
/** Woven once: what does not change however the cloth hangs. */
function weave() {
  if (bolt) return bolt;
  const rand = seeded(27);
  bolt = [-1, 1].map((side) => {
    const z = lobes(rand, 34, 158);
    const n = z.length;
    const slope = new Float32Array(n);
    const open = new Float32Array(n);
    const shade = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      slope[i] = (z[Math.min(n - 1, i + 2)] - z[Math.max(0, i - 2)]) * 9.2;
      open[i] = 0.07 + 0.93 * smooth(0.02, 0.66, z[i]);
      // The light comes from the left, so a lobe takes the light from the one on its right.
      let over = 0;
      for (let d = 3; d < 74; d += 4) over = Math.max(over, (z[i - side * d] ?? 0) - z[i] - (d / 74) * 1.15);
      shade[i] = smooth(0, 0.3, over);
    }
    const noise = noiseField(rand, 24, 7);
    const cells = Math.ceil(n / CELL) + 2;
    const wander = Array.from({ length: ROWS }, (_, r) => {
      const v = r / (ROWS - 1);
      return Float32Array.from({ length: cells }, (_, k) => (noise((k * CELL) / 150, v * 2.6) - 0.5) * 30 * v);
    });
    const worn = Float32Array.from({ length: cells }, (_, k) => 0.86 + 0.28 * noise(k * 0.8 + 7, 3.3));
    return { side, z, slope, open, shade, wander, worn };
  });
  return bolt;
}

let pile;
/** The short fibres of the velvet, a fine soft grain. It also keeps the dark from breaking into bands. */
function nap() {
  if (pile) return pile;
  pile = sheet(160, 160);
  const c = pile.getContext("2d");
  const img = c.createImageData(160, 160);
  const rand = seeded(2);
  for (let i = 0; i < img.data.length; i += 4) {
    const light = rand() > 0.5 ? 255 : 0;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = light;
    img.data[i + 3] = rand() ** 2 * (light ? 15 : 48);
  }
  c.putImageData(img, 0, 0);
  return pile;
}

/** Wine-red velvet: `l` is the light from the top left, `f` the warm light from the floor. */
function dye(data, i, l, f, alpha = 255) {
  data[i] = 8 + 150 * l + 40 * l * l + 150 * f;
  data[i + 1] = 4 + 32 * l + 62 * l * l + 50 * f;
  data[i + 2] = 5 + 30 * l + 50 * l * l + 26 * f;
  data[i + 3] = alpha;
}

const css = (v) => `rgb(${brass(clamp(v)).slice(0, 3).map(Math.round).join(",")})`;
const BRASS = Array.from({ length: 65 }, (_, i) => brass(i / 64));

/* ---------- The valance ---------- */

/**
 * Swags along the top of the stage: each hangs between two points in nested curves, with a pleated tail where two of them
 * meet, a brass cord along the edge and a bullion fringe under it. Drawn once for a width. Returns the picture and its shadow.
 */
function valance(width, height, q) {
  const rand = seeded(41);
  const swags = Math.max(2, Math.round(width / (q * 268)));
  const span = width / swags;
  const fringe = Math.max(9, 17 * q);
  const drop = height - fringe - 2;
  const picture = sheet(width, height);
  const ctx = picture.getContext("2d");

  const bottom = (x) => {
    const p = ((x / span) % 1) * 2 - 1;
    return drop * (0.46 + 0.54 * Math.max(0, 1 - p * p) ** 0.72);
  };
  const tailHalf = span * 0.085;
  const tail = (x) => {
    const off = Math.abs(x - Math.round(x / span) * span);
    return off < tailHalf ? drop * (1.02 - 0.26 * (off / tailHalf)) : 0;
  };

  // The folds at half the size: they are soft.
  const half = 2;
  const w = Math.ceil(width / half);
  const h = Math.ceil(height / half);
  const small = sheet(w, h);
  const sctx = small.getContext("2d");
  const img = sctx.createImageData(w, h);
  const relief = (x, y) => {
    const f = y / bottom(x);
    const turn = f ** 0.86 * 5.3 + 0.16 * Math.sin(x * 0.02);
    return Math.abs(Math.sin(Math.PI * turn)) ** 0.62 * (0.55 + 0.45 * f) + 0.5 * f;
  };
  const pleats = (x) => Math.abs(Math.sin(((x - Math.round(x / span) * span) / tailHalf) * Math.PI * 1.5)) ** 0.7;
  const deep = 7.5 * q;
  for (let j = 0, i = 0; j < h; j += 1) {
    for (let k = 0; k < w; k += 1, i += 4) {
      const x = (k + 0.5) * half;
      const y = (j + 0.5) * half;
      const hang = tail(x);
      const end = Math.max(bottom(x), hang);
      if (y > end + half) continue;
      const onTail = y < hang;
      const z = onTail ? pleats(x) : relief(x, y);
      const zx = onTail ? pleats(x + 1) : relief(x + 1, y);
      const zy = onTail ? z : relief(x, y + 1);
      const nx = -(zx - z) * deep;
      const ny = -(zy - z) * deep;
      const nz = 1 / Math.hypot(nx, ny, 1);
      const lit = clamp((-nx * 0.5 - ny * 0.62 + 0.52) * nz);
      const under = clamp((ny * 0.7 + 0.3) * nz);
      const sheen = (1 - nz) ** 2 * 0.3;
      const dark = 0.12 + 0.88 * smooth(0.05, 0.75, z);
      const beside = hang ? 1 : 0.55 + 0.45 * smooth(tailHalf * 0.9, tailHalf * 2.4, Math.abs(x - Math.round(x / span) * span));
      const room = 1.12 - 0.5 * smooth(0.05, 1.05, x / width);
      const top = 0.42 + 0.58 * smooth(0, 0.5, y / drop);
      dye(img.data, i, (0.03 + (0.72 * lit ** 1.3 + sheen) * dark) * beside * room * top, under * dark * 0.24 * smooth(0.1, 1, y / drop));
    }
  }
  sctx.putImageData(img, 0, 0);

  // The outline is cut sharp.
  const edge = new Path2D();
  edge.moveTo(0, 0);
  for (let x = 0; x <= width; x += 2) edge.lineTo(x, Math.max(bottom(x), tail(x)));
  edge.lineTo(width, 0);
  edge.closePath();
  ctx.save();
  ctx.clip(edge);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, w * half, h * half);
  ctx.fillStyle = ctx.createPattern(nap(), "repeat");
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // Fringe: twisted strands, some longer, each catching the light a little differently.
  const strand = Math.max(1, 1.25 * q);
  ctx.lineCap = "round";
  for (let x = strand; x < width; x += strand * 1.35) {
    const y = Math.max(bottom(x), tail(x));
    const long = fringe * (0.78 + 0.22 * rand());
    const v = (0.24 + 0.5 * rand()) * (1.08 - 0.42 * (x / width));
    ctx.strokeStyle = css(v);
    ctx.lineWidth = strand;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 1.6 * q, y + long);
    ctx.stroke();
  }
  const cord = new Path2D();
  for (let x = 0; x <= width; x += 2) cord.lineTo(x, Math.max(bottom(x), tail(x)) + 0.5);
  for (const [lineWidth, v] of [[5.2 * q, 0.12], [3.6 * q, 0.5], [1.3 * q, 0.86]]) {
    ctx.strokeStyle = css(v);
    ctx.lineWidth = lineWidth;
    ctx.stroke(cord);
  }

  // Its shadow on the curtain behind it: the same shape, small and dark, so that it is soft when it is drawn large.
  const soft = sheet(width / 10, height / 10 + 6);
  const cast = soft.getContext("2d");
  cast.imageSmoothingQuality = "high";
  cast.drawImage(picture, 0, 0, soft.width, height / 10);
  cast.globalCompositeOperation = "source-in";
  cast.fillStyle = "#050202";
  cast.fillRect(0, 0, soft.width, soft.height);
  return { picture, soft };
}

let falling;
/** A shadow that gets thinner away from what throws it: to the right in the first half of the strip, to the left in the second. */
function dusk() {
  if (falling) return falling;
  falling = sheet(128, 1);
  const c = falling.getContext("2d");
  const img = c.createImageData(128, 1);
  for (let i = 0; i < 64; i += 1) {
    const a = 255 * 0.72 * (1 - i / 63) ** 2.2;
    img.data[i * 4 + 3] = a;
    img.data[(127 - i) * 4 + 3] = a;
  }
  c.putImageData(img, 0, 0);
  return falling;
}

let bead;
/** One brass ring on the rail, seen from the front. */
function ringPicture(size) {
  if (bead?.width === size) return bead;
  bead = sheet(size, size * 1.5);
  const c = bead.getContext("2d");
  for (const [w, v] of [[size * 0.24, 0.1], [size * 0.17, 0.55], [size * 0.06, 0.95]]) {
    c.strokeStyle = css(v);
    c.lineWidth = w;
    c.beginPath();
    c.ellipse(size / 2, size * 0.72, size * 0.3, size * 0.58, 0, 0, Math.PI * 2);
    c.stroke();
  }
  return bead;
}

/**
 * Hangs the cloth on a canvas.
 *
 *   draw({
 *     gone     how far the leading edges have moved from the middle at the rail, as a share of half the stage. Below 0 they overlap
 *     trail    how far the hem is behind the rail, in the same measure. Negative: it swings ahead
 *     air      0–1 a breath of air behind the cloth, `beat` its phase
 *     push     { x, y, f } a hand against the cloth, in px of the stage, and how hard
 *     key, foot   the light from the top left and from the floor, 0–1
 *     glow     0–1 warm light standing in the gap
 *     shadow   0–1 the shadow of the edges on whatever is behind
 *     lift     0–1 the valance goes up and away
 *     behind   (ctx, w, h, q) => paints what is seen in the gap. Nearest things first: each one slips in under the last
 *     view     { scale, y } the camera steps closer
 *   })
 */
export function hangVelvet(canvas, { swags = true, rail = false } = {}) {
  const halves = weave().map((half) => ({ ...half }));
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let q = 1;
  let mid = 0;
  let zoom = 1;
  let step = 2;
  let cols = 0;
  let grain;
  let top;
  const fall = new Float32Array(ROWS);
  const warm = new Float32Array(ROWS);
  const edges = [new Float32Array(ROWS), new Float32Array(ROWS)];

  /** `share` below 1 is a coarser weave for a slow computer. */
  function size(width, height, share = 1) {
    // Sharper than this nobody sees on velvet, and every pixel costs time.
    q = Math.min(clamp(1040 / width, 0.5, Math.min(2, window.devicePixelRatio || 1)), Math.sqrt(7e5 / Math.max(1, width * height))) * share;
    W = canvas.width = Math.round(width * q);
    H = canvas.height = Math.round(height * q);
    mid = W / 2;
    // A narrow screen gets a narrower piece, not the same folds squeezed into pinstripes.
    const piece = clamp(width * 0.56, 340, 980);
    zoom = mid / piece;
    step = Math.max(1.6, mid / 300);
    cols = Math.ceil(mid / step) + 1;
    grain = ctx.createPattern(nap(), "repeat");
    for (const half of halves) {
      half.body = sheet(cols, ROWS);
      half.bctx = half.body.getContext("2d");
      half.img = half.bctx.createImageData(cols, ROWS);
      half.hem = sheet(cols, HEM_ROWS);
      half.hctx = half.hem.getContext("2d");
      half.himg = half.hctx.createImageData(cols, HEM_ROWS);
      half.gx = new Float32Array(cols);
      half.room = Float32Array.from({ length: cols }, (_, c) => 1.14 - 0.52 * smooth(0.05, 1.05, (mid + half.side * (c + 0.5) * step) / W));
    }
    for (let r = 0; r < ROWS; r += 1) {
      const v = r / (ROWS - 1);
      fall[r] = 1.3 - 0.52 * v - 0.55 * smooth(0.2, 0, v);
      warm[r] = 0.5 * smooth(0.42, 1.04, v) ** 2.4;
    }
    top = swags ? valance(W, Math.round(clamp(height * 0.17, 84, 170) * q), q) : null;
  }

  /** One half: every column of every row, from the leading edge outwards. */
  function shade(half, index, { gone, trail = 0, air = 0, beat = 0, push, key = 1, foot = 0 }) {
    const { side, z, slope, open, shade: shadow, wander, worn, img, himg, room, gx } = half;
    const data = img.data;
    const hem = himg.data;
    const last = z.length - 3;
    const reach = 150 * q;
    const pressed = push && Math.abs(push.f) > 0.01;
    if (pressed) for (let c = 0; c < cols; c += 1) gx[c] = Math.exp(-(((mid + side * (c + 0.5) * step - push.x * q) / reach) ** 2));
    const inverse = 1 / zoom;
    const breeze = air > 0.01;
    for (let r = 0; r < ROWS; r += 1) {
      const v = r / (ROWS - 1);
      const y = v * H;
      const near = pressed ? Math.exp(-(((y - push.y * q) / (reach * 1.35)) ** 2)) * push.f : 0;
      const edgeX = gone * mid - trail * mid * lag(v) + (breeze ? air * 9 * q * Math.sin(beat + v * 3.1) * v : 0);
      edges[index][r] = edgeX;
      const lambda = Math.max(0.4 * mid, edgeX / (1 - TIGHT));
      const pull = edgeX / lambda;
      const drift = wander[r];
      const light = key * fall[r];
      const floor = foot * warm[r];
      const first = Math.max(0, Math.ceil(edgeX / step - 0.5));
      let s = edgeX < 0 ? -edgeX : 0;
      let e = Math.exp(-s / lambda);
      // The left half is written from right to left, so that both lie on the screen the right way round.
      const start = side < 0 ? (r + 1) * cols - 1 : r * cols;
      for (let c = 0; c < cols; c += 1) {
        const i = (start + side * c) * 4;
        const d = (c + 0.5) * step;
        let give = 1 - pull * e;
        if (c >= first) {
          // Walk outwards over the cloth: where it is pushed together, one step on the screen is a long way on the cloth.
          const walked = (c === first && edgeX > 0 ? d - edgeX : step) / give;
          s += walked;
          const f = walked / lambda;
          e *= 1 - f + 0.5 * f * f;
          give = 1 - pull * e;
        }
        let m = s * inverse;
        const cell = (m / CELL) | 0;
        if (cell < drift.length - 1) m += drift[cell] + (drift[cell + 1] - drift[cell]) * (m / CELL - cell);
        const x = side * d;
        let broad = 0;
        if (near) {
          const g = gx[c] * near;
          const off = (mid + x - push.x * q) / reach;
          broad = off * g * 2.1;
          m -= off * g * 26;
        }
        if (breeze) {
          const wave = Math.sin(beat + x * 0.0046 / q + v * 2.3) * air * v;
          broad += wave * 0.5;
          m += wave * 9;
        }
        const k = m < 1 ? 1 : m > last ? last : m | 0;
        const squeeze = give > 0.96 ? 1 : 1 / give;
        // Rising towards the right means facing the lamp on the left.
        const sx = side * slope[k] * squeeze * (0.8 + 0.42 * v) + broad;
        const nz = 1 / Math.sqrt(1 + sx * sx);
        let lit = nz * (0.36 + 0.8 * sx);
        lit = lit > 0 ? lit * (0.62 + 0.38 * lit) : 0;
        const sheen = (1 - nz) * (1 - nz) * (sx > 0 ? 0.42 : 0.12);
        const dark = open[k] * (squeeze > 1 ? 1 - 0.3 * (1 - give) : 1);
        let l = (0.028 + (0.66 * lit + sheen) * (1 - 0.82 * shadow[k])) * dark * light * room[c] * worn[cell < worn.length ? cell : worn.length - 1];
        // The selvedge turns away from the lamp on the left half and towards it on the right.
        const selvedge = s < 26 * q ? 1 - s / (26 * q) : 0;
        if (selvedge && gone > -0.005) l = side < 0 ? l * (1 - 0.78 * selvedge) : l + 0.22 * selvedge * selvedge * light;
        const f = floor * dark * dark * (0.12 + 0.88 * nz * nz) * (1 - 0.35 * shadow[k]);
        dye(data, i, l, f);
        if (r === ROWS - 1) {
          // The hem is folded double and stitched, with a brass rod in it. Where a lobe comes forward it hangs lower.
          const ahead = squeeze > 1 ? Math.min(1, (squeeze - 1) * 0.3) : 0;
          const end = HEM_ROWS - 6 + 2.6 * smooth(0.1, 0.8, z[k]) + 2.6 * ahead;
          for (let row = 0; row < HEM_ROWS; row += 1) {
            const j = (row * cols + (side < 0 ? cols - 1 - c : c)) * 4;
            const left = end - row;
            if (left < -0.6) {
              hem[j + 3] = 0;
              continue;
            }
            const stitch = row === 4 ? 0.5 : row === 5 ? 1.2 : 1;
            dye(hem, j, l * 0.92 * stitch, f * stitch, 255 * smooth(-0.6, 0.6, left));
            if (left < 1.9) {
              const [red, green, blue] = BRASS[(clamp(0.05 + (l * 2.1 + f * 1.5) * smooth(1.9, 0.9, left) + l * 0.4) * 64) | 0];
              hem[j] = red;
              hem[j + 1] = green;
              hem[j + 2] = blue;
            }
          }
        }
      }
    }
    half.bctx.putImageData(img, 0, 0);
    half.hctx.putImageData(himg, 0, 0);
  }

  function draw(state) {
    const { gone, glow = 0, shadow = 0, lift = 0, behind, view, key = 1 } = state;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "low";
    if (view) ctx.setTransform(view.scale, 0, 0, view.scale, mid * (1 - view.scale), (view.y ?? 0.5) * H * (1 - view.scale));
    const away = gone - Math.max(0, state.trail || 0) > 1.02;
    if (!away) {
      const hemTall = 34 * q;
      halves.forEach((half, index) => {
        shade(half, index, state);
        const { side, body, hem } = half;
        const wide = cols * step;
        const x = side < 0 ? mid - wide : mid;
        // Half a row of the small picture lies outside at the top and at the bottom, so nothing fades out there.
        ctx.drawImage(body, 0, 0.5, cols, ROWS - 1, x, 0, wide, H - hemTall);
        ctx.drawImage(hem, 0, 0, cols, HEM_ROWS, x, H - hemTall - 1, wide, hemTall + 1);
      });
      // The pile, where there is cloth.
      ctx.fillStyle = grain;
      const bare = Math.max(0, gone * mid);
      ctx.fillRect(0, 0, mid - bare + 1, H - hemTall);
      ctx.fillRect(mid + bare - 1, 0, mid - bare + 1, H - hemTall);
      ctx.globalCompositeOperation = "source-atop";
      if (top && lift < 1) {
        ctx.globalAlpha = 0.62 * (1 - lift);
        ctx.drawImage(top.soft, 9 * q, 13 * q - lift * top.picture.height, W, top.soft.height * 10);
        ctx.globalAlpha = 1;
      }
      // Cut the gap out along the two edges.
      if (gone > -0.02) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "#000";
        ctx.beginPath();
        const [left, right] = edges;
        for (let r = 0; r < ROWS; r += 1) ctx.lineTo(mid - left[r], (r / (ROWS - 1)) * H);
        for (let r = ROWS - 1; r >= 0; r -= 1) ctx.lineTo(mid + Math.max(right[r], -left[r]), (r / (ROWS - 1)) * H);
        ctx.fill();
      }
    }
    // Everything behind the cloth is painted last and slips in underneath.
    ctx.globalCompositeOperation = "destination-over";
    if (!away && shadow > 0.01) {
      // The light comes from the left: the left half throws a long shadow into the gap, the right one hardly any.
      const { a, b, d, e, f } = ctx.getTransform();
      ctx.globalAlpha = shadow;
      for (const [index, side, wide] of [[0, -1, 190 * q * Math.min(1, 0.3 + Math.max(0, gone) * 2)], [1, 1, 46 * q]]) {
        for (let r = 0; r < ROWS - 1; r += 1) {
          const y0 = Math.round((r / (ROWS - 1)) * H);
          const y1 = Math.round(((r + 1) / (ROWS - 1)) * H);
          const x0 = mid + side * edges[index][r];
          const shear = (mid + side * edges[index][r + 1] - x0) / (y1 - y0);
          ctx.setTransform(a, b, shear * a, d, e + a * (x0 - shear * y0), f);
          // Turned round for the right half, where it falls to the left of the edge.
          if (side < 0) ctx.drawImage(dusk(), 0, 0, 64, 1, -2, y0, wide, y1 - y0);
          else ctx.drawImage(dusk(), 64, 0, 64, 1, -wide + 2, y0, wide, y1 - y0);
        }
      }
      ctx.setTransform(a, b, 0, d, e, f);
      ctx.globalAlpha = 1;
    }
    if (glow > 0.01) {
      const light = ctx.createRadialGradient(mid, H * 0.46, 0, mid, H * 0.46, H * 0.9);
      light.addColorStop(0, `rgba(255,214,150,${(0.86 * glow).toFixed(3)})`);
      light.addColorStop(0.36, `rgba(236,160,84,${(0.6 * glow).toFixed(3)})`);
      light.addColorStop(0.72, `rgba(150,74,34,${(0.28 * glow).toFixed(3)})`);
      light.addColorStop(1, "rgba(80,30,16,0)");
      ctx.fillStyle = light;
      const wide = Math.max(4, gone * mid + 8);
      ctx.fillRect(mid - wide, 0, wide * 2, H);
    }
    if (behind) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // Behind closed cloth there is nothing to paint but the slit under the hem.
      const open = away ? mid : Math.max(0, ...edges[0], ...edges[1]) * (view?.scale ?? 1) + 6 * q;
      const under = H - 40 * q;
      if (open < mid) {
        ctx.beginPath();
        ctx.rect(mid - open, 0, open * 2, H);
        ctx.rect(0, under, mid - open, H - under);
        ctx.rect(mid + open, under, mid - open, H - under);
        ctx.clip();
      }
      behind(ctx, W, H, q);
      ctx.restore();
    }
    ctx.globalCompositeOperation = "source-over";
    if (rail && !away) hangRail(gone, key);
    if (top && lift < 1) ctx.drawImage(top.picture, 0, -lift * top.picture.height * 1.04);
  }

  /** A brass rail with a ring on every fold. They crowd together with the cloth. */
  function hangRail(gone, key) {
    const tall = 9 * q;
    const y = 7 * q;
    const tube = ctx.createLinearGradient(0, y, 0, y + tall);
    [[0, 0.16], [0.28, 0.92], [0.5, 0.55], [0.85, 0.12], [1, 0.3]].forEach(([at, v]) => tube.addColorStop(at, css(v * (0.5 + 0.5 * key))));
    const size = Math.round(13 * q);
    const picture = ringPicture(size);
    const lambda = Math.max(0.4 * mid, (gone * mid) / (1 - TIGHT));
    ctx.fillStyle = "rgba(6,3,3,.55)";
    ctx.fillRect(0, y + tall, W, 5 * q);
    ctx.fillStyle = tube;
    ctx.fillRect(0, y, W, tall);
    for (let s = 14 * q; s < mid * 1.1; s += 46 * zoom) {
      const d = s + gone * mid * Math.exp(-s / lambda);
      if (d > mid + size) break;
      ctx.drawImage(picture, mid + d - size / 2, y - 4 * q);
      ctx.drawImage(picture, mid - d - size / 2, y - 4 * q);
    }
  }

  return { size, draw };
}

/** A heavy hem on a light rail: it comes late, goes past, and settles. Returns how far it is behind. */
export function pendulum({ stiff = 6.4, damp = 0.46 } = {}) {
  let hem = null;
  let speed = 0;
  return (rail, seconds) => {
    if (hem === null) hem = rail;
    // Small steps, so a slow computer gets the same swing as a fast one.
    for (let left = Math.min(0.1, seconds); left > 0; left -= 0.008) {
      const dt = Math.min(0.008, left);
      speed += ((rail - hem) * stiff * stiff - 2 * damp * stiff * speed) * dt;
      hem += speed * dt;
    }
    return rail - hem;
  };
}
