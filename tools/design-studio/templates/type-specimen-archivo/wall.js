/* The folded strip in space, shared by the page and by plate.mjs.
   Panels stand on the ground, 1 unit high. The camera looks straight ahead, so uprights stay upright:
   x = cx + f X / Z,  y = cy - f (Y - eye) / Z.
   The chain is hung from the left edge of the nearest panel (the O) and folded backwards from there. */
(function (root) {
  // the angles were solved so that the strip starts on the left margin and two of its ridges stand on grid columns
  const CAM = { f: 1000, cx: 550, cy: 540, eye: 0.4, near: { x: 688, h: 1070 }, turn: [22.6, 51.8, 41.6, 68.4, 42, 86.8, -4] };
  const CAP = 0.72, FOOT = 0.14, PAD = 0.05, CAPHEIGHT = 0.686;
  const S = CAP / CAPHEIGHT / 1000;

  function build(strip, cam) {
    const c = Object.assign({}, CAM, cam || {});
    const last = strip.length - 1;
    let z = c.f / c.near.h, x = ((c.near.x - c.cx) * z) / c.f;
    const panels = [];
    for (let i = last - 1; i >= 0; i -= 1) {
      const w = strip[i].w * S + PAD * 2, a = (c.turn[i] * Math.PI) / 180;
      x -= Math.cos(a) * w; z += Math.sin(a) * w;
    }
    strip.forEach((s, i) => {
      const w = s.w * S + PAD * 2, a = (c.turn[i] * Math.PI) / 180, dx = Math.cos(a), dz = -Math.sin(a);
      // wpx: how many picture pixels one unit along the panel takes up, near its middle
      const mx = x + (dx * w) / 2, mz = z + (dz * w) / 2;
      panels.push({ ...s, i, w, x, z, dx, dz, nx: -Math.sin(a), nz: -Math.cos(a), a: c.turn[i], wpx: (c.f * Math.abs(dx * mz - mx * dz)) / (mz * mz) });
      x += dx * w; z += dz * w;
    });
    const project = (X, Y, Z) => [c.cx + (c.f * X) / Z, c.cy - (c.f * (Y - c.eye)) / Z];
    const at = (p, u, v) => project(p.x + p.dx * u, v, p.z + p.dz * u);
    return { cam: c, panels, project, at };
  }

  /* a cubic outline laid on a panel: straight lines stay straight, curves are walked */
  function lay(wall, p, glyphs, opt) {
    const { u = PAD, v = FOOT, scale = S, steps = 14 } = opt || {};
    const r = (n) => Math.round(n * 100) / 100;
    const go = (px, py) => { const q = wall.at(p, u + px * scale, v - py * scale); return r(q[0]) + " " + r(q[1]); };
    let d = "";
    for (const g of glyphs) {
      let cur = [0, 0];
      for (const q of g) {
        if (q[0] === "Z") { d += "Z"; continue; }
        const e = q.slice(-2);
        if (q[0] === "M") d += "M" + go(e[0], e[1]);
        else if (q[0] === "L") d += "L" + go(e[0], e[1]);
        else for (let s = 1; s <= steps; s += 1) {
          const t = s / steps, m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, f = t * t * t;
          d += "L" + go(a * cur[0] + b * q[1] + c * q[3] + f * e[0], a * cur[1] + b * q[2] + c * q[4] + f * e[1]);
        }
        cur = e;
      }
    }
    return d;
  }

  root.WALL = { CAM, CAP, FOOT, PAD, S, build, lay };
})(typeof window === "undefined" ? globalThis : window);
