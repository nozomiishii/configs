import { afterEach, expect } from "vitest";
import { page } from "vitest/browser";

afterEach(async (context) => {
  // --update で壊れた DOM の画像が保存されるのを防ぐ
  if (context.task.result?.state === "fail") {
    return;
  }

  // play function 等で操作した要素にフォーカスが残るとフォーカスリングの有無が揺れるため、撮影前に外す
  if (
    document.activeElement instanceof HTMLElement ||
    document.activeElement instanceof SVGElement
  ) {
    document.activeElement.blur();
  }

  await expect(page.elementLocator(document.documentElement)).toMatchScreenshot(
    context.task.fullTestName,
  );
});
