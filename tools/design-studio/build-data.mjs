#!/usr/bin/env node
/**
 * Builds the site's design data from meta/*.json and sources/*.json.
 *
 *   node tools/design-studio/build-data.mjs [folder with meta files, default ./meta]
 *
 * Writes, split by when a visitor needs them:
 *   src/config/designs/home.js       what hangs on the main page, light fields only (first load)
 *   src/config/designs/flagship.js   the counts, and the 15 of the first tier: printed large in the CV, circled in the vault
 *   src/config/designs/all.js        all 50 with case studies, credits and frameworks (loaded on demand)
 *   src/config/designs/gu.js         the case studies and X-Ray words of gu/*.json (only for readers of Gujarati)
 *   public/portfolio/archive-peek.webp   one small blurred sheet of the vault for the archive gate,
 *                                        so no vault thumbnail is fetched before the vault opens
 *   public/portfolio/print/*.jpg         pictures of the print CV at about 300 dpi. JPEG on purpose: a browser
 *                                        copies JPEG into a PDF as it is, everything else it stores unpacked,
 *                                        which made the four pages several times heavier
 *
 * Edit the meta files, never the generated ones.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { writeSmall } from "../lib/small.mjs";
import { checkGujarati, readGujarati } from "./gujarati.mjs";
import { STYLES, validatePost } from "./schema.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = join(ROOT, "..", "..");
const PUBLIC = join(REPO, "public");
const OUT = join(REPO, "src/config/designs");
const META = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, "meta");
const json = (file) => JSON.parse(readFileSync(file, "utf8"));

/** Pages made by render.mjs have a 600px copy. Pages from elsewhere get theirs here, from the sharpest file there is. */
async function ensureSmall(page) {
  const small = join(PUBLIC, page.replace(/\.webp$/, "-600.webp"));
  if (existsSync(small)) return;
  const master = join(PUBLIC, `portfolio/masters/${basename(page, ".webp")}.png`);
  await writeSmall(existsSync(master) ? master : join(PUBLIC, page), small);
}

const posts = [];
for (const f of readdirSync(META).filter((n) => n.endsWith(".json")).sort()) {
  const post = json(join(META, f));
  const problems = validatePost(post);
  if (problems.length) {
    console.log(`✗ ${f}\n  - ${problems.join("\n  - ")}`);
    process.exitCode = 1;
    continue;
  }
  posts.push(post);
}

const hexToLab = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92));
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};

async function enrich(post) {
  const image = post.image || `portfolio/posts/${post.id}.webp`;
  const thumb = post.thumb || `portfolio/posts/${post.id}-600.webp`;
  const size = async (p) => {
    const m = await sharp(join(PUBLIC, p)).metadata();
    return [m.width, m.height];
  };
  // The full-resolution PNG behind a preview, when there is one.
  const master = (p) => {
    const file = `portfolio/masters/${basename(p, ".webp")}.png`;
    return existsSync(join(PUBLIC, file)) ? file : undefined;
  };
  const { dominant } = await sharp(join(PUBLIC, thumb)).stats();
  const mean = await sharp(join(PUBLIC, thumb)).resize(1, 1, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const sources = join(ROOT, "sources", `${post.id}.json`);
  const stockCredit = existsSync(sources)
    ? json(sources).map((s) => ({ source: s.provider, title: s.title, author: s.author, license: s.license, url: s.pageUrl, note: s.note }))
    : post.stockCredit || [];
  // A set may list its cover again as its first page. That page is then the cover, and the framework belongs to it.
  await Promise.all((post.gallery || []).map((g) => ensureSmall(g.image)));
  const cover = readFileSync(join(PUBLIC, image));
  const pageOf = (p) => (cover.equals(readFileSync(join(PUBLIC, p))) ? image : p);
  const gallery = post.gallery
    ? await Promise.all(post.gallery.map(async (g) => ({ ...g, image: pageOf(g.image), size: await size(g.image), master: master(g.image) })))
    : undefined;
  return {
    ...post,
    image,
    thumb,
    gallery,
    master: master(image),
    size: await size(image),
    styleLabel: STYLES[post.style],
    stockCredit,
    tone: `#${[...mean].map((v) => v.toString(16).padStart(2, "0")).join("")}`,
    _lab: [hexToLab(`#${[...mean].map((v) => v.toString(16).padStart(2, "0")).join("")}`), hexToLab(`#${[dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, "0")).join("")}`)],
  };
}

const full = await Promise.all(posts.map(enrich));

/**
 * Wall order: no neighbour (left-right on a 5-wide sheet, or directly above) may share a style,
 * and similar colours are pushed apart. Greedy, then improved by swaps. Deterministic.
 */
function wallOrder(items, cols = 5) {
  const gap = (a, b) => Math.min(...a._lab.map((p, i) => Math.hypot(...p.map((v, k) => v - b._lab[i][k]))));
  const cost = (a, b) =>
    (a.style === b.style ? 400 : 0) +
    (a.id.startsWith("nails-") && b.id.startsWith("nails-") ? 400 : 0) +
    (a.projectType.en === "Client Work" && b.projectType.en === "Client Work" ? 120 : 0) +
    Math.max(0, 55 - gap(a, b)) * 2;
  const total = (list) =>
    list.reduce((sum, item, i) => sum + (i ? cost(list[i - 1], item) : 0) + (i >= cols ? cost(list[i - cols], item) * 0.6 : 0), 0);
  const rest = [...items].sort((a, b) => (a.id < b.id ? -1 : 1));
  const start = rest.findIndex((p) => p.id === "ignis-cinema-poster");
  const list = rest.splice(Math.max(0, start), 1);
  while (rest.length) {
    let best = 0;
    let bestCost = Infinity;
    rest.forEach((item, i) => {
      const c = cost(list.at(-1), item) + (list.length >= cols ? cost(list[list.length - cols], item) * 0.6 : 0);
      if (c < bestCost) [best, bestCost] = [i, c];
    });
    list.push(...rest.splice(best, 1));
  }
  let score = total(list);
  for (let pass = 0, improved = true; improved && pass < 12; pass += 1) {
    improved = false;
    for (let i = 1; i < list.length - 1; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        [list[i], list[j]] = [list[j], list[i]];
        const next = total(list);
        if (next < score - 0.01) {
          score = next;
          improved = true;
        } else {
          [list[i], list[j]] = [list[j], list[i]];
        }
      }
    }
  }
  return list;
}

