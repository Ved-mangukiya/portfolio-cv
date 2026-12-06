/**
 * Lightweight zero-WebGL brushed Liquid Chrome monogram squircle badge.
 * Uses pure GPU conic-gradient rim speculars + CSS hover response (0 extra WebGL contexts).
 */
export function LiquidChromeLogo({ size = 34 }) {
  return (
    <span
      className="brand__chrome-css"
      style={{ width: `${size}px`, height: `${size}px` }}
      aria-hidden="true"
    >
      <span className="brand__chrome-shine" />
      <span className="brand__chrome-glyph">VM</span>
    </span>
  );
}
