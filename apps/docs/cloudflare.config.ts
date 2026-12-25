// @see https://developers.cloudflare.com/cf/projects/cloudflare-config/
import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
    compatibilityDate: "2026-12-25",
    name: "config-docs",
    previewUrls: false,
    workersDev: false,
  },
});
