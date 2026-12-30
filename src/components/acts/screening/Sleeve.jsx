import { Plate } from "../../Plate";
import { Label, Marks, Note, Open } from "./parts";
import { anchorOf } from "./works";
import "./Sleeve.css";

/** A record leaning on a lacquer shelf. The picture is already a dark room, so the wall takes its colour and there is no frame. */
export function Sleeve({ post }) {
  return (
    <article id={anchorOf(post)} className="sleeve">
      <div className="sleeve__shelf">
        <Open post={post} className="sleeve__record">
          <Plate post={post} sizes="(min-width: 768px) 82vw, 100vw" />
          <Marks post={post} />
        </Open>
        <Note post={post} shape="arrow" seed={8} className="sleeve__note" />
      </div>
      <Label post={post} className="sleeve__label" />
    </article>
  );
}
