import { useEffect, useRef } from "react";
import { reducedMotion, seeded, sheet, smooth } from "./craft";
import "./BeamDustCanvas.css";

const REST_AFTER = 5000;

function mote() {
  const dot = sheet(16, 16);
  const c = dot.getContext("2d");
  const g = c.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, "rgba(255, 240, 210, 1)");
  g.addColorStop(0.5, "rgba(252, 228, 186, 0.8)");
  g.addColorStop(1, "rgba(240, 206, 150, 0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 16, 16);
  return dot;
}

/**
 * Dust hanging in the air, seen only where the beam lights it.
 *
 *   active      off unmounts nothing, it only stops
 *   pointerRef  { x, y } of the beam, in px of the positioned parent (what useBeam returns)
 *   beamRadius  px        count  how many specks
 *
 * The canvas is as big as the beam and travels with it. The specks stay where they are in the room,
 * so they enter on one side of the light and leave on the other. It rests after five still seconds.
 */
export function BeamDustCanvas({ active = true, pointerRef, beamRadius = 340, count = 64 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!active || reducedMotion()) return undefined;
    const ctx = canvas.getContext("2d");
    const rand = seeded(21);
    const size = beamRadius * 2;
    const dot = mote();
    const motes = Array.from({ length: count }, () => {
      // Most of it is far off and sharp. The few specks close to the eye are large, soft and faint.
      const depth = rand() ** 2.4;
      return { x: rand() * size, y: rand() * size, depth, size: 2.2 + depth * 9, alpha: 0.27 - depth * 0.19, turn: rand() * 6.28, pace: 0.6 + rand() * 0.8 };
    });
    canvas.width = canvas.height = size;
    let raf = 0;
    let last = 0;
    let movedAt = performance.now();
    let seen = true;
    let presence = 0;
    let px = NaN;
    let py = NaN;

    const tick = (now) => {
      raf = 0;
      if (!seen || document.hidden) return;
      const dt = Math.min(50, now - last);
      last = now;
      const { x, y } = pointerRef.current;
      if (Math.abs(x - px) + Math.abs(y - py) > 0.4) movedAt = now;
      px = x;
      py = y;
      const resting = now - movedAt > REST_AFTER;
      presence += ((resting ? 0 : 1) - presence) * (dt / 900);
      ctx.clearRect(0, 0, size, size);
      if (resting && presence < 0.02) return;
      canvas.style.transform = `translate3d(${(x - beamRadius).toFixed(1)}px, ${(y - beamRadius).toFixed(1)}px, 0)`;
      for (const m of motes) {
        m.turn += dt * 0.00035 * m.pace;
        m.x += (0.005 + Math.sin(m.turn) * 0.006) * dt * (0.4 + m.depth);
        m.y += (-0.0045 + Math.cos(m.turn * 1.3) * 0.005) * dt * (0.4 + m.depth);
        const hold = 0.72 + m.depth * 0.28;
        const cx = (((m.x - x * hold) % size) + size) % size;
        const cy = (((m.y - y * hold) % size) + size) % size;
        const lit = smooth(0.86, 0.25, Math.hypot(cx - beamRadius, cy - beamRadius) / beamRadius);
        if (lit <= 0) continue;
        ctx.globalAlpha = m.alpha * lit * presence * (0.75 + 0.25 * Math.sin(m.turn * 5));
        ctx.drawImage(dot, cx - m.size / 2, cy - m.size / 2, m.size, m.size);
      }
      raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      movedAt = performance.now();
      if (raf || !seen || document.hidden) return;
      last = movedAt;
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) wake();
    });
    io.observe(canvas);
    const host = canvas.closest("section") || window;
    host.addEventListener("pointermove", wake, { passive: true });
    host.addEventListener("focusin", wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      host.removeEventListener("pointermove", wake);
      host.removeEventListener("focusin", wake);
      document.removeEventListener("visibilitychange", wake);
      ctx.clearRect(0, 0, size, size);
    };
  }, [active, pointerRef, beamRadius, count]);

  return <canvas ref={ref} aria-hidden="true" className="beamdust" width="1" height="1" />;
}
