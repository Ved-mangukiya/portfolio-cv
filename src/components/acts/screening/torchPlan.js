import { noiseField, seeded, sheet, smooth } from "../../stage/craft";

/**
 * What only the torch finds on the wall of the screening room: old plaster, and the plan somebody drew on it before the works
 * went up. Painted once, for the light to pass over.
 */

/** The wall in full light: trowel marks, a few dents, all lit from the side the torch hangs on. */
export function* paintPlaster(canvas) {
  const [W, H] = [canvas.width, canvas.height];
  const [w, h] = [Math.ceil(W / 2.4), Math.ceil(H / 2.4)];
  const rand = seeded(21);
  const cloud = noiseField(rand, 32);
  const stroke = noiseField(rand, 64, 256);
  const grit = noiseField(rand, 251);
  const high = new Float32Array(w * h);
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1, i += 1) {
      // Two passes of the trowel, crossing each other flatly.
      const a = stroke((x + y * 0.32) / 46, (y - x * 0.32) / 5.2);
      const b = stroke((x - y * 0.55) / 60 + 21, (y + x * 0.55) / 7 + 90);
      high[i] = a * 1.25 + b * 0.85 + cloud(x / 44, y / 36) * 3 + grit(x / 1.7, y / 1.7) * 0.42;
    }
    if (y % 6 === 0) yield;
  }
  const small = sheet(w, h);
  const ctx = small.getContext("2d");
  const img = ctx.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1, i += 1) {
      const slope = high[i] - high[Math.min(h - 1, y + 1) * w + Math.min(w - 1, x + 2)];
      const tone = 1 + slope * 0.21 + (cloud(x / 70 + 9, y / 52 + 4) - 0.5) * 0.16 + (rand() - 0.5) * 0.03;
      const k = i * 4;
      img.data[k] = 126 * tone;
      img.data[k + 1] = 109 * tone;
      img.data[k + 2] = 84 * tone;
      img.data[k + 3] = 255;
    }
    if (y % 10 === 0) yield;
  }
  ctx.putImageData(img, 0, 0);
  const out = canvas.getContext("2d");
  out.imageSmoothingQuality = "high";
  out.drawImage(small, 0, 0, W, H);
}

const CHALK = "#f3ead8";
const RED = "#ee8a76";

/**
 *   room    from TorchFall's arrange()
 *   reels   [[{ name, size: [w, h] }]]   the works in the order they hang, whatever they are
 *   words   { reel(n), plan, line, rest, sign }
 */
