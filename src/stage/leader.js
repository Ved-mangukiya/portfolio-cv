/**
 * The film leader is the loading screen. It lives in index.html, so that it is there before any script. The page tells it
 * what has arrived: "letters", "lens", "stage" (the first picture is drawn) and "film" (everything after it).
 * Visitors who do not get the leader have nothing to wait for.
 */
const leader = window.__leader;

/** Settles when the lens has opened wide enough for the curtain behind it to be seen. */
export const leaderDone = leader?.done ?? Promise.resolve();

export const arrived = (part) => leader?.arrived(part);
