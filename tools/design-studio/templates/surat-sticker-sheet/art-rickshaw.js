/* 01. Thick-line mascot: the release vehicle. 960 x 560 */
(() => {
  const K = "#1a1210", Y = "#ffc41e", Yd = "#ee9a07", Yl = "#ffe588", G = "#16a75d", Gd = "#0b7b43", Gl = "#6bd79a";
  const W = "#fffaf0", R = "#e9392b", Rd = "#a81d1c", T = "#eda95f", Td = "#cb7d38", Tl = "#f9cf95", N = "#2a1f3a", S = "#c6eef6";
  const out = (d, fill, w = 8, x = "") => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
  const line = (d, w = 6, c = K, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const fill = (d, c, x = "") => `<path d="${d}" fill="${c}" ${x}/>`;

  /* ---------- shapes that also make the die line ---------- */
  const crate = "M86 152L396 140L406 404L96 412Z";
  const side = "M396 140L434 108L442 372L406 404Z";
  const lid = "M64 146L396 57L440 30L447 52L402 83L71 172Z";
  const bed = "M58 408H446V436H58Z";
  const canopy = "M520 326C507 258 503 172 537 122C560 88 626 72 700 73C772 74 824 88 856 116C866 126 868 138 862 146C846 152 826 150 806 147C756 140 700 139 660 142C632 145 622 160 619 188L612 326Z";
  const lower = "M520 322H613C616 356 624 384 650 400H806V430H668C664 384 636 366 594 366C554 366 526 386 520 430H506C500 396 508 350 520 322Z";
  const cowl = "M806 296C838 276 896 268 926 282C960 298 976 340 968 382C964 408 948 420 930 420C924 388 900 374 872 376C840 378 822 398 820 430H790C784 384 788 330 806 296Z";
  const screen = "M812 146C828 151 846 152 862 146L926 282C890 270 838 276 806 296L786 232Z";
  const puff = (x, y, s) => `M${x - 46 * s} ${y}C${x - 70 * s} ${y - 6 * s} ${x - 66 * s} ${y - 44 * s} ${x - 38 * s} ${y - 40 * s}C${x - 34 * s} ${y - 72 * s} ${x + 8 * s} ${y - 74 * s} ${x + 14 * s} ${y - 44 * s}C${x + 42 * s} ${y - 54 * s} ${x + 58 * s} ${y - 14 * s} ${x + 34 * s} ${y}Z`;
  const p1 = puff(44, 500, 0.86);
  const p2 = puff(520, 500, 0.62);
  const drops = [[588, 72, -36, 1.05], [543, 104, -50, 0.82], [520, 150, -66, 0.66]];
  const drop = ([x, y, a, s]) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 -26C12 -8 16 2 16 10A16 16 0 0 1 -16 10C-16 2 -12 -8 0 -26Z"`;

  const dots = (id, c, r = 2.5, g = 8) => `<pattern id="${id}" width="${g}" height="${g}" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx="${g / 2}" cy="${g / 2}" r="${r}" fill="${c}"/></pattern>`;
  const defs = `<defs>${dots("rk-y", Yd)}${dots("rk-g", Gd)}${dots("rk-t", Td)}${dots("rk-n", "#120a1e", 2.7)}${dots("rk-w", "#e7dcc6", 2.2)}</defs>`;
  /* ---------- wheels ---------- */
  const wheel = (x, y, r) => {
    const spokes = [0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="${-r * 0.27}" r="${r * 0.075}" fill="${K}" transform="rotate(${a + 10})"/>`).join("");
    return `<g transform="translate(${x} ${y})">
      <circle r="${r}" fill="${K}"/>
      <circle r="${r * 0.66}" fill="${W}"/>
      <circle r="${r * 0.54}" fill="${K}"/>
      <circle r="${r * 0.44}" fill="${Y}"/>
      <path d="M${-r * 0.31} ${r * 0.31}A${r * 0.44} ${r * 0.44} 0 0 0 ${r * 0.31} ${-r * 0.31}Z" fill="${Yd}"/>
      <circle r="${r * 0.13}" fill="${K}"/>${spokes}
      <path d="M${-r * 0.8} ${-r * 0.24}A${r * 0.84} ${r * 0.84} 0 0 1 ${-r * 0.24} ${-r * 0.8}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="${r * 0.09}" stroke-linecap="round"/>
    </g>`;
  };

  /* ---------- the crate ---------- */
  const plankX = (x, y) => [x + (y - 150) * 0.038, y - (x - 86) * 0.034]; // the crate leans back a touch
  const q = (x0, y0, x1, y1) => poly([plankX(x0, y0), plankX(x1, y0), plankX(x1, y1), plankX(x0, y1)]);
  const nail = (x, y) => { const [a, b] = plankX(x, y); return `<circle cx="${n2(a)}" cy="${n2(b)}" r="4" fill="${K}"/>`; };
  const grain = (x0, x1, y, seed) => {
    const r = rng(seed);
    let s = "";
    for (let i = 0; i < 3; i += 1) {
      const a = lerp(x0, x1, r() * 0.7), b = a + 26 + r() * 50, yy = y + 9 + r() * 28;
      s += ink([[...plankX(a, yy), 1], [...plankX((a + b) / 2, yy + (r() - 0.5) * 5), 3.2], [...plankX(Math.min(b, x1 - 6), yy), 0.8]], Td);
    }
    return s;
  };
  const planks = [0, 1, 2, 3].map((i) => {
    const y = 184 + i * 49;
    return `<path d="${q(118, y, 366, y + 45)}" fill="${i % 2 ? "#e79d50" : T}"/>${grain(120, 362, y, 11 + i)}`;
  }).join("");
  const stencil = `font-family="Saira Stencil One" fill="${K}"`;
  const crateArt = `
    <g transform="translate(4 4)" fill="${K}" stroke="${K}" stroke-width="9" stroke-linejoin="round"><path d="${side}"/></g>
    ${out(side, Td, 9)}
    <path d="M404 156L432 132M405 206L434 180M406 256L436 230M407 306L438 280M407 354L440 328" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
    <path d="M396 140L406 404L442 372L434 108Z" fill="url(#rk-n)" opacity=".45"/><path d="M396 140L406 404L418 394L409 129Z" fill="${K}" opacity=".28"/>
    <path d="${crate}" fill="${K}"/>
    ${planks}
    <path d="${poly([plankX(366, 250), plankX(366, 380), plankX(200, 380), plankX(300, 330)])}" fill="url(#rk-t)" opacity=".7"/>
    <g transform="translate(120 268) skewY(-2) rotate(-0.6)">
      <text ${stencil} font-size="104" x="7" y="8" textLength="232" lengthAdjust="spacingAndGlyphs" data-overlap>SHIP</text>
      <text ${stencil} font-size="104" x="9" y="105" textLength="82" lengthAdjust="spacingAndGlyphs" data-overlap>IT</text>
    </g>
    <g transform="translate(293 331) rotate(178) skewX(1) scale(1.04)">
      <path d="M-64 30L-64 2L-78 2L-54 -24L-30 2L-44 2L-44 30Z" fill="${R}"/>
      <g font-family="Saira Stencil One" fill="${R}" font-size="25" data-overlap><text x="-20" y="-4">THIS</text><text x="-20" y="21">WAY UP</text></g>
    </g>
    ${[0, 1, 2].map((i) => { const y = 229 + i * 49; return `<path d="${q(118, y, 366, y + 4.2)}" fill="${K}"/>`; }).join("")}
    ${out(q(86, 150, 118, 412), Tl, 6)}${out(q(366, 150, 398, 412), T, 6)}
    ${out(q(86, 380, 398, 412), T, 6)}
    ${[168, 206, 254, 303, 352, 396].map((y) => nail(102, y) + nail(382, y)).join("")}
    ${nail(150, 396)}${nail(334, 396)}
    <path d="${q(118, 184, 366, 194)}" fill="${K}" opacity=".5"/>
    <path d="${q(118, 184, 126, 380)}" fill="${K}" opacity=".22"/>`;

  /* ---------- the stowaway ---------- */
  const eye = (x, y, r, px, py) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="${x + px}" cy="${y + py}" r="${r * 0.5}" fill="${K}"/><circle cx="${x + px - 2.4}" cy="${y + py - 3}" r="${r * 0.17}" fill="#fff"/>`;
  const arm = (p) => ink(p.map(([x, y]) => [x, y, 15]), K) + ink(p.map(([x, y]) => [x, y, 6]), "#e6257f");
  const bug = `
    <path d="M100 162L398 146L436 112L432 60L396 78Z" fill="${K}"/>
    <path d="M264 158C258 112 292 90 330 88C368 86 398 104 400 150Z" fill="#e6257f" stroke="${K}" stroke-width="7"/>
    <path d="M276 140C278 116 298 102 322 100C300 110 290 124 288 144Z" fill="#ff86b8"/>
    <path d="M376 104C392 114 397 128 398 148L380 150C384 132 384 118 376 104Z" fill="#a3104f"/>
    ${eye(318, 124, 20, 6, 2)}${eye(360, 121, 20, 6, 2)}
    <path d="M330 150C336 154 346 154 352 148" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${ink([[378, 104, 6], [420, 78, 6], [462, 84, 5], [478, 108, 5]], K)}<circle cx="479" cy="113" r="9" fill="${K}"/>
    ${ink([[384, 116, 6], [428, 104, 6], [456, 124, 5], [462, 146, 5]], K)}<circle cx="462" cy="151" r="8" fill="${K}"/>
    ${arm([[274, 150], [256, 130], [262, 106]])}${arm([[394, 140], [412, 118], [408, 88]])}`;
  const lidArt = `
    ${out(lid, T, 9)}
    <path d="M70 151L396 63L398 69L72 157Z" fill="${Tl}"/>
    <path d="M397 61L438 36L442 49L401 77Z" fill="${Td}"/>
    <path d="M396 59L401 81" stroke="${K}" stroke-width="5"/>
    ${ink([[130, 146, 1], [200, 126, 3.4], [262, 111, 1]], Td)}${ink([[290, 98, 1], [320, 91, 3], [360, 80, 1]], Td)}
    <circle cx="92" cy="154" r="4" fill="${K}"/><circle cx="380" cy="77" r="4" fill="${K}"/>
    <path d="M424 124L420 112" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`;

  /* ---------- the driverless driver ---------- */
  const tassels = Array.from({ length: 6 }, (_, i) => {
    const x = 662 + i * 22;
    return `<path d="M${x} 140v12" stroke="${K}" stroke-width="4"/><circle cx="${x}" cy="160" r="9" fill="${i % 2 ? W : R}" stroke="${K}" stroke-width="4"/>`;
  }).join("");
  const rick = `
    <g transform="translate(3 4.5)" fill="${K}" stroke="${K}" stroke-width="9" stroke-linejoin="round"><path d="${canopy}"/><path d="${lower}"/><path d="${cowl}"/></g>
    <path d="M612 146H806L806 410H640Z" fill="${N}"/>
    <path d="M640 402L806 402V376L660 372Z" fill="#40315a"/>
    ${out("M622 236C640 226 654 232 656 252L662 330H616Z", R, 6)}
    ${line("M640 240L646 328", 4, Rd)}
    ${out("M612 324H700C712 324 716 336 712 346L704 362H632Z", R, 6)}
    ${line("M644 340H700", 4, Rd)}
    <path d="M640 362H700L696 402H648Z" fill="${K}"/>
    ${out("M734 330H778C788 330 790 348 780 350H732C722 350 722 330 734 330Z", "#5a4a78", 6)}
    <path d="M744 350H768V404H744Z" fill="${K}"/>
    ${line("M808 330L786 262", 9)}${line("M770 254L796 268", 13)}
    ${out(lower, G, 9)}
    <path d="M524 330H612C613 338 614 344 616 350H520C520 342 522 336 524 330Z" fill="${Gl}"/>
    <path d="M660 406H800V424H672C670 416 667 411 660 406Z" fill="${Gd}"/>
    ${out(canopy, Y, 9)}
    <path d="M530 318C520 256 518 184 546 138C566 106 624 88 690 86C630 96 586 114 570 150C552 190 554 262 562 318Z" fill="${Yl}"/>
    <path d="M700 80C770 82 818 94 848 120C856 128 858 136 854 141C842 144 826 143 808 140C780 122 746 98 700 80Z" fill="${Yd}"/>
    <path d="M600 318L607 186C609 160 622 146 642 137L660 135C632 142 622 160 619 188L612 318Z" fill="${Yd}"/>
    <path d="M640 78C716 80 800 92 846 120C850 130 848 138 806 140C760 128 712 128 660 135C628 142 614 160 612 186L604 318L580 318L588 190C590 150 606 104 640 78Z" fill="url(#rk-y)"/>
    ${line("M640 78C612 96 600 124 598 160", 4.5)}${line("M716 76C704 92 700 112 700 134", 4.5)}
    <g transform="rotate(-4 560 250)"><text x="527" y="262" font-family="Saira Stencil One" font-size="34" fill="${K}" textLength="74" lengthAdjust="spacingAndGlyphs">CI/CD</text><path d="M528 272H600" stroke="${K}" stroke-width="4"/></g>
    ${tassels}
    <g transform="translate(772 150) rotate(17)">
      <path d="M0 0V78" stroke="#f6e3b4" stroke-width="4"/>
      ${[[-1, 30, -62], [1, 34, 60], [-1, 46, -48], [1, 50, 50], [0, 60, -8]].map(([sx, y, a]) => `<g transform="translate(0 ${y - 8}) rotate(${a})"><path d="M-6 0C-8 14 -5 27 3 34C6 25 8 12 6 0Z" fill="#5fc32f" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-2 5C-3 13 -2 20 1 25" stroke="#c9f08a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`).join("")}
      <path d="M0 74C16 74 22 86 20 96C18 108 8 112 0 116C-8 112 -18 108 -20 96C-22 86 -16 74 0 74Z" fill="#ffe14a" stroke="${K}" stroke-width="5"/><path d="M-11 90C-10 84 -6 81 -1 80" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
    </g>
    ${out(screen, S, 8)}
    <path d="M806 160L836 156L812 280L800 262L792 232Z" fill="#fff" opacity=".8"/>
    <g stroke="${K}" stroke-width="7">
      <ellipse cx="842" cy="222" rx="27" ry="48" fill="#fff" transform="rotate(-9 842 222)"/>
      <ellipse cx="889" cy="223" rx="25" ry="46" fill="#fff" transform="rotate(-9 889 223)"/>
    </g>
    <g fill="${K}"><ellipse cx="855" cy="228" rx="14" ry="26" transform="rotate(-9 855 228)"/><ellipse cx="901" cy="229" rx="13" ry="25" transform="rotate(-9 901 229)"/></g>
    <circle cx="860" cy="216" r="6" fill="#fff"/><circle cx="906" cy="217" r="5.6" fill="#fff"/>
    ${out("M798 150C818 158 846 158 872 146L884 172C868 168 858 172 850 186C838 172 818 168 796 172Z", Y, 8)}
    ${out(cowl, G, 9)}
    <path d="M812 302C840 286 892 280 920 292C940 302 952 322 956 344C930 312 870 304 806 340C806 326 808 312 812 302Z" fill="${Gl}"/>
    <path d="M796 424C794 396 796 372 804 352C816 380 824 366 872 366C908 366 928 384 936 410C952 404 960 386 960 362C968 392 960 414 932 416C924 388 900 374 872 376C840 378 822 398 820 424Z" fill="${Gd}"/>
    <path d="M808 344C870 306 930 312 958 348C964 380 958 404 936 410C928 384 908 366 872 366C840 366 816 380 806 402Z" fill="url(#rk-g)"/>
    ${out("M848 330C876 342 912 346 946 338C952 352 948 366 936 370C904 374 872 368 846 352C840 344 842 332 848 330Z", "#fff", 7)}
    <path d="M866 337L862 360M886 342L884 366M906 344L906 369M926 342L929 369" stroke="${K}" stroke-width="5"/>
    ${line("M834 322C838 330 838 346 832 354", 6)}
    <circle cx="968" cy="312" r="28" fill="${W}" stroke="${K}" stroke-width="8"/><circle cx="970" cy="312" r="16" fill="${Y}"/><path d="M956 306A17 17 0 0 1 968 296" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>
    ${out("M812 420C814 380 842 358 876 358C914 358 938 382 942 414L922 416C918 392 900 380 876 380C850 380 832 396 830 420Z", G, 8)}
    ${out("M516 420C518 372 552 344 594 344C638 344 670 374 672 420L650 422C646 388 626 368 594 368C562 368 540 390 538 420Z", G, 8)}
    ${line("M534 392C542 372 560 358 584 356", 6, Gl)}${line("M830 392C838 378 850 370 866 369", 5, Gl)}
    ${wheel(594, 444, 56)}${wheel(878, 446, 49)}`;

  const tilt = "translate(26 0) rotate(-8 594 500)";
  const speed = [[15, 56, 124, 7], [28, 70, 112, 6]].map(([o, a, b, w]) => ink([a, (a + b) / 2, b].map((t, i) => { const rr = 51 + o, th = (t * Math.PI) / 180; return [900 + rr * Math.cos(th), 410 + rr * Math.sin(th), i === 1 ? w : 1.5]; }), K)).join("");
  const ropeD = "M440 416C462 446 492 448 510 418C520 402 526 396 540 398";
  const rope = `${line(ropeD, 17)}${line(ropeD, 9, "#f6e3b4")}${line(ropeD, 9, "#c79a4a", 'stroke-dasharray="3 9" stroke-linecap="butt"')}
    <path d="M476 426C466 416 470 404 482 408C488 398 502 404 498 416C508 422 502 436 490 432C484 440 472 436 476 426Z" fill="#f6e3b4" stroke="${K}" stroke-width="6"/><path d="M480 418C486 414 492 418 492 424" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const plate = `<g transform="translate(76 398) rotate(-1)"><rect width="150" height="37" rx="6" fill="#fff" stroke="${K}" stroke-width="6"/><text x="75" y="27.5" text-anchor="middle" font-family="Archivo Narrow" font-weight="700" font-size="25" fill="${K}" textLength="128" lengthAdjust="spacingAndGlyphs">GJ 05 QA 404</text></g>`;

  ART.rickshaw = {
    w: 990, h: 560,
    sil: `<path d="${crate}${side}${bed}"/><path d="${lid}"/><path d="${p1}"/><path d="${p2}"/><circle cx="318" cy="446" r="56"/>
      <path d="M100 160L398 146L436 112L432 50Z"/><path d="M420 78L462 84L480 112L462 152L428 130Z"/><path d="M440 372L540 360L546 470L430 440Z"/>
      <g transform="${tilt}"><path d="${canopy}"/><path d="${lower}"/><path d="${cowl}"/><path d="${screen}"/><path d="M612 146H806V410H640Z"/><circle cx="968" cy="312" r="30"/><circle cx="594" cy="444" r="58"/><circle cx="878" cy="446" r="51"/></g>
      ${drops.map((d) => `${drop(d)}/>`).join("")}<circle cx="900" cy="410" r="76"/>`,
    art: `${defs}<g>
      ${out(p1, W, 8)}${line("M22 482C20 470 30 462 42 466", 5)}${line("M58 480C60 470 70 466 78 472", 5)}
      ${out(p2, W, 8)}${line("M506 486C506 478 512 474 520 476", 5)}
      ${crateArt}${bug}${lidArt}
      ${out(bed, "#7a4a2b", 9)}<path d="M66 414H438V421H66Z" fill="#a86b41"/>
      ${plate}${wheel(318, 446, 54)}
      <g transform="${tilt}">${rick}</g>${rope}${speed}
      ${drops.map((d) => `${drop(d)} fill="#46c3ea" stroke="${K}" stroke-width="6"/><path transform="translate(${d[0]} ${d[1]}) rotate(${d[2]}) scale(${d[3]})" d="M-7 10A8 8 0 0 0 0 17" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("")}
    </g>`,
  };
})();
