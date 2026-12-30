/* What the scraps of newspaper actually say. Small ads and notices, English and Gujarati, all from the same evening. */
(() => {
  const EN = [
    ["LOST", "One red patch cable, a metre and a half, soft at one end. Last heard behind the water tank. Finder may keep the hum but please return the wire to the third-floor terrace."],
    ["WANTED", "Table fan, any age. Noisy preferred. Must hold a steady note at speed two. Will exchange for silent fan in good condition."],
    ["FOR SALE", "Harmonium, reeds good, one key sticks and cannot be talked out of it. Price at the door. Bring your own rickshaw."],
    ["NOTICE", "Residents are informed that the noise on Saturday is on purpose. After ten it moves into headphones and the building may sleep."],
    ["WEATHER", "Clear sky, light wind from the river. Sunset at two minutes to six. Dark enough for the small lamps by half past."],
    ["TUITION", "Tabla for beginners, evenings. Oscillators for tabla players, later evenings. Same teacher, same mat."],
    ["CORRECTION", "Last month we printed that the tube light in the stairwell hums in A. It is a G, a little sharp. We are sorry."],
  ];
  const GU = [
    ["ખોવાયેલ છે", "લાલ રંગનો પેચ કેબલ, દોઢ મીટર લાંબો. છેલ્લે પાણીની ટાંકી પાછળ દેખાયો હતો. જેને મળે તે ત્રીજા માળના ધાબે પહોંચાડે."],
    ["જોઈએ છે", "જૂનો ટેબલ પંખો. અવાજ કરતો હોય તો વધારે સારું. બદલામાં શાંત પંખો આપીશું."],
    ["વેચવાનું છે", "હાર્મોનિયમ, સારી હાલતમાં. એક સૂર ચોંટે છે. ભાવ રૂબરૂ મળીને નક્કી થશે."],
    ["સૂચના", "શનિવારે સાંજે ધાબા પર જે અવાજ થશે તે જાણી જોઈને છે. દસ વાગ્યા પછી હેડફોન પર ચાલશે, એટલે નિરાંતે ઊંઘજો."],
    ["હવામાન", "આકાશ ચોખ્ખું રહેશે. નદી તરફથી ધીમો પવન. સૂર્યાસ્ત ૫ વાગીને ૫૮ મિનિટે."],
  ];
  /** A face full of small ads. Drawn in the piece's own space, starting from its box. */
  const newsprint = ({ seed = 1, paper = "#d9d5c9", ink = "#2a2826", col = 168, gap = 16, lang = "mix", top = 0 } = {}) => (g, b) => {
    const r = Paper.rng(seed);
    g.fillStyle = paper;
    g.fillRect(b.x, b.y, b.w, b.h);
    Paper.inked(
      g,
      b,
      (k) => {
        let i = Math.floor(r() * 5);
        for (let x = b.x + 6; x < b.x + b.w; x += col + gap) {
          k.fillStyle = "rgba(40,38,36,.55)";
          k.fillRect(x - gap / 2, b.y, 0.7, b.h);
          let y = b.y + top + 6 + r() * 26;
          while (y < b.y + b.h + 30) {
            const gu = lang === "gu" || (lang === "mix" && i % 2 === 1);
            const list = gu ? GU : EN;
            const [h, t] = list[(i * 3 + 1) % list.length];
            i += 1;
            k.textAlign = "left";
            y = Paper.column(k, h, x, y + (gu ? 17 : 15), col, { font: gu ? '900 $px "Noto Serif Gujarati"' : '900 $px "Libre Franklin"', size: gu ? 17 : 17, color: ink, justify: false, lead: 1.02 });
            y = Paper.column(k, t, x, y + 1, col, { font: gu ? '400 $px "Noto Serif Gujarati"' : '400 $px "Old Standard TT"', size: gu ? 11.4 : 12.4, lead: gu ? 1.42 : 1.16, color: ink });
            k.fillStyle = "rgba(40,38,36,.8)";
            k.fillRect(x, y - 5, col, 0.8);
            y += 6;
          }
        }
      },
      { seed: seed + 9, wear: 0.8 }
    );
  };
  window.Words = { EN, GU, newsprint };
})();
