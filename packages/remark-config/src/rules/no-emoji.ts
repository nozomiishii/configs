import type { Root } from "mdast";
import { lintRule } from "unified-lint-rule";
import { visit } from "unist-util-visit";

const emojiRegex = /\p{RGI_Emoji}/v;

// 絵文字による装飾を禁止する。
export const noEmoji = lintRule<Root>(
  {
    origin: "remark-lint:no-emoji",
    url: "https://github.com/nozomiishii/configs/blob/main/packages/remark-config/README.md#no-emoji",
  },
  (tree, file) => {
    visit(tree, "text", (node, _index, parent) => {
      if (emojiRegex.test(node.value)) {
        file.message(
          "Unexpected emoji; express emphasis with headings, lists, or tables",
          node.position ? node : parent,
        );
      }
    });
  },
);
