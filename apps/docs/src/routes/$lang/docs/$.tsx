import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/notebook/page";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { Suspense, use } from "react";
import { docsClient, source } from "@/lib/source";

export const Route = createFileRoute("/$lang/docs/$")({
  component: Page,
  loader: async ({ params }) => {
    const data = await loader({
      data: {
        lang: params.lang,
        slugs: params._splat ? params._splat.split("/").filter(Boolean) : [],
      },
    });

    await docsClient.getPage(data.path)?.preload();

    return data;
  },
});

const loader = createServerFn({
  method: "GET",
})
  .validator((params: { lang?: string; slugs: string[] }) => params)
  .handler(({ data: { lang, slugs } }) => {
    const page = source.getPage(slugs, lang);

    if (!page) {
      throw notFound();
    }

    return {
      description: page.data.description,
      markdownUrl: `/llms.mdx${page.url}.md`,
      path: page.path,
      title: page.data.title,
    };
  });

function Content({
  description,
  markdownUrl,
  path,
  title,
}: {
  description?: string | undefined;
  markdownUrl: string;
  path: string;
  title: string;
}) {
  const page = docsClient.getPage(path);

  if (!page) {
    throw new Error(`unknown page: ${path}`);
  }

  const { toc } = use(page.load());
  const MDX = page.body;

  return (
    <DocsPage toc={toc}>
      <DocsTitle className="max-sm:text-2xl">{title}</DocsTitle>
      <DocsDescription className="max-sm:text-base">{description}</DocsDescription>
      <div className="flex flex-row items-center gap-2 border-b pt-2 pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          githubUrl={`https://github.com/nozomiishii/config/blob/main/docs/${path
            .split("/")
            .map((segment) => encodeURIComponent(segment))
            .join("/")}`}
          markdownUrl={markdownUrl}
        />
      </div>
      <DocsBody>
        <MDX
          components={{
            ...defaultMdxComponents,
          }}
        />
      </DocsBody>
    </DocsPage>
  );
}

function Page() {
  const data = Route.useLoaderData();

  return (
    <Suspense>
      <Content {...data} />
    </Suspense>
  );
}