const wall = wallOrder(full);
const clash = wall.filter((p, i) => i && wall[i - 1].style === p.style).map((p) => p.id);
const strip = ({ _lab, no, ...rest }) => rest;
const bySlot = [...full].filter((p) => p.archiveTier === "flagship").sort((a, b) => a.featuredSlot - b.featuredSlot);
const vault = wall.filter((p) => p.archiveTier === "vault");
const numbered = new Map([...bySlot, ...vault].map((p, i) => [p.id, i + 1]));

/**
 * The hanging order of the main page: the strongest work, whatever its tier. A tier is about the vault and the printed CV,
 * and neither changes when something else is hung out here.
 */
const HOME = [
  "helios-solar-report", "ignis-cinema-poster", "surat-sticker-sheet",
  "midnight-comic-issue", "orbit-nasa-poster", "vortex-sneaker-drop", "kaveri-spice-tins", "saurashtra-coast-express",
  "ledger-fintech-carousel", "nocturne-vinyl-sleeve", "surat-diamond-monograph", "kite-uttarayan-poster",
];

const lightOf = (p) => ({
  id: p.id,
  number: numbered.get(p.id),
  featuredSlot: p.featuredSlot,
  archiveTier: p.archiveTier,
  discipline: p.discipline,
  style: p.style,
  styleLabel: p.styleLabel,
  projectType: p.projectType,
  title: p.title,
  category: p.category,
  summary: p.summary,
  badge: p.badge,
  marginNote: p.marginNote,
  image: p.image,
  thumb: p.thumb,
  size: p.size,
  ratio: p.ratio,
  fit: p.fit,
  tone: p.tone,
  pages: p.gallery?.length || 1,
  typography: p.caseStudy?.typography,
  palette: p.caseStudy?.palette,
});
const light = bySlot.map(lightOf);
const home = HOME.map((id) => lightOf(full.find((p) => p.id === id)));

const counts = {
  total: full.length,
  flagship: bySlot.length,
  vault: vault.length,
  home: home.length,
  client: full.filter((p) => p.projectType.en === "Client Work").length,
  byDiscipline: Object.fromEntries(
    [...new Set(full.map((p) => p.discipline))].sort().map((d) => [d, full.filter((p) => p.discipline === d).length])
  ),
};

mkdirSync(OUT, { recursive: true });
const note = "// Generated by tools/design-studio/build-data.mjs from meta/*.json. Do not edit by hand.\n";
writeFileSync(
  join(OUT, "flagship.js"),
  `${note}export const designCounts = ${JSON.stringify(counts, null, 2)};\n\nexport const flagshipPosts = ${JSON.stringify(light, null, 2)};\n`
);
writeFileSync(join(OUT, "home.js"), `${note}export const homePosts = ${JSON.stringify(home, null, 2)};\n`);
writeFileSync(
  join(OUT, "all.js"),
  `${note}export const posts = ${JSON.stringify(wall.map((p, i) => ({ ...strip(p), number: numbered.get(p.id), wallIndex: i, onPage: HOME.includes(p.id) || undefined })), null, 2)};\n`
);

