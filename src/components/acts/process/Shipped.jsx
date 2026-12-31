import { useState } from "react";
import parcel from "./img/five.webp";
import { useStage } from "../../../stage/StageContext";
import { FIVE, place, viewBox } from "./shapes";

/** What is written on the label. `paper` brings the label itself, for the parcel whose picture has none. */
export function Address({ paper = false, ...rest }) {
  const { t } = useStage();
  const label = [
    [t("To", "કોને"), t("you", "તમને")],
    [t("From", "મોકલનાર"), t("Ved, Surat", "વેદ, સુરત")],
    [t("Inside", "અંદર"), t("files, notes, report", "ફાઇલ, નોટ્સ, રિપોર્ટ")],
  ];
  return (
    <svg className="numeral__svg ship__label" viewBox={viewBox} {...rest}>
      <g transform="translate(268 34) rotate(-1.49 143 61)">
        {paper && <rect className="ship__paper" width="286" height="122" />}
        {label.map(([k, v], i) => (
          <g key={k} className={`ship__row ship__row--${i}`}>
            <text className="ship__key">{k}</text>
            <text className="ship__value">{v}</text>
            <path d="M0 9H256" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** 5. Cut out of board, wrapped, tied, addressed. The scroll takes it off the board and opens it (ShipScene.jsx). */
export function Shipped() {
  const [wrapped, setWrapped] = useState(false);
  // The address goes on the parcel, so it waits until the parcel can really be painted.
  const wrap = (e) => e.currentTarget.decode().catch(() => {}).then(() => setWrapped(true));
  return (
    <div className="ship">
      <svg className="numeral__svg" viewBox={viewBox}>
        <path className="ink__solid" d={FIVE} />
      </svg>
      <img className="numeral__layer" data-cut style={{ "--cut": 2, ...place(-60, -75, 790, 900) }} src={parcel} width="1343" height="1530" alt="" loading="lazy" decoding="async" draggable="false" onLoad={wrap} />
      {wrapped && <Address data-cut style={{ "--cut": 5 }} />}
    </div>
  );
}
