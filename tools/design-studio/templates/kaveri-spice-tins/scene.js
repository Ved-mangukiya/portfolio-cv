/** Where everything stands, in centimetres. x right, y up, z towards us. */
const rad = (d) => (d * Math.PI) / 180;

function layout(o) {
  const ang = rad(o.ang);
  const axis = [Math.cos(ang), 0, Math.sin(ang)]; // base -> lid of the rolling tin
  const dir = [-Math.sin(ang), 0, Math.cos(ang)]; // the way it rolls
  const lift = rad(o.lift);
  const front = V3.norm(V3.add(V3.mul(dir, Math.cos(lift)), [0, Math.sin(lift), 0]));
  const face = (deg) => [Math.sin(rad(deg)), 0, Math.cos(rad(deg))];
  const side = V3.cross(axis, front);
  const at = (s) => { const v = V3.add([0, -Math.cos(s / 3.6), 0], V3.mul(dir, -Math.sin(s / 3.6))); return 0.5 + Math.atan2(V3.dot(v, side), V3.dot(v, front)) / (2 * Math.PI); };
  const turn = Math.sign(((at(0.1) - at(0) + 1.5) % 1) - 0.5);
  const powder = { red: [0.72, 0.008, 0.014], green: [0.004, 0.2, 0.045], blue: [0.02, 0.028, 0.34] };
  const stand = (p, deg) => ({ o: [p[0], 0, p[1]], a: [0, 1, 0], f: face(deg) });
  return {
    tins: [
      { o: V3.sub([o.red[0], 3.76, o.red[1]], V3.mul(axis, 6)), a: axis, f: front },
      stand(o.green, o.gf), stand(o.blue, o.bf),
    ],
    tracks: [
      { end: [o.red[0], 0, o.red[1]], dir, axis, phase: at(0), turn, powder: powder.red },
      { end: [o.green[0], 0, o.green[1]], dir, axis, phase: o.gp ?? 0.3, turn, powder: powder.green },
      { end: [o.blue[0], 0, o.blue[1]], dir, axis, phase: o.bp ?? 0.3, turn, powder: powder.blue },
    ],
  };
}
