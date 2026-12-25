import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite";
import { remarkDocsLinks } from "./src/lib/remark-docs-links.ts";

export default defineConfig({
  plugins: [
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          remarkPlugins: [remarkDocsLinks],
        },
      },
    }),
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      pages: [
        { path: "/", prerender: { enabled: false } },
        { path: "/ja" },
        { path: "/en" },
        { path: "/ja/docs" },
        { path: "/en/docs" },
        { path: "/llms.txt" },
        { path: "/llms-full.txt" },
      ],
      prerender: {
        enabled: true,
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
