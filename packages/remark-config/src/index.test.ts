import { remark } from "remark";
import { describe, expect, test } from "vitest";
import preset, { noOrderedList } from ".";

async function lint(markdown: string) {
  const file = await remark().use(preset).process(markdown);

  return file.messages;
}

describe("preset 構成", () => {
  test("文書規約の 6 ルールをすべて error として検知する", async () => {
    const markdown = [
      "---",
      "tags: [doc]",
      '"updated": 2026-01-01',
      "---",
      "",
      "1. 番号付きリスト",
      "",
      "**太字** と em dash — と絵文字 🚀 1️⃣ 🇯🇵",
      "",
      "https://example.com/%E3%81%82",
      "<https://example.com/%e3%81%84>",
      "www.example.com/%E3%81%86",
    ].join("\n");

    const messages = await lint(markdown);

    expect(messages.map((message) => [message.ruleId, message.fatal])).toStrictEqual([
      ["no-em-dash", true],
      ["no-emoji", true],
      ["no-frontmatter-updated", true],
      ["no-ordered-list", true],
      ["no-raw-encoded-url", true],
      ["no-raw-encoded-url", true],
      ["no-raw-encoded-url", true],
      ["no-strong", true],
    ]);
  });

  test("autolink を含む行でもルールを検知する", async () => {
    const messages = await lint("連絡先: mailto:a@example.com — テスト\n");

    expect(messages).toHaveLength(1);
    expect(messages[0]?.ruleId).toBe("no-em-dash");
    expect(messages[0]?.line).toBe(1);
  });

  test("規約に沿った記述・プレーン記号・コード内の記述は検知しない", async () => {
    const markdown = [
      "---",
      "tags: [doc]",
      "aliases: []",
      "# updated: 2026-01-01",
      "updated_at: 2026-01-01",
      "---",
      "",
      "- 箇条書き（Copyright © 2026 / Next.js™ / A ↔ B）",
      "- [ラベル付き](https://example.com/%E3%81%82)",
      "- https://example.com/plain",
      "- <https://example.com/plain>",
      "",
      "```md",
      "1. コードブロック内",
      "**太字** — 🚀 https://example.com/%E3%81%82",
      "```",
      "",
      "インラインコード `**太字** — 🚀 https://example.com/%E3%81%82` も対象外",
    ].join("\n");

    const messages = await lint(markdown);

    expect(messages).toStrictEqual([]);
  });

  test("lint disable コメントで局所的に許可できる", async () => {
    const markdown = [
      "<!--lint disable no-ordered-list-->",
      "",
      "1. 許可された条文",
      "",
      "<!--lint enable no-ordered-list-->",
      "",
      "1. 検知される番号付きリスト",
    ].join("\n");

    const messages = await lint(markdown);

    expect(messages).toHaveLength(1);
    expect(messages[0]?.ruleId).toBe("no-ordered-list");
    expect(messages[0]?.line).toBe(7);
  });

  test("preset を拡張して個別ルールを無効化できる", async () => {
    const file = await remark()
      .use({ plugins: [preset, [noOrderedList, false]] })
      .process("1. 上書きで許可\n");

    expect(file.messages).toStrictEqual([]);
  });
});
