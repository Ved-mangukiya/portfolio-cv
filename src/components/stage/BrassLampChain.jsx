import { useEffect, useId, useRef } from "react";
import { useStage } from "../../stage/StageContext";
import { playLampClick } from "../../utils/feedbackEngine";
import { clamp, reducedMotion } from "./craft";
import "./BrassLampChain.css";

/** Three lengths of chain and the pull, each hanging from the one above. */
const LINKS = [34, 34, 34];
const TRIP = 17;

/**
 * The pull chain of the lamp. A real button: click it, pull it down, or use the keyboard.
 *   lightsUp   whether the room lights are on
 *   onToggle   called once for every pull
 * 48×152px. Hang its top edge from whatever it should come out of.
 */
export function BrassLampChain({ lightsUp = false, onToggle, className = "", style }) {
  const { t } = useStage();
  const id = useId();
  const root = useRef(null);
  const toggle = useRef(onToggle);
  const sim = useRef(null);

  useEffect(() => {
    toggle.current = onToggle;
  });

  useEffect(() => {
    const parts = [...root.current.querySelectorAll("[data-link]")];
    const angle = [0, 0, 0, 0];
    const speed = [0, 0, 0, 0];
    let drop = 0;
    let dropSpeed = 0;
    let held = null;
    let raf = 0;
    let last = 0;
    let letGo = 0;

    const draw = () => {
      parts.forEach((el, i) => {
        const turn = (angle[i] - (i ? angle[i - 1] : 0)).toFixed(3);
        el.setAttribute("transform", i ? `translate(0 ${LINKS[i - 1]}) rotate(${turn})` : `translate(24 ${(6 + drop).toFixed(2)}) rotate(${turn})`);
      });
    };
    const step = (now) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.034);
      last = now;
      for (let n = 0; n < 4; n += 1) {
        const h = dt / 4;
        for (let i = 0; i < 4; i += 1) {
          const above = i ? angle[i - 1] : 0;
          const below = i < 3 ? angle[i + 1] : angle[i];
          const pull = -34 * angle[i] - (i ? 210 : 40) * (angle[i] - above) + 90 * (below - angle[i]) - (1.5 + i * 0.15) * speed[i];
          speed[i] += pull * h;
        }
        for (let i = 0; i < 4; i += 1) angle[i] = clamp(angle[i] + speed[i] * h, -34, 34);
        if (held === null) {
          dropSpeed += (-620 * drop - 19 * dropSpeed) * h;
          drop += dropSpeed * h;
        } else {
          drop += (held - drop) * Math.min(1, h * 60);
          dropSpeed = 0;
        }
      }
      draw();
      const busy = held !== null || Math.abs(drop) > 0.05 || Math.abs(dropSpeed) > 1 || angle.some((a, i) => Math.abs(a) > 0.04 || Math.abs(speed[i]) > 0.3);
      raf = busy ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (raf || reducedMotion()) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    sim.current = {
      brush(dx) {
        speed[3] += clamp(dx, -24, 24) * 4.2;
        speed[2] += clamp(dx, -24, 24) * 2.6;
        wake();
      },
      hold(y) {
        held = y;
        wake();
      },
      release() {
        held = null;
        wake();
      },
      tug() {
        held = TRIP + 2;
        speed[3] += 30;
        wake();
        letGo = setTimeout(() => {
          held = null;
          wake();
        }, 95);
      },
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(letGo);
    };
  }, []);

  // The L key and the switch in the menu work the same lamp, so the chain moves for them too.
  const own = useRef(false);
  const known = useRef(lightsUp);
  useEffect(() => {
    if (known.current === lightsUp) return;
    known.current = lightsUp;
    if (!own.current) sim.current.tug();
    own.current = false;
  }, [lightsUp]);

  const drag = useRef(null);
  const pulledAt = useRef(-Infinity);
  const flip = () => {
    own.current = true;
    playLampClick();
    toggle.current?.();
  };
  const onPointerDown = (e) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, x: e.clientX, tripped: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) {
      if (e.pointerType !== "touch") sim.current.brush(e.movementX || 0);
      return;
    }
    const dy = Math.max(0, e.clientY - d.y);
    if (dy < 3 && !d.moved) return;
    d.moved = true;
    // The switch gives way at first, then the spring pushes back harder and harder.
    const y = dy < TRIP ? dy : TRIP + (1 - Math.exp(-(dy - TRIP) / 26)) * 15;
    sim.current.hold(y);
    if (!d.tripped && y >= TRIP) {
      d.tripped = true;
      flip();
    }
  };
  const onPointerEnd = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (d.moved) sim.current.release();
    if (d.tripped) pulledAt.current = performance.now();
  };
  const onClick = () => {
    // Letting go after a pull counts as a click too, but the lamp has already answered.
    if (performance.now() - pulledAt.current < 400) return;
    sim.current.tug();
    flip();
  };

  const beads = `M0 ${-46}V${LINKS[0]}`;
  const chain = (d) => (
    <>
      <path d={d} stroke="#4c3716" strokeWidth="1" />
      <path d={d} stroke="#5d441c" strokeWidth="4.4" strokeDasharray="0 4.857" strokeLinecap="round" />
      <path d={d} stroke="#b98f49" strokeWidth="3.2" strokeDasharray="0 4.857" strokeLinecap="round" transform="translate(-.35 -.35)" />
      <path d={d} stroke="#fbe9bd" strokeWidth="1.25" strokeDasharray="0 4.857" strokeLinecap="round" transform="translate(-.8 -.85)" />
    </>
  );
  return (
    <button
      ref={root}
      type="button"
      className={`lampchain ${className}`}
      style={style}
      aria-pressed={lightsUp}
      aria-label={t("Room lights", "રૂમની લાઇટ")}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClick={onClick}
    >
      <svg viewBox="0 0 48 152" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}t`}>
            <stop offset="0" stopColor="#3f2c10" />
            <stop offset=".16" stopColor="#9a7434" />
            <stop offset=".34" stopColor="#fff0c8" />
            <stop offset=".5" stopColor="#cfa45c" />
            <stop offset=".8" stopColor="#7c5a25" />
            <stop offset="1" stopColor="#38270d" />
          </linearGradient>
          <clipPath id={`${id}c`}>
            <path d="M-60 6H108V400H-60z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}c)`}>
          <g data-link>
            {chain(beads)}
            <g data-link>
              {chain(`M0 0V${LINKS[1]}`)}
              <g data-link>
                {chain(`M0 0V${LINKS[2]}`)}
                <g data-link>
                  <path d="M-2.1 -1h4.2v3.6h-4.2z" fill={`url(#${id}t)`} />
                  <path d="M-2.6 2.6h5.2c.3 4.4 1.2 7.2 3 9.8 1.5 2.2 2.3 4.3 2.3 7h-15.8c0-2.700.8-4.8 2.3-7 1.8-2.6 2.7-5.4 3-9.8z" fill={`url(#${id}t)`} />
                  <path d="M-8.6 19.4h17.2v2.5c0 .7-.5 1.1-1.2 1.1h-14.8c-.7 0-1.2-.4-1.2-1.1z" fill={`url(#${id}t)`} />
                  <path d="M-8.3 19.5h16.6" stroke="#2f210b" strokeOpacity=".65" strokeWidth=".8" />
                  <path d="M-3 25.2a3 2.2 0 0 0 6 0v-2.2h-6z" fill="#6d5022" />
                </g>
              </g>
            </g>
          </g>
        </g>
        <path d="M17 0h14v4.2l-2.2 2.6h-9.6l-2.2-2.6z" fill={`url(#${id}t)`} />
        <path d="M17 4.2h14" stroke="#2f210b" strokeOpacity=".6" strokeWidth=".7" />
      </svg>
    </button>
  );
}
