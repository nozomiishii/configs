import type { DocRule } from "./utils";
import { reportNode } from "./utils";

const percentEncodedRegex = /%[0-9A-F]{2}/i;

function isRawEncodedLink(url: string, text: string): boolean {
  if (!percentEncodedRegex.test(url)) {
    return false;
  }

  const normalizedUrl = url.toLowerCase();
  const normalizedText = text.toLowerCase();

  return normalizedText === normalizedUrl || `http://${normalizedText}` === normalizedUrl;
}

export const noRawEncodedUrl: DocRule = {
  create(context) {
    return {
      link(node) {
        const [firstChild] = node.children;

        if (
          node.children.length === 1 &&
          firstChild?.type === "text" &&
          isRawEncodedLink(node.url, firstChild.value)
        ) {
          reportNode(context, node);
        }
      },
    };
  },
  meta: {
    docs: { description: "Disallow pasting encoded URLs without a link label" },
    messages: {
      unexpected: "Avoid pasting encoded URLs as-is; write a labeled link `[label](url)`",
    },
    schema: [],
    type: "suggestion",
  },
};
