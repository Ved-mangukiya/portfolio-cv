import { createReadStream, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL("../..", import.meta.url));
const pictures = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp4": "video/mp4" };

/** Vite lists public/ once at the start. Pictures rendered later would be "missing", so read them from disk. */
const freshPictures = {
  name: "fresh-pictures",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = normalize(decodeURIComponent(req.url.split("?")[0]));
      const type = pictures[extname(path)];
      if (!type || path.includes("..") || !/^\/(portfolio|logos|textures)\//.test(path)) return next();
      const file = join(root, "public", path);
      const stat = statSync(file, { throwIfNoEntry: false });
      if (!stat?.isFile()) return next();
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
      const start = range ? Number(range[1]) : 0;
      const end = range?.[2] ? Number(range[2]) : stat.size - 1;
      res.writeHead(range ? 206 : 200, {
        "content-type": type,
        "content-length": end - start + 1,
        "accept-ranges": "bytes",
        "cache-control": "no-cache",
        ...(range && { "content-range": `bytes ${start}-${end}/${stat.size}` }),
      });
      createReadStream(file, { start, end }).pipe(res);
    });
  },
};

// The site plus tools/qa/preview.html, on a fixed port, without live reload:
// a save in one file never interrupts a screenshot of another.
export default defineConfig({
  root,
  plugins: [freshPictures, react()],
  optimizeDeps: { entries: ["index.html", "tools/qa/preview.html"], include: ["react", "react-dom/client", "three"] },
  server: {
    port: 5199,
    strictPort: true,
    hmr: false,
    watch: { ignored: ["**/tools/design-studio/**", "**/tools/.cache/**", "**/tools/node_modules/**", "**/public/portfolio/**", "**/dist/**"] },
  },
});
