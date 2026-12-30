import "./FilmEdge.css";

/**
 * The edge of a strip of 35mm film.
 *   frames  what is printed along it, in order: ["1", "1A", "2", "2A"]. Labels share the width equally.
 *   text    the film stock, printed after every fourth label
 *   holes   false for a plain edge without perforations
 *   side    "top" (print on the upper edge) | "bottom" (turned over, for the strip below a picture)
 * Its height is --film-h, 40px unless you set it. The holes are really open: the ground shows through.
 */
export function FilmEdge({ frames = [], text = "VM 400", holes = true, side = "top", className = "", style }) {
  const labels = frames.length ? frames : [""];
  return (
    <div aria-hidden="true" className={`filmedge filmedge--${side} ${holes ? "" : "filmedge--plain"} ${className}`} style={style}>
      <div className="filmedge__print">
        {labels.map((label, i) => (
          <span key={i} className="filmedge__cell">
            {label && <i />}
            {label}
            {i % 4 === 0 && text && <span className="filmedge__stock">{text}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
