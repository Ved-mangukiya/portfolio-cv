import { useEffect, useRef, useState } from "react";
import { useStage } from "../../../stage/StageContext";
import { playProjectorClick } from "../../../utils/feedbackEngine";
import { GreasePencil } from "../../stage/GreasePencil";
import { takeOff } from "../../viewer/flight";
import { LINES, nameOf } from "./works";
import "./parts.css";

/** The picture itself is the button. It says the whole title, because the wall label only shows the name. */
export function Open({ post, className = "", style, children, ...rest }) {
  const { lang, t, openPost } = useStage();
  const title = post.title[lang].replace(" — ", ", ");
  return (
    <button
      type="button"
      className={`scr-piece ${className}`}
      style={style}
      aria-label={t(`Open ${title}`, `${title} ખોલો`)}
      onClick={(e) => {
        playProjectorClick();
        takeOff(e.currentTarget, post.id);
        openPost(post.id);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

/** The wall label: name, one line, what kind of work it is, and its format. */
export function Label({ post, className = "", children, ...rest }) {
  const { lang } = useStage();
  return (
    <div className={`scr-label ${className}`} {...rest}>
      <h3 className="scr-label__name">{nameOf(post, lang)}</h3>
      <p className="scr-label__line">{LINES[post.id][lang]}</p>
      <p className="scr-label__kind">
        <span>{post.projectType[lang]}</span>
        <span>{post.badge[lang]}</span>
      </p>
      {children}
    </div>
  );
}

/** Ved's pencil note beside a piece, with the mark that ties it to the piece. */
export function Note({ post, shape = "arrow", seed = 1, className = "", style, children }) {
  const { lang } = useStage();
  return (
    <p className={`scr-note scr-note--${shape} ${className}`} style={style}>
      <span className="scr-note__text">{post.marginNote[lang]}</span>
      <GreasePencil shape={shape} seed={seed} delay={0.35} className="scr-note__mark" />
      {children}
    </p>
  );
}

/**
 * What the torch finds around a piece once the lights are out: crop marks on its true corners, the size of the file,
 * and how large this screen is showing it. Sits in a positioned parent of exactly the picture's size.
 */
export function Marks({ post, note, size = post.size }) {
  const { lamp } = useStage();
  const box = useRef(null);
  const [shown, setShown] = useState(0);
  const dark = lamp === "beam";
  useEffect(() => {
    if (!dark || !box.current) return undefined;
    const ro = new ResizeObserver(([entry]) => setShown(Math.round((entry.contentRect.width / size[0]) * 100)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [dark, size[0]]);
  if (!dark) return null;
  return (
    <span ref={box} className="scr-marks" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <span className="scr-marks__note">
        {size.join(" × ")} px{shown > 0 && `, ${shown}%`}
        {note && `, ${note}`}
      </span>
    </span>
  );
}
