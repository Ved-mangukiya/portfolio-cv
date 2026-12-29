import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: './' keeps the build portable across Vercel (root) and GitHub Pages (sub-path).
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    target: "es2020",
    cssMinify: "lightningcss",
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 25,
            },
            {
              name: "motion-vendor",
              test: /[\\/]node_modules[\\/](motion|framer-motion)[\\/]/,
              priority: 20,
            },
            {
              name: "three-vendor",
              test: /[\\/]node_modules[\\/]three[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
});
