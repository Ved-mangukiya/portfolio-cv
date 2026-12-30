import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { playCurtainPart } from "../../utils/feedbackEngine";
import { brass } from "./DeskBits";
import { clamp, noiseField, reducedMotion, seeded, sheet, smooth } from "./craft";
import "./CurtainStage.css";

/* ---------- The cloth, woven once ----------
   Heavy cloth hangs in broad rounded lobes with narrow creases between them, no two the same width. Under the rail it
   is pinched into many small ones. The light comes from the left, so every lobe has a lit side and a dark side and
   throws a shadow on its neighbour. Velvet also glows where it turns away from you. */

const HALF = 760; // one half of the stage, in cloth px
const CLOTH = HALF * 2;
/** One stored thread stands for two, and one row for sixteen: velvet has no sharp edges, and the page is waiting. */
const THREAD = 2;
const ROWS = 40;
const HEM = 48;
const PIECES = 6;
/** The rail pulls the top and the weighted hem comes after it, so each half ends in a long curve. From 0 to 1 down the edge. */
const lag = (v) => smooth(0.04, 1.02, v);
let woven;

/** Lobes side by side: how far the cloth stands out at every x, and how much of the light its neighbour takes. */
function hang(rand, narrow, wide, reach) {
  const z = new Float32Array(CLOTH + 1);
  for (let x = 0; x <= CLOTH; ) {
    const width = narrow + (wide - narrow) * rand() ** 1.5;
    const height = 0.55 + 0.45 * rand() * (0.6 + (0.4 * width) / wide);
    const lean = 0.75 + rand() * 0.55;
    const ripple = rand() * 0.16;
    for (let k = 0; k < width && x <= CLOTH; k += 1, x += 1) {
      const t = (k / width) ** lean;
      z[x] = height * Math.sin(Math.PI * t) ** 0.72 * (1 - ripple * Math.sin(Math.PI * 3 * t) ** 2);
    }
  }
  const shade = new Float32Array(CLOTH + 1);
  for (let x = 0; x <= CLOTH; x += 1) {
    let over = 0;
    for (let d = 3; d < reach && d <= x; d += 3) over = Math.max(over, z[x - d] - z[x] - (d / reach) * 1.15);
    shade[x] = smooth(0, 0.3, over);
  }
  return { z, shade };
}

/**
 * Both halves, left (-1) and right (1): the cloth, its hem, and the light that gets round its edge.
 * All in cloth px: `trail` is how far the hem hangs over the middle, `lead` how wide the piece is that leans with it.
 */
