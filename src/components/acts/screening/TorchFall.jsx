import { onProcessor } from "../../../hooks/usePerformanceTier";
import { useEffect, useEffectEvent, useRef } from "react";
import { asset, designCounts } from "../../../config/portfolioData";
import { createFilm } from "../../../stage/film";
import { mix, span, useScrub } from "../../../stage/scrub";
import { useStage } from "../../../stage/StageContext";
import { playPlugIn, playSpark, playTorchFall, playTorchOn } from "../../../utils/feedbackEngine";
import { clamp, seeded, sheet, smooth, whenIdle } from "../../stage/craft";
import { paintPlan, paintPlaster } from "./torchPlan";
import { ACROSS, FRAMES, PARTS, PICTURE, REST, fall, onWall, pictureAt } from "./torchPath";
import { REELS, nameOf } from "./works";
import "./TorchFall.css";

/** The acts of the scene as shares of the way. It starts while the wall is still coming up and ends as the title takes over. */
const EARLY = 0.55;
const LATE = 0.5;
const FALLS = 0.29;
const CRAWLS = [0.295, 0.49];
const LIT = 0.556;
const DEG = Math.PI / 180;

const way = (top, height, screen) => (EARLY * screen - top) / (height - screen + (EARLY + LATE) * screen);

/** The lamp does not simply come on: it tries twice. [at, level] */
const FLICKER = [[0.533, 0], [0.537, 0.7], [0.541, 0.04], [0.547, 0.05], [0.55, 0.9], [0.553, 0.3], [LIT, 1]];
function levelAt(at) {
  if (at >= LIT) return 1;
  for (let i = 1; i < FLICKER.length; i += 1) {
    const [a, from] = FLICKER[i - 1];
    const [b, to] = FLICKER[i];
    if (at < b) return at < a ? 0 : mix(from, to, (at - a) / (b - a));
  }
  return 1;
}

/** Which way the torch points once it is on, in degrees below level. It walks over the plan and then looks down at the title. */
const aimAt = (at, wide) =>
  wide
    ? REST.turn - 13 * span(at, LIT, 0.64) + 29 * span(at, 0.64, 0.83) + 43 * span(at, 0.82, 1)
    : REST.turn + 34 * span(at, 0.37, 0.52) + 22 * span(at, 0.6, 0.8) + 16 * span(at, 0.8, 1);

/* ---------- The room ---------- */

/** Everything that depends on the size of the wall, in CSS pixels. */
function arrange(W, H) {
  const wide = W > H * 1.05;
  const low = wide ? H : H - 72; // the dock on phones
  const unit = wide ? Math.min(W * 0.31, H * 0.56) / 4.6 : Math.min(W * 0.74, H * 0.42) / 4.6;
  const ring = wide ? [W * 0.245, H * 0.315] : [W * 0.47, H * 0.2];
  const at = (point, pose) => onWall(point, pose).map((v, i) => ring[i] + v * unit);
  const tail = at(PARTS.tail, REST);
  const socket = wide ? [Math.min(W - 116, W * 0.885), H * 0.845] : [W - Math.max(58, W * 0.14), low - H * 0.07];
  const plugged = [socket[0] - 2.02 * unit, socket[1]];
  const hang = Math.min(low * 0.93 - tail[1], H * (wide ? 0.26 : 0.3));
  const room = { W, H, wide, low, unit, ring, tail, socket, plugged, hang, swing: W * (wide ? 0.15 : 0.2), drop: ring[1] + H * (EARLY + 0.1) + unit * 3, anchor: -H * 1.35 };
  // The wall the light can reach, and how finely it is drawn. A phone's own pixels would be a waste on something this soft.
  const left = wide ? Math.round(ring[0] + unit * 0.7) : 0;
  const top = wide ? 0 : Math.round(ring[1] + unit * 0.2);
  const [w, h] = [W - left, Math.round(H * 1.36) - top];
  room.lit = { left, top, w, h, k: Math.min(wide ? Math.min(devicePixelRatio, 1.25) : Math.min(devicePixelRatio, 1.7), Math.sqrt((onProcessor() ? 4.2e5 : 1.15e6) / (w * h))) };
  // Long enough to hang loose, also when the torch looks down and its tail goes up. On a phone it hangs out of the way of the plan.
  const reach = ([x, y]) => Math.hypot(plugged[0] - x, plugged[1] - y);
  room.length = Math.max(reach(tail) * (wide ? 1.13 : 1.36), reach(at(PARTS.tail, { ...REST, turn: 80 })) * 1.05);
  room.trail = trail(room);
  return room;
}

