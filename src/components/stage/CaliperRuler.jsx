import { useEffect, useRef } from "react";
import { ACTS, RUNNING_TIME, timecode } from "../../stage/StageContext";
import { brass } from "./DeskBits";
import { noiseField, pixelRatio, seeded } from "./craft";
import "./CaliperRuler.css";

const MM = 96 / 25.4;
const WIDTH = 12;
/** Menu, fixed jaw and the slide itself: what the slide cannot travel. */
const FIXED = 56 + 18 + 84;
const css = (v) => `rgb(${brass(v).map(Math.round).join(",")})`;

/** The beam: satin brass with real millimetres (one CSS millimetre each), engraved: a dark cut and its lit lower lip. */
function engrave(canvas, height) {
  const dpr = pixelRatio();
  canvas.width = WIDTH * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  const grain = noiseField(seeded(6), 512, 4);
  // Old brass, gone brown, brushed along its length: long slow reflections and hardly any grain across.
  for (let x = 0; x < canvas.width; x += 1) {
    const u = x / canvas.width;
    const round = 0.3 + 0.16 * Math.exp(-(((u - 0.2) / 0.16) ** 2)) - 0.12 * u + (grain(x * 1.7, 0) - 0.5) * 0.05;
    const strip = ctx.createLinearGradient(0, 0, 0, canvas.height);
    for (let k = 0; k <= 12; k += 1) strip.addColorStop(k / 12, css(round + (grain(k * 1.3, 1) - 0.5) * 0.15));
    ctx.fillStyle = strip;
    ctx.fillRect(x, 0, 1, canvas.height);
  }
  ctx.fillStyle = "rgba(20,13,4,.85)";
  ctx.fillRect(0, 0, dpr, canvas.height);
  ctx.fillStyle = "rgba(255,238,196,.42)";
  ctx.fillRect(dpr, 0, 1, canvas.height);
  for (let mm = 1; mm * MM < height; mm += 1) {
    const y = Math.round(mm * MM * dpr);
    const length = (mm % 10 === 0 ? WIDTH - 1 : mm % 5 === 0 ? 7 : 4) * dpr;
    const cut = Math.max(1, Math.round(dpr * 0.6));
    ctx.fillStyle = "rgba(16,10,3,.8)";
    ctx.fillRect(dpr, y, length, cut);
    ctx.fillStyle = "rgba(255,238,196,.3)";
    ctx.fillRect(dpr, y + cut, length, 1);
  }
}

const Metal = () => (
  <defs>
    <linearGradient id="caliper-plate" x2=".9" y2="1">
      <stop offset="0" stopColor="#efd8a3" />
      <stop offset=".3" stopColor="#cfab66" />
      <stop offset=".72" stopColor="#a47c3c" />
      <stop offset="1" stopColor="#8a662d" />
    </linearGradient>
  </defs>
);

/**
 * A vernier caliper down the right edge of the page, from 1280px up. Its jaw slides with the page (CSS only) and shows
 * where in the film you are. The times are the ones on the slates, measured against where the acts really stand.
 */
