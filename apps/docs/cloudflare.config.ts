// @see https://developers.cloudflare.com/cf/projects/cloudflare-config/
import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    assets: {
      runWorkerFirst: ["/ja/docs", "/ja/docs/*", "/en/docs", "/en/docs/*"],
    },
    compatibilityDate: "2026-12-25",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/server.ts",
    name: "config-docs",
    previewUrls: false,
    workersDev: false,
  },
});