/* ---------- The loose end ----------
   While the torch falls, its own cable flies after it. That is worked out once, as a chain of short links with a heavy plug at
   the end, and written down: then the same scroll position always finds the same cable, forwards and backwards. */

const LINKS = 15;
const MOMENTS = 150;

const bodyAt = (room, t, turn) => {
  const pose = fall(t);
  if (turn !== undefined) pose.turn = turn;
  const x = room.ring[0] + pose.swing * room.swing;
  const y = room.ring[1] + pose.drop * room.drop;
  const [tx, ty] = onWall(PARTS.tail, pose);
  return { ...pose, x, y, tail: [x + tx * room.unit, y + ty * room.unit] };
};

function trail(room) {
  const link = room.hang / (LINKS - 1);
  const table = new Float32Array((MOMENTS + 1) * LINKS * 2);
  const start = bodyAt(room, 0).tail;
  const now = Array.from({ length: LINKS }, (_, i) => [start[0] - i * link * 0.35, start[1] - i * link * 0.9]);
  const old = now.map((p) => [...p]);
  const steps = 6;
  const pull = (room.H * 3.1) / (MOMENTS * steps) ** 2 * 7.2;
  for (let m = 0; m <= MOMENTS; m += 1) {
    for (let s = 0; s < (m ? steps : 1); s += 1) {
      const t = m ? (m - 1 + (s + 1) / steps) / MOMENTS : 0;
      const [x, y] = bodyAt(room, t).tail;
      for (let i = 1; i < LINKS; i += 1) {
        const [px, py] = now[i];
        const drag = i === LINKS - 1 ? 0.9985 : 0.994;
        now[i] = [px + (px - old[i][0]) * drag, py + (py - old[i][1]) * drag + pull];
        old[i] = [px, py];
      }
      for (let n = 0; n < 14; n += 1) {
        now[0] = [x, y];
        for (let i = 1; i < LINKS; i += 1) {
          const [a, b] = [now[i - 1], now[i]];
          const dx = b[0] - a[0];
          const dy = b[1] - a[1];
          const far = Math.hypot(dx, dy) || 1;
          const slip = (far - link) / far;
          const heavy = i === LINKS - 1 ? 0.25 : 0.5;
          if (i > 1) {
            a[0] += dx * slip * (1 - heavy);
            a[1] += dy * slip * (1 - heavy);
            b[0] -= dx * slip * heavy;
            b[1] -= dy * slip * heavy;
          } else {
            b[0] -= dx * slip;
            b[1] -= dy * slip;
          }
        }
      }
    }
    // Towards the end the last of the swinging is taken out, so the crawl starts from a cable that hangs still.
    const calm = smooth(0.74, 1, m / MOMENTS);
    const [x, y] = bodyAt(room, m / MOMENTS).tail;
    now.forEach((p, i) => {
      table[(m * LINKS + i) * 2] = mix(p[0], x, calm);
      table[(m * LINKS + i) * 2 + 1] = mix(p[1], y + i * link, calm);
    });
  }
  return table;
}

const chain = (room, t) => {
  const m = clamp(t) * MOMENTS;
  const a = Math.min(MOMENTS - 1, Math.floor(m));
  return Array.from({ length: LINKS }, (_, i) => [0, 1].map((c) => mix(room.trail[(a * LINKS + i) * 2 + c], room.trail[((a + 1) * LINKS + i) * 2 + c], m - a)));
};

