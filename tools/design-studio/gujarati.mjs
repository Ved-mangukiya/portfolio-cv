#!/usr/bin/env node
/**
 * The Gujarati side of the design records: case studies, colour roles, page names and the words on the X-Ray.
 * The English lives in meta/<id>.json, its translation in gu/<id>.json. build-data.mjs turns the translations into
 * src/config/designs/gu.js, which only a visitor who reads the site in Gujarati downloads.
 *
 *   node tools/design-studio/gujarati.mjs --sheet <id>   prints the English in the shape gu/<id>.json must have
 *   node tools/design-studio/gujarati.mjs [id …]         checks translations against the English, all of them by default
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const json = (file) => JSON.parse(readFileSync(file, "utf8"));

/** Everything in a record that has English only. */
export function sheetOf(post) {
  const { palette, ...study } = post.caseStudy || {};
  const f = post.framework;
  return {
    ...(post.caseStudy && { caseStudy: { ...study, palette: palette.map((c) => c.role) } }),
    framework: { ratioLabel: f.ratioLabel, guides: (f.guides || []).map((g) => g.label || null), eyeFlow: f.eyeFlow.map((s) => s.label) },
    ...(post.gallery && { gallery: post.gallery.map((g) => g.label) }),
  };
}

const GUJARATI = /[\u0A80-\u0AFF]/;
const figures = (s) => (s.match(/\d+(?:[.,]\d+)*/g) || []).sort();
/** Characters as the eye counts them: a vowel sign or a joined consonant is not one more. */
const width = (s) => [...new Intl.Segmenter("gu", { granularity: "grapheme" }).segment(s)].length;
const LONGEST = { guides: 24, eyeFlow: 40, palette: 30, gallery: 40 };

export function checkGujarati(post, gu) {
  const bad = [];
  const look = (en, to, at) => {
    if (Array.isArray(en)) {
      if (!Array.isArray(to) || to.length !== en.length) return bad.push(`${at} needs ${en.length} entries, has ${to?.length ?? "none"}`);
      return en.forEach((v, i) => look(v, to[i], `${at}[${i}]`));
    }
    if (en && typeof en === "object") {
      for (const key of new Set([...Object.keys(en), ...Object.keys(to || {})])) {
        if (!(key in en)) bad.push(`${at}.${key} does not exist in the English`);
        else look(en[key], to?.[key], at ? `${at}.${key}` : key);
      }
      return undefined;
    }
    if (en === null) return to === null || bad.push(`${at} must be null, the English has no words here`);
    if (typeof to !== "string" || !to.trim()) return bad.push(`${at} is missing`);
    // A line that is only names, sizes and signs may stay as it is.
    if (!GUJARATI.test(to) && /[a-z]{3}/.test(en) && to !== en) bad.push(`${at} has no Gujarati: ${to}`);
    if (/[\u0900-\u097F]/.test(to)) bad.push(`${at} has Hindi letters or a danda: ${to}`);
    if (/[\u0AE6-\u0AEF]/.test(to) && !/[\u0AE6-\u0AEF]/.test(en)) bad.push(`${at} has Gujarati digits: ${to}`);
    const [a, b] = [figures(en), figures(to)];
    if (a.join() !== b.join()) bad.push(`${at} has other figures: ${a.join(" ") || "none"} in English, ${b.join(" ") || "none"} in Gujarati`);
    const hex = (s) => (s.match(/#[0-9a-f]{6}/gi) || []).join();
    if (hex(en) !== hex(to)) bad.push(`${at} has other colour codes`);
    if (/!/.test(to) && !/!/.test(en)) bad.push(`${at} has an exclamation mark`);
    if (/—/.test(to) && !/—/.test(en)) bad.push(`${at} has a long dash`);
    const most = LONGEST[at.match(/(guides|eyeFlow|palette|gallery)\[/)?.[1]];
    if (most && width(to) > most) bad.push(`${at} is ${width(to)} letters long, ${most} fit: ${to}`);
    return undefined;
  };
  look(sheetOf(post), gu, "");
  return bad;
}

export const readGujarati = (id) => {
  const file = join(ROOT, "gu", `${id}.json`);
  return existsSync(file) ? json(file) : null;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const post = (id) => json(join(ROOT, "meta", `${id}.json`));
  if (args[0] === "--sheet") console.log(JSON.stringify(sheetOf(post(args[1])), null, 2));
  else {
    const ids = args.length ? args : readdirSync(join(ROOT, "meta")).filter((n) => n.endsWith(".json")).map((n) => n.slice(0, -5));
    let wrong = 0;
    for (const id of ids) {
      const gu = readGujarati(id);
      const bad = gu ? checkGujarati(post(id), gu) : ["not translated yet"];
      if (!bad.length) continue;
      wrong += 1;
      console.log(`✗ ${id}\n  - ${bad.join("\n  - ")}`);
    }
    console.log(wrong ? `${wrong} of ${ids.length} need work` : `✓ ${ids.length} checked`);
    process.exitCode = wrong ? 1 : 0;
  }
}
