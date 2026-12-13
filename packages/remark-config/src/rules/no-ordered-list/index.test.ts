import { remark } from "remark";
import { describe, expect, test } from "vitest";
import { noOrderedList } from ".";

async function lintMarkdown(markdown: string) {
  const file = await remark().use(noOrderedList).process(markdown);

  return file.messages;
}

describe("no-ordered-list", () => {
  test("番号付きリストを検知する", async () => {
    const messages = await lintMarkdown(["1. 最初", "2. 次"].join("\n"));

    expect(messages).toHaveLength(1);
    expect(messages[0]?.source).toBe("remark-lint");
    expect(messages[0]?.ruleId).toBe("no-ordered-list");
    expect(messages[0]?.line).toBe(1);
  });

  test("箇条書きリストは検知しない", async () => {
    const messages = await lintMarkdown(["- 項目 A", "- 項目 B"].join("\n"));

    expect(messages).toStrictEqual([]);
  });
});
