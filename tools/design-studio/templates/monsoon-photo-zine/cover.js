/* The outside of the zine, 16 x 20 cm, drawn at 4 units to the millimetre: 640 x 800 units, 2.5 dots each. */
const CW = 640, CH = 800, CS = 2.5;
const cover = () => { const c = sheet(CW * CS, CH * CS), g = c.getContext("2d"); g.scale(CS, CS); return [c, g]; };

/** Front: Marine Drive in the rain. The title is that rain, and it falls on the people under it. */
function frontCover(marine) {
  const [c, g] = cover(), LEAN = 26.7;
  const pic = silver(marine, [0, 0.027, 1, 0.9106], CW, CH, { black: 0.02, white: 0.9, gamma: 1.12, light: 1.05, grain: 0.05, seed: 3, scale: CS,
    burn: (x, y) => mix(0.27, 1, ramp(0.44, 0.6, y)) * mix(1, 0.62, ramp(0.72, 1, y)) * (1 - 0.25 * Math.hypot(x - 0.5, (y - 0.55) * 0.7) ** 2) });
  g.drawImage(pic, 0, 0, CW, CH);
  const word = { x: 34, w: CW - 68, cap: 162, lean: LEAN, scale: CS, pitch: 1.35, tail: 60 };
  rainWord(g, "MON", { ...word, y: 40, seed: 11, stretch: "expanded", gap: 10, drip: 0.35, tail: 26 });
  rainWord(g, "SOON", { ...word, y: 226, seed: 12, stretch: "semi-expanded", gap: 6, drip: 0.6, tail: 105 });
  ring(g, CW / 2 + 2, 309, 300, 112, 12, { seed: 8, from: -2.5, turn: 7.0, tilt: -0.03 });
  hand(g, "21°N", 40, 636, 104, 11, 5);
  [["A photo zine about", 614, 556], ["waiting for rain", 580, 552], ["in Surat.", 546, 556], ["All the rain in it", 492, 550], ["fell somewhere else.", 458, 546]].forEach(([s, x, y]) => fall(g, s, { x, y, lean: LEAN, size: 23, weight: 700, speed: 0.08, track: 0 }));
  return c;
}

/** Back: the contact strip at its real size. Frame 18A is Mumbai. The film has been wound on and nothing has happened yet. */
function backCover(marine) {
  const [c, g] = cover(); g.fillStyle = "#121212"; g.fillRect(0, 0, CW, CH);
  const mm = 4, w = 35 * mm, x = 250, pitch = 38 * mm, top = (CH - 5 * pitch) / 2;
  g.fillStyle = "#23211f"; g.fillRect(x, 0, w, CH);
  for (let y = -6; y < CH; y += 4.75 * mm) [x + 2 * mm, x + w - 4.8 * mm].forEach((px) => { g.fillStyle = "#0b0b0b"; g.beginPath(); g.roundRect(px, y, 2.8 * mm, 2 * mm, 2); g.fill(); });
  const pic = silver(marine, [0.04, 0.02, 0.92, 0.98], 24 * mm, 36 * mm, { gamma: 1.05, light: 0.95, grain: 0.03, scale: CS });
  for (let i = 0; i < 5; i += 1) {
    const y = top + i * pitch + mm, f = `${22 - i}A`; if (i === 4) g.drawImage(pic, x + 5.5 * mm, y, 24 * mm, 36 * mm); else { g.fillStyle = "#141312"; g.fillRect(x + 5.5 * mm, y, 24 * mm, 36 * mm); }
    g.save(); g.translate(x + w - 1.2 * mm, y + 20 * mm); g.rotate(-Math.PI / 2); g.font = `600 ${3.2 * mm}px "IBM Plex Mono"`; g.fillStyle = "#d9d5cb"; g.fillText(f, 0, 0); g.restore();
  }
  ring(g, x + w / 2, top + 1.5 * pitch, 92, 92, 13, { seed: 21, from: -1.2, turn: 6.8 });
  return c;
}
