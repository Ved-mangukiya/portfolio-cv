import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// base: './' keeps the build portable across Vercel (root) and GitHub Pages (sub-path).
export default defineConfig({
  base: "./",
  plugins: [tailwindcss()],
  build: {
    target: "es2020",
    cssMinify: "lightningcss",
  },
});
