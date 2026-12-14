import type { Root } from "mdast";
import { lintRule } from "unified-lint-rule";
import { visit } from "unist-util-visit";

const frontmatterUpdatedRegex = /^["']?updated["']?\s*:(?=\s|$)/m;

// YAML frontmatter の `updated` フィールドを禁止する。
export const noFrontmatterUpdated = lintRule<Root>(
  {
    origin: "remark-lint:no-frontmatter-updated",
    url: "https://github.com/nozomiishii/configs/blob/main/packages/remark-config/README.md#no-frontmatter-updated",
  },
  (tree, file) => {
    visit(tree, "yaml", (node) => {
      if (frontmatterUpdatedRegex.test(node.value)) {
        file.message(
          "Unexpected `updated` field in frontmatter; rely on Git history instead",
          node,
        );
      }
    });
  },
);
