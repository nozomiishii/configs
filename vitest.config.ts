import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import { storybookProject } from "./src/vitest";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          include: ["src/**/*.test.ts"],
          name: "unit",
        },
      },
      storybookProject({ provider: playwright }),
    ],
  },
});
