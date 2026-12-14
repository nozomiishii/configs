import type { ESLint } from "eslint";
import eslintPluginStorybook from "eslint-plugin-storybook";
import { defineConfig } from "eslint/config";
import { GLOB_SRC_EXT } from "../utils/globs";
import { name } from "../utils/name";

const [, storiesConfig, addonsConfig] = eslintPluginStorybook.configs["flat/recommended"];
const [, csfStoriesConfig] = eslintPluginStorybook.configs["flat/csf"];

// @typescript-eslint/utils の RuleModule が ESLint 10 の Plugin 型と一致しないためキャストする
// @see https://github.com/storybookjs/storybook/issues/34468
const plugins: Record<string, ESLint.Plugin> = {
  storybook: eslintPluginStorybook as unknown as ESLint.Plugin,
};

/**
@returns eslint-plugin-storybook

@see https://github.com/storybookjs/storybook/tree/next/code/lib/eslint-plugin
*/
export function storybook() {
  return defineConfig([
    {
      ...(storiesConfig?.files && { files: storiesConfig.files }),
      ignores: ["!.storybook"],
      name: name("storybook"),
      plugins,
      rules: {
        /**
        https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/src/configs/flat/csf.ts
        */
        ...csfStoriesConfig?.rules,

        /**
        https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/src/configs/flat/recommended.ts
        */
        ...storiesConfig?.rules,
      },
    },
    {
      ...(addonsConfig?.files && { files: addonsConfig.files }),
      ignores: ["!.storybook"],
      name: name("storybook/add-ons"),
      plugins,
      rules: {
        /**
        https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/src/configs/flat/recommended.ts
        */
        ...addonsConfig?.rules,
      },
    },
    {
      /**
      .storybook の preview や main は Storybook が読み込むエントリーポイントで、トップレベルで設定を組み立てる

      TODO [eslint-plugin-unicorn@>78.0.0]: 既定でグローバル変数の書き換えだけを報告する版に上げたら、この除外を消す

      @see https://storybook.js.org/docs/configure
      @see https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-top-level-side-effects.md
      @see https://github.com/sindresorhus/eslint-plugin-unicorn/pull/3915
      */
      files: [`**/.storybook/**/*.${GLOB_SRC_EXT}`],
      name: name("storybook/config-files"),
      rules: {
        "unicorn/no-top-level-side-effects": "off",
      },
    },
  ]);
}
