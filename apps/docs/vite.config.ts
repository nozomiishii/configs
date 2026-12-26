import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    fumadocsMdx(),
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      pages: [
        { path: "/", prerender: { enabled: false } },
        { path: "/ja", prerender: { enabled: false } },
        { path: "/en", prerender: { enabled: false } },
        { path: "/ja/docs" },
        { path: "/en/docs" },
        { path: "/llms.txt" },
        { path: "/llms-full.txt" },
      ],
      prerender: {
        enabled: true,
      },
      router: {
        routeFileIgnorePattern: String.raw`\.stories\.tsx$`,
      },
    }),
    react(),
  ],
  resolve: {
    alias: {
      tslib: "tslib/tslib.es6.js",
    },
    tsconfigPaths: true,
  },
  server: {
    port: 3000,
  },
});
