import type { APIRoute, GetStaticPaths } from "astro";
import { formatDocMarkdown, getSortedDocs, isDocEntry } from "../lib/llms";

export const getStaticPaths: GetStaticPaths = async () => {
  const entries = await getSortedDocs();

  return entries.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
};

export const GET: APIRoute = ({ props }) => {
  const entry: unknown = props.entry;

  if (!isDocEntry(entry)) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(formatDocMarkdown(entry), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
