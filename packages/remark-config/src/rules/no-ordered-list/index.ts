import type { Root } from "mdast";
import { lintRule } from "unified-lint-rule";
import { visit } from "unist-util-visit";

// 番号付きリスト（`1.` `2.`）を禁止し、箇条書き（`-`）での記述を促す。
// 手順や並びは上から読めば順番が伝わり、番号付きだと項目の差し込み時に番号の振り直しが発生するため。
// 法務文書の条文など番号が必要な箇所は `<!--lint disable no-ordered-list-->` で局所許可できる。
export const noOrderedList = lintRule<Root>(
  {
    origin: "remark-lint:no-ordered-list",
    url: "https://github.com/nozomiishii/configs/blob/main/packages/remark-config/README.md#no-ordered-list",
  },
  (tree, file) => {
    visit(tree, "list", (node) => {
      if (node.ordered) {
        file.message("Unexpected ordered list; use an unordered list (`-`) instead", node);
      }
    });
  },
);
