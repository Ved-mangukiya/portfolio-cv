import { useEffect, useMemo, useRef } from "react";
import { useStage } from "../../../stage/StageContext";
import { playHeatmapTone } from "../../../utils/feedbackEngine";
import "./PunchedTape.css";

/* Like office tape: a row for every weekday, and between the third and the fourth a track of small feed holes,
   one for every week. */
const COL = 23;
const ROW = 19;
const TOP = 38;
const LEAD = 40;
const TAIL = 54;
const HEIGHT = TOP + ROW * 8 + 15;
const cx = (week) => LEAD + (week + 0.5) * COL;
const cy = (row) => TOP + (row + (row > 2 ? 1.5 : 0.5)) * ROW;
/** The more was done on a day, the larger its hole. */
const size = (count) => 2.6 + 0.92 * Math.sqrt(count);
const hole = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const f = (n) => Number(n.toFixed(2));
/** How much of the tape runs in while its drawer comes out, in pixels: about thirty weeks. */
const RUN = 690;
/** How fast the tape is read when it is played: milliseconds per day. */
const BEAT = 44;

export function PunchedTape({ feed, log, picked, onPick, onYear, goTo, playing, onStop, label, valueText }) {
  const { lang, tier } = useStage();
  const scroller = useRef(null);
  const reader = useRef(null);
  const width = LEAD + log.weeks * COL + TAIL;

  const drawing = useMemo(() => {
    const month = new Intl.DateTimeFormat(lang === "gu" ? "gu-IN" : "en-GB", { month: "short", timeZone: "UTC" });
    const place = new Map(log.days.map((d) => [d.week * 8 + d.row, d]));
    return {
      place,
      holes: log.punched.map((d) => hole(f(cx(d.week)), cy(d.row), f(size(d.count)))).join(""),
      rims: log.punched.map((d) => hole(f(cx(d.week) + 0.8), cy(d.row) + 1, f(size(d.count) + 0.35))).join(""),
      blanks: log.days.filter((d) => !d.count).map((d) => `M${cx(d.week)} ${cy(d.row)}h0`).join(""),
      feed: Array.from({ length: log.weeks + 3 }, (_, i) => hole(cx(i - 1), TOP + ROW * 3.5, 1.9)).join(""),
      months: log.days
        .filter((d) => d.date.endsWith("-01"))
        .map((d) => ({
          x: cx(d.week) - 4,
          text: month.format(Date.parse(`${d.date}T00:00:00Z`)),
          year: d.date.slice(5, 7) === "01" ? d.date.slice(0, 4) : null,
        })),
    };
  }, [log, lang]);

  // The tape opens at its newest end, or as near to it as keeps the ringed day in the window. It is wound there while it
  // is still out of sight, at a moment when the page has just been laid out: asking any earlier would lay it out twice.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([{ target, isIntersecting }]) => {
        if (!isIntersecting) return;
        io.disconnect();
        target.scrollLeft = Math.min(width - target.clientWidth, cx(picked.week) - 64);
      },
      { rootMargin: "200% 0px" }
    );
    io.observe(scroller.current);
    return () => io.disconnect();
  }, []);

  // The scroll of the page feeds the tape in, until somebody takes hold of it.
  const held = useRef(false);
  const rest = useRef(null);
  rest.current = { width, home: rest.current?.home ?? cx(picked.week) - 64 };
  useEffect(() => {
    if (!feed) return undefined;
    const el = scroller.current;
    feed.current = (at) => {
      if (!held.current) el.scrollLeft = Math.min(rest.current.width - el.clientWidth, rest.current.home) - RUN * (1 - at);
    };
    const hold = () => (held.current = true);
    const hands = ["pointerdown", "keydown", "touchstart"];
    const wheel = (e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && hold();
    hands.forEach((type) => el.addEventListener(type, hold, { passive: true }));
    el.addEventListener("wheel", wheel, { passive: true });
    return () => {
      feed.current = null;
      hands.forEach((type) => el.removeEventListener(type, hold));
      el.removeEventListener("wheel", wheel);
    };
  }, []);

  // Which year is in the middle of the window decides which tab is up.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && onYear(e.target.dataset.year)),
      { root: scroller.current, rootMargin: "0px -50% 0px -50%" }
    );
    scroller.current.querySelectorAll("[data-year]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [log.years.length, onYear]);

  const slide = (left) => scroller.current.scrollTo({ left, behavior: tier.reduceMotion ? "auto" : "smooth" });
  useEffect(() => {
    if (!goTo) return;
    held.current = true;
    slide(LEAD + goTo.week * COL - 18);
  }, [goTo]);

  const follow = (day) => {
    const x = cx(day.week);
    const { scrollLeft, clientWidth } = scroller.current;
    if (x < scrollLeft + 50 || x > scrollLeft + clientWidth - 50) slide(x - Math.min(90, clientWidth / 2));
  };

  // Punched tape is what music boxes read. One year, from its first hole to its last; the busier the day, the higher the note.
  useEffect(() => {
    if (!playing) return undefined;
    held.current = true;
    const notes = log.punched.filter((d) => d.date.startsWith(playing));
    if (!notes.length) return onStop();
    const [first, last] = [notes[0], notes.at(-1)];
    const start = (first.week - 1) * 7;
    const when = (d) => (d.week * 7 + d.row - start) * BEAT;
    follow(first);
    const timers = notes.map((d) => setTimeout(() => {
      onPick(d);
      playHeatmapTone(d.level);
      follow(d);
    }, when(d)));
    const length = when(last) + 7 * BEAT;
    timers.push(setTimeout(onStop, length));
    const from = cx(first.week - 1) - COL / 2;
    const run = tier.reduceMotion
      ? null
      : reader.current.animate([{ transform: `translateX(${from}px)`, opacity: 1 }, { transform: `translateX(${from + (length / BEAT / 7) * COL}px)`, opacity: 1 }], { duration: length });
    return () => {
      timers.forEach(clearTimeout);
      run?.cancel();
    };
  }, [playing]);

  const pick = (day) => {
    if (!day || day === picked || playing) return;
    onPick(day);
    if (day.count) playHeatmapTone(day.level);
  };
  const under = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const week = Math.floor((e.clientX - box.left - LEAD) / COL);
    const row = Math.floor((e.clientY - box.top - TOP) / ROW);
    return row === 3 ? null : drawing.place.get(week * 8 + (row > 3 ? row - 1 : row));
  };
  const step = (e) => {
    const { punched } = log;
    const i = punched.indexOf(picked);
    const before = punched.findLastIndex((d) => d.date < picked.date);
    const after = punched.findIndex((d) => d.date > picked.date);
    const to = { ArrowLeft: before, ArrowDown: before, ArrowRight: after, ArrowUp: after, Home: 0, End: punched.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (to < 0 || to === i) return;
    pick(punched[to]);
    follow(punched[to]);
  };

  return (
    <div className="tape__window">
      <div className="tape" ref={scroller}>
        <div className="tape__roll" style={{ width, height: HEIGHT }}>
          {log.years.map(({ year, from, to }) => (
            <span key={year} data-year={year} className="tape__year" style={{ left: LEAD + from * COL, width: (to - from) * COL }} />
          ))}
          <svg
            width={width}
            height={HEIGHT}
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={log.days.length - 1}
            aria-valuenow={log.days.indexOf(picked)}
            aria-valuetext={valueText}
            onKeyDown={step}
            onPointerMove={(e) => e.pointerType !== "touch" && pick(under(e))}
            onClick={(e) => (playing ? onStop() : pick(under(e)))}
          >
            <path className="tape__blank" d={drawing.blanks} />
            <path className="tape__rim" d={drawing.rims} />
            <path className="tape__hole" d={drawing.holes} />
            <path className="tape__feed" d={drawing.feed} />
            {drawing.months.map((m) => (
              <text key={m.x} x={m.x} y="23" className={m.year ? "tape__january" : undefined}>
                {m.text} {m.year}
              </text>
            ))}
            <path ref={reader} className="tape__reader" d={`M0 4V${HEIGHT - 4}`} />
            <circle className="tape__ring" cx={cx(picked.week)} cy={cy(picked.row)} r={size(picked.count) + 4.5} />
          </svg>
        </div>
      </div>
    </div>
  );
}
