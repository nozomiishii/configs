import { defineConfig } from "tsdown";

export default defineConfig({
  clean: true,
  // YAML / JSON は変換不要なので、そのまま dist/ へコピーする
  copy: [
    { from: "src/lefthook", to: "dist" },
    { from: "src/tsconfig", to: "dist" },
  ],
  dts: true,
  entry: {
    "commitlint/index": "src/commitlint/index.ts",
    "eslint/index": "src/eslint/index.ts",
    "oxfmt/index": "src/oxfmt/index.ts",
    "remark/index": "src/remark/index.ts",
    "storybook/main": "src/storybook/main.ts",
    "storybook/manager": "src/storybook/manager.ts",
    "storybook/preview": "src/storybook/preview.ts",
    "storybook/vitest.setup": "src/storybook/vitest.setup.ts",
    "vitest/index": "src/vitest/index.ts",
  },
  format: ["esm"],
  outExtensions: () => ({ dts: ".d.ts", js: ".js" }),
  platform: "node",
});
