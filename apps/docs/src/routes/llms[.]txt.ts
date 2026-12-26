import { createFileRoute } from "@tanstack/react-router";
import { docsLlms, SITE_ORIGIN } from "@/lib/source";

function stripLeadingHeading(markdown: string): string {
  return markdown.replace(/^# [^\n]*\n+/, "").trimEnd();
}

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => {
        const body = [
          "# @nozomiishii/config",
          "",
          "> commitlint・ESLint・lefthook・oxfmt・remark・Storybook・TypeScript・Vitest の共有設定パッケージ。",
          "",
          `- [Full Markdown](${SITE_ORIGIN}/llms-full.txt)`,
          "",
          "## 日本語 (ja)",
          "",
          stripLeadingHeading(docsLlms.index("ja")),
          "",
          "## English (en)",
          "",
          stripLeadingHeading(docsLlms.index("en")),
          "",
        ].join("\n");

        return new Response(body, {
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});
