#!/usr/bin/env node
/**
 * Stock photography finder. Only talks to open libraries with clear licences:
 * Wikimedia Commons, the Met Museum (CC0) and NASA (public domain).
 *
 *   node tools/design-studio/photo.mjs search commons "rain street night" [--unsplash] [--min 2000] [--n 12]
 *   node tools/design-studio/photo.mjs search met "botanical plate"
 *   node tools/design-studio/photo.mjs search nasa "earthrise apollo"
 *       -> one numbered contact sheet to look at, plus a list. Nothing is kept yet.
 *
 *   node tools/design-studio/photo.mjs get <search-key>#<number> --design <id> --as <name>
 *       -> downloads the real file into photos/<id>/ and records licence, author, URL and sha256.
 *
 *   node tools/design-studio/photo.mjs drop --design <id> --as <name>   forget a photo you no longer use
 *   node tools/design-studio/photo.mjs restore                          re-download everything in sources.json
 *
 * --unsplash limits Commons to its CC0 Unsplash collection, which is the best place for
 * modern studio-style pictures. Share-alike, non-commercial and no-derivatives licences are refused.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { withSlot } from "../lib/lock.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = join(ROOT, "..", "..");
const CACHE = join(ROOT, "..", ".cache", "search");
const PHOTOS = join(ROOT, "photos");
const SOURCES = join(ROOT, "sources");
const UA = "design-studio-image-fetch/1.0";
const BANNED = /shutterstock|gettyimages|istockphoto|alamy|dreamstime|123rf|vecteezy|depositphotos|adobe\s*stock/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const argv = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = argv[i + 1];
  return v === undefined || v.startsWith("--") ? true : v;
};

async function request(url, { json = true, tries = 6, timeoutMs = 60000 } = {}) {
  let wait = 900;
  let last = "";
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) {
        if (!json) return Buffer.from(await res.arrayBuffer());
        const body = await res.json();
        if (!body?.error) return body;
        last = body.error.code || JSON.stringify(body.error);
      } else {
        last = `HTTP ${res.status}`;
        if ([400, 401, 404, 410].includes(res.status)) break;
        const after = Number(res.headers.get("retry-after"));
        if (after) wait = Math.min(after * 1000, 15000);
      }
    } catch (e) {
      last = e.message;
    }
    await sleep(wait + Math.random() * 500);
    wait = Math.min(wait * 1.8, 12000);
  }
  throw new Error(`${last} for ${url.slice(0, 140)}`);
}

const plain = (html = "") =>
  String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

function licenceOk(name = "") {
  const n = name.toLowerCase();
  if (/\bsa\b|share|\bnc\b|\bnd\b|gfdl|fair use|non-?free/.test(n)) return false;
  return /^cc0|public domain|^pd|^cc[- ]by[- ]?\d|^cc by$|no restrictions/.test(n);
}

const providers = {
  async commons(query, { min, n, unsplash }) {
    const terms = [`${query} filetype:bitmap filew:>${min} haslicense:unrestricted|attribution`];
    if (unsplash) terms.push('insource:"unsplash.com"');
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      generator: "search",
      gsrnamespace: "6",
      gsrlimit: "50",
      gsrsearch: terms.join(" "),
      prop: "imageinfo",
      iiprop: "url|size|mime|extmetadata",
      iiurlwidth: "500",
      iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist|ImageDescription|Restrictions",
    });
    const body = await request(`https://commons.wikimedia.org/w/api.php?${params}`);
    const pages = (body.query?.pages || []).sort((a, b) => a.index - b.index);
    return pages
      .map((p) => {
        const info = p.imageinfo?.[0];
        const m = info?.extmetadata || {};
        return {
          provider: /unsplash\.com/i.test(JSON.stringify(m)) || /\(Unsplash\)/i.test(p.title)
            ? "Unsplash via Wikimedia Commons"
            : "Wikimedia Commons",
          title: p.title.replace(/^File:/, ""),
          author: plain(m.Artist?.value) || "Unknown author",
          license: plain(m.LicenseShortName?.value),
          licenseUrl: m.LicenseUrl?.value || "",
          description: plain(m.ImageDescription?.value).slice(0, 200),
          pageUrl: info?.descriptionurl,
          preview: info?.thumburl,
          width: info?.width,
          height: info?.height,
          bytes: info?.size,
          commonsTitle: p.title,
          downloadUrl: info?.url,
        };
      })
      .filter((r) => licenceOk(r.license) && r.preview && !BANNED.test(JSON.stringify(r)))
      .slice(0, n);
  },

  async met(query, { n }) {
    const base = "https://collectionapi.metmuseum.org/public/collection";
    const list = await request(
      `${base}/v1.1/search?${new URLSearchParams({ hasImages: "true", isPublicDomain: "true", q: query, limit: String(n * 2) })}`
    );
    const out = [];
    for (const id of (list.objectIDs || []).slice(0, n * 2)) {
      if (out.length >= n) break;
      try {
        const o = await request(`${base}/v1/objects/${id}`, { tries: 3 });
        if (!o.isPublicDomain || !o.primaryImage) continue;
        out.push({
          provider: "The Met Open Access",
          title: o.title,
          author: o.artistDisplayName || o.culture || "Unknown maker",
          license: "CC0 (Met Open Access)",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          description: [o.objectDate, o.medium, o.accessionNumber].filter(Boolean).join(" · "),
          pageUrl: o.objectURL,
          preview: o.primaryImageSmall || o.primaryImage,
          downloadUrl: o.primaryImage,
        });
      } catch {
        // One missing object should not lose the rest of the search.
      }
    }
    return out;
  },

  async nasa(query, { n }) {
    const body = await request(
      `https://images-api.nasa.gov/search?${new URLSearchParams({ q: query, media_type: "image", page_size: String(n * 2) })}`
    );
    return (body.collection?.items || [])
      .map((item) => {
        const d = item.data?.[0] || {};
        return {
          provider: "NASA Image and Video Library",
          title: d.title,
          author: d.photographer || d.secondary_creator || `NASA/${d.center || "HQ"}`,
          license: "Public Domain (NASA)",
          licenseUrl: "https://www.nasa.gov/nasa-brand-center/images-and-media/",
          description: `${d.nasa_id} · ${(d.date_created || "").slice(0, 10)} · ${plain(d.description).slice(0, 140)}`,
          pageUrl: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`,
          preview: item.links?.find((l) => l.rel === "preview")?.href || item.links?.[0]?.href,
          manifest: item.href?.replace(/^http:/, "https:"),
          copyright: /copyright|©|courtesy of (?!nasa)/i.test(d.description || ""),
        };
      })
      .filter((r) => r.preview && !r.copyright)
      .slice(0, n);
  },
};

async function resolveDownload(r) {
  if (r.manifest) {
    const files = await request(r.manifest);
    const pick =
      files.find((f) => /~orig\.(jpe?g|png)$/i.test(f)) || files.find((f) => /~large\.(jpe?g|png)$/i.test(f));
    if (!pick) throw new Error("NASA lists no full-size JPEG or PNG for this item");
    return encodeURI(pick.replace(/^http:/, "https:"));
  }
  if (r.commonsTitle && (r.width > 3840 || r.bytes > 14e6) && r.width > 1920) {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      titles: r.commonsTitle,
      prop: "imageinfo",
      iiprop: "url",
      iiurlwidth: r.width > 3840 ? "3840" : "1920",
    });
    const body = await request(`https://commons.wikimedia.org/w/api.php?${params}`);
    return body.query.pages[0].imageinfo[0].thumburl;
  }
  return r.downloadUrl;
}

const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function contactSheet(results, file) {
  const cols = 4;
  const cell = { w: 330, h: 250, label: 26 };
  const rows = Math.ceil(results.length / cols);
  const layers = [];
  await Promise.all(
    results.map(async (r, i) => {
      const left = (i % cols) * cell.w;
      const top = Math.floor(i / cols) * (cell.h + cell.label);
      try {
        const img = await sharp(await request(r.preview, { json: false, tries: 2, timeoutMs: 9000 }))
          .rotate()
          .resize(cell.w - 8, cell.h - 8, { fit: "contain", background: "#1a1a1a" })
          .toBuffer();
        layers.push({ input: img, left: left + 4, top: top + 4 });
      } catch {
        r.previewFailed = true;
      }
      const label = `${i + 1}  ${r.width ? `${r.width}×${r.height}` : ""}  ${r.license}`;
      layers.push({
        input: Buffer.from(
          `<svg width="${cell.w}" height="${cell.label}"><rect width="100%" height="100%" fill="#1a1a1a"/><text x="6" y="18" font-family="Menlo,monospace" font-size="14" fill="#ffd479">${esc(label)}</text></svg>`
        ),
        left,
        top: top + cell.h,
      });
    })
  );
  await sharp({
    create: { width: cols * cell.w, height: rows * (cell.h + cell.label), channels: 3, background: "#1a1a1a" },
  })
    .composite(layers)
    .jpeg({ quality: 78 })
    .toFile(file);
}

const sourceFile = (design) => join(SOURCES, `${design}.json`);
const readSources = (design) => (existsSync(sourceFile(design)) ? JSON.parse(readFileSync(sourceFile(design), "utf8")) : []);

async function search() {
  const [, provider, query] = argv;
  if (!providers[provider] || !query) throw new Error('Usage: search <commons|met|nasa> "<query>"');
  const o = { min: Number(opt("min", 2000)), n: Math.min(24, Number(opt("n", 12))), unsplash: Boolean(opt("unsplash", false)) };
  const results = await withSlot(`net-${provider}`, 2, () => providers[provider](query, o));
  const key = `${provider}-${query.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48)}${o.unsplash ? "-u" : ""}`;
  if (!results.length) {
    console.log("No usable results. Try fewer or simpler words, a lower --min, or another library.");
    return;
  }
  mkdirSync(CACHE, { recursive: true });
  await withSlot(`net-${provider}`, 2, () => contactSheet(results, join(CACHE, `${key}.jpg`)));
  writeFileSync(join(CACHE, `${key}.json`), JSON.stringify(results, null, 1));
  console.log(`LOOK AT: ${join(CACHE, `${key}.jpg`)}\nKEY: ${key}`);
  results.forEach((r, i) =>
    console.log(
      `${String(i + 1).padStart(2)}. ${String(r.title).slice(0, 70)} | ${r.author.slice(0, 32)} | ${r.license} | ${r.description?.slice(0, 80) || ""}`
    )
  );
}

async function save(record, design, name) {
  const url = await resolveDownload(record);
  const bytes = await withSlot(`net-${record.provider.includes("Commons") ? "commons" : "other"}`, 2, () =>
    request(url, { json: false })
  );
  const meta = await sharp(bytes).metadata();
  const longSide = Math.max(meta.width, meta.height);
  if (longSide < 1200) throw new Error(`Only ${meta.width}×${meta.height}. Pick a larger photo (1200px or more).`);
  const ext = (extname(new URL(url).pathname) || ".jpg").toLowerCase().replace(".jpeg", ".jpg");
  const file = join(PHOTOS, design, `${name.replace(/\.[a-z]+$/i, "")}${ext}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
  return {
    name: name.replace(/\.[a-z]+$/i, ""),
    provider: record.provider,
    title: record.title,
    author: record.author,
    license: record.license,
    licenseUrl: record.licenseUrl,
    pageUrl: record.pageUrl,
    downloadUrl: url,
    dimensions: `${meta.width}x${meta.height}`,
    downloadedAt: new Date().toISOString().slice(0, 10),
    localFile: relative(REPO, file),
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
}

async function get() {
  const [key, number] = String(argv[1] || "").split("#");
  const design = opt("design");
  const name = opt("as");
  if (!key || !number || !design || !name) throw new Error("Usage: get <search-key>#<number> --design <id> --as <name>");
  const record = JSON.parse(readFileSync(join(CACHE, `${key}.json`), "utf8"))[Number(number) - 1];
  if (!record) throw new Error(`There is no result ${number} in ${key}`);
  const entry = await save(record, design, name);
  const others = existsSync(SOURCES) ? readdirSync(SOURCES).filter((f) => f !== `${design}.json`) : [];
  for (const f of others) {
    const clash = JSON.parse(readFileSync(join(SOURCES, f), "utf8")).find((s) => s.sha256 === entry.sha256);
    if (clash) {
      rmSync(join(REPO, entry.localFile), { force: true });
      throw new Error(`${f.replace(".json", "")} already uses this photo. Each design needs its own.`);
    }
  }
  mkdirSync(SOURCES, { recursive: true });
  const list = readSources(design).filter((s) => s.name !== entry.name);
  writeFileSync(sourceFile(design), `${JSON.stringify([...list, entry], null, 2)}\n`);
  console.log(`Saved ${entry.localFile} (${entry.dimensions}) — ${entry.author}, ${entry.license}`);
  console.log(`In a template: ../../${relative(ROOT, join(REPO, entry.localFile))}`);
}

function drop() {
  const design = opt("design");
  const name = String(opt("as", "")).replace(/\.[a-z]+$/i, "");
  const list = readSources(design);
  const hit = list.find((s) => s.name === name);
  if (!hit) throw new Error(`${design} has no photo called ${name}`);
  rmSync(join(REPO, hit.localFile), { force: true });
  writeFileSync(sourceFile(design), `${JSON.stringify(list.filter((s) => s !== hit), null, 2)}\n`);
  console.log(`Dropped ${name} from ${design}`);
}

async function restore() {
  let bad = 0;
  for (const f of readdirSync(SOURCES)) {
    for (const s of JSON.parse(readFileSync(join(SOURCES, f), "utf8"))) {
      const file = join(REPO, s.localFile);
      if (existsSync(file)) continue;
      const bytes = await request(s.downloadUrl, { json: false });
      const same = createHash("sha256").update(bytes).digest("hex") === s.sha256;
      if (!same) bad += 1;
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, bytes);
      console.log(`${same ? "ok      " : "CHANGED "} ${s.localFile}`);
    }
  }
  if (bad) process.exitCode = 1;
}

const commands = { search, get, drop, restore };
try {
  if (!commands[argv[0]]) throw new Error("Commands: search, get, drop, restore. See the top of this file.");
  await commands[argv[0]]();
} catch (e) {
  console.error(`photo: ${e.message}`);
  process.exitCode = 1;
}
