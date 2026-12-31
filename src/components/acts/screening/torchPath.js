/**
 * How the torch moves, as plain numbers: a drop, the jerk when its cable goes taut, a pendulum that loses its energy.
 * The studio that photographs the torch (tools/render3d/scenes/torch.js) and the page read the same path, so every
 * picture has exactly the turn the page expects. Degrees. turn: in the plane of the wall, clockwise, 0 points right.
 * yaw: the nose comes towards the viewer. roll: about its own barrel.
 */

/** The part of the fall after which the cable is taut. */
export const CATCH = 0.34;
export const REST = { turn: 9, yaw: -7, roll: 0 };

/** Where things sit on the torch, in studio units from the ring it hangs by: x along the barrel, y up. */
export const PARTS = { tail: [-2.52, -0.5], nose: [2.04, -0.5], hook: 0.36 };
/** Studio units across one picture. The ring is in the middle of it. */
export const ACROSS = 5.5;
export const PICTURE = 560;

const mix = (a, b, t) => a + (b - a) * t;
const soft = (lo, hi, v) => {
  const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

/** Everything about the falling torch at a moment between 0 and 1. */
export function fall(t) {
  const before = Math.min(1, t / CATCH);
  const s = Math.max(0, t - CATCH);
  const calm = 1 - soft(0.8, 1, t);
  const ring = (decay, speed) => Math.exp(-decay * s) * Math.cos(speed * s) * calm;
  return {
    turn: t < CATCH ? mix(122, 68, before) : REST.turn + (68 - REST.turn) * ring(4.6, 18.5),
    yaw: t < CATCH ? mix(16, 60, before) : REST.yaw + (60 - REST.yaw) * ring(3.4, 13),
    roll: t < CATCH ? mix(130, 46, before) : 46 * ring(4, 9),
    /** Share of the whole drop still above the resting place. Below it while the cable stretches. */
    drop: t < CATCH ? -(1 - before * before) : (2 / CATCH / 46) * Math.exp(-9 * s) * Math.sin(46 * s) * calm,
    /** Share of the first swing. */
    swing: t < CATCH ? 1 : ring(4, 17.2),
    /** How far it is off the wall, in studio units. */
    lift: t < CATCH ? mix(2, 1.15, before) : 0.3 + 0.85 * Math.exp(-4.2 * s) * (0.5 + 0.5 * Math.cos(12 * s)),
  };
}

/* The pictures of the fall are taken after equal amounts of turning, not after equal times: most of them right after the jerk. */
const FALL = 40;
const STEPS = 480;
const turned = [0];
for (let i = 1; i <= STEPS; i += 1) {
  const a = fall((i - 1) / STEPS);
  const b = fall(i / STEPS);
  turned.push(turned[i - 1] + Math.abs(b.turn - a.turn) + Math.abs(b.yaw - a.yaw) * 0.9 + Math.abs(b.roll - a.roll) * 0.45 + 0.02);
}
const stops = Array.from({ length: FALL }, (_, k) => {
  const goal = (k / (FALL - 1)) * turned[STEPS];
  return turned.findIndex((v) => v >= goal - 1e-6) / STEPS;
});

/** After the fall it only tilts. */
const TILT = { from: -13, step: 5.6, count: 16 };
export const FRAMES = FALL + TILT.count;

/** The pose a picture was taken in. */
export function poseOf(frame) {
  if (frame < FALL) return fall(stops[frame]);
  return { ...REST, turn: TILT.from + (frame - FALL) * TILT.step };
}

/** The picture that comes closest, and how far it still has to be turned. */
export function pictureAt(t, turn) {
  let frame;
  if (t < 1) {
    let k = 0;
    while (k < FALL - 1 && stops[k + 1] <= t) k += 1;
    if (k < FALL - 1 && stops[k + 1] - t < t - stops[k]) k += 1;
    frame = k;
  } else frame = FALL + Math.min(TILT.count - 1, Math.max(0, Math.round((turn - TILT.from) / TILT.step)));
  return { frame, left: turn - poseOf(frame).turn };
}

/** Where a point of the torch is on the wall, in studio units from the ring. y goes down here, as on a screen. */
export function onWall([x, y], { turn, yaw }) {
  const a = (turn * Math.PI) / 180;
  const across = x * Math.cos(a) + y * Math.sin(a);
  const down = x * Math.sin(a) - y * Math.cos(a);
  return [across * Math.cos((yaw * Math.PI) / 180), down];
}