/** A cable that hangs between two points: long enough to sag, and paid out further while its end travels. */
function sagging([ax, ay], [bx, by], length, ripple) {
  const chord = Math.hypot(bx - ax, by - ay) || 1;
  const sag = chord * Math.sqrt(0.375 * Math.max(0, length / chord - 1));
  const n = 26;
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n;
    // The sleeve holds the cable level for a hand's width before the plug.
    const hang = 4 * s * (1 - s) * sag;
    return [mix(ax, bx, s), mix(ay, by, s) + hang + (ripple ? Math.sin(s * 15 - ripple.phase) * ripple.size * s * s * (1 - s) * 3.4 : 0)];
  });
}

/** Where the end of the cable is on its way along the wall. */
function crawl(room, u) {
  const [x0, y0] = [room.tail[0], room.tail[1] + room.hang];
  const [x3, y3] = room.plugged;
  const [x1, y1] = [x0 + (room.wide ? 0.02 * room.W : 0), Math.min(room.low * (room.wide ? 1.06 : 1.03), y0 + room.H * 0.3)];
  const [x2, y2] = [x3 - (x3 - x0) * 0.46, y3 + (room.wide ? 0.02 : 0) * room.H];
  const v = 1 - u;
  const bend = (a, b, c, d) => v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d;
  const lean = (a, b, c, d) => 3 * v * v * (b - a) + 6 * v * u * (c - b) + 3 * u * u * (d - c);
  return { end: [bend(x0, x1, x2, x3), bend(y0, y1, y2, y3)], angle: Math.atan2(lean(y0, y1, y2, y3), lean(x0, x1, x2, x3)) / DEG };
}

/* ---------- The cable, as it is seen ---------- */

function pathOf(points) {
  const path = new Path2D();
  path.moveTo(...points[0]);
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    path.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  path.lineTo(...points.at(-1));
  return path;
}

/** Braided flex in old gold: a dark edge, the weave, and the light along the top left of it. */
function braid(ctx, path, w) {
  ctx.lineJoin = ctx.lineCap = "round";
  const line = (colour, width, dash = [], from = 0) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.lineDashOffset = from;
    ctx.stroke(path);
  };
  line("#1d1409", w);
  line("#8d6a39", w * 0.78);
  ctx.lineCap = "butt";
  line("#3c2812", w * 0.74, [w * 0.34, w * 0.62]);
  line("#c39a5c", w * 0.3, [w * 0.3, w * 0.66], w * 0.48);
  ctx.save();
  ctx.translate(-w * 0.13, -w * 0.21);
  line("rgba(255, 232, 190, 0.4)", w * 0.17);
  ctx.restore();
}

/** The same flex as a tile, for the long straight piece it hangs by. */
function flexTile(w) {
  const k = Math.min(2, devicePixelRatio);
  const period = w * 0.96;
  const tile = sheet((w + 4) * k, period * 8 * k);
  const ctx = tile.getContext("2d");
  ctx.scale(tile.width / (w + 4), tile.height / (period * 8));
  braid(ctx, pathOf([[w / 2 + 2, -period * 4], [w / 2 + 2, period * 12]]), w);
  return { url: tile.toDataURL(), width: w + 4, height: period * 8 };
}

/* ---------- The light ---------- */

/** How far the light reaches along the wall and to each side, in studio units. */
const REACH = [10.6, 3.9];

/**
 * What a torch that hangs close to a wall and looks along it draws on that wall: a cone cut by a plane. It starts a little way in
 * front of the glass, is brightest where the middle of the beam lands, and runs out into the distance.
 */
function paintPatch() {
  const [w, h] = [318, 234];
  const patch = sheet(w, h);
  const ctx = patch.getContext("2d");
  const img = ctx.createImageData(w, h);
  const off = 0.5;
  const down = 6.6 * DEG;
  const wide = 17 * DEG;
  const rand = seeded(8);
  for (let j = 0, i = 3; j < h; j += 1) {
    const y = ((j + 0.5) / h - 0.5) * 2 * REACH[1];
    for (let k = 0; k < w; k += 1, i += 4) {
      const x = ((k + 0.5) / w) * REACH[0];
      const far = Math.hypot(x, y, off);
      const b = Math.acos(clamp((x * Math.cos(down) + off * Math.sin(down)) / far, -1, 1)) / wide;
      const pool = 0.5 * smooth(1.04, 0.74, b) + 0.42 * Math.exp(-((b / 0.46) ** 2)) + 0.07 * Math.exp(-(((b - 0.9) / 0.07) ** 2));
      const spill = 0.12 * smooth(2.6, 0.7, b);
      const fade = smooth(-0.3, 1.5, x) / (1 + (x / 13) ** 3);
      const rim = smooth(REACH[0], REACH[0] * 0.74, x) * smooth(REACH[1], REACH[1] * 0.8, Math.abs(y));
      img.data[i] = clamp((pool + spill) * fade * rim) * 255 + (rand() - 0.5) * 1.5;
    }
  }
  ctx.putImageData(img, 0, 0);
  return patch;
}

