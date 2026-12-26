import { llms, loader, update } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { i18n } from "@/lib/i18n";

export const SITE_ORIGIN = "https://config.nozomiishii.dev";

interface VirtualMetaEntry {
  locale: "en" | "ja";
  pages: string[];
  path: string;
}

const VIRTUAL_META: VirtualMetaEntry[] = [
  {
    locale: "ja",
    pages: [
      "---ガイド---",
      "index",
      "getting-started",
      "package-design",
      "release-operations",
      "---ツール---",
      "commitlint",
      "eslint",
      "lefthook",
      "oxfmt",
      "remark",
      "tsconfig",
      "...",
    ],
    path: "meta.json",
  },
  {
    locale: "en",
    pages: [
      "---Introduction---",
      "index",
      "getting-started",
      "package-design",
      "release-operations",
      "---Tools---",
      "commitlint",
      "eslint",
      "lefthook",
      "oxfmt",
      "remark",
      "tsconfig",
      "...",
    ],
    path: "meta.json",
  },
];

const docs = defineDocs({
  dir: "../../docs",
  docs: {
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
});

const docsSource = update(docs.toFumadocsSource())
  .files((files) => [
    ...VIRTUAL_META.map(({ locale, pages, path }) => ({
      data: {
        info: { fullPath: path, path },
        pages,
      },
      locale,
      path,
      type: "meta" as const,
    })),
    ...files,
  ])
  .build();

export const docsClient = docs.client();

export const source = loader(docsSource, {
  baseUrl: "/docs",
  i18n,
});

export const docsLlms = llms(source, {
  renderPage: async (page) =>
    `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`,
  renderUrl: (item) => `${SITE_ORIGIN}/llms.mdx${item.url}.md`,
});
