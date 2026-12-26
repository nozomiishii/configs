import tailwindcss from "@tailwindcss/vite";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";
import { storybookProject } from "../../src/vitest";

export default defineConfig({
  test: {
    projects: [
      mergeConfig(storybookProject({ provider: playwright }), {
        optimizeDeps: {
          rolldownOptions: { external: ["cloudflare:workers"] },
        },
        plugins: [tailwindcss()],
        resolve: {
          alias: {
            tslib: "tslib/tslib.es6.js",
          },
          tsconfigPaths: true,
        },
      }),
    ],
  },
});
