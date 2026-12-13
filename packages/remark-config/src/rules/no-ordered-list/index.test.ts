import { remark } from "remark";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkLint from "remark-lint";
import { describe, expect, test } from "vitest";
import { noOrderedList } from ".";

async function lintMarkdown(markdown: string) {
  const file = await remark()
    .use(remarkFrontmatter, ["yaml", "toml"])
    .use(remarkGfm)
    .use(remarkLint)
    .use(noOrderedList)
    .process(markdown);

  return file.messages;
}

describe("no-ordered-list（検知するケース）", () => {
  test("ドット区切りの番号付きリストを検知する", async () => {
    const messages = await lintMarkdown(["1. 最初", "2. 次"].join("\n"));

    expect(messages).toHaveLength(1);
    expect(messages[0]?.source).toBe("remark-lint");
    expect(messages[0]?.ruleId).toBe("no-ordered-list");
    expect(messages[0]?.line).toBe(1);
  });

  test("括弧区切りの番号付きリストを検知する", async () => {
    const messages = await lintMarkdown(["1) 最初", "2) 次"].join("\n"));

    expect(messages).toHaveLength(1);
    expect(messages[0]?.ruleId).toBe("no-ordered-list");
  });

  test("箇条書きや引用にネストされた番号付きリストを検知する", async () => {
    const markdown = ["- 親項目", "  1. 子の番号付き", "", "> 1. 引用内の番号付き"].join("\n");
    const messages = await lintMarkdown(markdown);

    expect(messages).toHaveLength(2);
    expect(messages.map((message) => message.line)).toStrictEqual([2, 4]);
  });

  test("番号付き GFM タスクリストを検知する", async () => {
    const messages = await lintMarkdown("1. [ ] 未完了タスク\n");

    expect(messages).toHaveLength(1);
    expect(messages[0]?.ruleId).toBe("no-ordered-list");
  });
});

describe("no-ordered-list（検知しないケース）", () => {
  test("箇条書きリストは検知しない", async () => {
    const markdown = ["- 項目 A", "- 項目 B", "  - ネスト項目", "* 別マーカー", "+ プラス"].join(
      "\n",
    );
    const messages = await lintMarkdown(markdown);

    expect(messages).toStrictEqual([]);
  });

  test("箇条書きの GFM タスクリストは検知しない", async () => {
    const markdown = ["- [ ] 未完了", "- [x] 完了"].join("\n");
    const messages = await lintMarkdown(markdown);

    expect(messages).toStrictEqual([]);
  });

  test("フェンスコードブロック内の番号は検知しない", async () => {
    const markdown = ["```markdown", "1. サンプル", "2. コード内", "```"].join("\n");
    const messages = await lintMarkdown(markdown);

    expect(messages).toStrictEqual([]);
  });

  test("インデントコードブロックとインラインコード内の番号は検知しない", async () => {
    const markdown = ["本文中の `1. コード` は許可する。", "", "    1. インデントコード"].join(
      "\n",
    );
    const messages = await lintMarkdown(markdown);

    expect(messages).toStrictEqual([]);
  });

  test("frontmatter（YAML・TOML）は検知しない", async () => {
    const yamlDoc = ["---", "title: 1. タイトル", "---", "", "- 箇条書き"].join("\n");
    const tomlDoc = ["+++", 'title = "1. タイトル"', "+++", "", "- 箇条書き"].join("\n");

    expect(await lintMarkdown(yamlDoc)).toStrictEqual([]);
    expect(await lintMarkdown(tomlDoc)).toStrictEqual([]);
  });
});

describe("no-ordered-list（コメントによる局所許可）", () => {
  test("<!--lint disable no-ordered-list--> で囲んだ区間を許可し enable 後は再検知する", async () => {
    const markdown = [
      "<!--lint disable no-ordered-list-->",
      "",
      "1. 第一条",
      "2. 第二条",
      "",
      "<!--lint enable no-ordered-list-->",
      "",
      "1. 再有効化後のリスト",
    ].join("\n");
    const messages = await lintMarkdown(markdown);

    expect(messages).toHaveLength(1);
    expect(messages[0]?.line).toBe(8);
  });

  test("<!--lint disable no-ordered-list--> の直後に空行が無くても許可する", async () => {
    const markdown = ["<!--lint disable no-ordered-list-->", "1. 第一条", "2. 第二条"].join("\n");
    const messages = await lintMarkdown(markdown);

    expect(messages).toStrictEqual([]);
  });

  test("<!--lint ignore no-ordered-list--> は直後のブロックだけを許可する", async () => {
    const markdown = [
      "<!--lint ignore no-ordered-list-->",
      "",
      "1. 許可されるリスト",
      "",
      "別の段落。",
      "",
      "1. 検知されるリスト",
    ].join("\n");
    const messages = await lintMarkdown(markdown);

    expect(messages).toHaveLength(1);
    expect(messages[0]?.line).toBe(7);
  });

  test("ルール設定で false を渡すと無効化できる", async () => {
    const file = await remark().use(remarkLint).use(noOrderedList, false).process("1. 無効化\n");

    expect(file.messages).toStrictEqual([]);
  });
});