function weave(trail, lead) {
  if (woven?.trail === trail && woven.lead === lead) return woven;
  const rand = seeded(27);
  const fold = hang(rand, 34, 168, 74);
  const pleat = hang(rand, 13, 40, 18);
  const wander = noiseField(rand, 16, 5);
  const bruise = noiseField(rand, 40, 7);
  const threads = (HALF + trail) / THREAD;
  const at = (table, x) => {
    const i = clamp(x, 0, CLOTH - 1);
    const k = Math.floor(i);
    return table[k] + (table[k + 1] - table[k]) * (i - k);
  };

  /** One half at one height, 0 at the rail and 1 at the hem: how far it stands out, the light it returns, the way to its edge. */
  const row = (side, v) => {
    const out = new Float32Array(threads);
    const light = new Float32Array(threads);
    const inward = new Float32Array(threads);
    const over = trail * lag(v);
    for (let k = 0; k < threads; k += 1) {
      const away = side < 0 ? HALF - k * THREAD : k * THREAD - trail;
      const fromEdge = Math.max(0, away + over);
      const x = HALF + side * (away < lead ? (fromEdge * lead) / (lead + over) : away);
      const pinched = v > 0.31 ? 0 : smooth(0.24, 0.015, v + (wander(x / 40, 4) - 0.5) * 0.12);
      const u = x + (wander(x / 150, v * 2.6) - 0.5) * 24 * v;
      let z = at(fold.z, u) * (1 - pinched * 0.7);
      let slope = (at(fold.z, u + 1.5) - at(fold.z, u - 1.5)) * (10 + 7 * v) * (1 - pinched * 0.7);
      if (pinched) {
        z += at(pleat.z, x) * pinched * 0.42;
        slope += (at(pleat.z, x + 1) - at(pleat.z, x - 1)) * 3 * pinched;
      }
      const nz = 1 / Math.hypot(slope, 1);
      const facing = slope * nz;
      const lit = clamp(facing * 0.8 + nz * 0.36);
      const sheen = (1 - nz) ** 2 * (facing > 0 ? 0.42 : 0.13);
      const shade = at(fold.shade, u) * (1 - pinched * 0.6);
      const open = 0.1 + 0.9 * smooth(0.02, 0.62, z);
      const l = (0.035 + (0.62 * lit ** 1.35 + sheen) * (1 - 0.8 * shade)) * open * (0.8 + 0.4 * bruise(x / 38, v * 6));
      out[k] = z;
      inward[k] = fromEdge;
      // The selvedge turns away from the lamp on the left half and towards it on the right.
      light[k] = side < 0 ? l * (1 - 0.86 * smooth(30, 0, fromEdge)) : l * (1 - 0.5 * smooth(32, 7, fromEdge)) + 0.3 * smooth(4, 1, fromEdge);
    }
    return { out, light, inward };
  };

  // Smoked brown with a little wine in the shadows and grey where the pile catches the light.
  const dye = (data, i, l, alpha) => {
    data[i] = 9 + 148 * l;
    data[i + 1] = 6 + 104 * l + 26 * l * l;
    data[i + 2] = 5.5 + 84 * l + 38 * l * l;
    data[i + 3] = alpha * 255;
  };
  const picture = (height, paint) => {
    const canvas = sheet(threads, height);
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(threads, height);
    paint(img.data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  const half = (side) => {
    const rows = Array.from({ length: ROWS }, (_, y) => row(side, y / (ROWS - 1)));
    const body = picture(ROWS, (data) => {
      rows.forEach(({ light }, y) => {
        const v = y / (ROWS - 1);
        const fall = 1.4 - 0.5 * v - 0.8 * smooth(0.06, 0, v);
        for (let k = 0; k < threads; k += 1) dye(data, (y * threads + k) * 4, light[k] * fall, 1);
      });
    });
    // The hem is folded double, stitched, and has a brass rod in it. Where a lobe comes forward it hangs lower.
    const { out, light } = rows[ROWS - 1];
    const hem = picture(HEM, (data) => {
      for (let y = 0, i = 0; y < HEM; y += 1) {
        const stitch = 1 - 0.55 * Math.exp(-(((y - 9) / 0.8) ** 2)) + 0.2 * Math.exp(-(((y - 11) / 1.2) ** 2));
        for (let k = 0; k < threads; k += 1, i += 4) {
          const fromEnd = 39 + 6 * smooth(0.1, 0.8, out[k]) - y;
          if (fromEnd < -0.6) continue;
          const l = light[k] * 0.9;
          dye(data, i, l * (stitch - 0.3 * smooth(8, 3.4, fromEnd)), smooth(-0.6, 0.6, fromEnd));
          if (fromEnd < 3.4) data.set(brass(0.04 + l * 2.3 * smooth(3.4, 1.7, fromEnd) + l * 0.5), i);
        }
      }
    });
    const spill = picture(ROWS, (data) => {
      rows.forEach(({ inward }, y) => {
        for (let k = 0; k < threads; k += 1) {
          const near = Math.exp(-inward[k] / 26);
          data.set([232 + 23 * near, 164 + 40 * near, 88 + 44 * near, 255 * (0.5 * near + 0.17 * Math.exp(-inward[k] / 80))], (y * threads + k) * 4);
        }
      });
    });
    return { body, hem, spill };
  };
  woven = { trail, lead, fold: fold.z, [-1]: half(-1), 1: half(1) };
  return woven;
}

let pile;
/** The short fibres of the velvet: a fine soft grain over the whole cloth. */
function nap(ctx, w, h) {
  if (!pile) {
    pile = sheet(160, 160);
    const c = pile.getContext("2d");
    const img = c.createImageData(160, 160);
    const rand = seeded(2);
    for (let i = 0; i < img.data.length; i += 4) {
      const light = rand() > 0.5 ? 255 : 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = light;
      img.data[i + 3] = rand() ** 2 * (light ? 13 : 46);
    }
    c.putImageData(img, 0, 0);
  }
  ctx.fillStyle = ctx.createPattern(pile, "repeat");
  ctx.fillRect(0, 0, w, h);
}

/* ---------- The hang ----------
   Each half is cut into strips, in its creases. They only ever slide sideways, by whole pixels, and nothing shows through
   them, so even a processor without help draws them at full speed. The cloth bunches because they slide over each other. */

const STRIPS = [1, -1].flatMap((side) => Array.from({ length: PIECES }, (_, i) => ({ side, order: PIECES - 1 - i })));
/** Every strip reaches this far under the one before it. */
const UNDER = 12;

/** Cuts the cloth to the stage and hangs it. Returns, for every strip, the way the seam has gone when this strip follows. */
function hangUp(root) {
  const stage = root.clientWidth;
  const height = root.clientHeight;
  const mid = Math.floor(stage / 2);
  // A narrow screen gets a narrower piece, not the same folds squeezed into pinstripes.
  const piece = Math.round(clamp(stage * 0.56, 340, HALF));
  const zoom = Math.ceil(stage / 2) / piece;
  const trail = Math.round((stage * 0.018) / zoom / THREAD) * THREAD * 2;
  const cloth = weave(trail, piece / PIECES);
  const rand = seeded(6);

  const measure = (side) => {
    const cuts = Array.from({ length: PIECES + 1 }, (_, i) => {
      const about = Math.round((piece * i) / PIECES);
      if (i === 0 || i === PIECES) return about;
      let best = about;
      for (let c = about - piece / 16; c < about + piece / 16; c += 1) if (cloth.fold[Math.round(HALF + side * c)] < cloth.fold[Math.round(HALF + side * best)]) best = c;
      return best;
    }).map((c) => Math.round(c * zoom));
    let follows = 0;
    return cuts.slice(1).map((to, i) => {
      // It goes along before the strip in front has uncovered its edge.
      if (i) follows += Math.round((cuts[i] - cuts[i - 1]) * (0.66 + 0.16 * rand()));
      return { from: i ? cuts[i] - UNDER : -Math.ceil(trail * zoom), to: i === PIECES - 1 ? to + 1 : to, follows };
    });
  };
  const measures = { [-1]: measure(-1), 1: measure(1) };

  return [...root.querySelectorAll(".drape__strip")].map((el, i) => {
    const { side, order } = STRIPS[i];
    const { from, to, follows } = measures[side][order];
    const left = side < 0 ? mid - to : mid + from;
    el.style.left = `${left}px`;
    el.querySelectorAll("canvas").forEach((canvas, second) => {
      canvas.width = to - from;
      canvas.height = height;
      // Only the leading strip has a shape. The others are plain rectangles that hide whatever is behind them.
      const ctx = canvas.getContext("2d", { alpha: order === 0 });
      ctx.imageSmoothingQuality = "high";
      if (order) {
        ctx.fillStyle = "#0d0c0b";
        ctx.fillRect(0, 0, to - from, height);
      }
      ctx.translate(-left, 0);
      const drop = height - 39;
      if (!order) {
        ctx.beginPath();
        for (let i = 0; i <= 32; i += 1) ctx.lineTo(mid - side * trail * zoom * lag(Math.min(1, (i * height) / 32 / drop)), (i * height) / 32);
        ctx.lineTo(mid + side * stage, height);
        ctx.lineTo(mid + side * stage, 0);
        ctx.clip();
      }
      const threads = (piece + trail) / THREAD;
      const lay = (picture, y, h) =>
        ctx.drawImage(picture, side < 0 ? (HALF - piece) / THREAD : 0, 0, threads, picture.height, side < 0 ? mid - piece * zoom : mid - trail * zoom, y, (piece + trail) * zoom, h);
      if (second) {
        lay(cloth[side].spill, 0, height - 4);
        return;
      }
      lay(cloth[side].body, 0, drop);
      lay(cloth[side].hem, height - 40, 40);
      nap(ctx, stage, height);
      // The lamp stands top left, so the far side of the stage is darker.
      const room = ctx.createLinearGradient(0, 0, stage, height * 0.4);
      for (let p = 0; p <= 1; p += 0.25) room.addColorStop(p, `rgba(5,3,3,${(0.5 * smooth(0.08, 1.05, p)).toFixed(3)})`);
      ctx.fillStyle = room;
      ctx.fillRect(left, 0, to - from, height);
      // Dark on both sides of a cut: a crease while the cloth hangs still, the turn of a fold once the strips slide.
      for (const [cut, turn] of [[to, -18], [order && from + UNDER, 18]]) {
        const crease = ctx.createLinearGradient(mid + side * cut, 0, mid + side * (cut + turn), 0);
        crease.addColorStop(0, `rgba(3,2,2,${side < 0 ? 0.5 : 0.72})`);
        crease.addColorStop(1, "rgba(3,2,2,0)");
        ctx.fillStyle = crease;
        if (cut) ctx.fillRect(left, 0, to - from, height);
      }
    });
    return { el, side, follows, out: Math.ceil(stage / 2) - from + 2 };
  });
}

const play = (el, frames, options) => el.animate(frames, { fill: "both", ...options });

/** A strip at rest is taken along gently, not with a jerk. */
const taken = (x, soft) => (x <= -soft ? 0 : x >= soft ? x : (x + soft) ** 2 / (4 * soft));

/** Moves the strips. `seam(t)` is how far the leading edge has gone, 0 closed and 1 open. */
function slide(strips, duration, seam, place) {
  const way = Math.max(...strips.map(({ out, follows }) => out + follows));
  const soft = Math.min(44, way / 24);
  const legs = 32;
  return Promise.all(
    strips.map(({ el, side, follows }) => {
      const stops = Array.from({ length: legs + 1 }, (_, i) => Math.round(side * place(seam(i / legs) * way, follows, way, soft)));
      // Every leg takes as many steps as it has pixels, so the strip never stands between two.
      const frames = stops.map((x, i) => ({ transform: `translate3d(${x}px, 0, 0)`, easing: `steps(${Math.abs((stops[i + 1] ?? x) - x) || 1})` }));
      return play(el, frames, { duration }).finished;
    })
  );
}

/** It gives by a hand's width and the light finds the gap. Then the edge runs, and every strip it reaches goes with it. */
function part(root, strips, duration) {
  play(root.querySelector(".drape__back"), [{ opacity: 1 }, { opacity: 0 }], { delay: 120, duration: 260, easing: "ease-in-out" });
  play(
    root.querySelector(".drape__light"),
    [{ opacity: 0 }, { opacity: 1, offset: 0.16 }, { opacity: 0.9, offset: 0.34 }, { opacity: 0.3, offset: 0.62 }, { opacity: 0 }],
    { duration: duration * 0.56 }
  );
  root.querySelectorAll(".drape__spill").forEach((el) => play(el, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: duration * 0.5 }));
  return slide(strips, duration, (t) => 1 - (1 - t ** 2.2) ** 6, (gone, follows, way, soft) => (follows ? taken(gone - follows, soft) : gone));
}

/** The other way round, and quicker: the edge pulls the strips out of the bunch one by one. */
function close(root, strips, duration) {
  play(root.querySelector(".drape__back"), [{ opacity: 0 }, { opacity: 1 }], { delay: duration * 0.6, duration: duration * 0.38 });
  return slide(strips, duration, (t) => (1 - t ** 1.4) ** 2.2, (gone, follows, way, soft) => (follows ? way - follows - taken(way - follows - gone, soft) : gone));
}

/**
 * Heavy smoked velvet.
 *
 *   mode "opening"  hangs closed when it mounts, parts when isOpen is true, calls onComplete and is gone
 *        "vault"    closes over the page as it mounts, calls onComplete, then parts when isOpen turns true.
 *                   It lives in the top layer, so it also covers and uncovers a <dialog>
 *        "scene"    the same cloth inside a positioned parent: closed while isOpen is false, open while it is true
 *   durationMs      of the parting (opening, scene) or of the closing (vault)
 *
 * It never takes a click. With reduced motion there is no curtain and onComplete is called at once.
 */
export function CurtainStage({ mode = "opening", isOpen = mode === "opening", onComplete, durationMs = mode === "vault" ? 450 : 1200 }) {
  const root = useRef(null);
  const strips = useRef([]);
  const done = useRef(onComplete);
  const [phase, setPhase] = useState(() => {
    if (reducedMotion()) return "skipped";
    if (mode === "vault") return "closing";
    return mode === "scene" && isOpen ? "gone" : "closed";
  });

  useLayoutEffect(() => {
    done.current = onComplete;
  });

  // What the parent asks for.
  useEffect(() => {
    if (phase === "closed" && isOpen) setPhase("parting");
    if (phase === "gone" && !isOpen && mode !== "opening") setPhase("closing");
    if (phase === "skipped") done.current?.();
  }, [phase, isOpen, mode]);

  const shown = !["gone", "skipped"].includes(phase);
  useLayoutEffect(() => {
    if (!shown) return undefined;
    const el = root.current;
    if (mode !== "vault" || !el.showPopover) {
      strips.current = hangUp(el);
      return undefined;
    }
    // The newest thing in the top layer is on top: step in front again when a dialog opens behind the cloth.
    const toFront = () => {
      if (el.matches(":popover-open")) el.hidePopover();
      el.showPopover();
    };
    toFront();
    strips.current = hangUp(el);
    const watch = new MutationObserver((records) => records.some((r) => r.target !== el && r.target.open) && toFront());
    watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    return () => watch.disconnect();
  }, [shown, mode]);

  useLayoutEffect(() => {
    if (phase !== "parting" && phase !== "closing") return undefined;
    let live = true;
    const parting = phase === "parting";
    if (navigator.userActivation?.hasBeenActive && mode !== "opening") playCurtainPart();
    const motion = parting ? part(root.current, strips.current, mode === "vault" ? 1000 : durationMs) : close(root.current, strips.current, durationMs);
    motion.then(
      () => {
        if (!live) return;
        setPhase(parting ? "gone" : "closed");
        if (mode !== "vault" || !parting) done.current?.();
      },
      () => {}
    );
    return () => {
      live = false;
      root.current?.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    };
  }, [phase, mode, durationMs]);

  if (!shown) return null;
  return (
    <div ref={root} aria-hidden="true" className={`drape drape--${mode}`} popover={mode === "vault" ? "manual" : undefined}>
      <div className="drape__back" />
      <div className="drape__light" />
      {STRIPS.map(({ side, order }) => (
        <div key={`${side}${order}`} className="drape__strip">
          <canvas width="1" height="1" />
          {order === 0 && <canvas className="drape__spill" width="1" height="1" />}
        </div>
      ))}
    </div>
  );
}
