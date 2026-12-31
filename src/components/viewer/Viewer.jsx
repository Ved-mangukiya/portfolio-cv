import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { asset } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { playModalClose, playModalOpen, playPaperSlide, playProjectorClick, playTap } from "../../utils/feedbackEngine";
import { ActionIcon } from "../icons/TechIcons";
import { Plate, smallOf } from "../Plate";
import CaseNotes from "./CaseNotes";
import FrameworkNotes from "./FrameworkNotes";
import FrameworkOverlay from "./FrameworkOverlay";
import { arrive, canFly, expecting, moveIn, moveOut } from "./flight";
import LayerBar from "./LayerBar";
import { leaf, passBy } from "./passing";
import Sheet from "./Sheet";
import { splitTitle } from "./title";
import { useSize } from "./useSize";
import Zoom from "./Zoom";
import "./Viewer.css";

const OPEN = [
  { opacity: 0, transform: "scale(1.02)" },
  { opacity: 1, transform: "none" },
];
/** Behind a picture that is flying in, the dark only has to come down over the wall, from as dark as it is already. */
const darken = (from) => [{ opacity: from }, { opacity: 1 }];

/**
 * One design on a light box, with its case study, its framework and a way to look closer.
 *
 *   ids   the order to step through: whatever the visitor was looking at
 */
