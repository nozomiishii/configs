import type { Root } from "mdast";
import { lintRule } from "unified-lint-rule";
import { visit } from "unist-util-visit";

const percentEncodedRegex = /%[0-9A-F]{2}/i;

function isRawEncodedLink(url: string, text: string): boolean {
  if (!percentEncodedRegex.test(url)) {
    return false;
  }

  const normalizedUrl = url.toLowerCase();
  const normalizedText = text.toLowerCase();

  return normalizedText === normalizedUrl || `http://${normalizedText}` === normalizedUrl;
}

// `https://.../%E3%81%82` のようなエンコード済み URL の直貼りを禁止し、`[ラベル](URL)` 形式での記述を促す。
export const noRawEncodedUrl = lintRule<Root>(
  {
    origin: "remark-lint:no-raw-encoded-url",
    url: "https://github.com/nozomiishii/configs/blob/main/packages/remark-config/README.md#no-raw-encoded-url",
  },
  (tree, file) => {
    visit(tree, "link", (node, _index, parent) => {
      const [firstChild] = node.children;

      if (
        node.children.length === 1 &&
        firstChild?.type === "text" &&
        isRawEncodedLink(node.url, firstChild.value)
      ) {
        file.message(
          "Avoid pasting encoded URLs as-is; write a labeled link `[label](url)`",
          node.position ? node : parent,
        );
      }
    });
  },
);
