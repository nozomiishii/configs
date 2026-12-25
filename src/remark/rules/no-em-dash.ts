import type { Root } from "mdast";
import { lintRule } from "unified-lint-rule";
import { visit } from "unist-util-visit";

// em dash（`—`）による装飾を禁止する。
export const noEmDash = lintRule<Root>(
  {
    origin: "remark-lint:no-em-dash",
    url: "https://github.com/nozomiishii/config/blob/main/docs/tools/remark.ja.md#no-em-dash",
  },
  (tree, file) => {
    visit(tree, "text", (node, _index, parent) => {
      if (node.value.includes("—")) {
        file.message(
          "Unexpected em dash (`—`); express emphasis with headings, lists, or tables",
          node.position ? node : parent,
        );
      }
    });
  },
);
