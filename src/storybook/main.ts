import path from "node:path";
import { fileURLToPath } from "node:url";

const resolveAddon = (packageName: string): string =>
  path.dirname(fileURLToPath(import.meta.resolve(`${packageName}/package.json`)));

/**
Storybook の main.ts 用ベース設定。
pnpm の厳格な node_modules でも同梱アドオンを解決できるよう、各アドオンは絶対パスで返す。
*/
export const baseMain = {
  addons: [
    resolveAddon("@storybook/addon-a11y"),
    resolveAddon("@storybook/addon-docs"),
    resolveAddon("@storybook/addon-vitest"),
    resolveAddon("storybook-addon-pseudo-states"),
  ],

  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
  },

  stories: [
    {
      directory: "../src",
      files: "**/*.stories.tsx",
    },
  ],
};
