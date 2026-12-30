import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { playStampPress } from "../../utils/feedbackEngine";
import { clamp, cssVar, finishNow, noiseField, pixelRatio, reducedMotion, rgb, seeded, sheet, smooth, whenIdle } from "./craft";
import "./QAStamp.css";

const W = 232;
const H = 148;
const CX = W / 2;
const CY = H / 2;
const SANS = 'Archivo, "Noto Sans Gujarati", sans-serif';

/** Whole written letters: in Gujarati one of them is often several characters that must stay together. */
const letters = (text) => (Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(text), (s) => s.segment) : [...text]);

/** Letters stand on the ellipse, evenly spaced along it. side -1: over the top, side 1: under the bottom. */
function textOnArc(ctx, text, a, b, side, tracking) {
  const glyphs = letters(text).map((ch) => [ch, ctx.measureText(ch).width + tracking]);
  const total = glyphs.reduce((sum, [, w]) => sum + w, -tracking);
  const point = (t) => [CX + a * Math.sin(t), CY + side * b * Math.cos(t)];
  const steps = [];
  for (let i = 0, at = 0, t = -Math.PI / 2, last = point(t); i <= 600; i += 1) {
    t = -Math.PI / 2 + (Math.PI * i) / 600;
    const p = point(t);
    at += Math.hypot(p[0] - last[0], p[1] - last[1]);
    last = p;
    steps.push([at, t]);
  }
  let at = steps[600][0] / 2 - total / 2;
  for (const [ch, w] of glyphs) {
    const middle = at + (w - tracking) / 2;
    const t = steps.find(([d]) => d >= middle)?.[1] ?? 0;
    const [x, y] = point(t);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(-side * b * Math.sin(t), a * Math.cos(t)));
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    at += w;
  }
}

/** The rubber itself: what would print if every part of it touched the paper. */
function rubber(ctx, { label, subline, dateText }) {
  const ring = (a, b, width) => {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.ellipse(CX, CY, a, b, 0, 0, 7);
    ctx.stroke();
  };
  ring(107, 65, 3.4);
  ring(100.5, 58.5, 1.2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // The plate across the middle interrupts both rings, as on a customs stamp.
  const top = CY - 21;
  ctx.clearRect(CX - 112, top - 4, 224, 50);
  ctx.lineWidth = 2.6;
  ctx.strokeRect(CX - 109, top, 218, 42);
  let size = 41;
  const face = () => (ctx.font = `800 condensed ${size}px ${SANS}`);
  face();
  size = Math.min(size, (size * 200) / ctx.measureText(label).width);
  face();
  ctx.fillText(label, CX, CY + size * 0.045);

  ctx.font = `700 semi-condensed 14px ${SANS}`;
  textOnArc(ctx, subline, 88, 45, -1, 0.7);
  if (dateText) {
    ctx.font = `600 15px "IBM Plex Mono", monospace`;
    textOnArc(ctx, dateText, 86, 44, 1, 0.6);
  }
}

function* press(canvas, words) {
  const dpr = pixelRatio();
  const w = Math.round(W * dpr);
  const h = Math.round(H * dpr);
  const block = sheet(w, h);
  const b = block.getContext("2d", { willReadFrequently: true });
  b.scale(dpr, dpr);
  rubber(b, words);
  yield;
  const shape = b.getImageData(0, 0, w, h).data;

  // A soft copy tells how close a point is to an edge: ink is squeezed outwards and dries darker there.
  const tiny = sheet(w / (2.6 * dpr), h / (2.6 * dpr));
  tiny.getContext("2d").drawImage(block, 0, 0, tiny.width, tiny.height);
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.clearRect(0, 0, w, h);
  b.drawImage(tiny, 0, 0, w, h);
  const soft = b.getImageData(0, 0, w, h).data;
  yield;

  const rand = seeded(14);
  const blotch = noiseField(rand, 12);
  const patch = noiseField(rand, 40);
  const tooth = noiseField(rand, 260);
  yield;
  const [r, g, bl] = rgb(cssVar(canvas, "--mark", "#a63a2e"));
  const img = new ImageData(w, h);
  const at = (x, y) => {
    const k = Math.round(y) * w + Math.round(x);
    return x < 0 || y < 0 || x >= w - 1 || y >= h - 1 ? 0 : shape[k * 4 + 3] / 255;
  };

  for (let y = 0, i = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1, i += 4) {
      const X = x / dpr;
      const Y = y / dpr;
      const on = shape[i + 3] / 255;
      // It rocked on its lower left corner as it came off, so the second edge drifts wider towards the upper right.
      const second = at(x - (0.7 + (H - Y) * 0.013) * dpr, y - (0.3 + X * 0.008) * dpr);
      if (!on && !second) continue;
      const starved = patch(X / 5.5, Y / 5.5);
      const wet = blotch(X / 24, Y / 24);
      // The hand leaned on the lower left. The upper right hardly touched, and one spot not at all.
      let force = 0.92 - 0.3 * smooth(120, 230, X - Y * 0.7 + 40) + (wet - 0.5) * 0.7 + (starved - 0.5) * 0.42;
      force -= 1.05 * Math.exp(-(((X - 190 - (Y - 40) * 0.5) / 14) ** 2 + ((Y - 40) / 9) ** 2));
      force -= 0.5 * Math.exp(-(((X - 34) / 20) ** 2 + ((Y - 116 + X * 0.1) / 5) ** 2));
      const rim = clamp((on - soft[i + 3] / 255) * 1.5);
      const grain = tooth(X * 1.05, Y * 1.05) * 0.62 + tooth(X * 0.4 + 9, Y * 0.4) * 0.38;
      const holds = smooth(-0.04, 0.3, force + rim * 0.34 - grain * 0.86);
      let ink = on * (0.16 * smooth(0, 0.5, force) + 0.84 * holds) * (0.74 + 0.2 * clamp(force) + rim * 0.28);
      const dry = smooth(0.46, 0.66, grain * 0.55 + starved * 0.5) * smooth(0.42, 0.68, wet + (X / W) * 0.22);
      ink = Math.max(ink, second * 0.42 * dry);
      const deep = 1 - rim * 0.2;
      img.data[i] = r * deep;
      img.data[i + 1] = g * deep;
      img.data[i + 2] = bl * deep;
      img.data[i + 3] = clamp(ink) * 255;
    }
    yield;
  }
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").putImageData(img, 0, 0);
}

