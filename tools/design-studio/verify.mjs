#!/usr/bin/env node
/**
 * Checks finished designs.
 *
 *   node tools/design-studio/verify.mjs <id> [<id> …]   one or more designs, while working on them
 *   node tools/design-studio/verify.mjs --all            the whole archive of 50, plus the contact sheet
 *
 * --all also writes sources.json (every photo credit in one file) and contact-sheet-50.png.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { isTiled } from "../lib/tiled.mjs";
import { validatePost } from "./schema.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = join(ROOT, "..", "..");
const PUBLIC = join(REPO, "public");
const BANNED = /shutterstock|gettyimages|istockphoto|alamy|dreamstime|123rf|vecteezy|depositphotos/i;
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const metaIds = () =>
  readdirSync(join(ROOT, "meta"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(".json", ""));

const args = process.argv.slice(2);
const all = args.includes("--all");
const ids = all ? metaIds() : args.filter((a) => !a.startsWith("--"));
if (!ids.length) {
  console.error("Usage: verify.mjs <id> …  or  verify.mjs --all");
  process.exit(1);
}

async function checkImage(path, { minWidth = 0, minKb = 0, maxKb = Infinity } = {}) {
  const file = join(PUBLIC, path);
  if (!existsSync(file)) return [`missing public/${path}`];
  const size = statSync(file).size / 1024;
  const out = [];
  if (size < minKb || size > maxKb) out.push(`public/${path} is ${size.toFixed(1)}KB, expected ${minKb}-${maxKb}KB`);
  try {
    const { channels } = await sharp(file).stats();
    if (channels.every((c) => c.stdev < 1)) out.push(`public/${path} is a flat blank image`);
    const m = await sharp(file).metadata();
    if (m.width < minWidth) out.push(`public/${path} is ${m.width}px wide, needs ${minWidth}px`);
    if (await isTiled(file)) out.push(`public/${path} is one tile repeated, a capture fault: render it again`);
  } catch (e) {
    out.push(`public/${path} is corrupt (${e.message})`);
  }
  return out;
}

async function checkDesign(id) {
  const metaFile = join(ROOT, "meta", `${id}.json`);
  if (!existsSync(metaFile)) return [`meta/${id}.json does not exist`];
  let post;
  try {
    post = json(metaFile);
  } catch (e) {
    return [`meta/${id}.json is not valid JSON: ${e.message}`];
  }
  const problems = validatePost(post);
  if (post.id !== id) problems.push(`id is "${post.id}" inside meta/${id}.json`);

  const image = post.image || `portfolio/posts/${id}.webp`;
  const thumb = post.thumb || `portfolio/posts/${id}-600.webp`;
  const isNew = existsSync(join(ROOT, "templates", id));
  problems.push(...(await checkImage(image, { minWidth: 800 })));
  problems.push(...(await checkImage(thumb, { minKb: 5, maxKb: 150 })));
  for (const g of post.gallery || []) {
    problems.push(...(await checkImage(g.image, { minWidth: 800 })));
    if (g.image !== image) problems.push(...(await checkImage(g.image.replace(/\.webp$/, "-600.webp"), { minWidth: 600, maxKb: 150 })));
  }

  if (isNew) {
    const pages = readdirSync(join(ROOT, "templates", id)).filter((f) => /^p\d+\.html$/.test(f));
    for (const name of [id, ...pages.map((p) => `${id}-${p.replace(".html", "")}`)]) {
      problems.push(...(await checkImage(`portfolio/masters/${name}.png`, { minWidth: 800 })));
    }
    const listed = new Set((post.gallery || []).map((g) => g.image));
    for (const p of pages) {
      const expected = `portfolio/posts/${id}-${p.replace(".html", "")}.webp`;
      if (!listed.has(expected)) problems.push(`${p} was rendered but is not in the gallery`);
    }
    for (const f of readdirSync(join(ROOT, "templates", id)).filter((n) => n.endsWith(".html"))) {
      if (/lorem ipsum|dolor sit amet/i.test(readFileSync(join(ROOT, "templates", id, f), "utf8"))) {
        problems.push(`${f} contains lorem ipsum`);
      }
    }
  }

  const sourcesFile = join(ROOT, "sources", `${id}.json`);
  for (const s of existsSync(sourcesFile) ? json(sourcesFile) : []) {
    for (const field of ["provider", "author", "license", "pageUrl", "dimensions", "sha256"]) {
      if (!s[field]) problems.push(`photo ${s.name} has no ${field}`);
    }
    if (BANNED.test(JSON.stringify(s))) problems.push(`photo ${s.name} comes from a banned stock site`);
    const file = join(REPO, s.localFile);
    if (existsSync(file) && createHash("sha256").update(readFileSync(file)).digest("hex") !== s.sha256) {
      problems.push(`photo ${s.name} does not match its recorded sha256`);
    }
  }
  return problems;
}

async function contactSheet(posts) {
  const cell = { w: 300, h: 300, gap: 14, label: 30 };
  const cols = 5;
  const rows = Math.ceil(posts.length / cols);
  const W = cols * (cell.w + cell.gap) + cell.gap;
  const H = rows * (cell.h + cell.label + cell.gap) + cell.gap;
  const layers = (
    await Promise.all(
      posts.map(async (p, i) => {
        const left = cell.gap + (i % cols) * (cell.w + cell.gap);
        const top = cell.gap + Math.floor(i / cols) * (cell.h + cell.label + cell.gap);
        const img = await sharp(join(PUBLIC, p.thumb || `portfolio/posts/${p.id}-600.webp`))
          .resize(cell.w, cell.h, { fit: "contain", background: "#1c1e21" })
          .toBuffer();
        const text = `${String(i + 1).padStart(2, "0")} ${p.id}`.slice(0, 34);
        return [
          { input: img, left, top },
          {
            input: Buffer.from(
              `<svg width="${cell.w}" height="${cell.label}"><text x="2" y="19" font-family="Menlo, monospace" font-size="13" fill="#d4b483">${text}</text></svg>`
            ),
            left,
            top: top + cell.h,
          },
        ];
      })
    )
  ).flat();
  const file = join(ROOT, "contact-sheet-50.png");
  await sharp({ create: { width: W, height: H, channels: 3, background: "#141619" } })
    .composite(layers)
    .png({ palette: true, effort: 7 })
    .toFile(file);
  return file;
}

const results = await Promise.all(ids.map(async (id) => [id, await checkDesign(id)]));
let failures = 0;
for (const [id, problems] of results) {
  if (!problems.length) {
    if (!all) console.log(`✓ ${id}`);
    continue;
  }
  failures += problems.length;
  console.log(`✗ ${id}`);
  problems.forEach((p) => console.log(`  - ${p}`));
}

if (all) {
  const posts = ids.map((id) => json(join(ROOT, "meta", `${id}.json`)));
  const count = (test) => posts.filter(test).length;
  const totals = [
    ["designs", posts.length, 50],
    ["unique ids", new Set(posts.map((p) => p.id)).size, 50],
    ["flagship", count((p) => p.archiveTier === "flagship"), 15],
    ["vault", count((p) => p.archiveTier === "vault"), 35],
    ["client work", count((p) => p.projectType?.en === "Client Work"), 6],
    ["featured slots used", new Set(posts.filter((p) => p.featuredSlot).map((p) => p.featuredSlot)).size, 15],
  ];
  for (const [name, got, want] of totals) {
    if (got !== want) failures += 1;
    console.log(`${got === want ? "✓" : "✗"} ${name}: ${got} (expected ${want})`);
  }

  const sources = {};
  const byHash = new Map();
  for (const f of readdirSync(join(ROOT, "sources")).sort()) {
    const id = f.replace(".json", "");
    sources[id] = json(join(ROOT, "sources", f));
    for (const s of sources[id]) byHash.set(s.sha256, [...(byHash.get(s.sha256) || []), id]);
  }
  for (const [hash, users] of byHash) {
    if (new Set(users).size > 1) {
      failures += 1;
      console.log(`✗ the same photo (${hash.slice(0, 10)}) is used by ${[...new Set(users)].join(" and ")}`);
    }
  }
  writeFileSync(join(ROOT, "sources.json"), `${JSON.stringify(sources, null, 2)}\n`);
  console.log(`✓ sources.json: ${byHash.size} photos credited`);
  if (posts.every((p) => existsSync(join(PUBLIC, p.thumb || `portfolio/posts/${p.id}-600.webp`)))) {
    const order = (p) => p.featuredSlot || 100 + (p.no || 99);
    console.log(`LOOK AT: ${await contactSheet([...posts].sort((a, b) => order(a) - order(b)))}`);
  }
}
console.log(failures ? `\n${failures} problem(s)` : "\nAll checks passed");
if (failures) process.exitCode = 1;
