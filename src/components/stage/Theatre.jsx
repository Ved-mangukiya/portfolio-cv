import { onProcessor } from "../../hooks/usePerformanceTier";
import { useEffect, useRef, useState } from "react";
import { asset, videos } from "../../config/portfolioData";
import { ACTS, useStage } from "../../stage/StageContext";
import { mix, span, useScrub } from "../../stage/scrub";
import { playCurtainPart } from "../../utils/feedbackEngine";
import { clamp, sheet } from "./craft";
import { hangVelvet } from "./velvet";
import "./Theatre.css";

const ACT = ACTS.find(({ id }) => id === "reels");
/** The strip of stills on the screen: every still so many px of the drawing. */
const STILL = { w: 320, h: 480, gap: 12 };
/** The place on the way where the curtain starts to give. */
const PARTS = 0.2;

/** The six films, side by side as on the strip that waits in the act behind the curtain. Each is added when it arrives. */
function stills(onChange) {
  const strip = sheet(videos.length * (STILL.w + STILL.gap), STILL.h);
  const ctx = strip.getContext("2d");
  ctx.fillStyle = "#0a0908";
  ctx.fillRect(0, 0, strip.width, strip.height);
  videos.forEach((film, i) => {
    const img = new Image();
    img.decoding = "async";
    img.src = asset(film.poster);
    img
      .decode()
      .then(() => {
        ctx.drawImage(img, i * (STILL.w + STILL.gap) + STILL.gap / 2, 0, STILL.w, STILL.h);
        onChange();
      })
      .catch(() => {});
  });
  return strip;
}

/** Brass shells along the front of the stage, open towards the curtain, and the light that comes out of them. */
function footlights(W, q) {
  const count = Math.max(3, Math.round(W / (q * 150)));
  const tall = Math.round(74 * q);
  const hoods = sheet(W, tall);
  const glow = sheet(W / 4, tall);
  const c = hoods.getContext("2d");
  const g = glow.getContext("2d");
  const floor = c.createLinearGradient(0, tall * 0.5, 0, tall);
  floor.addColorStop(0, "#2a150c");
  floor.addColorStop(0.12, "#120a07");
  floor.addColorStop(1, "#060403");
  c.fillStyle = floor;
  c.fillRect(0, tall * 0.55, W, tall * 0.45);
  for (let i = 0; i < count; i += 1) {
    const x = ((i + 0.5) / count) * W;
    const r = 25 * q;
    const y = tall * 0.86;
    const metal = c.createLinearGradient(x - r, 0, x + r, 0);
    [[0, "#3b2810"], [0.24, "#e6c88f"], [0.42, "#a87f45"], [0.75, "#5a3f1c"], [1, "#241708"]].forEach(([at, colour]) => metal.addColorStop(at, colour));
    c.fillStyle = metal;
    c.beginPath();
    c.ellipse(x, y, r, r * 1.02, 0, Math.PI, 0);
    c.fill();
    // Ribs of the shell.
    c.strokeStyle = "rgba(24,14,4,.5)";
    c.lineWidth = Math.max(1, 1.2 * q);
    for (let k = -2; k <= 2; k += 1) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.sin(k * 0.52) * r, y - Math.cos(k * 0.52) * r);
      c.stroke();
    }
    c.fillStyle = "#1a1007";
    c.fillRect(x - r * 1.12, y, r * 2.24, 5 * q);
    const light = g.createRadialGradient(x / 4, tall * 0.62, 0, x / 4, tall * 0.62, tall * 0.62);
    light.addColorStop(0, "rgba(255,222,160,.95)");
    light.addColorStop(0.16, "rgba(255,190,104,.5)");
    light.addColorStop(0.5, "rgba(226,120,52,.16)");
    light.addColorStop(1, "rgba(200,90,40,0)");
    g.fillStyle = light;
    g.fillRect(0, 0, glow.width, tall);
  }
  return { hoods, glow, tall };
}

