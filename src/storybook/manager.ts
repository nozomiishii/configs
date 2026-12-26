import type { ThemeVarsPartial } from "storybook/theming";

/**
Storybook の manager.ts 用ベーステーマ設定。
*/
export const baseManagerTheme = {
  base: "light",
  brandTarget: "_self",
} satisfies ThemeVarsPartial;

/**
Storybook の manager.ts 用ベース設定。
*/
export const baseManagerConfig = {
  sidebar: {
    showRoots: true,
  },
};