export default function Viewer({ posts, ids, id, onChange, onClose }) {
  const { lang, t, tier } = useStage();
  const sheet = useRef(null);
  const stage = useRef(null);
  const gate = useRef(null);
  const way = useRef(null);
  const swipe = useRef(null);
  const showing = useRef(id);
  const [flown] = useState(() => expecting(id));
  const enter = useMemo(() => (flown ? darken(flown.dark) : OPEN), [flown]);
  const [width, height] = useSize(stage);
  const [seen, setSeen] = useState(id);
  const [page, setPage] = useState(0);
  const [xray, setXray] = useState(false);
  const [layer, setLayer] = useState("primary");
  const [step, setStep] = useState(null);
  const [zoom, setZoom] = useState(false);
  if (seen !== id) {
    setSeen(id);
    setPage(0);
    setStep(null);
  }

  const post = posts.find((p) => p.id === id);
  const order = ids?.length ? ids : posts.map((p) => p.id);
  const at = Math.max(0, order.indexOf(id));
  const pages = post.gallery?.length > 1 ? post.gallery : null;
  const sheetOf = pages?.[page];
  const cover = !sheetOf || sheetOf.image === post.image;
  const coverAt = pages ? Math.max(0, pages.findIndex((g) => g.image === post.image)) : 0;
  const size = sheetOf?.size || post.size;
  const ratio = size[0] / size[1];
  const drawn = Math.floor(Math.min(width, height * ratio, size[0] * 1.15));
  const unit = drawn ? size[0] / drawn : 1;
  const [name, kind] = splitTitle(post.title[lang]);

  useLayoutEffect(() => {
    showing.current = id;
  }, [id]);

  // The picture that was clicked is still in the air. It lands as soon as its place here has a size.
  useLayoutEffect(() => {
    if (drawn) moveIn({ id, art: gate.current, dialog: sheet.current.node });
  }, [drawn > 0]);
  useEffect(() => {
    if (!flown) playModalOpen();
  }, []);
  // However the viewer is closed (the button, Esc, Back), the picture goes back to where it hangs.
  useLayoutEffect(() => {
    const [dialog, art] = [sheet.current.node, gate.current];
    return () => moveOut({ id: showing.current, art, dialog });
  }, []);

  /** The next one comes from the side it lies on, and this one leaves to the other. */
  const go = (by) => {
    if (order.length < 2) return;
    arrive(false);
    playProjectorClick();
    if (!tier.reduceMotion) way.current = passBy(gate.current, by);
    onChange(order[(at + by + order.length) % order.length]);
  };
  useLayoutEffect(() => {
    sheet.current.node.scrollTop = 0;
    way.current?.(gate.current, sheet.current.node.querySelector(".viewer__panel"));
    way.current = null;
  }, [id]);

  // The neighbours are fetched once this one has settled, so the next slide is already in the tray.
  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    const later = setTimeout(() => {
      for (const by of [1, -1]) {
        const near = posts.find((p) => p.id === order[(at + by + order.length) % order.length]);
        if (near) new Image().src = asset(near.image);
      }
    }, 500);
    return () => clearTimeout(later);
  }, [id]);

  const turn = (to) => {
    arrive(false);
    playPaperSlide();
    if (!tier.reduceMotion && to !== page) way.current = leaf(gate.current, to > page ? 1 : -1);
    setPage(to);
  };
  useLayoutEffect(() => {
    way.current?.(gate.current);
    way.current = null;
  }, [page]);
  const toggle = () => {
    playPaperSlide();
    setXray((on) => !on);
    setStep(null);
  };
  const show = (next) => {
    playTap();
    setLayer(next);
  };
  const point = (n, bring) => {
    setStep(n);
    // On a phone the list is below the artwork, so the point may be off the screen.
    const art = gate.current.getBoundingClientRect();
    if (bring && art.top < 0) {
      const { y } = post.framework.eyeFlow.find((s) => s.step === n);
      const from = art.top + (art.height * y) / 100;
      if (from < 80) sheet.current.node.scrollBy({ top: from - 170, behavior: tier.reduceMotion ? "instant" : "smooth" });
    }
  };
  const close = () => {
    if (!canFly()) playModalClose();
    sheet.current.close();
  };
  const onKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();
    const act = { arrowright: () => go(1), arrowleft: () => go(-1), x: toggle, z: () => setZoom(true) }[key];
    if (!act) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat || key.startsWith("arrow")) act();
  };
  /** A swipe turns the pages first, then goes on to the next design. */
  const onSwipe = (e) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from || e.pointerType === "mouse") return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) < 46 || Math.abs(dx) < Math.abs(e.clientY - from.y) * 1.4) return;
    const by = dx < 0 ? 1 : -1;
    if (pages?.[page + by]) turn(page + by);
    else go(by);
  };

  return (
    <Sheet ref={sheet} className="viewer" labelledBy="viewer-title" enter={enter} exit={canFly() ? null : undefined} time={flown ? 560 : 300} onClose={onClose} onKey={onKey}>
      <div className="viewer__bar">
        <button type="button" onClick={() => go(-1)} disabled={order.length < 2} aria-label={t("Previous design", "પાછલી ડિઝાઇન")}>
          <ActionIcon name="chevronLeft" size={22} />
        </button>
        <span className="tabular" aria-live="polite">
          {t(`${at + 1} of ${order.length}`, `${order.length} માંથી ${at + 1}`)}
        </span>
        <button type="button" onClick={() => go(1)} disabled={order.length < 2} aria-label={t("Next design", "આગલી ડિઝાઇન")}>
          <ActionIcon name="chevronRight" size={22} />
        </button>
        <button type="button" className="viewer__close" onClick={close}>
          {t("Close", "બંધ કરો")}
          <ActionIcon name="x" size={18} />
        </button>
      </div>

      <div ref={stage} className="viewer__stage" style={{ "--ratio": ratio }} onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })} onPointerUp={onSwipe} onClick={(e) => e.target === e.currentTarget && e.detail < 2 && !tier.isTouch && close()}>
        <button ref={gate} type="button" className="viewer__art" style={{ width: drawn, height: Math.round(drawn / ratio), backgroundColor: post.tone, backgroundImage: `url("${smallOf(post, sheetOf)}")` }} onClick={(e) => e.detail < 2 && setZoom(true)} aria-label={t(`Zoom into ${name}`, `${name} ઝૂમ કરો`)}>
          {/* The small file is there at once, behind. Small print deserves the large one, whatever size it is drawn at. */}
          {drawn > 0 && <Plate key={sheetOf?.image || post.image} post={post} page={sheetOf} eager sizes={`${size[0]}px`} style={{ backgroundColor: "transparent" }} />}
          <FrameworkOverlay on={xray && cover} post={post} size={size} unit={unit} layer={layer} step={step} />
        </button>
      </div>

      <div className="viewer__dock">
        {pages && (
          <div className="viewer__pages" role="group" aria-label={t("Pages", "પેજ")}>
            {pages.map((g, i) => (
              <button key={g.image + i} type="button" aria-pressed={i === page} aria-label={g.label} title={g.label} onClick={() => turn(i)} style={{ aspectRatio: `${g.size[0]} / ${g.size[1]}` }}>
                <Plate post={post} page={g} sizes="60px" alt="" />
              </button>
            ))}
          </div>
        )}
        <div className="viewer__tools">
          <button type="button" className="viewer__xray" aria-pressed={xray} onClick={toggle}>
            {t("Framework X-Ray", "ફ્રેમવર્ક X-Ray")}
            <kbd aria-hidden="true">X</kbd>
          </button>
          {xray && <LayerBar layer={layer} onLayer={show} onOff={toggle} disabled={!cover} />}
          <button type="button" className="viewer__zoom" onClick={() => setZoom(true)}>
            {t("Zoom", "ઝૂમ")}
            <kbd aria-hidden="true">Z</kbd>
          </button>
        </div>
      </div>

      <div className="viewer__panel" key={id}>
        <h2 id="viewer-title">
          <span className="viewer__name">{name}</span>
          {kind && <span className="viewer__what">{kind}</span>}
        </h2>
        <p className="viewer__kind">
          <b>{post.projectType[lang]}</b>
          {post.badge && <span>{post.badge[lang]}</span>}
        </p>
        {xray && !cover && (
          <p className="viewer__only">
            {t("The framework was drawn for the main board, not for this page.", "ફ્રેમવર્ક મેઇન બોર્ડ માટે દોર્યું છે, આ પેજ માટે નહીં.")}{" "}
            <button type="button" className="link" onClick={() => turn(coverAt)}>
              {t("Show it there", "ત્યાં બતાવો")}
            </button>
          </p>
        )}
        {xray && cover ? (
          <FrameworkNotes framework={post.framework} notesIn={post.notesIn} size={size} layer={layer} lang={lang} t={t} step={step} onStep={point} />
        ) : (
          <>
            <p className="viewer__summary">{post.summary[lang]}</p>
            {(sheetOf?.master || (!sheetOf && post.master)) && (
              <a className="link viewer__png" href={asset(sheetOf?.master || post.master)} target="_blank" rel="noopener">
                {t("Full-res PNG", "ફુલ સાઇઝ PNG")}
                <ActionIcon name="arrow" size={16} />
              </a>
            )}
            <CaseNotes post={post} lang={lang} t={t} />
          </>
        )}
      </div>

      {zoom && <Zoom post={post} page={cover ? null : sheetOf} name={name} xray={cover ? xray : null} layer={layer} onLayer={show} onXray={toggle} onClose={() => setZoom(false)} />}
    </Sheet>
  );
}
