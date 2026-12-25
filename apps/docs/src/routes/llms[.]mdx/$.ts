import { createFileRoute } from "@tanstack/react-router";
import { docsLlms, source } from "@/lib/source";

export const Route = createFileRoute("/llms.mdx/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const raw = (params._splat ?? "").replace(/\.md$/, "");
        const match = /^(?<lang>ja|en)\/docs(?:\/(?<rest>.*))?$/.exec(raw);

        if (!match?.groups) {
          return new Response("Not Found", { status: 404 });
        }

        const { lang, rest } = match.groups;
        const slugs = rest ? rest.split("/").filter(Boolean) : [];
        const page = source.getPage(slugs, lang);

        if (!page) {
          return new Response("Not Found", { status: 404 });
        }

        return new Response(await docsLlms.page(page), {
          headers: { "Content-Type": "text/markdown; charset=utf-8" },
        });
      },
    },
  },
});
