/* Numerals drawn for this app. Each one is a centre line that stretches to any box while the stroke keeps
   its weight, so one digit can be as wide as the phone and two digits can share it. */
const GLYPH = {
  0: (p, W, H, r) => ring(p, 0, 0, W, H, r),
  1: (p, W, H) => { p.moveTo(0, H * 0.13); p.lineTo(W, 0); p.lineTo(W, H); },
  2: (p, W, H, r, k) => {
    p.moveTo(0, k); p.lineTo(0, r); p.arcTo(0, 0, r, 0, r); p.lineTo(W - r, 0); p.arcTo(W, 0, W, r, r);
    p.lineTo(W, H * 0.33); p.bezierCurveTo(W, H * 0.56, 0, H * 0.5, 0, H * 0.76); p.lineTo(0, H); p.lineTo(W, H);
  },
  3: (p, W, H, r, k) => {
    const m = H * 0.47;
    p.moveTo(0, k); p.lineTo(0, r); p.arcTo(0, 0, r, 0, r); p.lineTo(W - r, 0); p.arcTo(W, 0, W, r, r);
    p.lineTo(W, m - r); p.arcTo(W, m, W - r, m, r); p.lineTo(W * 0.3, m);
    p.moveTo(W - r, m); p.arcTo(W, m, W, m + r, r); p.lineTo(W, H - r); p.arcTo(W, H, W - r, H, r);
    p.lineTo(r, H); p.arcTo(0, H, 0, H - r, r); p.lineTo(0, H - k);
  },
  4: (p, W, H) => { p.moveTo(0, -99); p.lineTo(0, H * 0.6); p.lineTo(W, H * 0.6); p.moveTo(W, -99); p.lineTo(W, H + 99); },
  5: (p, W, H, r, k) => {
    const m = H * 0.42;
    p.moveTo(W + 99, 0); p.lineTo(0, 0); p.lineTo(0, m); p.lineTo(W - r, m); p.arcTo(W, m, W, m + r, r);
    p.lineTo(W, H - r); p.arcTo(W, H, W - r, H, r); p.lineTo(r, H); p.arcTo(0, H, 0, H - r, r); p.lineTo(0, H - k);
  },
  6: (p, W, H, r, k) => {
    const m = H * 0.43;
    p.moveTo(W, k); p.lineTo(W, r); p.arcTo(W, 0, W - r, 0, r); p.lineTo(r, 0); p.arcTo(0, 0, 0, r, r);
    p.lineTo(0, H - r); p.arcTo(0, H, r, H, r); p.lineTo(W - r, H); p.arcTo(W, H, W, H - r, r);
    p.lineTo(W, m + r); p.arcTo(W, m, W - r, m, r); p.lineTo(0, m);
  },
  7: (p, W, H) => { p.moveTo(-99, 0); p.lineTo(W, 0); p.lineTo(W * 0.3, H); p.lineTo(W * 0.3 - W * 0.07, H * 1.1); },
  8: (p, W, H, r) => { const m = H * 0.47; ring(p, 0, 0, W, m, r); ring(p, 0, m, W, H - m, r); },
  9: (p, W, H, r, k) => {
    const m = H * 0.57;
    p.moveTo(0, H - k); p.lineTo(0, H - r); p.arcTo(0, H, r, H, r); p.lineTo(W - r, H); p.arcTo(W, H, W, H - r, r);
    p.lineTo(W, r); p.arcTo(W, 0, W - r, 0, r); p.lineTo(r, 0); p.arcTo(0, 0, 0, r, r);
    p.lineTo(0, m - r); p.arcTo(0, m, r, m, r); p.lineTo(W, m);
  },
};
function ring(p, x, y, w, h, r) {
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.arcTo(x + w, y, x + w, y + r, r); p.lineTo(x + w, y + h - r); p.arcTo(x + w, y + h, x + w - r, y + h, r);
  p.lineTo(x + r, y + h); p.arcTo(x, y + h, x, y + h - r, r); p.lineTo(x, y + r); p.arcTo(x, y, x + r, y, r); p.closePath();
}

/** Draw a number into the box x, y, w, h. s = width of the uprights, t = thickness of the bars. */
function number(g, text, x, y, w, h, s, t, gap, ink) {
  const share = [...text].map((c) => (c === ":" || c === "." ? 0 : c === "1" ? 0.66 : 1));
  const dots = share.filter((v) => v === 0).length;
  const unit = (w - gap * (text.length - 1) - dots * s) / share.reduce((a, b) => a + b, 0);
  let cx = x;
  g.save(); g.fillStyle = ink; g.strokeStyle = ink; g.lineJoin = "miter"; g.miterLimit = 20;
  [...text].forEach((c, i) => {
    if (!share[i]) {
      if (c === ":") { g.fillRect(cx, y + h * 0.26, s, t * 1.1); g.fillRect(cx, y + h * 0.66, s, t * 1.1); } else g.fillRect(cx, y + h - t * 1.1, s, t * 1.1);
      cx += s + gap; return;
    }
    const gw = unit * share[i];
    const W = ((gw - s) * t) / s, H = h - t, r = Math.min(W / 2, t * 0.92, H / 4.4);
    const p = new Path2D(); GLYPH[c](p, W, H, r, Math.min(H * 0.24, t * 0.5 + r + t * 0.9));
    g.save(); g.beginPath(); g.rect(cx, y, gw, h); g.clip();
    g.translate(cx + s / 2, y + t / 2); g.scale(s / t, 1); g.lineWidth = t; g.stroke(p); g.restore();
    cx += gw + gap;
  });
  g.restore();
}
