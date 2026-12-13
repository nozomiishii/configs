import { remark } from "remark";
import { describe, expect, test } from "vitest";
import preset, { noOrderedList } from ".";

describe("preset 構成", () => {
  test("frontmatter・GFM・lint コメント・no-ordered-list がまとめて機能する", async () => {
    const markdown = [
      "---",
      "title: テスト",
      "---",
      "",
      "| 列 A | 列 B |",
      "| --- | --- |",
      "| 1 | 2 |",
      "",
      "<!--lint disable no-ordered-list-->",
      "",
      "1. 許可された条文",
      "",
      "<!--lint enable no-ordered-list-->",
      "",
      "1. 検知される番号付きリスト",
    ].join("\n");

    const file = await remark().use(preset).process(markdown);

    expect(file.messages).toHaveLength(1);
    expect(file.messages[0]?.fatal).toBe(true);
    expect(file.messages[0]?.ruleId).toBe("no-ordered-list");
    expect(file.messages[0]?.line).toBe(15);
  });

  test("preset を拡張して noOrderedList を無効化できる", async () => {
    const file = await remark()
      .use({ plugins: [preset, [noOrderedList, false]] })
      .process("1. 上書きで許可\n");

    expect(file.messages).toStrictEqual([]);
  });
});
