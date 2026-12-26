import { defineConfig, node, prettier, storybook } from "./src/eslint";

export default defineConfig([
  ...node({ typescript: { tsconfigRootDir: import.meta.dirname } }),
  ...storybook(),
  ...prettier(),
]);
