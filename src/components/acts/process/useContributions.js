import { useEffect, useMemo, useState } from "react";
import snapshot from "../../../config/githubContribSnapshot.json";
import { githubUsername } from "../../../config/portfolioData";

const DAY = 864e5;
const FIRST_YEAR = 2024;
const utc = (iso) => Date.parse(`${iso}T00:00:00Z`);

/** Days in order, up to today, each with its place on the tape: week along it, weekday across it (Monday first). */
function read(data) {
  const today = new Date().toLocaleDateString("en-CA");
  const days = (data?.contributions ?? [])
    .filter(({ date }) => date >= `${FIRST_YEAR}-01-01` && date <= today)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!days.length) return [];
  const weekday = (time) => (new Date(time).getUTCDay() + 6) % 7;
  const start = utc(days[0].date) - weekday(utc(days[0].date)) * DAY;
  return days.map(({ date, count, level }) => {
    const n = Math.round((utc(date) - start) / DAY);
    return { date, count, level, week: Math.floor(n / 7), row: n % 7 };
  });
}

/** The record that ships with the site, replaced by today's when `near` turns true and GitHub answers. */
export function useContributions(near) {
  const [days, setDays] = useState(() => read(snapshot));

  useEffect(() => {
    if (!near) return undefined;
    const stop = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubUsername}`, { signal: stop.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        const fresh = read(live);
        setDays((old) => (fresh.length >= old.length ? fresh : old));
      })
      .catch(() => {}); // the snapshot is still true, only older
    return () => stop.abort();
  }, [near]);

  return useMemo(() => {
    const punched = days.filter((d) => d.count > 0);
    const years = [...new Set(days.map((d) => d.date.slice(0, 4)))].map((year) => {
      const own = days.filter((d) => d.date.startsWith(year));
      return { year, from: own[0].week, to: own.at(-1).week, total: own.reduce((sum, d) => sum + d.count, 0) };
    });
    return {
      days,
      punched,
      years,
      total: years.reduce((sum, y) => sum + y.total, 0),
      busiest: punched.reduce((best, d) => (d.count > best.count ? d : best), punched[0]),
      weeks: days.at(-1).week + 1,
    };
  }, [days]);
}
