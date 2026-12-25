import type { APIRoute } from "astro";
import { buildLlmsFull, getSortedDocs } from "../lib/llms";

export const GET: APIRoute = async () => {
  const entries = await getSortedDocs();

  return new Response(buildLlmsFull(entries), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
