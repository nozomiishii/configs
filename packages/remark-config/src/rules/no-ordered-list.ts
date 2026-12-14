import type { Root } from "mdast";
import { lintRule } from "unified-lint-rule";
import { visit } from "unist-util-visit";

// 番号付きリスト（`1.` `2.`）を禁止し、`-` の箇条書きを促す。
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
