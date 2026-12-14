import type { DocRule } from "./utils";
import { reportNode } from "./utils";

export const noStrong: DocRule = {
  create(context) {
    return {
      strong(node) {
        reportNode(context, node);
      },
    };
  },
  meta: {
    docs: { description: "Disallow bold (`**...**`) emphasis in Markdown" },
    messages: {
      unexpected: "Unexpected bold text; express structure with headings, lists, or tables",
    },
    schema: [],
    type: "suggestion",
  },
};
