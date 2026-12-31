#!/usr/bin/env node
/**
 * Walks through everything a visitor can do and checks what happens. Runs in under a minute.
 *
 *   node tools/qa/flows.mjs [--url http://localhost:4173] [--only vault,links]
 *
 * Groups: load, arrive, vault, viewer, links, keys, language, print, films, cards, movie, scenes, phone, calm
 * They are independent and run three at a time, each in its own browser window.
 */
import { chromium } from "playwright-core";
import { withSlot } from "../lib/lock.mjs";

const opt = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? null : process.argv[i + 1];
};
const URL_ = (opt("url") || "http://localhost:4173").replace(/\/$/, "");
const only = opt("only")?.split(",");
const results = [];

const hash = (page) => page.evaluate(() => location.hash);
const openSheets = (page) => page.evaluate(() => document.querySelectorAll("dialog[open]").length);
const settle = (page, ms = 450) => page.waitForTimeout(ms);
/** Sheets leave with a short animation, which takes longer on a busy computer: wait for the result, not for a time. */
const sheetsLeft = (page, count) => page.waitForFunction((n) => document.querySelectorAll("dialog[open]").length === n, count, { timeout: 4000 }).catch(() => {});
/** Ids used twice, and url(#…) or aria references that point at nothing. Both break things without a word in the console. */
const idTrouble = (page) =>
  page.evaluate(() => {
    const ids = {};
    document.querySelectorAll("[id]").forEach((e) => (ids[e.id] = (ids[e.id] || 0) + 1));
    const trouble = new Set(Object.keys(ids).filter((id) => ids[id] > 1).map((id) => `#${id} is there ${ids[id]} times`));
    const need = (id, by) => ids[id] || trouble.add(`#${id} is missing (${by})`);
    for (const e of document.querySelectorAll("*")) {
      for (const { name, value } of e.attributes) {
        if (name === "src" || name === "srcset") continue;
        for (const m of value.matchAll(/url\(["']?#([^"')]+)/g)) need(m[1], name);
        if (/^aria-(labelledby|describedby|controls|activedescendant)$/.test(name)) value.split(/\s+/).filter(Boolean).forEach((id) => need(id, name));
      }
    }
    return [...trouble].slice(0, 6).join(", ");
  });
const inView = (page, sel) =>
  page.evaluate((s) => {
    const r = document.querySelector(s)?.getBoundingClientRect();
    return r ? Math.round(r.top) : null;
  }, sel);

const groups = {
  async load({ page, check, visit, requests }) {
    await page.addInitScript(() => {
      new MutationObserver(() => {
        const drape = document.querySelector(".drape--opening");
        if (drape) window.__drape = { seen: true, blocks: getComputedStyle(drape).pointerEvents !== "none" };
      }).observe(document, { childList: true, subtree: true });
    });
    await visit("/");
    await settle(page, 1500);
    const early = requests.slice();
    const outside = early.filter((r) => !r.url.startsWith(URL_) && !r.url.startsWith("data:"));
    check("the first load asks no other server for anything", !outside.length, outside.slice(0, 3).map((r) => r.url).join(" "));
    const vaultIds = await page.evaluate(async () => {
      const seen = [...document.querySelectorAll("img")].map((i) => i.currentSrc || i.src);
      return seen.filter((s) => /masters\//.test(s));
    });
    check("no full-size master is loaded", !vaultIds.length && !early.some((r) => r.url.includes("/masters/")), vaultIds.join(" "));
    check("the page has one h1 and it is the name", (await page.locator("h1").allInnerTexts()).join("|").replace(/\s+/g, " ").toLowerCase().includes("ved mangukiya") && (await page.locator("h1").count()) === 1);
    const italics = await page.evaluate(() => [...document.querySelectorAll("h1,h2,h3,p,span,a,button")].filter((e) => getComputedStyle(e).fontStyle === "italic").length);
    check("nothing is set in italics", italics === 0, `${italics} elements`);
    await page.waitForSelector("#contact", { state: "attached" });
    const ids = await idTrouble(page);
    check("every id is used once and every reference finds its target", !ids, ids);
    const drape = await page.evaluate(() => window.__drape || {});
    check("the page opens with a curtain that never blocks a click", drape.seen && !drape.blocks, JSON.stringify(drape));
    await page.waitForFunction(() => !document.querySelector(".drape"), null, { timeout: 6000 }).catch(() => {});
    check("the curtain is taken out of the page afterwards", (await page.locator(".drape").count()) === 0);
  },

  async arrive({ page, check, visit }) {
    await visit("/#process");
    await settle(page, 1800);
    check("a link to an act lands on it", Math.abs(await inView(page, "#process")) < 80, `${await inView(page, "#process")}px`);
    await visit("/");
    await settle(page, 900);
    await page.evaluate(() => document.querySelector("#reels").scrollIntoView({ behavior: "instant" }));
    await settle(page, 1200);
    const before = await inView(page, "#reels");
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector("#contact", { state: "attached" });
    await settle(page, 1800);
    const after = await inView(page, "#reels");
    check("a reload keeps your place", Math.abs(after - before) < 200, `${before}px, then ${after}px`);
    // A slow phone and a quick hand: the key comes before the far acts have had their layout.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    await page.goto("about:blank");
    await page.goto(`${URL_}/`, { waitUntil: "load" });
    await page.waitForSelector("#contact", { state: "attached", timeout: 20000 });
    const waiting = await page.evaluate(() => document.querySelectorAll("[data-far]").length);
    await page.keyboard.press("6");
    await page.waitForFunction(() => !document.querySelector("[data-far]"), null, { timeout: 20000 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await settle(page, 2500);
    const landed = await inView(page, "#process");
    check("a key pressed while the page is being laid out still lands", waiting > 0 && Math.abs(landed) <= 4, `${landed}px, ${waiting} blocks were waiting`);
    await page.route("**/assets/Programme-*.js", (route) => route.abort());
    await page.goto("about:blank");
    await page.goto(`${URL_}/`, { waitUntil: "load" });
    await settle(page, 1500);
    check("without the second file the opening still works and says so", (await page.locator("h1").count()) === 1 && (await page.locator("[role=alert] button").count()) === 1);
  },

  async vault({ page, check, visit, requests }) {
    await visit("/");
    await settle(page, 1200);
    const before = requests.filter((r) => r.type === "image").map((r) => r.url);
    await page.keyboard.press("v");
    await page.waitForSelector("dialog[open] li[data-id]", { timeout: 9000 });
    await settle(page, 900);
    check("V opens the vault with all 50", (await page.locator("dialog[open] li[data-id]").count()) === 50, String(await page.locator("dialog[open] li[data-id]").count()));
    check("the address says #vault", (await hash(page)) === "#vault", await hash(page));
    const ids = await page.evaluate(() => [...document.querySelectorAll("dialog[open] li[data-id]")].map((li) => li.dataset.id));
    const hung = await page.evaluate(() => [...document.querySelectorAll("article[id^='work-']")].map((el) => el.id.slice(5)));
    const early = ids.filter((id) => !hung.includes(id) && before.some((url) => new RegExp(`/posts/${id}[-.]`).test(url)));
    check("not one picture of the works that are only in the vault was fetched before it opened", ids.length === 50 && hung.length > 5 && !early.length, early.join(" "));
    await page.keyboard.press("/");
    await page.keyboard.type("comic");
    await settle(page, 700);
    const found = await page.locator("dialog[open] li[data-id]").count();
    check("search narrows it down", found >= 1 && found < 12, `${found} left`);
    await page.keyboard.press("Escape");
    await settle(page);
    check("Esc in the search clears it first", (await page.locator("dialog[open] li[data-id]").count()) === 50 && (await openSheets(page)) === 1);
    await page.keyboard.press("Escape");
    await sheetsLeft(page, 0);
    check("Esc closes the vault", (await openSheets(page)) === 0 && (await hash(page)) === "", `${await openSheets(page)} ${await hash(page)}`);
    check("the page can be scrolled again", await page.evaluate(() => !document.documentElement.classList.contains("modal-open")));
  },

  async viewer({ page, check, visit }) {
    await visit("/#vault");
    await page.waitForSelector("dialog[open] li[data-id] button", { timeout: 9000 });
    await settle(page, 700);
    await page.locator("dialog[open] li[data-id] button").nth(2).click();
    await page.waitForSelector(".viewer__art img", { timeout: 9000 });
    await settle(page, 600);
    check("a design opens on top of the vault", (await openSheets(page)) === 2);
    const ids = await idTrouble(page);
    check("every id is still used once with both open", !ids, ids);
    const first = await hash(page);
    check("the address names the design", /^#design\/[\w-]+$/.test(first), first);
    await page.keyboard.press("ArrowRight");
    await settle(page, 700);
    const second = await hash(page);
    check("the arrow key goes to the next one", second !== first && /^#design\//.test(second), second);
    await page.keyboard.press("x");
    await page.waitForSelector("dialog[open] svg.fw", { timeout: 5000 }).catch(() => {});
    check("X draws the framework", (await page.locator("dialog[open] svg.fw").count()) === 1);
    await page.keyboard.press("x");
    await page.keyboard.press("z");
    await settle(page, 900);
    check("Z opens the zoom", (await openSheets(page)) === 3);
    await page.keyboard.press("Escape");
    await sheetsLeft(page, 2);
    check("Esc closes only the zoom", (await openSheets(page)) === 2);
    await page.goBack();
    await sheetsLeft(page, 1);
    await settle(page, 300);
    check("Back closes the design and keeps the vault", (await openSheets(page)) === 1 && (await hash(page)) === "#vault", `${await openSheets(page)} ${await hash(page)}`);
    const focus = await page.evaluate(() => document.activeElement?.closest("li[data-id]")?.dataset.id || document.activeElement?.className);
    check("focus returns to a picture in the vault", Boolean(focus), String(focus));
  },

  async links({ page, check, visit }) {
    await visit("/#design/ignis-cinema-poster");
    await page.waitForSelector(".viewer__art img", { timeout: 12000 });
    check("a shared link opens that design", (await page.locator("#viewer-title").innerText()).toLowerCase().includes("ignis"));
    await page.keyboard.press("ArrowRight");
    await settle(page, 700);
    await page.locator(".viewer__close").click();
    await sheetsLeft(page, 0);
    await settle(page, 300);
    check("closing it stays on the site", page.url().startsWith(URL_) && (await openSheets(page)) === 0 && (await page.locator("#top").count()) === 1, page.url());
    await visit("/#design/there-is-no-such-thing");
    await page.waitForFunction(() => !location.hash, null, { timeout: 9000 }).catch(() => {});
    await settle(page, 300);
    check("a wrong link just shows the page", (await openSheets(page)) === 0 && (await hash(page)) === "");
    await visit("/#vault/client");
    await page.waitForSelector("dialog[open] li[data-id]", { timeout: 9000 });
    await settle(page, 600);
    check("#vault/client shows the 6 client pieces", (await page.locator("dialog[open] li[data-id]").count()) === 6, String(await page.locator("dialog[open] li[data-id]").count()));
  },

  async keys({ page, check, visit }) {
    await visit("/");
    await settle(page, 1500);
    // The opening is pinned on wide screens and always looks "in place", so for it only the scroll position counts.
    const off = (id) => (id === "top" ? page.evaluate(() => Math.round(scrollY)) : inView(page, `#${id}`));
    /** Waits until the page has stood still for a moment. */
    const rest = async () => {
      for (let last = -1, calm = 0; calm < 3; ) {
        await settle(page, 150);
        const y = await page.evaluate(() => scrollY);
        calm = y === last ? calm + 1 : 0;
        last = y;
      }
    };
    for (const [key, id] of [["2", "journey"], ["4", "work"], ["7", "contact"], ["1", "top"]]) {
      await page.keyboard.press(key);
      await settle(page, 500);
      await rest();
      check(`${key} goes to ${id}`, Math.abs(await off(id)) < 4, `${await off(id)}px`);
    }
    await page.mouse.move(640, 400);
    await page.keyboard.press("1");
    await settle(page, 300);
    await page.mouse.wheel(0, 1200);
    await rest();
    check("a key that has nothing to do does not pull the page back later", (await off("top")) === 1200, `${await off("top")}px`);
    await page.keyboard.press("6");
    await page.waitForFunction(() => scrollY > 3000, null, { polling: 20, timeout: 8000 });
    await page.mouse.wheel(0, 120);
    await rest();
    check("the wheel stops a glide", (await off("process")) > 900, `${await off("process")}px before it`);
    const lamp = () => page.locator(".nav__tool--lamp").getAttribute("aria-pressed");
    const was = await lamp();
    await page.keyboard.press("l");
    await settle(page, 300);
    check("L switches the room lights", (await lamp()) !== was);
    const sound = () => page.locator(".nav__tool").nth(1).getAttribute("aria-pressed");
    const on = await sound();
    await page.keyboard.press("s");
    await settle(page, 200);
    check("S switches the sound", (await sound()) !== on);
  },

  async language({ page, check, visit }) {
    await visit("/");
    await settle(page, 1200);
    const gujarati = await page.evaluate(() => performance.getEntriesByType("resource").filter((r) => /noto-gujarati/.test(r.name)).length);
    check("English visitors do not download the Gujarati font", gujarati === 0);
    await page.keyboard.press("g");
    await settle(page, 700);
    check("G switches to Gujarati", (await page.evaluate(() => document.documentElement.lang)) === "gu");
    // Blocks that have no layout yet have no innerText.
    await page.waitForFunction(() => !document.querySelector("[data-far]"), null, { timeout: 15000 }).catch(() => {});
    const text = await page.evaluate(() => document.body.innerText);
    check("no Devanagari letters", !/[\u0900-\u0963\u0966-\u097F]/.test(text), (text.match(/.{0,20}[\u0900-\u0963\u0966-\u097F].{0,20}/) || [""])[0]);
    const guShare = (text.match(/[\u0A80-\u0AFF]/g) || []).length;
    check("the page is really in Gujarati", guShare > 1500, `${guShare} letters`);
    await page.reload({ waitUntil: "load" });
    await settle(page, 900);
    check("the choice is remembered", (await page.evaluate(() => document.documentElement.lang)) === "gu");
  },

  async print({ page, check, visit }) {
    await page.addInitScript(() => (window.print = () => (window.__printed = document.title)));
    await visit("/");
    await settle(page, 1200);
    check("the CV is not in the page until it is needed", (await page.locator("#print-cv").count()) === 0);
    await page.keyboard.press("p");
    await page.waitForFunction(() => window.__printed, null, { timeout: 15000 });
    check("P prints four sheets", (await page.locator("#print-cv .cv-sheet").count()) === 4);
    check("the PDF gets a proper name", (await page.evaluate(() => window.__printed)) === "Ved Mangukiya CV");
    await page.evaluate(() => dispatchEvent(new Event("afterprint")));
    await settle(page, 2000);
    check("it is taken away afterwards", (await page.locator("#print-cv").count()) === 0 && (await page.title()) !== "Ved Mangukiya CV");
  },

  async films({ page, check, visit, requests }) {
    await visit("/");
    await settle(page, 1200);
    check("no player is loaded with the page", !requests.some((r) => /drive\.google|\.mp4/.test(r.url)));
    await visit("/#film/mk-advisor");
    await page.waitForSelector("dialog[open]", { timeout: 9000 });
    await settle(page, 1500);
    check("a film opens by its link", (await openSheets(page)) === 1);
    await page.keyboard.press("Escape");
    await sheetsLeft(page, 0);
    check("Esc closes the film", (await openSheets(page)) === 0);
    await visit("/#screens/2");
    await page.waitForSelector("dialog[open]", { timeout: 9000 });
    check("the Docs Formify screens open by link", (await openSheets(page)) === 1);
  },

  async cards({ page, context, check, visit }) {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(URL_).origin });
    await visit("/#contact");
    await settle(page, 1500);
    const board = () => page.evaluate(() => navigator.clipboard.readText());
    const state = () => page.evaluate(() => `${document.querySelector(".env").dataset.open ?? "shut"}, ${document.querySelector(".card").dataset.back ?? "front"}`);
    await page.evaluate(() => navigator.clipboard.writeText("untouched"));
    const first = await state();
    await page.locator(".env__button").click();
    await settle(page, 1400);
    const opened = await state();
    check("clicking the envelope opens it", opened !== first, `${first}, then ${opened}`);
    check("and copies nothing", (await board()) === "untouched", await board());
    await page.locator(".card__front").click();
    await settle(page, 1100);
    const turned = await state();
    check("clicking the card turns it over and copies nothing", turned !== opened && (await board()) === "untouched", `${turned}, ${await board()}`);
    const tabs = page.locator(".tab__button");
    check("both cards have a copy button of their own", (await tabs.count()) === 2, String(await tabs.count()));
    for (let i = 0; i < (await tabs.count()); i += 1) {
      await page.evaluate(() => navigator.clipboard.writeText("untouched"));
      await tabs.nth(i).click();
      await settle(page, 500);
      check(`copy button ${i + 1} copies the address and moves neither card`, /@/.test(await board()) && (await state()) === turned, `${await state()}, ${await board()}`);
    }
  },

  async movie({ page, check, visit }) {
    await visit("/");
    await settle(page, 3200);
    await page.keyboard.press("m");
    await page.waitForSelector("[data-movie]", { timeout: 6000 });
    const y = () => page.evaluate(() => Math.round(scrollY));
    /** The film holds on its best frames, so look for a while. */
    const moves = async (looks = 12) => {
      for (const from = await y(); looks; looks -= 1) {
        await settle(page, 600);
        if ((await y()) !== from) return true;
      }
      return false;
    };
    check("M plays the film", await moves());
    await page.keyboard.press("Space");
    await settle(page, 700);
    check("Space holds it", !(await moves(3)));
    await page.keyboard.press("Space");
    check("Space again lets it run on", await moves());
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[data-movie]"), null, { timeout: 4000 }).catch(() => {});
    check("Esc gives the page back", (await page.locator("[data-movie]").count()) === 0 && !(await moves(2)));
    const left = await y();
    await page.mouse.move(700, 400);
    await page.mouse.wheel(0, 300);
    await settle(page, 800);
    check("and it scrolls as before", (await y()) !== left);
  },

  /** A pinned scene is a function of the scroll: coming from below, it must look exactly as it did coming from above. */
  async scenes({ page, check, visit }) {
    await visit("/#journey");
    await settle(page, 1500);
    /** What can be seen of a scene: the inline styles of everything that is not hidden, and a small print of every canvas. */
    const looks = (scene) =>
      page.evaluate((s) => {
        const small = document.createElement("canvas");
        const [w, h] = [(small.width = 48), (small.height = 30)];
        const c = small.getContext("2d", { willReadFrequently: true });
        return [...document.querySelectorAll(`${s}, ${s} [style], ${s} canvas`)]
          .filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
          .map((e) => {
            let print = "";
            if (e.matches("canvas") && e.width > 1) {
              c.clearRect(0, 0, w, h);
              c.drawImage(e, 0, 0, w, h);
              print = c.getImageData(0, 0, w, h).data.reduce((sum, v) => (sum * 31 + (v >> 4)) | 0, 7);
            }
            return `${e.className} | ${e.getAttribute("style") || ""} | ${print}`;
          })
          .join("\n");
      }, scene);
    /** Scenes follow the scroll with a little weight: goes there and looks once everything has come to rest. */
    const lookAt = async (scene, y) => {
      await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y);
      await settle(page, 900);
      let last = await looks(scene);
      for (let tries = 0; tries < 12; tries += 1) {
        await settle(page, 350);
        const now = await looks(scene);
        if (now === last) break;
        last = now;
      }
      return last;
    };
    for (const scene of [".mount", ".tfall", ".theatre", ".shipin"]) {
      const middle = await page.evaluate((s) => {
        const el = document.querySelector(s);
        return el && Math.round(el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * 0.45);
      }, scene);
      if (middle === null) {
        check(`${scene} is on the page`, false);
        continue;
      }
      await lookAt(scene, middle - 500);
      const down = await lookAt(scene, middle);
      const beyond = await lookAt(scene, middle + 500);
      const up = await lookAt(scene, middle);
      const [a, b] = [down.split("\n"), up.split("\n")];
      const odd = a.findIndex((line, i) => line !== b[i]);
      check(`${scene} moves with the scroll and comes back exactly`, down === up && beyond !== down, down === up ? "it did not move" : `it came back different: ${a[odd]?.slice(0, 160)} / ${b[odd]?.slice(0, 160)}`);
    }
  },

  async phone({ context, check, visit, page }) {
    void context;
    await page.setViewportSize({ width: 390, height: 844 });
    await visit("/");
    await settle(page, 1300);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check("nothing is wider than the phone", wide <= 0, `${wide}px`);
    const dock = await page.evaluate(() => {
      const d = document.querySelector(".dock").getBoundingClientRect();
      return Math.round(innerHeight - d.bottom);
    });
    check("the dock sits at the bottom edge", dock === 0, `${dock}px`);
    await page.locator(".dock .nav__vault").click();
    await page.waitForSelector("dialog[open] li[data-id]", { timeout: 9000 });
    await settle(page, 800);
    check("the vault opens from the dock", (await page.locator("dialog[open] li[data-id]").count()) === 50);
    const over = await page.evaluate(() => {
      const d = document.querySelector("dialog[open]");
      return d.scrollWidth - d.clientWidth;
    });
    check("and it fits the phone", over <= 1, `${over}px`);
  },

  async calm({ page, check, visit }) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await visit("/");
    await settle(page, 900);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity && !(a.timeline instanceof (window.ScrollTimeline || function () {}))).length);
    check("reduced motion: nothing loops", running === 0, `${running} endless animations`);
    const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((e) => getComputedStyle(e).opacity === "0" && (e.innerText.trim() || e.matches("img, svg, canvas") || e.querySelector("img, svg, canvas"))).length);
    check("reduced motion: nothing waits hidden", hidden === 0, `${hidden} hidden`);
    check("reduced motion: no torch over the name", (await page.locator("#top[data-torch]").count()) === 0);
  },
};

await withSlot("flows", 1, async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--mute-audio"] });
  const queue = Object.entries(groups).filter(([name]) => !only || only.includes(name));
  const worker = async () => {
    while (queue.length) {
      const [name, run] = queue.shift();
      const phone = name === "phone";
      const context = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 });
      const page = await context.newPage();
      page.setDefaultTimeout(9000);
      const requests = [];
      const noise = [];
      page.on("request", (r) => requests.push({ url: r.url(), type: r.resourceType() }));
      page.on("pageerror", (e) => noise.push(`exception: ${e.message.slice(0, 200)}`));
      // Google's film player writes errors of its own. Only ours count.
      page.on("console", (m) => m.type() === "error" && !/drive\.google|youtube|third-party|net::ERR_ABORTED|unload is not allowed/.test(m.text() + m.location().url) && noise.push(`console: ${m.text().slice(0, 200)}`));
      page.on("response", (r) => r.status() >= 400 && r.url().startsWith(URL_) && noise.push(`HTTP ${r.status()} ${r.url().slice(URL_.length)}`));
      const lines = [];
      const check = (what, ok, detail = "") => {
        lines.push(`${ok ? "✓" : "✗"} ${what}${!ok && detail ? `  (${detail})` : ""}`);
        results.push(Boolean(ok));
      };
      const visit = async (path) => {
        // A changed hash alone would not load the page again.
        await page.goto("about:blank");
        await page.goto(`${URL_}${path}`, { waitUntil: "load" });
        await page.waitForSelector("#contact", { state: "attached", timeout: 15000 });
      };
      try {
        await run({ page, context, check, visit, requests });
      } catch (e) {
        check(`${name} stopped`, false, e.message.split("\n")[0]);
      }
      // The last check of "arrive" takes a file away on purpose.
      const real = name === "arrive" ? noise.filter((n) => !/Programme-|dynamically imported|ERR_FAILED/.test(n)) : noise;
      check("no errors in the console", !real.length, [...new Set(real)].slice(0, 4).join(" | "));
      await context.close();
      console.log(`\n${name}\n  ${lines.join("\n  ")}`);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  await browser.close();
});
const bad = results.filter((r) => !r).length;
console.log(`\n${results.length - bad} of ${results.length} checks passed`);
process.exitCode = bad ? 1 : 0;
