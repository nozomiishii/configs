import type { MarkdownRuleDefinition } from "@eslint/markdown";

export type DocNode = Parameters<DocRuleContext["sourceCode"]["getParent"]>[0];

export type DocRule = MarkdownRuleDefinition<{ MessageIds: "unexpected" }>;

export type DocRuleContext = Parameters<DocRule["create"]>[0];

// mdast-util-gfm-autolink-literal が生成・分割したノードは position を持たないことがあるため、
// position を持つ親ノードへフォールバックして ESLint の位置解決クラッシュを防ぐ。
export function reportNode(context: DocRuleContext, node: DocNode): void {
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
