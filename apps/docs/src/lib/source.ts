import { llms, loader, update } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { i18n } from "@/lib/i18n";

export const SITE_ORIGIN = "https://config.nozomiishii.dev";

interface VirtualMetaEntry {
  locale: "en" | "ja";
  pages: string[];
  path: string;
  title?: string;
}

const VIRTUAL_META: VirtualMetaEntry[] = [
  {
    locale: "ja",
    pages: ["index", "guides", "tools", "..."],
    path: "meta.json",
  },
  {
    locale: "en",
    pages: ["index", "guides", "tools", "..."],
    path: "meta.json",
  },
  {
    locale: "ja",
    pages: ["getting-started", "package-design", "release-operations", "..."],
    path: "guides/meta.json",
    title: "ガイド",
  },
  {
    locale: "en",
    pages: ["getting-started", "package-design", "release-operations", "..."],
    path: "guides/meta.json",
    title: "Guides",
  },
  {
    locale: "ja",
    pages: [
      "commitlint",
      "eslint",
      "eslint-troubleshooting",
      "lefthook",
      "oxfmt",
      "remark",
      "tsconfig",
      "...",
    ],
    path: "tools/meta.json",
    title: "ツール",
  },
  {
    locale: "en",
    pages: [
      "commitlint",
      "eslint",
      "eslint-troubleshooting",
      "lefthook",
      "oxfmt",
      "remark",
      "tsconfig",
      "...",
    ],
    path: "tools/meta.json",
    title: "Tools",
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
    ...VIRTUAL_META.map(({ locale, pages, path, title }) => ({
      data: {
        info: { fullPath: path, path },
        pages,
        ...(title !== undefined && { title }),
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
