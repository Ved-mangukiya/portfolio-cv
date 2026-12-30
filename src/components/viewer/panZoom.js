/**
 * Wheel, pinch, drag, double click and keys for a large picture. Writes one transform per frame and sleeps
 * when nothing moves.
 *
 *   view     the window, sheet  the picture inside it, laid out at its real size in px
 *   bars     [top, bottom] px of the window that are covered by controls
 *   onMove({ x, y, k, fit, vw, vh })   every frame while it moves
 *   onSettle(same)                     once, when it has come to rest
 */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function panZoom(view, sheet, { still, bars: [head, foot], onMove, onSettle }) {
  let [w, h] = [1, 1];
  let [vw, vh] = [1, 1];
  let [fit, most] = [1, 4];
  const at = { x: 0, y: 0, k: 1 };
  const speed = { x: 0, y: 0 };
  let goal = null;
  let frame = 0;
  let last = 0;
  let tap = { t: 0, x: 0, y: 0 };
  let moved = 0;
  let pinch = null;
  const fingers = new Map();

  /** The picture always covers the place where it lay at first. So the point under the pointer can stay there
      all the way in, and any corner can be pulled well into the window. */
  const span = (size, from, to) => {
    const start = (from + to - size * fit) / 2;
    const end = start + size * (fit - at.k);
    return at.k > fit ? [end, start] : [(start + end) / 2, (start + end) / 2];
  };
  const within = (axis) => (axis === "x" ? span(w, 0, vw) : span(h, head, vh - foot));
  const middle = () => [vw / 2, (head + vh - foot) / 2];
  const report = () => ({ ...at, fit, vw, vh, w, h });

  function draw() {
    sheet.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) scale(${at.k})`;
    onMove(report());
  }
  function tick(now) {
    const dt = clamp(now - last, 1, 40);
    last = now;
    let busy = false;
    if (goal) {
      at.k += (goal.k - at.k) * (1 - Math.exp(-dt / 52));
      if (Math.abs(goal.k / at.k - 1) < 0.0015) at.k = goal.k;
      else busy = true;
      at.x = clamp(goal.ax - goal.cx * at.k, ...within("x"));
      at.y = clamp(goal.ay - goal.cy * at.k, ...within("y"));
      if (!busy) goal = null;
    } else if (!fingers.size) {
      for (const axis of ["x", "y"]) {
        at[axis] += speed[axis] * dt;
        speed[axis] *= Math.exp(-dt / 230);
        const [lo, hi] = within(axis);
        const inside = clamp(at[axis], lo, hi);
        if (inside !== at[axis]) {
          speed[axis] *= 0.72;
          at[axis] += (inside - at[axis]) * (1 - Math.exp(-dt / 70));
          if (Math.abs(inside - at[axis]) < 0.4) at[axis] = inside;
          else busy = true;
        }
        if (Math.abs(speed[axis]) > 0.012) busy = true;
        else speed[axis] = 0;
      }
    } else busy = true;
    draw();
    if (busy) frame = requestAnimationFrame(tick);
    else {
      frame = 0;
      sheet.style.willChange = "";
      onSettle(report());
    }
  }
  function wake() {
    if (frame) return;
    sheet.style.willChange = "transform";
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function zoomAt(ax, ay, k) {
    const next = clamp(k, fit, most);
    speed.x = speed.y = 0;
    goal = { k: next, ax, ay, cx: (ax - at.x) / at.k, cy: (ay - at.y) / at.k };
    if (still) at.k = next;
    wake();
  }
  const by = (factor) => zoomAt(...middle(), (goal?.k ?? at.k) * factor);
  function toggle(x, y) {
    if ((goal?.k ?? at.k) > fit * 1.4) zoomAt(x, y, fit);
    else zoomAt(x, y, fit * 2.5);
  }

  const point = (e) => {
    const r = view.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  function onWheel(e) {
    e.preventDefault();
    const line = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? vh : 1;
    const d = clamp(e.deltaY * line, -260, 260);
    zoomAt(...point(e), (goal?.k ?? at.k) * Math.exp(-d * (e.ctrlKey ? 0.011 : 0.0021)));
  }
  function startPinch() {
    const [a, b] = [...fingers.values()];
    const mid = [(a.x + b.x) / 2, (a.y + b.y) / 2];
    pinch = { far: Math.hypot(a.x - b.x, a.y - b.y), k: at.k, cx: (mid[0] - at.x) / at.k, cy: (mid[1] - at.y) / at.k };
    goal = null;
  }
  function onDown(e) {
    if (e.button) return;
    const [x, y] = point(e);
    view.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x, y, t: e.timeStamp });
    speed.x = speed.y = 0;
    goal = null;
    if (fingers.size === 1) moved = 0;
    if (fingers.size === 2) startPinch();
    view.dataset.held = "1";
    wake();
  }
  function onMovePointer(e) {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    const [x, y] = point(e);
    const [dx, dy] = [x - f.x, y - f.y];
    const dt = Math.max(1, e.timeStamp - f.t);
    fingers.set(e.pointerId, { x, y, t: e.timeStamp });
    moved += Math.abs(dx) + Math.abs(dy);
    if (fingers.size === 2 && pinch) {
      const [a, b] = [...fingers.values()];
      at.k = clamp((pinch.k * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.far, fit * 0.7, most * 1.15);
      at.x = (a.x + b.x) / 2 - pinch.cx * at.k;
      at.y = (a.y + b.y) / 2 - pinch.cy * at.k;
      return;
    }
    if (fingers.size > 1) return;
    for (const [axis, d] of [["x", dx], ["y", dy]]) {
      const [lo, hi] = within(axis);
      // Past the edge the paper gets heavier.
      at[axis] += at[axis] < lo || at[axis] > hi || lo === hi ? d * 0.35 : d;
      speed[axis] = lo === hi ? 0 : speed[axis] * 0.6 + (d / dt) * 0.4;
    }
  }
  function onUp(e) {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    fingers.delete(e.pointerId);
    if (e.timeStamp - f.t > 70) speed.x = speed.y = 0;
    if (pinch) {
      if (fingers.size < 2) pinch = null;
      speed.x = speed.y = 0;
      moved = 99;
      if (at.k < fit || at.k > most) zoomAt(f.x, f.y, clamp(at.k, fit, most));
    }
    if (fingers.size) return;
    delete view.dataset.held;
    if (e.type === "pointerup" && moved < 8) {
      if (e.timeStamp - tap.t < 340 && Math.hypot(f.x - tap.x, f.y - tap.y) < 26) {
        tap = { t: 0, x: 0, y: 0 };
        toggle(f.x, f.y);
      } else tap = { t: e.timeStamp, x: f.x, y: f.y };
    }
    if (still) speed.x = speed.y = 0;
    wake();
  }

  function measure() {
    const wasFit = Math.abs(at.k - fit) < fit * 0.004;
    [vw, vh] = [view.clientWidth, view.clientHeight];
    fit = Math.min((vw * 0.94) / w, (vh - head - foot - 24) / h, 1);
    most = Math.max(4, fit * 8);
    if (wasFit) at.k = fit;
    at.k = clamp(at.k, fit, most);
    at.x = clamp(at.x, ...within("x"));
    at.y = clamp(at.y, ...within("y"));
    draw();
    onSettle(report());
  }
  const ro = new ResizeObserver(measure);

  view.addEventListener("wheel", onWheel, { passive: false });
  view.addEventListener("pointerdown", onDown);
  view.addEventListener("pointermove", onMovePointer);
  view.addEventListener("pointerup", onUp);
  view.addEventListener("pointercancel", onUp);

  return {
    /** The picture's size in px. When the full file replaces the preview, what is on screen does not move. */
    size(nw, nh, first) {
      const scale = first ? 1 : w / nw;
      [w, h] = [nw, nh];
      at.k *= scale;
      if (goal) goal = null;
      if (first) {
        at.k = fit = 0.0001;
        ro.observe(view);
        measure();
      } else {
        fit *= scale;
        measure();
      }
      if (pinch) startPinch();
    },
    by,
    fit: () => zoomAt(...middle(), fit),
    push(dx, dy) {
      goal = null;
      speed.x += (dx * vw) / 230;
      speed.y += (dy * vh) / 230;
      wake();
    },
    destroy() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      view.removeEventListener("wheel", onWheel);
      view.removeEventListener("pointerdown", onDown);
      view.removeEventListener("pointermove", onMovePointer);
      view.removeEventListener("pointerup", onUp);
      view.removeEventListener("pointercancel", onUp);
    },
  };
}
