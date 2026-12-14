import type { DocRule } from "./utils";
import { reportNode } from "./utils";

export const noEmDash: DocRule = {
  create(context) {
    return {
      text(node) {
        if (node.value.includes("—")) {
          reportNode(context, node);
        }
      },
    };
  },
  meta: {
    docs: { description: "Disallow em dashes (`—`) in Markdown text" },
    messages: {
      unexpected: "Unexpected em dash (`—`); express emphasis with headings, lists, or tables",
    },
    schema: [],
    type: "suggestion",
  },
};
