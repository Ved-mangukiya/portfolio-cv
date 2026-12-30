import { useEffect, useMemo, useRef } from "react";
import { ActionIcon } from "../icons/TechIcons";
import { DISCIPLINES, TIERS } from "./filters";
import "./Rail.css";

/** The metal edge of the table, with everything you can do to what lies on it. */
export default function Rail({ t, lang, posts, filter, onFilter, query, onQuery, onFound, searchRef, view, onView, onClose }) {
  const items = useMemo(() => {
    const tiers = TIERS.map((x) => ({ ...x, count: posts.filter(x.test).length }));
    const disciplines = Object.entries(DISCIPLINES)
      .map(([id, label]) => ({ id, label, count: posts.filter((p) => p.discipline === id).length }))
      .filter((d) => d.count)
      .sort((a, b) => b.count - a.count);
    return { tiers, disciplines };
  }, [posts]);

  // On a narrow screen the row scrolls sideways: whatever is switched on has to be in sight.
  const chips = useRef(null);
  useEffect(() => {
    const row = chips.current;
    const on = row.querySelector('[aria-pressed="true"]');
    if (!on) return;
    const left = on.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + on.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: left - 16 });
  }, [filter]);

  const chip = ({ id, label, count }, on, pick) => (
    <button key={id} type="button" className="rail__chip" aria-pressed={on} onClick={pick}>
      {label[lang]}{" "}
      <span className="rail__count">{count}</span>
    </button>
  );

  return (
    <header className="rail">
      <h2 id="vault-title" className="rail__title" tabIndex={-1} data-autofocus>
        {t("The vault", "વોલ્ટ")}
      </h2>
      <div className="rail__search">
        <label htmlFor="vault-search" className="sr-only">
          {t("Search the 50 designs", "50 ડિઝાઇનમાં શોધો")}
        </label>
        <input
          ref={searchRef}
          id="vault-search"
          type="search"
          value={query}
          autoComplete="off"
          spellCheck="false"
          enterKeyHint="search"
          placeholder={t("Search title, font or tool", "નામ, ફોન્ટ કે ટૂલ શોધો")}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && query) {
              e.preventDefault();
              onQuery("");
            } else if (e.key === "Enter" || e.key === "ArrowDown") {
              e.preventDefault();
              onFound();
            }
            // "/" and the arrow keys are letters and a cursor here, not shortcuts.
            if (e.key !== "Escape" && !e.metaKey && !e.ctrlKey) e.stopPropagation();
          }}
        />
        {!query && <kbd aria-hidden="true">/</kbd>}
        {query && (
          <button type="button" className="rail__clear" onClick={() => (onQuery(""), searchRef.current.focus())} aria-label={t("Clear the search", "સર્ચ સાફ કરો")}>
            <ActionIcon name="x" size={16} />
          </button>
        )}
      </div>
      <div className="rail__views" role="group" aria-label={t("View", "વ્યૂ")}>
        <button type="button" aria-pressed={view === "sheet"} onClick={() => onView("sheet")}>
          <span className="rail__long">{t("Contact sheet", "કોન્ટેક્ટ શીટ")}</span>
          <span className="rail__short">{t("Film", "ફિલ્મ")}</span>
        </button>
        <button type="button" aria-pressed={view === "board"} onClick={() => onView("board")}>
          <span className="rail__long">{t("Pinboard", "પિનબોર્ડ")}</span>
          <span className="rail__short">{t("Wall", "દીવાલ")}</span>
        </button>
      </div>
      <button type="button" className="rail__close" onClick={onClose}>
        <span>{t("Close", "બંધ કરો")}</span>
        <ActionIcon name="x" size={20} />
      </button>
      <div ref={chips} className="rail__chips" role="group" aria-label={t("Filter", "ફિલ્ટર")}>
        {items.tiers.map((x) => chip(x, !filter.disciplines.length && filter.tier === x.id, () => onFilter({ tier: x.id, disciplines: [] })))}
        <i aria-hidden="true" />
        {items.disciplines.map((x) => {
          const on = filter.disciplines.includes(x.id);
          const only = on && filter.disciplines.length === 1;
          return chip(x, on, () => onFilter({ tier: "all", disciplines: only ? [] : [x.id] }));
        })}
      </div>
    </header>
  );
}
