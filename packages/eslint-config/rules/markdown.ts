import type { MarkdownRuleDefinition } from "@eslint/markdown";
import type { ESLint } from "eslint";
import eslintPluginMarkdown from "@eslint/markdown";
import { defineConfig } from "eslint/config";
import { GLOB_MARKDOWN } from "../utils/globs";
import { name } from "../utils/name";

const emojiRegex = /\p{RGI_Emoji}/v;
const percentEncodedRegex = /%[0-9A-F]{2}/i;
const frontmatterUpdatedRegex = /^["']?updated["']?\s*:(?=\s|$)/m;

type DocNode = Parameters<DocRuleContext["sourceCode"]["getParent"]>[0];
type DocRule = MarkdownRuleDefinition<{ MessageIds: "unexpected" }>;
type DocRuleContext = Parameters<DocRule["create"]>[0];

function isRawEncodedLink(url: string, text: string): boolean {
  if (!percentEncodedRegex.test(url)) {
    return false;
  }

  const normalizedUrl = url.toLowerCase();
  const normalizedText = text.toLowerCase();

  return normalizedText === normalizedUrl || `http://${normalizedText}` === normalizedUrl;
}

// mdast-util-gfm-autolink-literal が生成・分割したノードは position を持たないことがあるため、
// position を持つ親ノードへフォールバックして ESLint の位置解決クラッシュを防ぐ。
function reportNode(context: DocRuleContext, node: DocNode): void {
  let target: DocNode | undefined = node;

  while (target && !target.position) {
    target = context.sourceCode.getParent(target);
  }

  if (target) {
    context.report({ messageId: "unexpected", node: target });
  } else {
    context.report({ loc: { column: 1, line: 1 }, messageId: "unexpected" });
  }
}

const docRules: Record<string, DocRule> = {
  "no-em-dash": {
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
  },
  "no-emoji": {
    create(context) {
      return {
        text(node) {
          if (emojiRegex.test(node.value)) {
            reportNode(context, node);
          }
        },
      };
    },
    meta: {
      docs: { description: "Disallow emoji characters in Markdown text" },
      messages: {
        unexpected: "Unexpected emoji; express emphasis with headings, lists, or tables",
      },
      schema: [],
      type: "suggestion",
    },
  },
  "no-frontmatter-updated": {
    create(context) {
      return {
        yaml(node) {
          if (frontmatterUpdatedRegex.test(node.value)) {
            reportNode(context, node);
          }
        },
      };
    },
    meta: {
      docs: { description: "Disallow `updated` field in YAML frontmatter" },
      messages: {
        unexpected: "Unexpected `updated` field in frontmatter; rely on Git history instead",
      },
      schema: [],
      type: "suggestion",
    },
  },
  "no-ordered-list": {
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
  },
  "no-raw-encoded-url": {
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
      docs: { description: "Disallow raw percent-encoded URLs without a descriptive label" },
      messages: {
        unexpected: "Unexpected raw percent-encoded URL; write a labeled link `[label](url)`",
      },
      schema: [],
      type: "suggestion",
    },
  },
  "no-strong": {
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
  },
};

const docPlugin = {
  meta: {
    name: "@nozomiishii/eslint-plugin-doc",
  },
  rules: docRules,
} as unknown as ESLint.Plugin;

/**
@returns `@eslint/markdown`

@see https://github.com/eslint/markdown
*/
export function _markdown() {
  return defineConfig([
    {
      files: [GLOB_MARKDOWN],
      language: "markdown/gfm",
      languageOptions: {
        frontmatter: "yaml",
      },
      name: name("markdown"),
      plugins: {
        doc: docPlugin,
        markdown: eslintPluginMarkdown,
      },
      rules: {
        /**
        em dash（`—`）による装飾を禁止する。
        */
        "doc/no-em-dash": "error",

        /**
        絵文字による装飾を禁止する。
        */
        "doc/no-emoji": "error",

        /**
        YAML frontmatter の `updated` フィールドを禁止する。
        */
        "doc/no-frontmatter-updated": "error",

        /**
        番号付きリスト（`1.` `2.`）を禁止し、`-` の箇条書きを促す。
        */
        "doc/no-ordered-list": "error",

        /**
        パーセントエンコードされた生 URL を禁止し、ラベル付きリンクを促す。
        */
        "doc/no-raw-encoded-url": "error",

        /**
        太字（`**...**`）による装飾を禁止する。
        */
        "doc/no-strong": "error",
      },
    },
  ]);
}
