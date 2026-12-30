/**
 * The pictures of the desk in the last scene: walnut, linen envelope, cotton card, wax seal. Baked once, by hand:
 *
 *   node tools/desk/textures.mjs           fetches two free materials from Poly Haven (CC0) into tools/desk/textures/
 *   node tools/desk/wood.mjs               desk.webp, desk-tall.webp
 *   node tools/desk/envelope.mjs           pocket, flap, flap-inside, inside, flap-shadow
 *   node tools/desk/card.mjs               card-a, card-b, card-back
 *   node tools/desk/seal.mjs               seal, seal-flap, seal-pocket
 *   node tools/desk/shadow.mjs             shadow
 *
 * Every script writes into src/components/acts/epilogue/surfaces/, or into the folder given as its first argument.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const WANTED = { smoked_walnut_veneer: ["4k", { Diffuse: "diff", nor_gl: "nor", Rough: "rough" }], rough_linen: ["2k", { Displacement: "disp" }] };
const headers = { "User-Agent": "design-studio-image-fetch/1.0" };
for (const [id, [size, maps]] of Object.entries(WANTED)) {
  const dir = new URL(`./textures/${id}/`, import.meta.url).pathname;
  mkdirSync(dir, { recursive: true });
  const files = await (await fetch(`https://api.polyhaven.com/files/${id}`, { headers })).json();
  for (const [map, name] of Object.entries(maps)) {
    if (existsSync(`${dir}${name}.jpg`)) continue;
    const file = files[map][size].jpg;
    if (!file.url.startsWith("https://dl.polyhaven.org/")) throw new Error(`unexpected address: ${file.url}`);
    const bytes = Buffer.from(await (await fetch(file.url, { headers })).arrayBuffer());
    if (createHash("md5").update(bytes).digest("hex") !== file.md5) throw new Error(`damaged on the way: ${file.url}`);
    writeFileSync(`${dir}${name}.jpg`, bytes);
    console.log(id, name, `${(bytes.length / 1e6).toFixed(1)} MB`);
  }
}
