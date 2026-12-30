/* One water surface for everything: the retouched photograph (plate.mjs, in Node) and the letters
   (main.html, in the browser) are bent by the same function, so they sit in the same puddle.
   Units are poster pixels, 1400 x 1980. */
var POSTER = { w: 1400, h: 1980 };
/* The title at its natural proportions: visible left edge, visible width, baseline. */
var TITLE = [
  { key: "DECCAN", left: 100, width: 1262, base: 507 },
  { key: "FRAMES", left: 100, width: 1262, base: 907 },
  { key: "26", left: 626, width: 404, base: 1320 },
];
/* Where a drop has just landed: centre, radius of the ring, its width, wavelength, strength. */
var DROPS = [
  { x: 828, y: 1378, r: 118, w: 50, len: 29, a: 5 },
  { x: 1336, y: 936, r: 44, w: 24, len: 17, a: 2.4 },
];
var FORESHORTEN = 0.4;
/** Height of the ring wave at a point, and which way the surface leans there. */
function ripple(x, y) {
  var dx = 0, dy = 0, tilt = 0;
  for (var i = 0; i < DROPS.length; i += 1) {
    var d = DROPS[i];
    var u = x - d.x, v = (y - d.y) / FORESHORTEN;
    var q = Math.sqrt(u * u + v * v) || 1e-6;
    var e = (q - d.r) / d.w;
    if (e > 3 || e < -3.4) continue;
    var env = Math.exp(-e * e) + 0.45 * Math.exp(-Math.pow((q - d.r * 0.42) / (d.w * 0.6), 2));
    var s = Math.sin(((q - d.r) / d.len) * Math.PI * 2) * env;
    dx += (u / q) * s * d.a;
    dy += (v / q) * s * d.a * 1.25;
    tilt += (v / q) * s * Math.min(1, d.a / 4);
  }
  return [dx, dy, tilt];
}
/** The slow swell that bends every upright edge a little. */
function swell(x, y) {
  var k = 0.55 + 0.45 * Math.sin(y / 171 + x / 530);
  var dx = (Math.sin(y / 5.9 + x / 210) * 0.9 + Math.sin(y / 14.3 - x / 340 + 1.3) * 1.7 + Math.sin(y / 41 + x / 190) * 1.5) * k;
  var dy = (Math.sin(x / 23 + y / 90) * 1.5 + Math.sin(x / 61 - y / 130 + 0.8) * 2.2) * k;
  return [dx, dy];
}
/** Bends the outline of one title line and returns an SVG path. TYPE holds the outlines at 100px. */
function titlePath(line, TYPE, bend) {
  var t = TYPE[line.key];
  var k = line.width / (t.x1 - t.x0);
  var n = function (v) { return Math.round(v * 100) / 100; };
  var at = function (x, y) {
    var X = line.left + (x - t.x0) * k, Y = line.base + y * k;
    if (!bend) return [X, Y];
    var a = swell(X, Y), b = ripple(X, Y);
    return [X + a[0] + b[0], Y + a[1] + b[1]];
  };
  var out = "";
  t.g.forEach(function (g) {
    var c = [0, 0], s = [0, 0];
    g.forEach(function (q) {
      var p;
      if (q[0] === "M") { c = s = [q[1], q[2]]; p = at(c[0], c[1]); out += "M" + n(p[0]) + " " + n(p[1]); return; }
      if (q[0] === "Z") { out += "Z"; c = s; return; }
      var e = q.slice(-2);
      var a = q[0] === "L" ? [c[0] + (e[0] - c[0]) / 3, c[1] + (e[1] - c[1]) / 3, c[0] + ((e[0] - c[0]) * 2) / 3, c[1] + ((e[1] - c[1]) * 2) / 3] : q.slice(1, 5);
      var len = Math.hypot(e[0] - c[0], e[1] - c[1]) * k;
      var parts = Math.max(1, Math.round(len / 2.2));
      for (var i = 1; i <= parts; i += 1) {
        var u = i / parts, w = 1 - u;
        p = at(w * w * w * c[0] + 3 * w * w * u * a[0] + 3 * w * u * u * a[2] + u * u * u * e[0], w * w * w * c[1] + 3 * w * w * u * a[1] + 3 * w * u * u * a[3] + u * u * u * e[1]);
        out += "L" + n(p[0]) + " " + n(p[1]);
      }
      c = e;
    });
  });
  return out;
}
if (typeof globalThis !== "undefined") Object.assign(globalThis, { POSTER: POSTER, TITLE: TITLE, DROPS: DROPS, ripple: ripple, swell: swell, titlePath: titlePath });
