/**
 * A photograph of the desk. Where the processor draws the page, every sheet that lies in perspective costs time in
 * every frame, and one flat picture costs next to nothing. So there the desk is a picture until somebody touches it.
 *
 * The camera asks CSS where everything lies. Whatever state the desk is in, the picture and the scene look the same.
 */
import { pixelRatio, sheet } from "../../stage/craft";

const PLANES = ".env__shadow, .env__body > img, .env__sheet, .env__flap > img, .card__shadow, .card__edge, .card__face";
const BAND = 4; // rows drawn with one transform: over so few, perspective is straight to an eighth of a pixel
const MARGIN = 14; // room around a face for its shadow
const DWELL = 140; // ms a pointer has to stay before the scene wakes, so scrolling past does not wake it
const px = parseFloat;

const moving = (el) => el.getAnimations({ subtree: true }).filter((a) => a.timeline === document.timeline && a.playState === "running");

/** The way from an element's own pixels to those of `top`, as CSS has laid it. */
function place(el, top) {
  let way = new DOMMatrix();
  for (let n = el; n !== top; n = n.parentElement) {
    const s = getComputedStyle(n);
    const [ox, oy] = s.transformOrigin.split(" ").map(px);
    const shift = s.translate === "none" ? [] : s.translate.split(" ").map(px);
    way = new DOMMatrix()
      .translate(px(s.left) + px(s.marginLeft) + ox, px(s.top) + px(s.marginTop) + oy)
      .translate(...shift)
      .multiply(new DOMMatrix(s.transform))
      .translate(-ox, -oy)
      .multiply(way);
  }
  return way;
}

