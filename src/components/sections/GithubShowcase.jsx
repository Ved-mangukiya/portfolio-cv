import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import githubContribSnapshot from "../../config/githubContribSnapshot.json";
import { githubRepoCount, githubRepos, githubUsername, links } from "../../config/portfolioData";
import { t } from "../../i18n";
import { ActionIcon } from "../icons/TechIcons";
import { LiquidGlassSurface } from "../glass/LiquidGlassSurface";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatTip(count, dateStr) {
  if (!dateStr) return "";
  const dt = new Date(`${dateStr}T00:00:00Z`);
  const label = dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${count} contribution${count === 1 ? "" : "s"} on ${label}`;
}

export function GithubShowcase({ lang }) {
  const [contribData, setContribData] = useState(githubContribSnapshot);
  const [animated, setAnimated] = useState(false);
  const [displayTotal, setDisplayTotal] = useState(0);
  const [tipText, setTipText] = useState("");
  const cardRef = useRef(null);
  const graphWrapRef = useRef(null);

  // Silent background refresh from GitHub contributions API
  useEffect(() => {
    let active = true;
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubUsername}?y=last`)
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (active && live?.contributions?.length) {
          setContribData(live);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const { weeks, months, total, peak } = useMemo(() => {
    const days = contribData?.contributions || [];
    if (!days.length) return { weeks: [], months: [], total: 0, peak: null };

    const totalCount =
      contribData?.total?.lastYear ?? days.reduce((sum, day) => sum + (day.count || 0), 0);
    const firstDate = new Date(`${days[0].date}T00:00:00Z`);
    const leadPad = firstDate.getUTCDay();
    const padded = [...Array(leadPad).fill(null), ...days];
    const cols = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }

    let best = { count: -1, date: "" };
    let lastMonth = -1;
    const monthLabels = cols.map((week) => {
      const firstReal = week.find(Boolean);
      if (!firstReal) return "";
      const m = new Date(`${firstReal.date}T00:00:00Z`).getUTCMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        return MONTH_NAMES[m];
      }
      return "";
    });

    days.forEach((day) => {
      if (day.count > best.count) best = day;
    });

    return {
      weeks: cols,
      months: monthLabels,
      total: totalCount,
      peak: best.date ? best : null,
    };
  }, [contribData]);

  useEffect(() => {
    if (peak && !tipText) {
      setTipText(`Tap or hover any day · Peak: ${formatTip(peak.count, peak.date)}`);
    }
  }, [peak, tipText]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setAnimated(true);
      setDisplayTotal(total);
      return undefined;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          setAnimated(true);
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [total]);

  useEffect(() => {
    if (!animated) return undefined;
    let frame = 0;
    const start = performance.now();
    const duration = 1100;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayTotal(Math.round(eased * total));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animated, total]);

  useEffect(() => {
    const wrap = graphWrapRef.current;
    if (wrap && wrap.scrollWidth > wrap.clientWidth) {
      requestAnimationFrame(() => {
        wrap.scrollLeft = wrap.scrollWidth;
      });
    }
  }, [weeks.length]);

  return (
    <div className="gh-showcase" id="github-showcase">
      <div ref={cardRef}>
        <LiquidGlassSurface
          variant="card"
          radius={22}
          className={`gh-card glass-surface ${animated ? "is-animated" : ""}`}
        >
          <span className="card-reg-marks" aria-hidden="true" />
          <div className="gh-card__head">
            <div className="gh-card__titleblock">
              <div className="gh-card__eyebrow-row">
                <span className="mono gh-card__kicker">{t("projects.gh.eyebrow", lang)}</span>
                <span className="plate-tag mono">PLATE 03 · GIT TELEMETRY</span>
              </div>
              <h3>{t("projects.gh.title", lang)}</h3>
            </div>
            <div className="gh-card__stats">
              <div className="gh-stat">
                <strong id="gh-total-count">{animated ? displayTotal : total}</strong>
                <span>contributions · 12 mo</span>
              </div>
              <div className="gh-stat">
                <strong id="gh-repo-count">{githubRepoCount}</strong>
                <span>public repos</span>
              </div>
              <a
                className="btn btn--ghost btn--sm"
                href={links.github}
                target="_blank"
                rel="noopener"
                data-cursor="GitHub"
              >
                <span>{t("projects.gh.viewProfile", lang)}</span>
                <ActionIcon name="arrow" size={14} />
              </a>
            </div>
          </div>

          <div className="gh-graph-wrap" ref={graphWrapRef}>
            <div className="gh-months" id="gh-months" aria-hidden="true">
              {months.map((label, idx) => (
                <span key={idx}>{label}</span>
              ))}
            </div>
            <div className="gh-graph" id="gh-graph" role="grid" aria-label="GitHub contribution heatmap">
              {weeks.map((week, colIdx) => (
                <div key={colIdx} className="gh-col" style={{ "--col": colIdx }}>
                  {week.map((day, rowIdx) =>
                    day ? (
                      <button
                        key={day.date}
                        type="button"
                        className="gh-day"
                        data-level={day.level}
                        data-date={day.date}
                        data-count={day.count}
                        aria-label={formatTip(day.count, day.date)}
                        onMouseEnter={() => setTipText(formatTip(day.count, day.date))}
                        onFocus={() => setTipText(formatTip(day.count, day.date))}
                        onClick={() => setTipText(formatTip(day.count, day.date))}
                      />
                    ) : (
                      <span key={`pad-${colIdx}-${rowIdx}`} className="gh-day gh-day--pad" aria-hidden="true" />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="gh-card__foot">
            <span className="gh-tooltip mono" id="gh-tooltip" role="status" aria-live="polite">
              {tipText}
            </span>
            {peak ? (
              <span className="gh-peak-pill mono">
                PEAK {peak.count} · {peak.date.slice(5)}
              </span>
            ) : null}
            <div className="gh-legend" aria-hidden="true">
              <span>{t("projects.gh.less", lang)}</span>
              <i className="gh-day" data-level="0" />
              <i className="gh-day" data-level="1" />
              <i className="gh-day" data-level="2" />
              <i className="gh-day" data-level="3" />
              <i className="gh-day" data-level="4" />
              <span>{t("projects.gh.more", lang)}</span>
            </div>
          </div>

          {/* 3-segment Animated Language Breakdown Bar (JavaScript · HTML · CSS) */}
          <div className="gh-langbar" aria-label="Primary repository languages">
            <div className="gh-langbar__track">
              <motion.span
                className="gh-langbar__seg"
                style={{ width: "62%", background: "#f1e05a" }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.span
                className="gh-langbar__seg"
                style={{ width: "26%", background: "#e34c26" }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.span
                className="gh-langbar__seg"
                style={{ width: "12%", background: "#2563eb" }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="gh-langbar__legend mono">
              <span>
                <i style={{ background: "#f1e05a" }} />
                JavaScript 62%
              </span>
              <span>
                <i style={{ background: "#e34c26" }} />
                HTML 26%
              </span>
              <span>
                <i style={{ background: "#2563eb" }} />
                CSS 12%
              </span>
            </div>
          </div>
        </LiquidGlassSurface>
      </div>

      <div className="repo-grid" id="gh-repos">
        {githubRepos.map((repo, idx) => (
          <motion.div
            key={repo.name}
            initial={{ opacity: 0, x: idx % 2 === 0 ? -18 : 18, rotate: idx % 2 === 0 ? -1.4 : 1.4 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ type: "spring", stiffness: 210, damping: 24, delay: (idx % 3) * 0.05 }}
          >
            <LiquidGlassSurface as="article" variant="card" radius={20} className="repo-card glass-surface">
              <div className="repo-card__top">
                <span className="repo-card__name">{repo.name}</span>
                <span className="repo-card__lang" style={{ "--lang": repo.langColor }}>
                  <i />
                  {repo.language}
                </span>
              </div>
              <p className="repo-card__desc">{repo.description[lang] || repo.description.en}</p>
              <div className="repo-card__foot">
                <div className="repo-card__links">
                  <a href={repo.url} target="_blank" rel="noopener" data-cursor="Repo">
                    <span>{t("projects.gh.code", lang)}</span>
                    <ActionIcon name="arrow" size={13} />
                  </a>
                  {repo.live ? (
                    <a href={repo.live} target="_blank" rel="noopener" data-cursor="Live">
                      <span>{t("projects.gh.live", lang)}</span>
                      <ActionIcon name="external" size={13} />
                    </a>
                  ) : null}
                </div>
                {repo.tag ? (
                  <span className="repo-card__tag mono">{repo.tag[lang] || repo.tag.en}</span>
                ) : null}
              </div>
            </LiquidGlassSurface>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
