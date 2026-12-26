import type { playwright } from "@vitest/browser-playwright";
import type { TestProjectInlineConfiguration } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import path from "node:path";

export interface StorybookProjectOptions {
  /**
  Storybook 設定ディレクトリ（既定: "./.storybook"）
  */
  configDir?: string;
  /**
  `@vitest/browser-playwright` の `playwright` 関数
  */
  provider: typeof playwright;
}

/**
Storybook の描画・VRT・A11y 検証を行う Vitest プロジェクトのベース設定を返す。
アプリ固有の plugin や optimizeDeps は Vitest の `mergeConfig` で合成する。
*/
export const storybookProject = ({
  configDir = "./.storybook",
  provider,
}: StorybookProjectOptions): TestProjectInlineConfiguration => ({
  plugins: [storybookTest({ configDir })],
  test: {
    api: {
      // @storybook/addon-vitest が既定で allowWrite を false にするため、toMatchScreenshot のスナップショット保存用に明示許可する
      allowWrite: true,
    },
    browser: {
      enabled: true,
      expect: {
        toMatchScreenshot: {
          // canvas 文字のアンチエイリアス差による揺れを許容する
          comparatorOptions: { threshold: 0.2 },
          // 各 story と同じ階層の `-screenshots/` にスナップショットをまとめる（先頭の `-` で TanStack Router のルート認識から除外）
          resolveScreenshotPath: ({ arg, ext, root, testFileDirectory, testFileName }) =>
            path.join(
              root,
              testFileDirectory,
              "-screenshots",
              `${testFileName.replace(/\.stories\.[jt]sx?$/u, "")}.${arg}${ext}`,
            ),
        },
      },
      headless: true,
      instances: [{ browser: "chromium" }],
      // Vitest のブラウザ画面（既定 1280x720）はその中に story 用の iframe を開いて描画する。
      // 外側より大きい story は iframe ごと縮小されて撮影されるため、外側を広げて縮小を防ぐ。
      provider: provider({
        contextOptions: { viewport: { height: 1200, width: 1920 } },
      }),
    },
    name: "storybook",
    setupFiles: [`${configDir}/vitest.setup.ts`],
  },
});
