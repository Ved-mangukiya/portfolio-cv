import { Plate } from "../../Plate";
import { Label, Marks, Note, Open } from "./parts";
import { anchorOf } from "./works";
import "./Sleeve.css";

const SIZES = "(min-width: 768px) 82vw, 100vw";

/**
 * A record leaning on a lacquer shelf. The picture is already a dark room, so the wall takes its colour and there is no frame.
 * The same picture lies here three times, each time cut to another part: the sleeve in front, the disc that comes out from
 * behind it, and the light, which returns when the disc is out. Together they are the picture as it was made.
 */
export function Sleeve({ post }) {
  return (
    <article id={anchorOf(post)} className="sleeve">
      <div className="sleeve__shelf">
        <Open post={post} className="sleeve__record">
          <Plate post={post} sizes={SIZES} className="sleeve__part sleeve__part--light" alt="" aria-hidden="true" />
          <Plate post={post} sizes={SIZES} className="sleeve__part sleeve__part--disc" alt="" aria-hidden="true" />
          <Plate post={post} sizes={SIZES} className="sleeve__cover" />
          <Marks post={post} />
        </Open>
        <Note post={post} shape="arrow" seed={8} className="sleeve__note" />
      </div>
      <Label post={post} className="sleeve__label" />
    </article>
  );
}
