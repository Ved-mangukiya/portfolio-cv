import { useEffect, useMemo, useRef, useState } from "react";
import { useStage } from "../../stage/StageContext";
import { playModalClose, playModalOpen, playSwitch, playTap } from "../../utils/feedbackEngine";
import { CurtainStage } from "../stage/CurtainStage";
import { PushPin } from "../stage/DeskBits";
import { GreasePencil } from "../stage/GreasePencil";
import { find, readFilter, sentence } from "../vault/filters";
import Rail from "../vault/Rail";
import Table from "../vault/Table";
import Sheet from "../viewer/Sheet";
import "./DesignVaultModal.css";

// The velvet does the entrance: the table waits unseen until the cloth has closed over the page.
const UNSEEN = [{ opacity: 0 }, { opacity: 0 }];
const LEAVE = [{ opacity: 1 }, { opacity: 0 }];

/**
 * All fifty designs on a light table.
 *
 *   initialFilter        "all" | "flagship" | "vault" | "client" | a discipline | "print" | "identity" | "digital" | "posters"
 *   onSelectPost(id, ids)   ids is the order on the table right now, for stepping through in the viewer
 */
export default function DesignVaultModal({ initialFilter = "all", posts = [], onClose, onSelectPost }) {
  const { lang, t, tier } = useStage();
  const [filter, setFilter] = useState(() => readFilter(initialFilter));
  const [query, setQuery] = useState("");
  const [view, setView] = useState("sheet");
  const [lit, setLit] = useState(false);
  const [untouched, setUntouched] = useState(true);
  const sheet = useRef(null);
  const pane = useRef(null);
  const table = useRef(null);
  const search = useRef(null);

  const shown = useMemo(() => find(posts, filter, query), [posts, filter, query]);
  const [before, circled, after] = sentence(shown, filter, query, lang);

  // The curtain has its own sound. Without motion there is no curtain.
  useEffect(() => {
    if (tier.reduceMotion) playModalOpen();
  }, []);

  const change = (next) => {
    playTap();
    setUntouched(false);
    table.current.remember("top");
    setFilter(next);
  };
  const type = (next) => {
    setUntouched(false);
    table.current.remember("top");
    setQuery(next);
  };
  const look = (next) => {
    if (next === view) return;
    playSwitch();
    table.current.remember("stay");
    setView(next);
  };
  const close = () => {
    playModalClose();
    sheet.current.close();
  };

  return (
    <>
      <CurtainStage mode="vault" isOpen={lit} onComplete={() => setLit(true)} />
      <Sheet
        ref={sheet}
        className="vault"
        data-lit={lit || undefined}
        labelledBy="vault-title"
        enter={UNSEEN}
        exit={LEAVE}
        onClose={onClose}
        onKey={(e) => {
          if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            e.stopPropagation();
            search.current.focus();
            search.current.select();
          }
        }}
      >
        <Rail t={t} lang={lang} posts={posts} filter={filter} onFilter={change} query={query} onQuery={type} onFound={() => table.current.first()?.focus()} searchRef={search} view={view} onView={look} onClose={close} />
        <div ref={pane} className="vault__pane" data-view={view}>
          <div className="vault__ground">
            <p className="vault__say" role="status">
              {shown.length ? (
                <>
                  {before}{" "}
                  {circled && (
                    <span className="vault__circled">
                      {circled}
                      <GreasePencil key={circled} shape="circle" seed={7} delay={untouched ? 1.05 : 0.1} className="vault__circle" />
                    </span>
                  )}{" "}
                  {after}
                </>
              ) : (
                t(`Nothing here matches “${query.trim()}”.`, `“${query.trim()}” જેવું કંઈ નથી.`)
              )}
            </p>
            {!shown.length && (
              <div className="vault__none">
                <button type="button" className="btn btn--solid" onClick={() => (type(""), search.current.focus())}>
                  {t("Clear the search", "સર્ચ સાફ કરો")}
                </button>
                {view === "board" ? <PushPin /> : <i className="film" aria-hidden="true" />}
              </div>
            )}
            <Table ref={table} shown={shown} view={view} lang={lang} t={t} tier={tier} scroller={pane} onOpen={(id) => onSelectPost(id, shown.map((p) => p.id))} />
          </div>
        </div>
      </Sheet>
    </>
  );
}
