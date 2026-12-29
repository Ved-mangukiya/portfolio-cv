import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";
import { playHover, playSignature } from "../../utils/feedbackEngine";

const STROKES = [
  // 1. V + sweeping diagonal roof bar over "Ved"
  {
    d: "M 70 210 C 78 231, 88 252, 95 260 C 110 242, 125 192, 134 152 C 143 155, 155 151, 185 138 C 258 106, 336 76, 407 51",
    duration: 0.52,
    delay: 0.05,
    ease: [0.16, 1, 0.3, 1],
    width: 7.5,
  },
  // 2. "e" lowercase loop
  {
    d: "M 157 224 C 175 215, 192 197, 185 188 C 176 184, 159 201, 157 225 C 156 241, 174 244, 201 232",
    duration: 0.28,
    delay: 0.62,
    ease: [0.35, 0, 0.2, 1],
    width: 7.5,
  },
  // 3. "d" bowl + tall vertical stem
  {
    d: "M 235 201 C 243 191, 251 180, 256 177 C 244 191, 237 213, 244 218 C 254 221, 262 192, 264 152 L 263 120 C 266 148, 265 180, 267 197",
    duration: 0.34,
    delay: 0.94,
    ease: [0.35, 0, 0.2, 1],
    width: 7.5,
  },
  // 4. First dot "."
  {
    d: "M 303 192 L 306 190",
    duration: 0.08,
    delay: 1.32,
    ease: [0.22, 1, 0.36, 1],
    width: 9,
  },
  // 5. "M" sharp double-peak
  {
    d: "M 357 178 C 365 152, 375 123, 383 111 C 388 111, 391 144, 395 156 C 401 144, 408 118, 415 106 C 419 112, 417 141, 418 158",
    duration: 0.38,
    delay: 1.44,
    ease: [0.35, 0, 0.2, 1],
    width: 7.5,
  },
  // 6. Second dot "."
  {
    d: "M 455 163 L 459 160",
    duration: 0.07,
    delay: 1.86,
    ease: [0.22, 1, 0.36, 1],
    width: 9,
  },
  // 7. Third dot "."
  {
    d: "M 485 164 L 489 161",
    duration: 0.07,
    delay: 1.96,
    ease: [0.22, 1, 0.36, 1],
    width: 9,
  },
  // 8. Expressive curved bottom underline flourish
  {
    d: "M 295 243 C 271 247, 254 274, 260 286 C 271 298, 297 295, 326 270 C 368 234, 408 197, 452 190 C 473 187, 480 197, 471 210 C 461 222, 444 228, 427 229",
    duration: 0.48,
    delay: 2.08,
    ease: [0.16, 1, 0.3, 1],
    width: 7.5,
  },
];

/**
 * Live stroke-by-stroke fountain-pen signature faithfully traced from Ved's digital signature ("Ved. M..").
 * Auto-plays fountain-pen ink audio when scrolled into view + supports tap-to-replay.
 */
export function VedSignature({ compact = false, className = "", lang = "en" }) {
  const [replayCount, setReplayCount] = useState(0);
  const sigRef = useRef(null);
  const playedAutoRef = useRef(false);
  const inView = useInView(sigRef, { once: true, amount: 0.45 });
  const { reduceMotion } = usePerformanceTier();

  useEffect(() => {
    if (!compact && inView && !reduceMotion && !playedAutoRef.current) {
      playedAutoRef.current = true;
      playSignature();
    }
  }, [compact, inView, reduceMotion]);

  if (compact) {
    return (
      <svg
        viewBox="0 0 600 300"
        width="92"
        height="46"
        className={`ved-sig-compact ${className}`.trim()}
        fill="none"
        aria-label="Ved Mangukiya signature"
      >
        {STROKES.map((s, idx) => (
          <path
            key={idx}
            d={s.d}
            stroke="#1c1917"
            strokeWidth={s.width}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    );
  }

  return (
    <div ref={sigRef} className={`ved-signature ${className}`.trim()}>
      <button
        type="button"
        className="ved-signature__btn"
        data-cursor="Sign"
        aria-label={lang === "gu" ? "Ved ની સહી ફરી જુઓ" : "Replay Ved's handwritten signature"}
        onPointerEnter={playHover}
        onClick={() => {
          setReplayCount((c) => c + 1);
          playSignature();
        }}
      >
        <svg key={replayCount} viewBox="0 0 600 300" width="210" height="105" fill="none">
          {STROKES.map((s, idx) =>
            reduceMotion ? (
              <path
                key={idx}
                d={s.d}
                stroke="currentColor"
                strokeWidth={s.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <motion.path
                key={idx}
                d={s.d}
                stroke="currentColor"
                strokeWidth={s.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.25 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  pathLength: { duration: s.duration, delay: s.delay, ease: s.ease },
                  opacity: { duration: 0.08, delay: s.delay },
                }}
              />
            )
          )}
        </svg>
      </button>
      <span className="ved-signature__caption mono">
        {lang === "gu"
          ? "સહી: Ved · કાતારગામ, સુરત · ફરી જોવા ટેપ કરો"
          : "Signed by Ved · Katargam, Surat · tap to replay"}
      </span>
    </div>
  );
}