/**
 * A worn rubber stamp, 232×148 with its margins. Scale it with CSS if you must; it is drawn for this size.
 * Strikes once when `triggered` turns true, and is simply there if it mounts that way.
 */
export function QAStamp({ label = "VERIFIED", subline = "QA PASS · VED M.", dateText, triggered = false, className = "", style }) {
  const root = useRef(null);
  const print = useRef(null);
  const tool = useRef(null);
  const inking = useRef(null);
  const [struck, setStruck] = useState(triggered);
  const before = useRef(triggered);

  useEffect(() => {
    let callOff = () => {};
    let live = true;
    const draw = () => {
      if (!live) return;
      inking.current = press(print.current, { label, subline, dateText });
      callOff = whenIdle(() => inking.current);
    };
    Promise.all([
      document.fonts.load("800 40px Archivo", label + subline),
      document.fonts.load('600 15px "IBM Plex Mono"', dateText || "0"),
    ]).then(draw, draw);
    return () => {
      live = false;
      callOff();
    };
  }, [label, subline, dateText]);

  useLayoutEffect(() => {
    if (!triggered || before.current) return undefined;
    before.current = true;
    setStruck(true);
    if (inking.current) finishNow(inking.current); // no strike without ink
    if (reducedMotion()) {
      playStampPress();
      return undefined;
    }
    const down = "cubic-bezier(0.55, 0, 1, 0.7)";
    const settle = "cubic-bezier(0.2, 0.9, 0.3, 1)";
    print.current.animate(
      [
        { opacity: 0, transform: "scale(1.2)", easing: down },
        { opacity: 1, transform: "scale(0.982) rotate(0.5deg)", offset: 90 / 340, easing: settle },
        { opacity: 1, transform: "none" },
      ],
      340
    );
    tool.current.animate(
      [
        { opacity: 0, transform: "translate(26px, 30px) scale(1.3)", easing: down },
        { opacity: 1, transform: "none", offset: 90 / 340, easing: settle },
        { opacity: 0, transform: "translate(30px, 34px) scale(1.32)" },
      ],
      340
    );
    const id = setTimeout(playStampPress, 80);
    return () => clearTimeout(id);
  }, [triggered]);

  return (
    <span ref={root} aria-hidden="true" className={`qstamp ${className}`} data-struck={struck || undefined} style={style}>
      <canvas ref={print} className="qstamp__print" width={W} height={H} />
      <span ref={tool} className="qstamp__tool" />
    </span>
  );
}
