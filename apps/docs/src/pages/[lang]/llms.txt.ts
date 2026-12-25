import type { APIRoute, GetStaticPaths } from "astro";
import { buildLlmsIndex, getSortedDocs, isLocale, LOCALES } from "../../lib/llms";

export const getStaticPaths: GetStaticPaths = () => LOCALES.map((lang) => ({ params: { lang } }));

export const GET: APIRoute = async ({ params, site }) => {
  if (!isLocale(params.lang)) {
    return new Response("Not Found", { status: 404 });
  }

  const entries = await getSortedDocs(params.lang);

  return new Response(buildLlmsIndex(entries, site, params.lang), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
