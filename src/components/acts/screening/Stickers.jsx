import { Plate } from "../../Plate";
import { Label, Marks, Note, Open } from "./parts";
import { anchorOf } from "./works";
import "./Stickers.css";

/** Thrown on the table: crooked, half off the edge. Touch it and it slides back into view. */
export function Stickers({ post }) {
  return (
    <article id={anchorOf(post)} className="stick">
      <Open post={post} className="stick__sheet">
        <Plate post={post} sizes="(min-width: 900px) 78vw, 128vw" data-reveal="throw" />
        <Marks post={post} />
      </Open>
      <Label post={post} className="stick__label" />
      <Note post={post} shape="underline" seed={3} className="stick__note" />
    </article>
  );
}