/** What waits behind the curtain, nearest things first: the beam of the projector, the screen, the boards, the dark. */
function house(ctx, W, H, q, at, strip) {
  const near = span(at, 0.3, 1);
  const lit = span(at, 0.16, 0.42);
  const fill = span(at, 0.68, 0.96);
  // The camera walks up to the screen until there is nothing else.
  const ratio = clamp(W / H, 1.05, 2.1);
  const base = Math.min(W * 0.62, H * 0.56 * ratio);
  const w = mix(base, W * 1.32, near ** 2.1);
  const h = w / ratio;
  const x = (W - w) / 2;
  const y = mix(H * 0.23, (H - h) / 2, near ** 1.5);

  const end = 1 - fill;
  if (fill > 0.001) {
    ctx.fillStyle = `rgba(16,17,18,${fill.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  // Two overlapping cones out of the booth above the audience, wider than the screen on their way to it.
  const beam = lit * end * (1 - 0.75 * near);
  if (beam > 0.01) {
    for (const [spread, a] of [[0.9, 0.11], [0.62, 0.1]]) {
      const cone = ctx.createLinearGradient(0, -H * 0.1, 0, y + h);
      cone.addColorStop(0, `rgba(255,244,222,${(a * 2.4 * beam).toFixed(3)})`);
      cone.addColorStop(0.45, `rgba(255,238,210,${(a * beam).toFixed(3)})`);
      cone.addColorStop(1, "rgba(255,232,200,0)");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 5 * q, -H * 0.1);
      ctx.lineTo(W / 2 + 5 * q, -H * 0.1);
      ctx.lineTo(W / 2 + (w / 2) * (spread + 0.12), y + h);
      ctx.lineTo(W / 2 - (w / 2) * (spread + 0.12), y + h);
      ctx.fill();
    }
  }
  // The strip runs through the gate while you walk.
  const seen = STILL.h * ratio;
  const from = mix(0, strip.width - seen, clamp(0.06 + at * 0.8));
  // Projected light is warm, and it falls off towards the corners.
  const lens = ctx.createRadialGradient(x + w / 2, y + h * 0.46, h * 0.2, x + w / 2, y + h * 0.5, w * 0.62);
  lens.addColorStop(0, "rgba(255,206,140,.07)");
  lens.addColorStop(0.5, "rgba(60,34,16,.12)");
  lens.addColorStop(1, "rgba(10,5,3,.68)");
  ctx.fillStyle = lens;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 0.14 + 0.78 * lit;
  ctx.drawImage(strip, from, 0, seen, STILL.h, x, y, w, h);
  ctx.globalAlpha = 1;
  // The black border of the screen and the light it lets fall on the wall and on the boards.
  ctx.fillStyle = "#050404";
  ctx.fillRect(x - 9 * q, y - 9 * q, w + 18 * q, h + 18 * q);
  const boards = y + h + mix(34, 90, near) * q;
  if (boards < H) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, boards, W, H - boards);
    ctx.clip();
    ctx.globalAlpha = 0.17 * lit * end;
    ctx.translate(0, boards * 2 - 16 * q);
    ctx.scale(1, -1);
    ctx.drawImage(strip, from, 0, seen, STILL.h, x - w * 0.03, y, w * 1.06, h);
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,.5)";
    ctx.lineWidth = Math.max(1, q);
    ctx.beginPath();
    for (let k = -14; k <= 14; k += 1) {
      ctx.moveTo(W / 2 + k * W * 0.055, boards);
      ctx.lineTo(W / 2 + k * W * 0.13, H);
    }
    ctx.stroke();
    const wood = ctx.createLinearGradient(0, boards, 0, H);
    wood.addColorStop(0, "#1b110b");
    wood.addColorStop(0.5, "#2a1810");
    wood.addColorStop(1, "#4a2a18");
    ctx.fillStyle = wood;
    ctx.fillRect(0, boards, W, H - boards);
  }
  const wall = ctx.createRadialGradient(W / 2, y + h / 2, h * 0.3, W / 2, y + h / 2, w * 0.95);
  wall.addColorStop(0, `rgba(96,78,58,${(0.6 * lit).toFixed(3)})`);
  wall.addColorStop(1, "rgba(30,22,18,0)");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#101112";
  ctx.fillRect(0, 0, W, H);
}

/**
 * The entrance to the film reel theatre. The curtain hangs closed under its valance, the name of the act lights up,
 * the footlights come on, and the scroll draws the cloth aside while you walk through it up to the screen. The screen
 * is as dark as the next act, so the one becomes the other. Scrolled back, everything closes again.
 */
export function Theatre() {
  const { lang, tier } = useStage();
  const track = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const title = useRef(null);
  const set = useRef(null);
  const now = useRef({ at: 0, speed: 0 });
  const [near, setNear] = useState(false);

  const paint = (at, speed) => {
    const before = now.current.at;
    now.current = { at, speed };
    if (!set.current) return;
    if (Math.abs(at - before) < 0.4 && (before < PARTS) !== (at < PARTS)) playCurtainPart();
    const { velvet, strip, lamps } = set.current;
    const glow = 0.12 + 0.88 * span(at, 0.02, 0.2);
    const run = clamp((at - PARTS) / 0.56);
    // While it hangs there it breathes with the page; pulled, it leaves its hem behind, in whichever direction it goes.
    const gone = -0.014 + 0.03 * span(at, 0.1, PARTS + 0.02) + 0.98 * run ** 1.35;
    const step = span(at, 0.26, 1);
    velvet.draw({
      gone,
      trail: clamp(speed * 0.085, -0.16, 0.16) * Math.min(1, run * 6 + 0.25),
      air: 0.55 * span(at, 0.04, 0.16) * (1 - span(at, 0.26, 0.5)),
      beat: at * 26,
      key: 0.52 + 0.48 * glow,
      foot: glow * 1.12,
      shadow: 1,
      lift: tier.reduceMotion ? 0 : span(at, 0.4, 0.86),
      view: { scale: 1 + 0.42 * step ** 1.6, y: 0.62 },
      behind: (ctx, W, H, q) => house(ctx, W, H, q, at, strip),
    });
    // The footlights stand nearest, so they are the first to pass under the camera.
    const ctx = canvas.current.getContext("2d");
    const pass = span(at, 0.3, 0.72);
    if (pass < 1) {
      const { hoods, glow: light, tall } = lamps;
      const { width: W, height: H } = canvas.current;
      const wide = W * (1 + 0.5 * pass);
      const y = H - tall + pass * tall * 1.9;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = glow;
      ctx.drawImage(light, (W - wide) / 2, y - tall * 0.9, wide, tall * 1.9);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.drawImage(hoods, (W - wide) / 2, y, wide, tall * (1 + 0.5 * pass));
    }
    const words = span(at, 0.0, 0.1) * (1 - span(at, PARTS - 0.03, PARTS + 0.09));
    title.current.style.opacity = tier.reduceMotion ? 1 : (0.28 + 0.72 * words) * (1 - span(at, PARTS - 0.03, PARTS + 0.09));
    title.current.style.transform = `translate3d(0, ${(-26 * span(at, PARTS - 0.03, PARTS + 0.12)).toFixed(1)}px, 0) scale(${(1 + 0.12 * span(at, 0, PARTS + 0.12)).toFixed(4)})`;
  };
  useScrub(track, paint, { range: "pin", lean: true, calm: 0.6 });

  // The cloth is hung and the stills are fetched when the theatre is about a screen away.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: "110% 0px" }
    );
    io.observe(track.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return undefined;
    const velvet = hangVelvet(canvas.current);
    const again = () => paint(tier.reduceMotion ? 0.6 : now.current.at, now.current.speed);
    const strip = stills(again);
    let width = 0;
    let height = 0;
    const ro = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = stage.current;
      // A phone's address bar changes the height a little all the time. The picture stretches along.
      if (!clientWidth || (clientWidth === width && Math.abs(clientHeight - height) < 120)) return;
      width = clientWidth;
      height = clientHeight;
      velvet.size(width, height, onProcessor() ? 0.6 : 1);
      set.current = { velvet, strip, lamps: footlights(canvas.current.width, canvas.current.width / width) };
      again();
    });
    ro.observe(stage.current);
    return () => {
      ro.disconnect();
      set.current = null;
    };
    // `paint` only reads refs and what cannot change while the page is open.
  }, [near, tier.reduceMotion]);

  return (
    <div ref={track} className="theatre" data-tone="dark" data-calm={tier.reduceMotion || undefined} aria-hidden="true">
      <div ref={stage} className="theatre__stage">
        <canvas ref={canvas} width="1" height="1" />
        <p ref={title} className="theatre__title">
          <b>{ACT.act}</b>
          <span>{ACT.title[lang]}</span>
        </p>
      </div>
    </div>
  );
}