/** Three sparks that jump off the pins, each with its own short life. A spark is only a place on its arc, so it can fly back in. */
const SPARKS = [[0.488, 0.022, 5], [0.503, 0.018, 9], [0.516, 0.024, 14]].map(([from, last, seed]) => {
  const rand = seeded(seed);
  return { from, last, rays: Array.from({ length: 6 }, () => ({ angle: 150 + rand() * 105, far: 0.5 + rand() * 0.95, fall: 0.25 + rand() * 0.5, thin: 0.6 + rand() * 0.9 })) };
});

/**
 * Between "Lights, please." and the title of the act: the room is dark, so a torch comes down on its cable, finds the socket and
 * shows what is written on the wall. `at` decides everything; nothing here has a memory, so scrolling back undoes it exactly.
 */
export function TorchFall() {
  const { lang, t, tier } = useStage();
  const calm = tier.reduceMotion;
  const track = useRef(null);
  const stage = useRef(null);
  const props = useRef({});
  const hold = (name) => (el) => {
    props.current[name] = el;
  };
  const kept = useRef({ at: calm ? 0.76 : 0, lean: 0 });

  const draw = useEffectEvent((at = kept.current.at) => {
    const it = kept.current;
    const { room, film } = it;
    const before = it.at;
    it.at = at;
    if (!room) return;
    // Until it falls, the torch waits above the screen. It would wait there in front of the scene before this one.
    stage.current.toggleAttribute("data-waits", at <= 0);
    const p = props.current;
    const { unit, wide } = room;
    const t01 = clamp(at / FALLS);
    const level = levelAt(at);
    const body = bodyAt(room, t01, t01 < 1 ? undefined : aimAt(at, wide) + it.lean * level);
    const { frame, left } = pictureAt(t01, body.turn);

    // The torch, and its shadow: further away and softer the further it is off the wall.
    film?.show(frame);
    const size = ACROSS * unit;
    const seat = `translate(${body.x - size / 2}px, ${body.y - size / 2}px)`;
    p.torch.style.transform = `${seat} rotate(${left}deg)`;
    const far = body.lift * unit;
    shadow(p.shade, p.torch, 1 + body.lift * 2.4);
    p.shade.style.transform = `translate(${body.x - size / 2 + far * 0.55}px, ${body.y - size / 2 + far * 0.8}px) rotate(${left}deg)`;
    p.shade.style.opacity = mix(0.72, 0.3, clamp((body.lift - 0.3) / 1.4));

    // The piece it hangs by, always a straight line to a place high above the wall.
    const hook = body.y - PARTS.hook * unit;
    const slant = Math.atan2(room.ring[0] - body.x, hook - room.anchor);
    p.line.style.transform = `translate(${body.x}px, ${hook}px) rotate(${slant}rad)`;
    p.lineshade.style.transform = `translate(${body.x + far * 0.55}px, ${hook + far * 0.8}px) rotate(${slant}rad)`;

    // The loose end: first it flies, then it goes for the socket.
    const u = span(at, ...CRAWLS);
    let points;
    let angle;
    if (t01 < 1) {
      points = chain(room, t01);
      const [a, b] = [points.at(-3), points.at(-1)];
      angle = Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG;
    } else {
      const end = crawl(room, u);
      const chord = Math.hypot(end.end[0] - body.tail[0], end.end[1] - body.tail[1]);
      points = sagging(body.tail, end.end, mix(chord, room.length, u * u), u > 0 && u < 1 && { phase: u * 34, size: unit * 0.3 * Math.sin(u * Math.PI) });
      angle = mix(mix(90, end.angle, smooth(0, 0.14, u)), 0, smooth(0.9, 1, u));
    }
    const [ex, ey] = points.at(-1);
    const turn = angle * DEG;
    const box = 1.7 * unit;
    p.plug.style.transform = `translate(${ex + Math.cos(turn) * 0.62 * unit - box / 2}px, ${ey + Math.sin(turn) * 0.62 * unit - box / 2}px) rotate(${showPlug(p.plug, it, angle)}deg)`;
    drawCable(p.cable, room, points, turn, far, at);

    // Current
    const jewel = Math.max(level * 0.9, 0.5 * span(at, 0.488, 0.5));
    p.jewel.style.opacity = jewel;
    drawSparks(p.spark, room, at);
    const [nx, ny] = onWall(PARTS.nose, body);
    p.glow.style.transform = `translate(${body.x + nx * unit}px, ${body.y + ny * unit}px) rotate(${body.turn}deg)`;
    p.glow.style.opacity = level;
    p.light.style.opacity = level;
    if (level > 0) shine(p.light, it, body, nx, ny);

    if (calm || at - before > 0.12) return;
    const passes = (mark) => before < mark && at >= mark;
    if (passes(0.075)) playTorchFall();
    if (passes(CRAWLS[1] - 0.004)) playPlugIn();
    if (passes(0.503)) playSpark();
    if (passes(0.536)) playTorchOn();
  });

  useScrub(track, (at) => draw(at), { range: way, calm: 0.76 });

  // Measures, bakes and loads when the scene is a screen and a half away, and again when the wall changes its size.
  useEffect(() => {
    const it = kept.current;
    const p = props.current;
    let stop = () => {};
    let gone = false;
    const film = createFilm(p.torch, {
      files: (i) => `portfolio/stage/torch/${String(i).padStart(2, "0")}.webp`,
      frames: FRAMES,
      ahead: 12,
      onReady: () => {
        stage.current?.setAttribute("data-torch", "");
        draw();
      },
    });
    it.film = film;
    it.broad = calm ? 1.8 : 1; // nobody sweeps it, so it has to show the whole plan
    const names = REELS.map((reel) => reel.filter(Boolean).map((post) => ({ name: nameOf(post, lang), size: post.size })));
    const shown = names.flat().length;
    const words = {
      reel: (n) => t(`Reel ${["one", "two", "three", "four"][n]}`, `રીલ ${["એક", "બે", "ત્રણ", "ચાર"][n]}`),
      plan: t("Hanging plan", "કયું કામ ક્યાં લટકશે"),
      line: t("eye level", "આંખની ઊંચાઈ"),
      rest: t(`${shown} up here, ${designCounts.total - shown} stay in the vault`, `${shown} અહીં, ${designCounts.total - shown} વોલ્ટમાં`),
      sign: t("The sign below hangs on one nail.", "નીચેનું બોર્ડ એક જ ખીલી પર લટકે છે."),
    };

    const setUp = () => {
      stop();
      const { offsetWidth: W, offsetHeight: H } = stage.current;
      if (!W || !H) return;
      const room = arrange(W, H);
      it.room = room;
      it.wall = null;
      dress(p, room);
      draw();
      stop = whenIdle(function* () {
        it.patch ||= paintPatch();
        yield;
        const { w, h, k } = room.lit;
        const wall = sheet(w * k, h * k);
        yield* paintPlaster(wall);
        paintPlan(wall.getContext("2d"), room, names, words);
        feather(wall, room);
        yield;
        it.wall = wall;
        draw();
      }, 600);
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        film.load();
        const parts = new Image();
        parts.src = asset("portfolio/stage/torch-parts.webp");
        parts.decode().then(
          () => {
            if (gone) return;
            stage.current.setAttribute("data-parts", "");
            it.parts = parts;
            it.plugShown = null;
            showPart(p.socket, parts, 10);
            draw();
          },
          () => {}
        );
        // Gujarati letters are only drawn right once their font is here.
        (lang === "gu" ? document.fonts.load('500 14px "Noto Sans Gujarati"', "ગ") : Promise.resolve()).catch(() => {}).then(() => {
          if (!gone) sized.observe(stage.current);
        });
      },
      { rootMargin: "150% 0px" }
    );
    let last = "";
    const sized = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const key = `${Math.round(width)}×${Math.round(height)}`;
      if (key === last) return;
      last = key;
      setUp();
    });
    near.observe(track.current);
    return () => {
      gone = true;
      stop();
      near.disconnect();
      sized.disconnect();
      film.free();
      it.film = null;
      it.room = null;
      it.wall = null;
    };
  }, [lang, t, calm]);

  // The beam leans a little towards the pointer, the way a hand would.
  useEffect(() => {
    if (tier.isTouch || calm) return undefined;
    const it = kept.current;
    const el = stage.current;
    let raf = 0;
    let goal = 0;
    const step = () => {
      it.lean += (goal - it.lean) * 0.09;
      raf = Math.abs(goal - it.lean) > 0.04 ? requestAnimationFrame(step) : 0;
      draw();
    };
    const move = (e) => {
      if (!it.room || it.at < LIT) return;
      const seat = el.getBoundingClientRect();
      const [x, y] = it.room.ring;
      const to = Math.atan2(e.clientY - seat.top - y - it.room.unit / 2, Math.max(60, e.clientX - seat.left - x)) / DEG;
      goal = clamp((to - aimAt(it.at, it.room.wide)) * 0.4, -7, 7);
      raf ||= requestAnimationFrame(step);
    };
    const leave = () => {
      goal = 0;
      raf ||= requestAnimationFrame(step);
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [tier.isTouch, calm]);

  return (
    <div ref={track} className="tfall" aria-hidden="true">
      <div ref={stage} className="tfall__stage" data-waits={calm ? undefined : ""}>
        <canvas ref={hold("light")} className="tfall__light" width="1" height="1" />
        <i ref={hold("lineshade")} className="tfall__lineshade" />
        <i ref={hold("line")} className="tfall__line" />
        <canvas ref={hold("shade")} className="tfall__shade" width="140" height="140" />
        <canvas ref={hold("cable")} className="tfall__cable" width="1" height="1" />
        <canvas ref={hold("plug")} className="tfall__plug" width={CELL} height={CELL} />
        <canvas ref={hold("socket")} className="tfall__socket" width={CELL} height={CELL} />
        <i ref={hold("jewel")} className="tfall__jewel" />
        <canvas ref={hold("torch")} className="tfall__torch" width={PICTURE} height={PICTURE} />
        <i ref={hold("glow")} className="tfall__glow" />
        <canvas ref={hold("spark")} className="tfall__spark" width="1" height="1" />
      </div>
    </div>
  );
}

/* ---------- Putting things in their places ---------- */

const place = (el, left, top, width, height = width) => Object.assign(el.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });

