import { llms, loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { i18n } from "@/lib/i18n";

export const SITE_ORIGIN = "https://config.nozomiishii.dev";

const docs = defineDocs({
  dir: "content/docs",
  docs: {
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
});

export const docsClient = docs.client();

export const source = loader(docs.toFumadocsSource(), {
  baseUrl: "/docs",
  i18n,
});

export const docsLlms = llms(source, {
  renderPage: async (page) =>
    `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`,
  renderUrl: (item) => `${SITE_ORIGIN}/llms.mdx${item.url}.md`,
});
