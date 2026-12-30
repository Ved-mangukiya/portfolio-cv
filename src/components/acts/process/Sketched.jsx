import ghost from "./img/one-a.webp";
import others from "./img/one-b.webp";
import winner from "./img/one-c.webp";
import question from "./img/one-d.webp";
import { place } from "./shapes";

/** 1. Pencil. Four passes over the same idea, the last one asks if it is any good. */
const PASSES = [
  { src: ghost, size: [1098, 1177], box: [-56.4, -67.9, 784.3, 840.7] },
  { src: others, size: [1001, 1052], box: [0, -26.4, 715, 751.4] },
  { src: winner, size: [859, 1059], box: [62.1, -28.6, 613.6, 756.4] },
  { src: question, size: [317, 622], box: [503.6, 59.3, 226.4, 444.3] },
];

export function Sketched() {
  return PASSES.map(({ src, size, box }, i) => (
    <img
      key={src}
      className="numeral__layer"
      data-cut
      style={{ "--cut": i, ...place(...box) }}
      src={src}
      width={size[0]}
      height={size[1]}
      alt=""
      loading="lazy"
      decoding="async"
      draggable="false"
    />
  ));
}
