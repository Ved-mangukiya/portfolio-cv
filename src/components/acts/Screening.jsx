import { Slate, useStage } from "../../stage/StageContext";
import { FlashlightOverlay } from "../stage/FlashlightOverlay";
import { Cue } from "./screening/Cue";
import { DryingLine } from "./screening/DryingLine";
import { Entrance } from "./screening/Entrance";
import { Gate } from "./screening/Gate";
import { Handset } from "./screening/Handset";
import { LightTable } from "./screening/LightTable";
import { Pair } from "./screening/Pair";
import { Projection } from "./screening/Projection";
import { Sleeve } from "./screening/Sleeve";
import { Stickers } from "./screening/Stickers";
import { TorchFall } from "./screening/TorchFall";
import { TableTop } from "./screening/TableTop";
import { REELS, work } from "./screening/works";
import "./Screening.css";

/**
 * Three reels, twelve works, no two hung the same way.
 * Pictures stay at z-index 0–1 and words at 3, because the dark of the torch goes in between at 2.
 */
export default function Screening() {
  const { lamp } = useStage();
  return (
    <section id="work" className="act scr" data-tone="dark" data-lamp={lamp} style={{ "--bg": "var(--graphite)" }}>
      <Slate id="work" />
      <TorchFall />
      <Entrance />

      <LightTable post={work("helios-solar-report")} />
      <Projection post={work("ignis-cinema-poster")} />
      <Stickers post={work("surat-sticker-sheet")} />

      <Cue reel={2} count={REELS[1].length} />
      <Pair comic={work("midnight-comic-issue")} look={work("orbit-nasa-poster")} />
      <DryingLine posts={[work("vortex-sneaker-drop"), work("kaveri-spice-tins"), work("saurashtra-coast-express")]} />

      <Cue reel={3} count={REELS[2].length} />
      <Handset post={work("ledger-fintech-carousel")} />
      <Sleeve post={work("nocturne-vinyl-sleeve")} />
      <TableTop posts={[work("surat-diamond-monograph"), work("kite-uttarayan-poster")]} />

      <Gate />
      <FlashlightOverlay enabled={lamp === "beam"} intensity="darkroom" />
    </section>
  );
}
