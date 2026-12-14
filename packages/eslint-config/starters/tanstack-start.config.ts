// @see https://eslint.org/
// @see https://github.com/nozomiishii/configs/tree/main/packages/eslint-config
import { defineConfig, GLOB_SRC, tanstackStart } from "@nozomiishii/eslint-config";

export default defineConfig([
  ...tanstackStart(),

  // エラーの解決手順や、よくある対応パターンはこちらにまとめています:
  // https://github.com/nozomiishii/configs/blob/main/packages/eslint-config/docs/troubleshooting.md
  {
    files: [GLOB_SRC],
    name: "project/overrides",
    rules: {},
  },
]);