export function paintPlan(wall, room, reels, words) {
  const { W, H, wide, lit, low } = room;
  const plan = sheet(wall.canvas.width, wall.canvas.height);
  const ctx = plan.getContext("2d");
  ctx.setTransform(lit.k, 0, 0, lit.k, -lit.left * lit.k, -lit.top * lit.k);
  const rand = seeded(33);
  const face = getComputedStyle(document.body).getPropertyValue("--font") || "sans-serif";
  const mono = getComputedStyle(document.body).getPropertyValue("--mono") || "monospace";
  ctx.lineCap = "round";

  /** Drawn by a hand along a ruler: two or three passes that nearly meet, each a little bent. */
  const line = (x0, y0, x1, y1, { colour = CHALK, wide: thick = 1.35, passes = 2, dash } = {}) => {
    const far = Math.hypot(x1 - x0, y1 - y0) || 1;
    const over = Math.min(7, far * 0.03);
    const [dx, dy] = [(x1 - x0) / far, (y1 - y0) / far];
    ctx.strokeStyle = colour;
    ctx.setLineDash(dash || []);
    for (let n = 0; n < passes; n += 1) {
      const off = () => (rand() - 0.5) * 1.3;
      const bend = (rand() - 0.5) * Math.min(3.4, far * 0.012);
      ctx.globalAlpha = 0.62 + rand() * 0.25;
      ctx.lineWidth = thick * (0.75 + rand() * 0.5);
      ctx.beginPath();
      ctx.moveTo(x0 - dx * over * rand() + off(), y0 - dy * over * rand() + off());
      ctx.quadraticCurveTo((x0 + x1) / 2 - dy * bend, (y0 + y1) / 2 + dx * bend, x1 + dx * over * rand() + off(), y1 + dy * over * rand() + off());
      ctx.stroke();
    }
    ctx.setLineDash([]);
  };
  const say = (text, x, y, { size = 13, colour = CHALK, align = "left", font = face, weight = 500, most = 999, turn = 0 } = {}) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.font = `${weight} ${size}px ${font}`;
    let short = text;
    while (short.length > 3 && ctx.measureText(short).width > most) short = `${short.slice(0, -2).trimEnd()}…`;
    ctx.fillText(short, 0, 0);
    ctx.restore();
  };
  const nail = (x, y) => {
    line(x - 5, y - 5, x + 5, y + 5, { colour: RED, passes: 1, wide: 1.7 });
    line(x + 5, y - 5, x - 5, y + 5, { colour: RED, passes: 1, wide: 1.7 });
  };
  /** From mark to mark, with the number in the middle of it. */
  const measure = (x0, x1, y, text, size) => {
    line(x0, y, x1, y, { passes: 1, wide: 0.9 });
    line(x0, y - 4, x0, y + 4, { passes: 1 });
    line(x1, y - 4, x1, y + 4, { passes: 1 });
    say(text, (x0 + x1) / 2, y + size + 5, { size, align: "center", font: mono, weight: 400 });
  };

  const area = wide ? { x0: W * 0.47, x1: W * 0.945, y0: Math.max(78, H * 0.11), y1: H * 0.72 } : { x0: W * 0.08, x1: W * 0.93, y0: H * 0.41, y1: low - H * 0.17 };
  const small = wide ? 13 : 10.5;
  say(words.plan, area.x0, area.y0, { size: wide ? 21 : 16, weight: 700 });
  say(words.rest, area.x1, area.y0, { size: small + 1, align: "right", most: (area.x1 - area.x0) * 0.62 });
  line(area.x0, area.y0 + 9, area.x1, area.y0 + 9, { passes: 3 });

  const top = area.y0 + (wide ? 30 : 22);
  const tall = (area.y1 - top) / reels.length;
  let count = 0;
  reels.forEach((works, r) => {
    const y = top + tall * r;
    const label = wide ? 62 : 40;
    const under = wide ? 40 : 27;
    const room4 = tall - under - (wide ? 22 : 13);
    const across = area.x1 - area.x0 - label;
    const gap = wide ? 24 : 9;
    // Every outline gets the same area, so the proportions can be compared. Then the row is made to fit.
    const ratio = works.map(({ size }) => Math.sqrt(size[0] / size[1]));
    const unit = Math.min((across - gap * (works.length + 1)) / ratio.reduce((a, b) => a + b, 0), room4 / Math.max(...ratio.map((v) => 1 / v)));
    const span = ratio.reduce((a, b) => a + b * unit, 0) + gap * (works.length - 1);
    const eye = y + (wide ? 18 : 11) + room4 / 2;
    say(words.reel(r), area.x0, eye + 4, { size: small + 1, weight: 600, most: label - 6 });
    line(area.x0 + label - 4, eye, area.x1, eye, { dash: [9, 8], passes: 1, wide: 0.9 });
    if (r === 0) say(words.line, area.x1, eye - 6, { size: small - 1, align: "right" });
    let x = area.x0 + label + (across - span) / 2;
    works.forEach(({ name, size }, i) => {
      count += 1;
      const [w, h] = [ratio[i] * unit, unit / ratio[i]];
      const [x1, y0, y1] = [x + w, eye - h / 2, eye + h / 2];
      line(x, y0, x1, y0);
      line(x1, y0, x1, y1);
      line(x1, y1, x, y1);
      line(x, y1, x, y0);
      line(x, y1, x1, y0, { passes: 1, wide: 0.6 });
      nail((x + x1) / 2, y0 - 1);
      say(String(count), x + 6, y0 + small + 6, { size: small, font: mono, weight: 600 });
      const line0 = eye + room4 / 2 + small + 3;
      if (wide) say(name, x + w / 2, line0, { size: small, align: "center", most: w + gap - 6 });
      if (i === 0) measure(x, x1, line0 + (wide ? 9 : -6), `${size[0]}`, small - 2);
      x = x1 + gap;
    });
  });

  // One more note, for whoever goes on to read the title.
  const at = wide ? [W * 0.47, Math.min(H * 0.955, area.y1 + 118)] : [W * 0.08, area.y1 + 30];
  say(words.sign, at[0], at[1], { size: wide ? 16 : 13, colour: RED, weight: 600 });
  const under = [at[0] + (wide ? 34 : 24), at[1] + 12];
  line(under[0], under[1], under[0] - 4, under[1] + 42, { colour: RED, wide: 1.7 });
  line(under[0] - 4, under[1] + 42, under[0] - 13, under[1] + 31, { colour: RED, wide: 1.7 });
  line(under[0] - 4, under[1] + 42, under[0] + 6, under[1] + 32, { colour: RED, wide: 1.7 });

  // Chalk catches on the high spots of the plaster and misses the low ones.
  const n = 180;
  const tooth = sheet(n, n);
  const bite = noiseField(rand, 90);
  const holes = tooth.getContext("2d").createImageData(n, n);
  for (let y = 0, i = 3; y < n; y += 1) for (let x = 0; x < n; x += 1, i += 4) holes.data[i] = 118 * smooth(0.46, 0.8, bite(x / 2, y / 2)) + 30 * rand();
  tooth.getContext("2d").putImageData(holes, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = ctx.createPattern(tooth, "repeat");
  ctx.fillRect(0, 0, plan.width, plan.height);
  wall.drawImage(plan, 0, 0);
}
