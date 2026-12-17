import { defineConfig } from "tsdown";

export default defineConfig({
  clean: true,
  entry: {
    cli: "src/cli.ts",
  },
  format: ["esm"],
  outExtensions: () => ({ js: ".js" }),
  platform: "node",
});
