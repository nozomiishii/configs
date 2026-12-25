import type { APIRoute } from "astro";
import { buildLlmsIndex, getSortedDocs } from "../lib/llms";

export const GET: APIRoute = async ({ site }) => {
  const entries = await getSortedDocs();

  return new Response(buildLlmsIndex(entries, site), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
