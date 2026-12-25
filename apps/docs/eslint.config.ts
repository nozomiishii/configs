import { defineConfig, tanstackStart } from "../../src/eslint";

export default defineConfig([
  ...tanstackStart({
    betterTailwindcss: {
      cwd: import.meta.dirname,
      entryPoint: `${import.meta.dirname}/src/styles/app.css`,
    },
    typescript: { tsconfigRootDir: import.meta.dirname },
  }),
]);
