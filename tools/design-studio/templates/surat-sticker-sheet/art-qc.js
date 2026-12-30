/* 11. The gold foil oval stuck on everything ever made. 230 x 160 */
(() => {
  const X = 115, Y = 80, A = 105, B = 71;
  const pt = (a, k = 1) => [X + A * k * Math.cos(a), Y + B * k * Math.sin(a)];
  /* foil: narrow wedges, bright and dark by turns, as conical reflections on brushed gold */
  let foil = "";
  for (let i = 0; i < 180; i += 1) {
    const a = (i / 180) * TAU, b = ((i + 1.4) / 180) * TAU;
    const v = 0.5 + 0.34 * Math.cos(2 * a - 1.9) + 0.13 * Math.cos(5 * a + 0.8) + 0.06 * Math.cos(11 * a);
    const m = clamp(v), c = m < 0.5 ? [lerp(140, 226, m * 2), lerp(86, 168, m * 2), lerp(14, 52, m * 2)] : [lerp(226, 255, m * 2 - 1), lerp(168, 246, m * 2 - 1), lerp(52, 190, m * 2 - 1)];
    foil += `<path d="${poly([[X, Y], pt(a, 1.02), pt(b, 1.02)])}" fill="rgb(${c.map(Math.round).join(",")})"/>`;
  }
  const el = (k, x = "") => `<ellipse cx="${X}" cy="${Y}" rx="${A * k}" ry="${B * k - (1 - k) * 34}" ${x}/>`;
  const t = (dx, dy, f) => `<g transform="translate(${dx} ${dy})" fill="${f}" text-anchor="middle" font-family="Archivo" style="font-stretch:112%"><text x="${X}" y="${Y - 9}" font-size="45" font-weight="900" data-overlap>QC</text><text x="${X}" y="${Y + 16}" font-size="23" font-weight="900" textLength="132" lengthAdjust="spacingAndGlyphs" data-overlap>PASSED</text></g>`;
  ART.qc = {
    w: 230, h: 160, thin: true,
    sil: `<ellipse cx="${X}" cy="${Y}" rx="${A}" ry="${B}"/>`,
    art: `<defs><clipPath id="qc-c"><ellipse cx="${X}" cy="${Y}" rx="${A}" ry="${B}"/></clipPath><path id="qc-b" d="M${X - 66} ${Y + 30}Q${X} ${Y + 63} ${X + 66} ${Y + 30}"/></defs>
      <g clip-path="url(#qc-c)">${foil}</g>
      ${el(0.93, `fill="none" stroke="#3a1c02" stroke-width="3"`)}${el(0.93, `fill="none" stroke="#fff6c4" stroke-width="1.4" transform="translate(1 1.8)"`)}${el(0.87, `fill="none" stroke="#3a1c02" stroke-width="1.2"`)}
      ${t(1, 1.8, "#fff3b8")}${t(0, 0, "#3a1c02")}
      <text font-family="Archivo" font-weight="800" font-size="13" fill="#8f0c08" letter-spacing=".5" data-overlap><textPath href="#qc-b" startOffset="50%" text-anchor="middle">ON THE THIRD RUN</textPath></text>
      <path d="M${X - 58} ${Y - 26}l6 0l2 -6l2 6l6 0l-5 4l2 6l-5 -4l-5 4l2 -6zM${X + 42} ${Y - 26}l6 0l2 -6l2 6l6 0l-5 4l2 6l-5 -4l-5 4l2 -6z" fill="#3a1c02"/>`,
  };
})();
