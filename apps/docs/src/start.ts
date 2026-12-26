import { redirect } from "@tanstack/react-router";
import { createMiddleware, createStart } from "@tanstack/react-start";
import { isMarkdownPreferred } from "fumadocs-core/negotiation";

const llmMiddleware = createMiddleware().server(async ({ next, request }) => {
  const url = new URL(request.url);
  const match = /^\/(?<lang>ja|en)\/docs(?:\/(?<rest>.*))?$/.exec(url.pathname);
  const isDocsPage = Boolean(match?.groups?.lang) && !/\.(?:md|txt)$/.test(url.pathname);

  if (isDocsPage && match?.groups?.lang && isMarkdownPreferred(request)) {
    const cleanedRest = match.groups.rest?.replace(/\/+$/, "") ?? "";
    const rest = cleanedRest ? `/${cleanedRest}` : "";
    const target = new URL(`/llms.mdx/${match.groups.lang}/docs${rest}.md`, url.origin);

    throw redirect({ headers: { Vary: "Accept" }, href: target.href });
  }

  const result = await next();

  if (isDocsPage) {
    result.response.headers.append("Vary", "Accept");
  }

  return result;
});

export const startInstance = createStart(() => ({
  requestMiddleware: [llmMiddleware],
}));
