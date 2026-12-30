import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The windows lying on top of the page: vault, design, film, screens. The top one is in the address
 * bar, so Back closes it, a phone's back gesture works, and a single design can be sent as a link:
 *   #vault   #vault/client   #design/ignis-cinema-poster   #film/mk-advisor   #screens/2
 */
const KINDS = ["vault", "design", "film", "screens"];

const toHash = (sheet) => (sheet ? `#${sheet.kind}${sheet.id !== undefined && sheet.id !== "all" ? `/${sheet.id}` : ""}` : "");

const fromHash = () => {
  const [, kind, id] = location.hash.match(/^#([a-z]+)(?:\/([\w-]+))?$/) || [];
  if (!KINDS.includes(kind) || (kind !== "vault" && !id)) return [];
  return [{ kind, id: kind === "vault" ? id || "all" : id }];
};

export function useSheets() {
  const [sheets, setSheets] = useState(fromHash);
  const now = useRef(sheets);
  now.current = sheets;

  useEffect(() => {
    const onPop = (e) => setSheets(e.state?.sheets || fromHash());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  /** Lay a new sheet on top. */
  const open = useCallback((sheet) => {
    if (now.current.at(-1)?.kind === sheet.kind) return; // the second half of a double click
    const next = [...now.current, sheet];
    history.pushState({ sheets: next, pushed: true }, "", toHash(sheet));
    setSheets(next);
  }, []);

  /** Change what the top sheet shows, without adding a step to Back. */
  const turn = useCallback((id) => {
    const next = [...now.current.slice(0, -1), { ...now.current.at(-1), id }];
    history.replaceState({ sheets: next, pushed: history.state?.pushed }, "", toHash(next.at(-1)));
    setSheets(next);
  }, []);

  /** Take the top sheet off. Someone who arrived by link has no earlier step here: Back would leave the site. */
  const close = useCallback(() => {
    if (history.state?.pushed) {
      history.back();
      return;
    }
    const next = now.current.slice(0, -1);
    history.replaceState(next.length ? { sheets: next } : null, "", next.length ? toHash(next.at(-1)) : location.pathname + location.search);
    setSheets(next);
  }, []);

  return { sheets, open, turn, close };
}
