import type { playwright } from "@vitest/browser-playwright";
import type { TestProject } from "vitest/node";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import path from "node:path";
import { describe, expect, test, vi } from "vitest";
import { storybookProject } from ".";

vi.mock(import("@storybook/addon-vitest/vitest-plugin"), () => ({
  storybookTest: vi.fn<typeof storybookTest>(() => Promise.resolve([])),
}));

describe("storybookProject", () => {
  test("ブラウザ VRT 用の設定と既定 setupFiles を返す", () => {
    const fakeProviderResult = { name: "playwright" } as unknown as ReturnType<typeof playwright>;
    const provider = vi.fn<typeof playwright>(() => fakeProviderResult);

    const project = storybookProject({ provider });

    expect(storybookTest).toHaveBeenCalledWith({ configDir: ".storybook" });
    expect(provider).toHaveBeenCalledWith({
      contextOptions: { viewport: { height: 1200, width: 1920 } },
    });
    expect(project.test?.name).toBe("storybook");
    expect(project.test?.browser?.enabled).toBe(true);
    expect(project.test?.browser?.headless).toBe(true);
    expect(project.test?.browser?.instances).toStrictEqual([{ browser: "chromium" }]);
    expect(project.test?.browser?.provider).toBe(fakeProviderResult);
    expect(project.test?.browser?.expect?.toMatchScreenshot?.comparatorOptions).toStrictEqual({
      threshold: 0.2,
    });

    const setupFiles = project.test?.setupFiles;

    expect(Array.isArray(setupFiles)).toBe(true);
    expect(setupFiles?.[0]).toMatch(/storybook\/vitest-setup\.js$/u);
  });

  test("resolveScreenshotPath が story と同階層の -screenshots 配下へ解決する", () => {
    const provider = vi.fn<typeof playwright>();
    const project = storybookProject({ configDir: "custom/.storybook", provider });
    const resolveScreenshotPath =
      project.test?.browser?.expect?.toMatchScreenshot?.resolveScreenshotPath;

    expect(storybookTest).toHaveBeenCalledWith({ configDir: "custom/.storybook" });
    expect(resolveScreenshotPath).toBeTypeOf("function");

    const fakeProject = undefined as unknown as TestProject;
    const resolved = resolveScreenshotPath?.({
      arg: "Default",
      attachmentsDir: ".vitest-attachments",
      browserName: "chromium",
      ext: ".png",
      platform: "darwin",
      project: fakeProject,
      root: "/repo/apps/home",
      screenshotDirectory: "__screenshots__",
      testFileDirectory: "src/routes",
      testFileName: "index.stories.tsx",
      testName: "Default",
    });

    expect(resolved).toBe(
      path.join("/repo/apps/home", "src/routes", "-screenshots", "index.Default.png"),
    );
  });
});