/** The words on a face. Every one of them is a single line in a box of its own. */
function setType(ctx, face) {
  const words = document.createTreeWalker(face, NodeFilter.SHOW_TEXT);
  while (words.nextNode()) {
    const text = words.currentNode.data;
    const box = words.currentNode.parentElement;
    const s = getComputedStyle(box);
    let [x, y] = [0, 0];
    for (let n = box; n !== face; n = n.offsetParent) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    ctx.fontStretch = s.fontStretch === "87.5%" ? "semi-condensed" : "normal"; // canvas knows only the named widths
    ctx.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
    const { width, fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText(text);
    y += (box.offsetHeight + up - down) / 2;
    if (s.textDecorationLine === "underline") {
      ctx.fillStyle = s.color;
      ctx.fillRect(x, y + px(s.textUnderlineOffset), width, 1);
      ctx.globalCompositeOperation = "destination-out"; // the line stops short of a descender
      ctx.lineWidth = 3;
      ctx.strokeText(text, x, y);
      ctx.globalCompositeOperation = "source-over";
    }
    for (const [, colour, dx, dy] of [...s.textShadow.matchAll(/(rgba?\(.+?\)) (\S+)px (\S+)px/g)].reverse()) {
      ctx.fillStyle = colour;
      ctx.fillText(text, x + px(dx), y + px(dy));
    }
    ctx.fillStyle = s.color;
    ctx.fillText(text, x, y);
  }
}

/** A face with everything on it, seen straight from above. Painted from the ink down to the paper. */
function flatten(face, s, w, h, sharp) {
  const picture = sheet((w + 2 * MARGIN) * sharp, (h + 2 * MARGIN) * sharp);
  const ctx = picture.getContext("2d");
  ctx.scale(sharp, sharp);
  ctx.translate(MARGIN, MARGIN);
  setType(ctx, face);
  for (const svg of face.querySelectorAll("svg")) {
    const at = getComputedStyle(svg);
    const { x, y, width } = svg.viewBox.baseVal;
    ctx.save();
    ctx.translate(px(at.left), px(at.top));
    ctx.scale(px(at.width) / width, px(at.width) / width);
    ctx.translate(-x, -y);
    ctx.fillStyle = at.color;
    svg.querySelectorAll("g > path").forEach((path) => ctx.fill(new Path2D(path.getAttribute("d"))));
    ctx.restore();
  }
  ctx.globalCompositeOperation = "destination-over";
  ctx.imageSmoothingQuality = "high";
  for (const img of [...face.querySelectorAll("img")].reverse()) {
    const at = getComputedStyle(img);
    ctx.globalAlpha = at.opacity;
    ctx.drawImage(img, 0, 0, px(at.width), px(at.height));
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = s.backgroundColor;
  ctx.fillRect(0, 0, w, h);
  const [, colour, , drop, soft] = s.boxShadow.match(/(rgba?\(.+?\)) (\S+)px (\S+)px (\S+)px/) || [];
  if (colour) {
    Object.assign(ctx, { shadowColor: colour, shadowOffsetY: drop * sharp, shadowBlur: soft * sharp });
    ctx.fillRect(0, 0, w, h); // a second time, because the shadow has to come under the paper
  }
  return picture;
}

/** Draws a flat picture into perspective. All sheets are parallel to the desk, so each row has one scale. */
function lay(ctx, m, [top, bottom], X, draw) {
  for (let y = Math.floor(top); y < bottom; y += BAND) {
    const Y = y + BAND / 2;
    const [a, c, e] = [m.m11 - m.m14 * X, m.m21 - m.m24 * X, m.m44 * X - m.m41];
    const [b, d, f] = [m.m12 - m.m14 * Y, m.m22 - m.m24 * Y, m.m44 * Y - m.m42];
    const det = a * d - b * c;
    const [u, v] = [(e * d - c * f) / det, (a * f - b * e) / det];
    const w = m.m14 * u + m.m24 * v + m.m44;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y, ctx.canvas.width, BAND);
    ctx.clip();
    ctx.setTransform(a / w, b / w, c / w, d / w, X - (a * u + c * v) / w, Y - (b * u + d * v) / w);
    draw();
    ctx.restore();
  }
}

function photograph(canvas, desk) {
  const k = pixelRatio();
  const [W, H] = [desk.offsetWidth, desk.offsetHeight];
  canvas.width = Math.round(W * k);
  canvas.height = Math.round(H * k);
  canvas.style.cssText = `width: ${W}px; height: ${H}px`;
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.imageSmoothingQuality = "high";

  const wood = desk.querySelector(".desk__wood");
  const cover = Math.max(canvas.width / wood.naturalWidth, canvas.height / wood.naturalHeight);
  const [across, down] = [wood.naturalWidth * cover, wood.naturalHeight * cover];
  ctx.drawImage(wood, (canvas.width - across) / 2, (canvas.height - down) / 2, across, down);

  const top = desk.querySelector(".desk__top");
  const lens = getComputedStyle(top.parentElement);
  const [ex, ey] = lens.perspectiveOrigin.split(" ").map(px);
  const eye = new DOMMatrix();
  eye.m34 = -1 / px(lens.perspective);
  const camera = new DOMMatrix().scale(k, k).translate(ex, ey).multiply(eye).translate(-ex, -ey).multiply(place(top, top.parentElement));

  const planes = [...top.querySelectorAll(PLANES)].map((el) => {
    const s = getComputedStyle(el);
    const [w, h] = [px(s.width), px(s.height)];
    const way = place(el, top);
    return { el, s, w, h, way, height: new DOMPoint(w / 2, h / 2).matrixTransform(way).z };
  });
  planes.sort((a, b) => a.height - b.height);

  for (const { el, s, w, h, way } of planes) {
    if (s.visibility === "hidden" || s.opacity === "0") continue;
    const m = camera.multiply(way);
    const corners = [[0, 0], [w, 0], [w, h], [0, h]].map(([u, v]) => {
      const p = new DOMPoint(u, v).matrixTransform(m);
      return [p.x / p.w, p.y / p.w];
    });
    const [p, q, r, t] = corners;
    if ((q[0] - p[0]) * (t[1] - p[1]) <= (q[1] - p[1]) * (t[0] - p[0])) continue; // it shows us its back

    if (el.matches(".card__edge")) {
      const stops = [...s.backgroundImage.matchAll(/(rgb\(.+?\))(?: ([\d.]+)%)?/g)];
      const crimson = ctx.createLinearGradient(0, 0, 0, h);
      stops.forEach(([, colour, at], i) => crimson.addColorStop(at ? at / 100 : i / (stops.length - 1), colour));
      ctx.setTransform((q[0] - p[0]) / w, (q[1] - p[1]) / w, (t[0] - p[0]) / h, (t[1] - p[1]) / h, ...p);
      ctx.fillStyle = stops.length ? crimson : s.backgroundColor;
      ctx.fillRect(0, 0, w, h);
      ctx.resetTransform();
      continue;
    }
    const rows = corners.map((c) => c[1]);
    const plain = el.tagName === "IMG";
    const rim = plain ? 0 : MARGIN;
    const picture = plain ? el : flatten(el, s, w, h, 2 * k);
    ctx.globalAlpha = s.opacity;
    lay(ctx, m, [Math.min(...rows) - rim * k, Math.max(...rows) + rim * k], (p[0] + r[0]) / 2, () => ctx.drawImage(picture, -rim, -rim, w + 2 * rim, h + 2 * rim));
    ctx.globalAlpha = 1;
  }

  const dark = desk.querySelector(".desk__dark");
  ctx.globalAlpha = getComputedStyle(dark).opacity;
  ctx.drawImage(dark, 0, 0, canvas.width, canvas.height);
}

/**
 * Keeps the picture in front of the scene, takes it again when something on the desk has changed, and steps aside
 * while the pointer or the keyboard is on the desk. It is back as soon as the page is about to move.
 */
export function keepStill(desk, lean, rest) {
  const [set, dark, canvas, ...leaning] = [".desk__set", ".desk__dark", ".desk__still", ".card__tilt", ".card__lit", ".env__tilt", ".env__shadow"].map((s) => desk.querySelector(s));
  const images = [...desk.querySelectorAll("img")];
  let [fresh, awake, ringed] = [false, false, false]; // the picture is up to date, the pointer is here, the focus is here
  let [turn, dwell, last] = [0, 0, null];
  const show = () => desk.toggleAttribute("data-still", fresh && !awake && !ringed);
  const busy = () => [set, dark].flatMap(moving);
  const calm = async () => {
    for (let runs = busy(); runs.length; runs = busy()) await Promise.allSettled(runs.map((a) => a.finished));
  };

  /* The picture shows the desk untouched, whatever the pointer is doing to it just now. */
  const take = () => {
    const held = leaning.map((el) => [el, el.style.cssText]);
    const jump = () => busy().forEach((a) => a.finish());
    desk.dataset.posing = "";
    held.forEach(([el]) => (el.style.cssText = ""));
    jump();
    photograph(canvas, desk);
    delete desk.dataset.posing;
    held.forEach(([el, css]) => (el.style.cssText = css));
    jump();
  };

  const renew = async () => {
    const mine = (turn += 1);
    fresh = false;
    show();
    await new Promise((done) => setTimeout(done, 120));
    await Promise.all([document.fonts.ready, ...images.map((img) => img.decode().catch(() => {}))]);
    await calm();
    if (mine !== turn) return;
    fresh = images.every((img) => img.naturalWidth); // without all of them the scene itself stays
    if (fresh) take();
    desk.dataset.ready = "";
    show();
  };

  const listening = new AbortController();
  const { signal } = listening;
  const sleep = () => {
    clearTimeout(dwell);
    dwell = 0;
    awake = false;
    rest();
    show();
  };
  const wake = (e) => {
    if (e.pointerType !== "mouse" || !(e.movementX || e.movementY)) return;
    last = e;
    if (dwell) return;
    dwell = setTimeout(() => {
      awake = true;
      show();
      lean(last);
    }, DWELL);
    for (const type of ["wheel", "keydown"]) addEventListener(type, sleep, { passive: true, once: true, signal });
  };
  const leave = async () => {
    last = null;
    rest();
    if (awake) await calm(); // the card lies down before the picture takes over
    if (!last && !signal.aborted) sleep();
  };
  const ring = (e) => {
    ringed = e.type === "focusin" && e.target.matches(":focus-visible");
    show();
  };
  for (const [type, run] of Object.entries({ pointermove: wake, pointerleave: leave, focusin: ring, focusout: ring })) {
    desk.addEventListener(type, run, { passive: true, signal });
  }
  const changes = new MutationObserver(renew);
  changes.observe(desk, { attributeFilter: ["data-lamp"] });
  changes.observe(set, { subtree: true, childList: true, characterData: true, attributeFilter: ["data-open", "data-back", "data-take"] });

  return {
    renew,
    stop() {
      turn += 1;
      clearTimeout(dwell);
      listening.abort();
      changes.disconnect();
      desk.removeAttribute("data-still");
    },
  };
}
