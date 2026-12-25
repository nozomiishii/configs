import type { Root } from "mdast";
import { lintRule } from "unified-lint-rule";
import { visit } from "unist-util-visit";

// 太字（`**...**`）による装飾を禁止する。
export const noStrong = lintRule<Root>(
  {
    origin: "remark-lint:no-strong",
    url: "https://github.com/nozomiishii/config/blob/main/docs/tools/remark.ja.md#no-strong",
  },
  (tree, file) => {
    visit(tree, "strong", (node) => {
      file.message("Unexpected bold text; express structure with headings, lists, or tables", node);
    });
  },
);
