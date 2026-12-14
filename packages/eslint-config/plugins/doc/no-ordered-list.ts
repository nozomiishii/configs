import type { DocRule } from "./utils";
import { reportNode } from "./utils";

export const noOrderedList: DocRule = {
  create(context) {
    return {
      list(node) {
        if (node.ordered) {
          reportNode(context, node);
        }
      },
    };
  },
  meta: {
    docs: { description: "Disallow ordered lists in Markdown" },
    messages: {
      unexpected: "Unexpected ordered list; use an unordered list (`-`) instead",
    },
    schema: [],
    type: "suggestion",
  },
};
