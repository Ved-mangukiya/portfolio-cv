import { cut } from "../../stage/cut";
import { playIrisClose, playIrisOpen } from "../../utils/feedbackEngine";
import { clamp, reducedMotion } from "./craft";
import "./irisWipe.css";

const BLADES = 11;
const TURN = (Math.PI * 2) / BLADES;
const CLOSING = 420;
const OPENING = 520;
/** The dark holds for this long at least, or the cut would look like a mistake. */
const DARK = 70;

let running = null;

const shut = (t) => t * t * (3 - 2 * t);
const open = (t) => 1 - (1 - t) ** 3;
const wait = (ms) => new Promise((go) => setTimeout(go, ms));

/** Plays a number from 0 to 1. A tab that is hidden gets no frames, so a clock finishes it. */
const play = (ms, paint) =>
  new Promise((done) => {
    const began = performance.now();
    let over = false;
    const end = () => {
      if (over) return;
      over = true;
      paint(1);
      done();
    };
    const step = (now) => {
      if (over) return;
      const t = clamp((now - began) / ms);
      if (t >= 1) return end();
      paint(t);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(end, ms + 160);
  });

/**
 * Eleven curved blades round one point of the screen. Every blade is a plate with one round edge: the hole is what lies
 * inside all eleven circles. Each plate lies on the next one, all the way round, so what one sees of it is the crescent
 * between its own edge and the edge of the plate on top of it.
 */
export function painter(canvas, x, y) {
  const ratio = Math.min(1.25, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const c = canvas.getContext("2d");
  const far = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * 1.04;
  const steel = Array.from({ length: BLADES }, () => null);

  /** Brushed steel, lit from the top left like everything here: a plate has two bright directions and two dark ones. */
  const metal = (i, turn) => {
    const facing = Math.cos(i * TURN + turn + Math.PI * 0.75);
    const level = 30 + 15 * facing;
    const tone = (k) => `rgb(${Math.round(level * k + 3)},${Math.round(level * k * 0.96 + 3)},${Math.round(level * k * 0.9 + 3)})`;
    const sheen = c.createLinearGradient(0, -far * 0.12, far * 0.95, far * 0.62);
    sheen.addColorStop(0, tone(1.55));
    sheen.addColorStop(0.16, tone(1));
    sheen.addColorStop(0.42, tone(0.62));
    sheen.addColorStop(0.7, tone(0.9));
    sheen.addColorStop(1, tone(0.45));
    return { sheen, glint: clamp(0.42 + 0.46 * facing, 0.12, 0.9) };
  };

  return {
    far,
    draw(hole, twist) {
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, width, height);
      if (hole >= far) return;
      c.translate(x, y);
      c.rotate(twist);
      // The wider it stands, the flatter the edges. Closed, they sweep outwards like a turbine.
      const arc = far * (0.74 + 0.56 * (hole / far));
      const away = arc - hole;
      const edge = new Path2D();
      edge.arc(-away, 0, arc, 0, Math.PI * 2);
      const plate = new Path2D(edge);
      plate.rect(-far * 4, -far * 4, far * 8, far * 8);
      for (let i = 0; i < BLADES; i += 1) steel[i] = metal(i, twist);
      // Under all of them something dark, so that no light comes through the seams.
      c.fillStyle = "#0b0a0a";
      for (let i = 0; i < BLADES; i += 1) {
        c.fill(plate, "evenodd");
        c.rotate(TURN);
      }
      for (let i = 0; i < BLADES; i += 1) {
        c.save();
        c.rotate(i * TURN);
        // Inside the circle of the plate that lies on this one.
        c.save();
        c.rotate(-TURN);
        const lid = c.getTransform();
        c.restore();
        const cover = new Path2D();
        cover.addPath(edge, c.getTransform().inverse().multiply(lid));
        c.clip(cover);
        c.fillStyle = steel[i].sheen;
        c.fill(plate, "evenodd");
        // The shadow of the plate on top, and the ground edge that catches the light.
        for (const [wide, dark] of [[34, 0.2], [16, 0.26], [6, 0.34]]) {
          c.lineWidth = wide;
          c.strokeStyle = `rgba(0,0,0,${dark})`;
          c.stroke(cover);
        }
        c.lineWidth = 2.6;
        c.strokeStyle = `rgba(232,208,164,${steel[i].glint})`;
        c.stroke(edge);
        c.restore();
      }
    },
    dark(alpha) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = clamp(alpha);
      c.fillStyle = "#0b0a0a";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalAlpha = 1;
    },
  };
}

/** Where a cut comes from when nobody says so: the glass of the hero, if it can be seen, otherwise the middle. */
function origin() {
  const lens = document.querySelector(".opening:not([data-covered]) .opening__lens");
  const box = lens?.getBoundingClientRect();
  const [x, y] = box ? [box.left + box.width * 0.42, box.top + box.height * 0.51] : [];
  return box && x > 0 && x < innerWidth && y > 0 && y < innerHeight && scrollY < innerHeight * 0.6 ? { x, y } : { x: innerWidth / 2, y: innerHeight / 2 };
}

/**
 * A cut through the lens. The aperture closes over the page, `go` changes the picture in the dark (jump with an instant
 * scroll), and the aperture opens on what is there now.
 *
 *   from   { x, y } in the window: where it closes. Left out, it is the lens of the hero or the middle of the screen
 *   to     where it opens, the middle of the screen when left out
 *
 * Resolves when the last blade has left. Visitors who asked for less motion get the cut without the blades, and a second
 * call while one is running is ignored.
 */
export function irisWipe({ from, to, go }) {
  if (running) return running;
  if (reducedMotion() || document.hidden) return Promise.resolve(go());
  running = (async () => {
    const canvas = document.createElement("canvas");
    canvas.className = "iris-wipe";
    canvas.setAttribute("aria-hidden", "true");
    const start = from || origin();
    let blades = painter(canvas, start.x, start.y);
    document.body.append(canvas);
    try {
      cut("wipe");
      playIrisClose();
      await play(CLOSING, (t) => {
        const k = shut(t);
        blades.draw(blades.far * (1 - k) ** 1.25, k * 0.8);
        if (t > 0.86) blades.dark((t - 0.86) / 0.14);
      });
      blades.dark(1);
      await Promise.all([Promise.resolve(go()).catch(() => {}), wait(DARK)]);
      // Two frames for the page to paint where it is now, still in the dark.
      await play(34, () => {});
      const end = to || { x: innerWidth / 2, y: innerHeight / 2 };
      blades = painter(canvas, end.x, end.y);
      blades.draw(0, 0.8);
      blades.dark(1);
      playIrisOpen();
      await play(OPENING, (t) => {
        const k = open(t);
        blades.draw(blades.far * k ** 1.15, 0.8 - k * 0.8);
        if (t < 0.12) blades.dark(1 - t / 0.12);
      });
    } finally {
      canvas.remove();
      running = null;
    }
  })();
  return running;
}
