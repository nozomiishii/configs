/**
Storybook の main.ts 用ベース設定。
*/
export const baseMain = {
  addons: [
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-vitest",
    "storybook-addon-pseudo-states",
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
