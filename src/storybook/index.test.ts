import type addonA11y from "@storybook/addon-a11y";
import type addonDocs from "@storybook/addon-docs";
import type storybookAddonPseudoStates from "storybook-addon-pseudo-states";
import type { InferTypes } from "storybook/internal/csf";
import type { ProjectAnnotations, Renderer } from "storybook/internal/types";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, expectTypeOf, test, vi } from "vitest";
import { baseMain } from "./main";
import { baseManagerConfig, baseManagerTheme } from "./manager";

vi.mock(import("@storybook/addon-a11y"), () => ({
  default: vi.fn<typeof addonA11y>(),
}));

vi.mock(import("@storybook/addon-docs"), () => ({
  default: vi.fn<typeof addonDocs>(),
}));

vi.mock(import("storybook-addon-pseudo-states"), () => ({
  default: vi.fn<typeof storybookAddonPseudoStates>(),
}));

describe("baseMain", () => {
  test("同梱アドオン 4 件がそれぞれ package.json を持つ実在ディレクトリに解決される", () => {
    expect(baseMain.addons).toHaveLength(4);

    const packageNames = baseMain.addons.map((addonDir) => {
      const packageJsonPath = path.join(addonDir, "package.json");
      const pkg = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8")) as { name: string };

      return pkg.name;
    });

    expect(packageNames).toStrictEqual([
      "@storybook/addon-a11y",
      "@storybook/addon-docs",
      "@storybook/addon-vitest",
      "storybook-addon-pseudo-states",
    ]);
  });

  test("テレメトリと新着通知が無効化され、既定の stories パターンを持つ", () => {
    expect(baseMain.core).toStrictEqual({
      disableTelemetry: true,
      disableWhatsNewNotifications: true,
    });
    expect(baseMain.stories).toStrictEqual([
      {
        directory: "../src",
        files: "**/*.stories.tsx",
      },
    ]);
  });
});

describe("basePreview", () => {
  test("共通アドオン 3 件と a11y の自動エラー設定を持ち、definePreview の型に適合する", async () => {
    const { basePreview } = await import("./preview");

    type PreviewInput = ProjectAnnotations<InferTypes<typeof basePreview.addons> & Renderer>;

    expectTypeOf(basePreview).toExtend<PreviewInput>();
    expect(basePreview.addons).toHaveLength(3);
    expect(basePreview.parameters.a11y).toStrictEqual({ test: "error" });
    expect(basePreview.parameters.layout).toBe("fullscreen");
    expect(basePreview.parameters.docs).toStrictEqual({
      canvas: { sourceState: "shown" },
      toc: true,
    });
  });

  test("beforeAll で現在時刻を固定し、返却されるクリーンアップ関数で解除する", async () => {
    const { basePreview } = await import("./preview");
    const cleanup = basePreview.beforeAll();

    try {
      expect(new Date().toISOString()).toBe("2025-01-01T00:00:00.000Z");
    } finally {
      cleanup();
    }

    expect(new Date().toISOString()).not.toBe("2025-01-01T00:00:00.000Z");
  });
});

describe("baseManagerConfig / baseManagerTheme", () => {
  test("サイドバーのルート表示とライトテーマの既定値を持つ", () => {
    expect(baseManagerConfig).toStrictEqual({
      sidebar: { showRoots: true },
    });
    expect(baseManagerTheme).toStrictEqual({
      base: "light",
      brandTarget: "_self",
    });
  });
});
