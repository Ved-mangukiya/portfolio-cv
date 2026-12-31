import { ACTS, RUNNING_TIME } from "../../stage/StageContext";
import { topOf } from "../../stage/useRunningOrder";

/**
 * The director of movie mode. Reads the page as it really is and turns it into a shooting plan: which place is on screen
 * at which second. Scenes that hold still while the scroll plays them are found by themselves and get their time; between
 * them the camera stops where there is something to look at. Every act begins on the second the storyboard gives it.
 */

/** Where the camera stops in an act, for how many seconds, and what is said there. Whatever is not on the page is left out. */
const text = (el, sel) => el.querySelector(sel)?.textContent.trim();
const label = (el) => [text(el, ".scr-label__name"), text(el, ".scr-label__line")].filter(Boolean).join(". ");
const LOOK = {
  top: [["#top", 4]],
  journey: [[".parallel__title", 1.6], [".parallel-folio", 2.4]],
  about: [["#about-title", 2.2], [".craft__spread", 1.8], [".craft-tools", 1.3]],
  work: [[".entrance", 1.8], ["article[id^='work-']", 1.5, label], [".gate__wall", 1.8, (el) => text(el, ".gate__title")]],
  reels: [[".reels__table", 6, (el) => text(el, ".reels__card h2")]],
  process: [
    [".process__open", 1.2],
    [".process__step", 1.4, (el) => text(el, "h3")],
    [".skills, .process-skills", 1.2],
    ["#lab .lab__title", 1.2],
    [".lab__bench", 1.6],
    [".chest", 1.2],
  ],
  contact: [[".ep__frame", 3], [".roll__lead", 1.2]],
};

const smooth = (t) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, t))) / 2;

/** Blocks that are taller than the screen and hold a stage still while it passes. Layers that lie over a whole act do not count. */
function pinned(main, screen) {
  const tracks = [];
  for (const el of main.querySelectorAll("*")) {
    if (el.offsetHeight < screen * 0.6 || getComputedStyle(el).position !== "sticky") continue;
    const track = el.parentElement;
    if (track === main || track.classList.contains("process__table") || !["static", "relative"].includes(getComputedStyle(track).position)) continue;
    if (track.offsetHeight - screen > screen * 0.2) tracks.push(track);
  }
  return [...new Set(tracks)];
}

/** Returns { at(second) => { y, act, says }, timeOf(y), acts: [{ id, start }] , end } */
export function direct() {
  const main = document.getElementById("main");
  const screen = document.documentElement.clientHeight;
  const bottom = document.documentElement.scrollHeight - innerHeight;
  const within = (y) => Math.max(0, Math.min(bottom, y));
  const scenes = pinned(main, screen).map((el) => {
    const top = topOf(el);
    return { from: within(top), to: within(top + el.offsetHeight - screen), el, through: true, says: [] };
  });
  // Two stages in one block, side by side, are one scene.
  const tracks = scenes.filter((s, i) => !scenes.some((o, k) => k !== i && o.from <= s.from + 2 && o.to >= s.to - 2 && (k < i || o.to - o.from > s.to - s.from)));

  const acts = ACTS.map((act) => ({ ...act, el: document.getElementById(act.id) })).filter((act) => act.el);
  acts.forEach((act) => {
    act.y = within(topOf(act.el));
  });

  const legs = [];
  acts.forEach((act, i) => {
    const next = acts[i + 1];
    const last = next ? next.y : bottom;
    const stops = tracks.filter((s) => s.from >= act.y - 2 && s.from < last - 2).map((s) => ({ ...s, says: [] }));
    for (const [selector, hold, say] of LOOK[act.id] || []) {
      const all = act.el.matches(selector) ? [act.el] : act.el.querySelectorAll(selector);
      for (const el of all) {
        const height = el.offsetHeight;
        if (!height) continue;
        const top = topOf(el);
        const y = within(act.id === "top" ? 0 : height < screen * 0.86 ? top + height / 2 - screen / 2 : top - screen * 0.09);
        const words = say?.(el);
        const near = stops.find((s) => (s.through ? y > s.from - screen * 0.35 && y < s.to + screen * 0.35 : Math.abs(s.from - y) < screen * 0.38));
        if (near) {
          if (words) near.says.push(words);
          if (!near.through) near.hold += hold * 0.6;
          continue;
        }
        stops.push({ from: y, to: within(Math.min(y + screen * 0.035, last)), hold, says: words ? [words] : [] });
      }
    }
    stops.sort((a, b) => a.from - b.from);

    const mine = [];
    let y = act.y;
    const go = (to) => {
      if (to - y < 1) return;
      mine.push({ from: y, to, weight: 0.8 + (0.85 * (to - y)) / screen, says: [] });
      y = to;
    };
    for (const stop of stops) {
      if (stop.to < y) continue;
      go(stop.from);
      mine.push({ ...stop, from: Math.max(y, stop.from), rest: !stop.through, weight: stop.through ? 0.6 + (2.1 * (stop.to - stop.from)) / screen : stop.hold });
      y = Math.max(y, stop.to);
    }
    go(last);
    const seconds = (next?.start ?? RUNNING_TIME) - act.start;
    const share = seconds / mine.reduce((sum, leg) => sum + leg.weight, 0);
    let time = act.start;
    for (const leg of mine) {
      legs.push({ ...leg, act: act.id, start: time, end: time + leg.weight * share });
      time += leg.weight * share;
    }
  });
  // What is said at a stop is already said on the way to it.
  legs.forEach((leg, i) => {
    if (!leg.says.length && legs[i + 1]?.says.length && legs[i + 1].act === leg.act && leg.end - leg.start < 4) leg.lead = legs[i + 1].says[0];
  });

  const legAt = (second) => legs.findLast((leg) => leg.start <= second) || legs[0];
  /** `still`: no camera, only the frames it would have stopped at. */
  const at = (second, still) => {
    const leg = legAt(second);
    const part = Math.min(1, (second - leg.start) / (leg.end - leg.start));
    const y = still ? (leg.through && part > 0.5 ? leg.to : leg.from) : leg.from + (leg.to - leg.from) * smooth(part);
    const says = leg.says[Math.min(leg.says.length - 1, Math.floor(part * leg.says.length))] ?? (part > 0.55 ? leg.lead : undefined) ?? "";
    return { y, act: leg.act, says };
  };
  return {
    at,
    end: RUNNING_TIME,
    acts: acts.map(({ id, start }) => ({ id, start })),
    /** The second in which the camera passes a place: whoever has scrolled on goes on from there. */
    timeOf(y) {
      let low = legs[0].start;
      let high = RUNNING_TIME;
      for (let i = 0; i < 26; i += 1) {
        const mid = (low + high) / 2;
        if (at(mid).y < y) low = mid;
        else high = mid;
      }
      return high;
    },
  };
}

/** Things that happen by themselves while the film runs: [second, what]. They are the visitor's own buttons. */
export function cues() {
  const press = (selector) => () => document.querySelector(selector)?.click();
  const reels = ACTS.find((act) => act.id === "reels").start;
  return [
    [ACTS[0].start + 7, press("button.optic")],
    [ACTS[0].start + 13.5, press("button.optic")],
    ...[4.5, 7, 9.5, 12, 14.5].map((s) => [reels + s, press(".reels__key:last-child")]),
  ];
}
