import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import MockDate from "mockdate";
import storybookAddonPseudoStates from "storybook-addon-pseudo-states";

/**
Storybook の preview.tsx 用ベース設定。
`definePreview({ ...basePreview, ... })` のように展開して利用する。
*/
export const basePreview = {
  addons: [addonA11y(), addonDocs(), storybookAddonPseudoStates()] as [
    ReturnType<typeof addonA11y>,
    ReturnType<typeof addonDocs>,
    ReturnType<typeof storybookAddonPseudoStates>,
  ],

  beforeAll: () => {
    // VRT のスナップショットで日時が揺れないように現在時刻を固定する
    MockDate.set("2025-01-01T00:00:00.000Z");

    return () => {
      MockDate.reset();
    };
  },

  parameters: {
    a11y: {
      // テストコードを増やさずに全 story で axe-core の違反をエラーとして検知する
      test: "error" as const,
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    docs: {
      canvas: {
        sourceState: "shown" as const,
      },
      toc: true as const,
    },
    layout: "fullscreen" as const,
  },
};
