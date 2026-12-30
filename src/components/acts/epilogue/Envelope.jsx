import { useRef, useState } from "react";
import { profile } from "../../../config/portfolioData";
import { useStage } from "../../../stage/StageContext";
import { playPaperSlide, playTap } from "../../../utils/feedbackEngine";
import inside from "./surfaces/inside.webp";
import pocket from "./surfaces/pocket.webp";
import flap from "./surfaces/flap.webp";
import flapInside from "./surfaces/flap-inside.webp";
import flapShadow from "./surfaces/flap-shadow.webp";
import paper from "./surfaces/card-back.webp";
import seal from "./surfaces/seal.webp";
import sealFlap from "./surfaces/seal-flap.webp";
import sealPocket from "./surfaces/seal-pocket.webp";
import shadow from "./surfaces/shadow.webp";

const Surface = ({ src, w, h, className }) => (
  <img src={src} width={w} height={h} className={className} alt="" loading="lazy" decoding="async" draggable="false" />
);

/**
 * A linen envelope, 112 × 81 mm. Wax breaks once: after the first opening the seal stays in two pieces,
 * half on the flap and half on the pocket.
 */
export function Envelope({ open, onToggle }) {
  const { t, copyEmail, print, tier } = useStage();
  const [broken, setBroken] = useState(false);
  const [copied, setCopied] = useState(false);
  const later = useRef([]);

  const copy = async () => setCopied((await copyEmail()) !== false);
  const toggle = () => {
    const wait = (ms) => (tier.reduceMotion ? 0 : ms);
    later.current.forEach(clearTimeout);
    if (open) {
      playPaperSlide();
      later.current = [setTimeout(playPaperSlide, wait(420))];
    } else {
      if (!broken) playTap();
      copy();
      later.current = [setTimeout(playPaperSlide, wait(200)), setTimeout(playPaperSlide, wait(840))];
    }
    setBroken(true);
    onToggle(!open);
  };

  return (
    <div className="env" data-open={open || undefined} data-broken={broken || undefined}>
      <Surface src={shadow} w={236} h={176} className="env__shadow" />
      <div className="env__body">
        <button
          type="button"
          className="env__button"
          aria-expanded={open}
          onClick={toggle}
          aria-label={open ? t("Close the envelope", "કવર બંધ કરો") : t("Open the envelope. My email address is inside, and it copies itself.", "કવર ખોલો. અંદર મારું ઈમેલ એડ્રેસ છે, જાતે કોપી થઈ જશે.")}
        />
        <Surface src={inside} w={1053} h={442} className="env__inside" />
        <div className="env__sheet" inert={!open}>
          <Surface src={paper} w={968} h={572} className="env__paper" />
          <a href={`mailto:${profile.email}`} className="env__email">
            {profile.email}
          </a>
          <p>{copied ? t("Copied. Paste it into a new mail.", "કોપી થઈ ગયું. નવા ઈમેલમાં પેસ્ટ કરો.") : t("Press the address to write to me.", "મને લખવા એડ્રેસ પર ક્લિક કરો.")}</p>
          <div className="env__actions">
            <button type="button" onClick={copy}>
              {copied ? t("Copy it again", "ફરી કોપી કરો") : t("Copy it", "કોપી કરો")}
            </button>
            <button type="button" onClick={print}>
              {t("Save my CV as a PDF", "મારો CV PDF માં સેવ કરો")}
            </button>
          </div>
        </div>
        <Surface src={pocket} w={1053} h={775} className="env__pocket" />
        <Surface src={flapShadow} w={263} h={143} className="env__flapshadow" />
        <Surface src={sealPocket} w={342} h={342} className="env__seal env__seal--pocket" />
        <div className="env__flap">
          <Surface src={flap} w={1053} h={517} />
          <Surface src={sealFlap} w={342} h={342} className="env__seal env__seal--flap" />
          <Surface src={flapInside} w={1053} h={517} className="env__flapinside" />
        </div>
        <Surface src={seal} w={342} h={342} className="env__seal env__seal--whole" />
      </div>
    </div>
  );
}
