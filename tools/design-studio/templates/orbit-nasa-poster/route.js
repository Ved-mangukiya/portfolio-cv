/*
 * route.js: the free-return path, worked out rather than sketched.
 * Planar circular restricted three-body problem in the frame that turns with the Earth and Moon.
 * Units: kilometres and seconds. Starts behind the Moon, square to the Earth-Moon line, and coasts home;
 * the way out is the same curve mirrored.
 */
(() => {
  const GM_E = 398600.4418, GM_M = 4902.800066, D = 384400, R_EARTH = 6378.137, R_MOON = 1737.4;
  const n = Math.sqrt((GM_E + GM_M) / D ** 3);
  const xE = (-D * GM_M) / (GM_E + GM_M);
  const xM = xE + D;
  const TURN = 111.2;       // km above the far side at the turn
  const SPEED = 2.55639;    // km/s there: gives a 185 km pass at the Earth

  const acc = ([x, y, vx, vy]) => {
    const re = Math.hypot(x - xE, y) ** 3;
    const rm = Math.hypot(x - xM, y) ** 3;
    return [vx, vy, 2 * n * vy + n * n * x - (GM_E * (x - xE)) / re - (GM_M * (x - xM)) / rm, -2 * n * vx + n * n * y - (GM_E * y) / re - (GM_M * y) / rm];
  };
  const step = (s, h) => {
    const a = acc(s);
    const b = acc(s.map((v, i) => v + (a[i] * h) / 2));
    const c = acc(s.map((v, i) => v + (b[i] * h) / 2));
    const d = acc(s.map((v, i) => v + c[i] * h));
    return s.map((v, i) => v + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
  };

  let s = [xM + R_MOON + TURN, 0, 0, -SPEED];
  let t = 0;
  let near = Infinity;
  const half = [];
  for (;;) {
    const re = Math.hypot(s[0] - xE, s[1]);
    const rm = Math.hypot(s[0] - xM, s[1]);
    if (re < 60000 && re > near) break;
    near = re;
    half.push({ x: s[0] - xE, y: s[1], t: t / 3600 });
    const h = Math.min(120, Math.max(0.5, 0.004 * Math.min(re / Math.sqrt((2 * GM_E) / re), rm / Math.sqrt((2 * GM_M) / rm + 0.8))));
    s = step(s, h);
    t += h;
  }
  const coast = half[half.length - 1].t;
  const home = half.map((p) => ({ x: p.x, y: p.y, t: coast + p.t }));
  const out = half.map((p) => ({ x: p.x, y: -p.y, t: coast - p.t })).reverse();
  // parking orbit joins the end to the beginning, over the back of the Earth
  const a0 = Math.atan2(home[home.length - 1].y, home[home.length - 1].x);
  const r0 = Math.hypot(home[home.length - 1].x, home[home.length - 1].y);
  const park = [];
  const sweep = 2 * (Math.PI - Math.abs(a0)) * Math.sign(a0);
  for (let i = 0; i <= 40; i++) {
    const a = a0 + (sweep * i) / 40;
    park.push({ x: r0 * Math.cos(a), y: r0 * Math.sin(a), t: 0 });
  }
  window.Route = { out, home, park, coast, D, R_EARTH, R_MOON, xMoon: D };
})();