const translated = {};
for (const post of posts) {
  const gu = readGujarati(post.id);
  const problems = gu ? checkGujarati(post, gu) : ["no Gujarati yet, the site shows this case study in English"];
  if (!gu || problems.length) console.log(`${gu ? "✗" : "·"} gu/${post.id}.json: ${problems.join("; ")}`);
  if (gu) translated[post.id] = gu;
  if (gu && problems.length) process.exitCode = 1;
}
writeFileSync(join(OUT, "gu.js"), `${note}export const notes = ${JSON.stringify(translated, null, 2)};\n`);

const cell = { w: 132, h: 96, gap: 8 };
const cols = 12;
const rows = Math.ceil(vault.length / cols);
const layers = await Promise.all(
  vault.map(async (p, i) => ({
    input: await sharp(join(PUBLIC, p.thumb)).resize(cell.w, cell.h, { fit: "cover" }).toBuffer(),
    left: cell.gap + (i % cols) * (cell.w + cell.gap),
    top: cell.gap + Math.floor(i / cols) * (cell.h + cell.gap),
  }))
);
if (layers.length) {
  const sheet = await sharp({
    create: { width: cols * (cell.w + cell.gap) + cell.gap, height: rows * (cell.h + cell.gap) + cell.gap, channels: 3, background: "#141619" },
  })
    .composite(layers)
    .png()
    .toBuffer();
  const peek = await sharp(sheet).blur(2.2).modulate({ brightness: 0.8 }).webp({ quality: 62 }).toFile(join(PUBLIC, "portfolio/archive-peek.webp"));
  console.log(`archive-peek.webp ${peek.width}×${peek.height} ${Math.round(peek.size / 1024)}KB`);
}
// ---------- Pictures of the print CV. PrintCV.jsx asks for them by the name of the web image. ----------
const PRINT = join(PUBLIC, "portfolio/print");
rmSync(PRINT, { recursive: true, force: true });
mkdirSync(PRINT, { recursive: true });
const jpeg = (input, width, name) =>
  sharp(input).resize({ width }).flatten({ background: "#ffffff" }).jpeg({ quality: 78, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(join(PRINT, `${name}.jpg`));
const printed = [];
for (const p of full) {
  if (p.archiveTier !== "flagship" && p.projectType.en !== "Client Work") continue;
  printed.push([p.image, 720]);
  // Pages of a set are printed small, the first page of the first brochure large.
  if (p.discipline === "brochures" || p.id === "veriflow-carousel") {
    for (const g of p.gallery) if (g.image !== p.image) printed.push([g.image, g.image.includes("aurex-brochure-p1") ? 760 : 480]);
  }
}
for (const f of readdirSync(join(PUBLIC, "portfolio/videos"))) if (f.endsWith("-still.webp")) printed.push([`portfolio/videos/${f}`, 360]);
const weights = await Promise.all(printed.map(([src, width]) => jpeg(join(PUBLIC, src), width, basename(src, ".webp"))));
if (vault.length) {
  const tile = { w: 180, h: 126, gap: 10 };
  const tiles = await Promise.all(
    vault.map(async (p, i) => ({
      input: await sharp(join(PUBLIC, p.thumb)).resize(tile.w, tile.h, { fit: "cover" }).toBuffer(),
      left: (i % cols) * (tile.w + tile.gap),
      top: Math.floor(i / cols) * (tile.h + tile.gap),
    }))
  );
  const wide = { width: cols * (tile.w + tile.gap) - tile.gap, height: rows * (tile.h + tile.gap) - tile.gap };
  const sheet = await sharp({ create: { ...wide, channels: 3, background: "#ffffff" } }).composite(tiles).png().toBuffer();
  weights.push(await jpeg(sheet, wide.width, "vault"));
}
console.log(`print/ ${weights.length} pictures, ${(weights.reduce((a, w) => a + w.size, 0) / 1e6).toFixed(2)} MB`);

console.log(`${full.length} designs: ${counts.flagship} flagship, ${counts.vault} vault, ${counts.client} client`);
console.log(clash.length ? `✗ neighbours share a style at: ${clash.join(", ")}` : "✓ no two neighbours on the wall share a style");