function dress(p, room) {
  const { W, H, unit, socket, lit } = room;
  place(p.torch, 0, 0, ACROSS * unit);
  place(p.shade, 0, 0, ACROSS * unit);
  place(p.plug, 0, 0, 1.7 * unit);
  place(p.socket, socket[0] - 1.5 * unit, socket[1] - 1.5 * unit, 3 * unit);
  place(p.jewel, socket[0] - unit, socket[1] - unit, 2 * unit);
  place(p.glow, -1.5 * unit, -1.5 * unit, 3 * unit);
  const flex = flexTile(unit * 0.115);
  const long = H * 2.4;
  Object.assign(p.line.style, { width: `${flex.width}px`, height: `${long}px`, left: `${-flex.width / 2}px`, top: `${-long}px`, background: `url(${flex.url}) 50% 100% / ${flex.width}px ${flex.height}px repeat-y` });
  Object.assign(p.lineshade.style, { width: `${unit * 0.34}px`, height: `${long}px`, left: `${-unit * 0.17}px`, top: `${-long}px` });
  const k = onProcessor() ? 1 : Math.min(devicePixelRatio, 1.5);
  const top = Math.round(H * -0.35);
  place(p.cable, 0, top, W, H - top);
  p.cable.width = W * k;
  p.cable.height = (H - top) * k;
  Object.assign(room, { cable: { k, top } });
  const wide = 3.4 * unit;
  place(p.spark, socket[0] - 1.1 * unit - wide * 0.72, socket[1] - wide / 2, wide);
  p.spark.width = p.spark.height = Math.round(wide * k);
  place(p.light, lit.left, lit.top, lit.w, lit.h);
  p.light.width = Math.round(lit.w * lit.k);
  p.light.height = Math.round(lit.h * lit.k);
}

