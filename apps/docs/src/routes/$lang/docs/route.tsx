import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import { isValidLocale } from "@/lib/i18n";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";

export const Route = createFileRoute("/$lang/docs")({
  beforeLoad: ({ params }) => {
    if (!isValidLocale(params.lang)) {
      throw notFound();
    }
  },
  loader: ({ params }) => loader({ data: params.lang }),
  component: Layout,
  staleTime: Infinity,
});

const loader = createServerFn({
  method: "GET",
})
  .validator((lang?: string) => lang)
  .handler(async ({ data: lang }) => ({
    pageTree: await source.serializePageTree(source.getPageTree(lang)),
  }));

function Layout() {
  const { lang } = Route.useParams();
  const { pageTree } = useFumadocsLoader(Route.useLoaderData());

  return (
    <DocsLayout {...baseOptions(lang)} sidebar={{ defaultOpenLevel: 1 }} tree={pageTree}>
      <Outlet />
    </DocsLayout>
  );
}