export function CaliperRuler() {
  const beam = useRef(null);
  const jaw = useRef(null);
  const time = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const wide = window.matchMedia("(min-width: 1280px)");
    const native = CSS.supports("animation-timeline: scroll()");
    let marks = [];
    let shown = -1;
    let raf = 0;
    let beamHeight = 0;

    const read = () => {
      const y = window.scrollY;
      let i = 1;
      while (i < marks.length - 1 && marks[i][0] <= y) i += 1;
      if (marks.length < 2) return;
      const [y0, t0] = marks[i - 1];
      const [y1, t1] = marks[i];
      const at = Math.floor(t0 + (t1 - t0) * Math.min(1, Math.max(0, (y - y0) / (y1 - y0 || 1))) + 1e-4);
      if (at === shown) return;
      shown = at;
      time.current.textContent = timecode(at);
      if (!native) jaw.current.style.transform = `translateY(${(y / (marks.at(-1)[0] || 1)) * (window.innerHeight - FIXED)}px)`;
    };
    const measure = () => {
      raf = 0;
      if (!wide.matches) return;
      const end = root.scrollHeight - window.innerHeight;
      const landing = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      marks = [];
      for (const { id, start } of ACTS) {
        const el = document.getElementById(id);
        if (!el) continue;
        // The opening is sticky, so it cannot be asked where it began.
        const top = marks.length ? el.getBoundingClientRect().top + window.scrollY : 0;
        // A link to an act stops just under the menu, a scroll may go on to the very top. Both show the act's own time.
        const from = Math.max(marks.length ? marks.at(-1)[0] + 1 : 0, top - landing - 2);
        if (from >= end) break;
        marks.push([from, start], [Math.max(from, Math.min(top, end)), start]);
      }
      marks.push([Math.max(1, end), RUNNING_TIME]);
      const h = beam.current.clientHeight;
      if (h !== beamHeight) {
        beamHeight = h;
        engrave(beam.current, h);
      }
      shown = -1;
      read();
    };
    const queue = () => {
      raf ||= requestAnimationFrame(measure);
    };
    queue();
    const ro = new ResizeObserver(queue);
    ro.observe(document.body);
    window.addEventListener("resize", queue, { passive: true });
    window.addEventListener("load", queue);
    window.addEventListener("scroll", read, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", queue);
      window.removeEventListener("load", queue);
      window.removeEventListener("scroll", read);
    };
  }, []);

  return (
    <div className="caliper" aria-hidden="true">
      <canvas ref={beam} className="caliper__beam" width="1" height="1" />
      <svg className="caliper__fixed" viewBox="0 0 46 18">
        <Metal />
        <path d="M46 18H1.5C12 15.5 21 9.5 25 0h21z" fill="#1d1407" />
        <path d="M46 17H6C15 14 22.5 8.5 26 1h20z" fill="url(#caliper-plate)" />
        <path d="M46 16.5H7" stroke="#5e4519" />
      </svg>
      <div ref={jaw} className="caliper__jaw">
        <svg viewBox="0 0 46 84">
          {/* its shadow, on the beam and on the page */}
          <path d="M4 4h42v80H24V44H6z" fill="#000" opacity=".2" transform="translate(1.5 2.5)" />
          <path d="M46 0H0c3 5.5 4 10 4 15v23.5a2.5 2.5 0 0 0 2.5 2.5H21v36a3 3 0 0 0 3 3h22z" fill="#1d1407" />
          <path d="M46 1H1.8C4.2 6 5 10.5 5 15v23a2 2 0 0 0 2 2h15v37a2 2 0 0 0 2 2h22z" fill="url(#caliper-plate)" />
          <path d="M2 1.5h44M5.5 15v22" stroke="#fff3cf" strokeOpacity=".75" />
          <rect x="6.5" y="13" width="38" height="20" rx="1.5" fill="#fff0c4" opacity=".55" transform="translate(.8 .9)" />
          <rect x="6.5" y="13" width="38" height="20" rx="1.5" fill="#120d05" />
          {/* the vernier: ten divisions over the length of nine millimetres */}
          <path d={`M34 40v36${Array.from({ length: 11 }, (_, i) => `M34 ${(41 + i * 3.402).toFixed(2)}h${i % 5 ? 4 : 7}`).join("")}`} stroke="#2a1c08" strokeWidth=".8" fill="none" />
          <path d="M14.5 47h7v22h-7a2 2 0 0 1-2-2V49a2 2 0 0 1 2-2z" fill="#1d1407" />
          <path d="M14.8 48h6.2v20h-6.2a1.3 1.3 0 0 1-1.3-1.3V49.3a1.3 1.3 0 0 1 1.3-1.3z" fill="#b98e48" />
          <path d="M13.5 50.5h7.5M13.5 53h7.5M13.5 55.5h7.5M13.5 58h7.5M13.5 60.5h7.5M13.5 63h7.5M13.5 65.5h7.5" stroke="#3a290d" strokeWidth="1.1" />
          <path d="M13.5 51.4h7.5M13.5 53.9h7.5M13.5 56.4h7.5" stroke="#ffeec0" strokeOpacity=".7" strokeWidth=".6" />
        </svg>
        <span ref={time} className="caliper__time">
          {timecode(ACTS[0].start)}
        </span>
      </div>
    </div>
  );
}