/** The picture of the torch once more, small, black and smeared by hand: cheaper than a filter and softer than a copy. */
function shadow(canvas, torch, blur) {
  const ctx = canvas.getContext("2d");
  const { width: n } = canvas;
  ctx.globalCompositeOperation = "copy";
  ctx.globalAlpha = 1;
  ctx.drawImage(torch, 0, 0, n, n);
  ctx.globalCompositeOperation = "source-over";
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7]]) {
    ctx.globalAlpha = 0.3;
    ctx.drawImage(torch, x * blur, y * blur, n, n);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, n, n);
}

/** One cell of the sheet with the small parts. */
const CELL = 300;
function showPart(canvas, sheetOfParts, k) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, CELL, CELL);
  ctx.drawImage(sheetOfParts, (k % 4) * CELL, Math.floor(k / 4) * CELL, CELL, CELL, 0, 0, CELL, CELL);
}

/** Ten pictures between hanging down and lying level. Returns what is left to turn. */
function showPlug(canvas, it, angle) {
  const k = clamp(Math.round((90 - angle) / 10), 0, 9);
  if (it.parts && it.plugShown !== k) {
    showPart(canvas, it.parts, k);
    it.plugShown = k;
  }
  return angle - (90 - k * 10);
}

function drawCable(canvas, { W, H, unit, cable: { k, top } }, points, turn, far, at) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(k, 0, 0, k, 0, -top * k);
  ctx.clearRect(0, top, W, H - top);
  const w = unit * 0.115;
  const [ex, ey] = points.at(-1);
  // Only the part of the canvas with the cable in it has to be put on the screen. All of it, on every frame, is what makes a scroll stutter.
  const pad = unit * 1.3;
  const [xs, ys] = [0, 1].map((i) => points.map((p) => p[i]));
  const edge = (v) => `${Math.max(0, Math.floor(v / 16) * 16)}px`;
  canvas.style.clipPath = `inset(${edge(Math.min(...ys) - pad - top)} ${edge(W - Math.max(...xs) - pad)} ${edge(H - Math.max(...ys) - pad)} ${edge(Math.min(...xs) - pad)})`;
  // The plug throws its shadow in the same stroke.
  const path = pathOf(points);
  const under = pathOf([...points, [ex + Math.cos(turn) * unit * 0.9, ey + Math.sin(turn) * unit * 0.9]]);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.translate(Math.min(far, unit * 0.5) * 0.42 + w * 0.3, Math.min(far, unit * 0.5) * 0.62 + w * 0.4);
  for (const [wide, dark] of [[3, 0.09], [2, 0.14], [1.1, 0.2]]) {
    ctx.strokeStyle = `rgba(4, 4, 5, ${dark})`;
    ctx.lineWidth = w * wide;
    ctx.stroke(under);
  }
  ctx.restore();
  braid(ctx, path, w);

  // The current on its way from the socket to the torch, as a short bright stretch of the cable.
  const go = span(at, 0.503, 0.534, false);
  if (go <= 0 || go >= 1) return;
  const n = points.length - 1;
  const head = (1 - go) * n;
  const spot = (q) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(q)));
    return [mix(points[i][0], points[i + 1][0], q - i), mix(points[i][1], points[i + 1][1], q - i)];
  };
  ctx.setLineDash([]);
  ctx.lineCap = "round";
  ctx.globalCompositeOperation = "lighter";
  // Bright in front, gone two hands behind.
  for (let k = 0; k < 7; k += 1) {
    const from = head + k * 0.42;
    if (from + 0.42 > n) break;
    const glow = (1 - k / 7) ** 1.6 * Math.min(1, go * 9, (1 - go) * 9);
    for (const [wide, strong] of [[5, 0.05], [2.6, 0.13], [0.8, 0.6]]) {
      ctx.strokeStyle = `rgba(255, ${wide > 1 ? 196 : 240}, ${wide > 1 ? 116 : 214}, ${strong * glow})`;
      ctx.lineWidth = w * wide;
      ctx.beginPath();
      ctx.moveTo(...spot(from));
      ctx.lineTo(...spot(from + 0.42));
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

function drawSparks(canvas, { unit }, at) {
  const ctx = canvas.getContext("2d");
  const { width: n } = canvas;
  const alive = at > SPARKS[0].from && at < SPARKS.at(-1).from + SPARKS.at(-1).last;
  if (!alive && canvas.dataset.dark) return;
  ctx.clearRect(0, 0, n, n);
  canvas.dataset.dark = alive ? "" : "1";
  if (!alive) return;
  const k = n / (3.4 * unit);
  ctx.save();
  ctx.translate(n * 0.72, n / 2);
  ctx.scale(k, k);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  for (const { from, last, rays } of SPARKS) {
    const age = (at - from) / last;
    if (age <= 0 || age >= 1) continue;
    const flash = (1 - age) ** 3;
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, unit * 0.95);
    halo.addColorStop(0, `rgba(214, 228, 255, ${0.75 * flash})`);
    halo.addColorStop(0.16, `rgba(170, 196, 255, ${0.3 * flash})`);
    halo.addColorStop(1, "rgba(120, 150, 255, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(-unit, -unit, unit * 2, unit * 2);
    for (const { angle, far, fall: heavy, thin } of rays) {
      const spot = (q) => {
        const out = far * unit * (1 - (1 - q) ** 2);
        return [Math.cos(angle * DEG) * out, Math.sin(angle * DEG) * out * 0.8 + heavy * unit * q * q];
      };
      ctx.strokeStyle = `rgba(255, ${Math.round(236 - 70 * age)}, ${Math.round(205 - 130 * age)}, ${1 - age})`;
      ctx.lineWidth = Math.max(0.7, unit * 0.014 * thin);
      ctx.beginPath();
      ctx.moveTo(...spot(Math.max(0, age - 0.2)));
      ctx.lineTo(...spot(age));
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** The light must not end at the edge of a canvas. The right edge is the edge of the screen. */
function feather(wall, { lit: { k }, H, unit, wide }) {
  const ctx = wall.getContext("2d");
  const { width: w, height: h } = wall;
  ctx.globalCompositeOperation = "destination-out";
  const fade = (x0, y0, x1, y1) => {
    const edge = ctx.createLinearGradient(x0, y0, x1, y1);
    [[0, 1], [0.25, 0.84], [0.5, 0.5], [0.75, 0.16], [1, 0]].forEach(([at, a]) => edge.addColorStop(at, `rgba(0, 0, 0, ${a})`));
    ctx.fillStyle = edge;
    ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || w, Math.abs(y1 - y0) || h);
  };
  fade(0, h, 0, h - H * 0.42 * k);
  fade(0, 0, 0, (wide ? 84 : 40) * k);
  if (wide) fade(0, 0, unit * k, 0);
  ctx.globalCompositeOperation = "source-over";
}

/** Lays the patch of light where the torch looks, and lets the wall show through it. */
function shine(canvas, { patch, wall, room, broad = 1 }, body, nx, ny) {
  if (!patch || !wall) return;
  const ctx = canvas.getContext("2d");
  const { left, top, k } = room.lit;
  const { unit } = room;
  const a = body.turn * DEG;
  const [c, s] = [Math.cos(a) * k, Math.sin(a) * k];
  ctx.globalCompositeOperation = "copy";
  ctx.setTransform(c, s, -s, c, (body.x + nx * unit - left) * k, (body.y + ny * unit - top) * k);
  ctx.drawImage(patch, 0, -REACH[1] * unit * broad, REACH[0] * unit, REACH[1] * 2 * unit * broad);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.drawImage(wall, 0, 0);
}
