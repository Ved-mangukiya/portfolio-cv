/**
 * One component on its own, inside the real tokens, base styles and StageContext.
 *
 *   /tools/qa/preview.html?c=acts/ActTwo                      src/components/acts/ActTwo.jsx
 *   …&x=GreasePencil        a named export (default: the default export, else the first one)
 *   …&props={"open":true}   props as JSON. A string "fn:name" becomes a function that logs its call.
 *   …&lang=gu &lamp=beam|full|auto &gpu=software &pad=1 (spacer above and below, to test scrolling in)
 *   …&bg=paper|dark         ground for loose parts that are not a whole act
 */
import { Component, StrictMode, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/styles/tokens.css";
import "../../src/styles/base.css";
import "../../src/styles/print.css";
import { useReveals } from "../../src/hooks/useReveals";
import { StageContext } from "../../src/stage/StageContext";

const q = new URLSearchParams(location.search);
const calls = (window.__calls = []);
const log = (name) => (...args) => {
  calls.push([name, ...args.map((a) => (a && typeof a === "object" && !Array.isArray(a) ? "[object]" : a))]);
  console.info(`[stage] ${name}(${args.map((a) => (typeof a === "object" ? "…" : JSON.stringify(a))).join(", ")})`);
};

class Guard extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return <pre style={{ color: "#e0725f", padding: 24, font: "14px/1.5 monospace", whiteSpace: "pre-wrap" }}>{String(this.state.error?.stack || this.state.error)}</pre>;
  }
}

function Stage({ children }) {
  const lang = q.get("lang") === "gu" ? "gu" : "en";
  const [lamp, setLamp] = useState(q.get("lamp") || "auto");
  const stage = useMemo(
    () => ({
      lang,
      t: (en, gu) => (lang === "gu" ? gu : en),
      lamp,
      toggleLamp: () => setLamp((l) => (l === "full" ? "beam" : "full")),
      tier: {
        isTouch: !matchMedia("(hover: hover) and (pointer: fine)").matches,
        isMobile: innerWidth < 768,
        reduceMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
        gpu: q.get("gpu") || "hardware",
      },
      dayCount: Math.floor((Date.now() - new Date(2026, 11, 16)) / 864e5) + 1,
      ...Object.fromEntries(["openPost", "openVault", "openReel", "openDemo", "openScreens", "copyEmail", "print", "goTo"].map((n) => [n, log(n)])),
    }),
    [lang, lamp]
  );
  useReveals();
  return <StageContext.Provider value={stage}>{children}</StageContext.Provider>;
}

const revive = (v) => {
  if (typeof v === "string" && v.startsWith("fn:")) return log(v.slice(3));
  if (Array.isArray(v)) return v.map(revive);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, revive(x)]));
  return v;
};

const spacer = { height: "100vh", background: "repeating-linear-gradient(0deg, #1b1a18 0 1px, #161513 1px 80px)" };
const root = createRoot(document.getElementById("root"));
const path = `/src/components/${q.get("c")}.jsx`;

// Asked for by address rather than from a fixed list, so files made after the server started are found too.
let mod;
try {
  mod = await import(/* @vite-ignore */ path);
} catch (error) {
  console.error(`Could not load ${path}: ${error.message}`);
  root.render(<pre style={{ color: "#e0725f", padding: 24, whiteSpace: "pre-wrap" }}>{`Could not load ${path}\n\n${error.message}`}</pre>);
}

if (mod) {
  const View = q.get("x") ? mod[q.get("x")] : mod.default || Object.values(mod).find((v) => typeof v === "function");
  const props = revive(JSON.parse(q.get("props") || "{}"));
  const bg = q.get("bg");
  const view = bg ? (
    <div data-tone={bg} style={{ "--bg": bg === "dark" ? "var(--charcoal)" : "var(--linen)", background: "var(--bg)", minHeight: "100vh", display: "grid", placeItems: "center", padding: 40 }}>
      <View {...props} />
    </div>
  ) : (
    <View {...props} />
  );
  root.render(
    <StrictMode>
      <Guard>
        <Stage>
          {q.has("pad") && <div style={spacer} />}
          {view}
          {q.has("pad") && <div style={spacer} />}
        </Stage>
      </Guard>
    </StrictMode>
  );
}
