import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { asset } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { playLoupeFocus, playModalClose } from "../../utils/feedbackEngine";
import { ActionIcon } from "../icons/TechIcons";
import FrameworkOverlay from "./FrameworkOverlay";
import LayerBar from "./LayerBar";
import { panZoom } from "./panZoom";
import Sheet from "./Sheet";
import "./Zoom.css";

const mb = (bytes) => (bytes / 1048576).toFixed(1);

/** Fetches a large file and reports how much has really arrived. */
async function download(url, signal, onPart) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const parts = [];
  let got = 0;
  let told = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    if (performance.now() - told > 120) {
      told = performance.now();
      onPart(got, total);
    }
  }
  return new Blob(parts, { type: "image/png" });
}

/**
 * The full-resolution file on black.
 *
 *   page   an inner page of the piece, or null for the main board
 *   xray   true, false, or null where the framework does not apply
 */
export default function Zoom({ post, page, name, xray, layer, onLayer, onXray, onClose }) {
  const { lang, t, tier } = useStage();
  const master = page ? page.master : post.master;
  const preview = asset(page?.image || post.image);
  const small = page?.size || post.size;
  const sheet = useRef(null);
  const view = useRef(null);
  const paper = useRef(null);
  const motion = useRef(null);
  const percent = useRef(null);
  const here = useRef(null);
  const scale = useRef(1);
  const [full, setFull] = useState(null);
  const [status, setStatus] = useState(master ? { got: 0, total: 0 } : null);
  const [unit, setUnit] = useState(1);
  const [close, setClose] = useState(false);
  const size = full?.size || small;

  useLayoutEffect(() => {
    const m = panZoom(view.current, paper.current, {
      still: tier.reduceMotion,
      bars: [56, 60],
      onMove({ x, y, k, vw, vh, w, h }) {
        paper.current.style.setProperty("--u", 1 / k);
        percent.current.textContent = `${Math.round(k * 100)}%`;
        const box = [(-x / k / w) * 100, (-y / k / h) * 100, (vw / k / w) * 100, (vh / k / h) * 100];
        here.current?.setAttribute("d", `M${box[0]} ${box[1]}h${box[2]}v${box[3]}h${-box[2]}z`);
      },
      onSettle({ k, fit }) {
        if (Math.abs(k / scale.current - 1) > 0.02 && scale.current !== 1) playLoupeFocus();
        scale.current = k;
        setUnit(1 / k);
        setClose(k > fit * 1.3);
      },
    });
    m.size(...small, true);
    motion.current = m;
    return () => m.destroy();
  }, []);

  useEffect(() => {
    if (!master) return undefined;
    const stop = new AbortController();
    let url;
    download(asset(master), stop.signal, (got, total) => setStatus({ got, total }))
      .then(async (blob) => {
        url = URL.createObjectURL(blob);
        const img = new Image();
        img.src = url;
        await img.decode();
        if (stop.signal.aborted) return;
        setFull({ url, size: [img.naturalWidth, img.naturalHeight] });
        setStatus(null);
      })
      .catch(() => !stop.signal.aborted && setStatus("failed"));
    return () => {
      stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [master]);
  useLayoutEffect(() => {
    if (!full) return;
    const k = scale.current;
    scale.current = (k * small[0]) / full.size[0];
    motion.current.size(...full.size);
  }, [full]);

  const leave = () => {
    playModalClose();
    sheet.current.close();
  };
  const onKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const m = motion.current;
    const act = {
      "+": () => m.by(1.5),
      "=": () => m.by(1.5),
      "-": () => m.by(1 / 1.5),
      0: () => m.fit(),
      ArrowLeft: () => m.push(0.16, 0),
      ArrowRight: () => m.push(-0.16, 0),
      ArrowUp: () => m.push(0, 0.16),
      ArrowDown: () => m.push(0, -0.16),
      x: () => xray !== null && onXray(),
      z: leave,
    }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!act) return;
    e.preventDefault();
    e.stopPropagation();
    // The Z that opened this may still be held down.
    if (!e.repeat || !/^[xz]$/i.test(e.key)) act();
  };

  // Without a master nothing is loading and nothing larger exists.
  let file = t(`${small[0]} × ${small[1]} px, the largest file there is`, `${small[0]} × ${small[1]} px, આનાથી મોટી ફાઇલ નથી`);
  if (full) file = `${t("Full-res PNG", "ફુલ સાઇઝ PNG")}, ${full.size[0]} × ${full.size[1]} px`;
  else if (status === "failed") file = t(`The full-res PNG did not load. This is the ${small[0]} px preview.`, `ફુલ સાઇઝ PNG લોડ ન થઈ. આ ${small[0]} px નો પ્રિવ્યૂ છે.`);
  else if (status) file = status.total ? t(`Loading the full-res PNG, ${mb(status.got)} of ${mb(status.total)} MB`, `ફુલ સાઇઝ PNG લોડ થાય છે, ${mb(status.total)} માંથી ${mb(status.got)} MB`) : t("Loading the full-res PNG", "ફુલ સાઇઝ PNG લોડ થાય છે");

  return (
    <Sheet ref={sheet} className="zoom" labelledBy="zoom-title" time={200} onClose={onClose} onKey={onKey}>
      <div ref={view} className="zoom__view" data-close={close || undefined}>
        <div ref={paper} className="zoom__paper" style={{ width: size[0], height: size[1], backgroundColor: post.tone }}>
          <img src={preview} width={size[0]} height={size[1]} alt={page ? `${post.title[lang]}: ${page.label}` : post.title[lang]} draggable="false" />
          {full && <img src={full.url} width={size[0]} height={size[1]} alt="" draggable="false" />}
          {xray !== null && <FrameworkOverlay on={xray} post={post} size={size} unit={unit} layer={layer} live />}
        </div>
      </div>
      <div className="zoom__bar">
        <h2 id="zoom-title">{name}</h2>
        <p role="status">{file}</p>
        <button type="button" className="zoom__close" onClick={leave}>
          <span>{t("Close", "બંધ કરો")}</span>
          <ActionIcon name="x" size={20} />
        </button>
      </div>
      <div className="zoom__tools">
        {xray === false && (
          <button type="button" className="zoom__xray" onClick={onXray}>
            {t("Framework X-Ray", "ફ્રેમવર્ક X-Ray")}
          </button>
        )}
        {xray && <LayerBar layer={layer} onLayer={onLayer} onOff={onXray} />}
        <div className="zoom__scale" role="group" aria-label={t("Zoom", "ઝૂમ")}>
          <button type="button" onClick={() => motion.current.by(1 / 1.5)} aria-label={t("Zoom out", "નાનું કરો")}>
            −
          </button>
          <button type="button" onClick={() => motion.current.fit()} title={t("Back to the whole piece", "આખી ડિઝાઇન")}>
            <span ref={percent} className="tabular">
              100%
            </span>
          </button>
          <button type="button" onClick={() => motion.current.by(1.5)} aria-label={t("Zoom in", "મોટું કરો")}>
            +
          </button>
        </div>
      </div>
      <div className="zoom__map" data-on={close || undefined} style={{ aspectRatio: `${size[0]} / ${size[1]}` }} aria-hidden="true">
        <img src={page ? preview : asset(post.thumb)} alt="" width={size[0]} height={size[1]} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path ref={here} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </Sheet>
  );
}
