import { existsSync } from "node:fs";

const distEntry = new URL("dist/remark/index.js", import.meta.url);
const { default: config } = await import(
  existsSync(distEntry) ? distEntry.href : "@nozomiishii/remark-config"
);

export default config;
