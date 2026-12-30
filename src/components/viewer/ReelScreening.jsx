import { useEffect, useRef, useState } from "react";
import { asset, driveEmbed, driveView, links, videos } from "../../config/portfolioData";
import { useStage } from "../../stage/StageContext";
import { playModalClose, playReelSpin, playVideoStart } from "../../utils/feedbackEngine";
import { ActionIcon } from "../icons/TechIcons";
import Seats from "./Seats";
import Sheet from "./Sheet";
import { splitTitle } from "./title";
import { useSize } from "./useSize";
import "./ReelScreening.css";

/** Drive's player does not get narrower than about 320px: it runs off the side instead. */
const PLAYER = 340;

/** A Drive player with the film's own still in front of it until Drive answers. */
function DriveFilm({ video, lang, t }) {
  const still = useRef(null);
  const [state, setState] = useState("waiting");
  const [width] = useSize(still);
  // On a low screen an upright film is narrower than that. There the player is laid out larger and drawn smaller.
  const k = width && width < PLAYER ? width / PLAYER : 1;
  useEffect(() => {
    const id = setTimeout(() => setState((s) => (s === "waiting" ? "slow" : s)), 7000);
    return () => clearTimeout(id);
  }, []);
  return (
    <>
      <img ref={still} src={asset(video.poster)} width="720" height="1080" alt="" decoding="async" />
      <p role="status" className="screening__wait">
        {state === "waiting" && t("Loading from Google Drive", "Google Drive માંથી લોડ થાય છે")}
        {state === "slow" && t("Drive is slow today. You can also open the film there.", "Drive ધીમું છે. ફિલ્મ સીધી Drive માં પણ ખોલી શકો.")}
      </p>
      <iframe
        data-ready={state === "ready" || undefined}
        src={driveEmbed(video.driveId)}
        title={video.title[lang]}
        allow="autoplay; fullscreen; encrypted-media"
        style={k < 1 ? { width: `${100 / k}%`, height: `${100 / k}%`, transform: `scale(${k})` } : undefined}
        onLoad={() => setState("ready")}
      />
    </>
  );
}

/**
 * The lights go down and one film plays: one of the six edits.
 */
export default function ReelScreening({ id, onChange, onClose }) {
  const { lang, t, tier } = useStage();
  const sheet = useRef(null);
  const at = Math.max(
    0,
    videos.findIndex((v) => v.id === id),
  );
  const video = videos[at];
  useEffect(() => playVideoStart(), []);

  const go = (by) => {
    playReelSpin();
    onChange?.(videos[(at + by + videos.length) % videos.length].id);
  };
  const close = () => {
    playModalClose();
    sheet.current.close();
  };
  const [name, kind] = splitTitle(video.title[lang]);

  return (
    <Sheet
      ref={sheet}
      className="screening"
      labelledBy="screening-title"
      time={420}
      onClose={onClose}
      onKey={(e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        e.stopPropagation();
        go(by);
      }}
    >
      <Seats />
      <button type="button" className="screening__close" onClick={close}>
        {t("Close", "બંધ કરો")}
        <ActionIcon name="x" size={18} />
      </button>
      <div className="screening__house" onClick={(e) => e.target === e.currentTarget && !tier.isTouch && close()}>
        <div key={id} className="screening__screen">
          <DriveFilm video={video} lang={lang} t={t} />
          <i className="screening__mask" aria-hidden="true" />
          <i className="screening__mask" aria-hidden="true" />
        </div>
      </div>
      <div className="screening__aisle">
        <h2 id="screening-title">
          {name}
          {kind && <span>{kind}</span>}
        </h2>
        <p>
          {video.client !== name && <span>{video.client}</span>}
          <span className="tabular">
            {video.duration}, {video.fps} fps
          </span>
        </p>
        <div className="screening__steps">
          <button type="button" onClick={() => go(-1)} aria-label={t("Previous film", "પાછલી ફિલ્મ")}>
            <ActionIcon name="chevronLeft" size={22} />
          </button>
          <a className="link" href={driveView(video.driveId)} target="_blank" rel="noopener">
            {t("Open in Drive", "Drive માં ખોલો")}
            <ActionIcon name="arrow" size={16} />
          </a>
          <button type="button" onClick={() => go(1)} aria-label={t("Next film", "આગલી ફિલ્મ")}>
            <ActionIcon name="chevronRight" size={22} />
          </button>
        </div>
      </div>
    </Sheet>
  );
}
