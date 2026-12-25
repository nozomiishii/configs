import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [
    starlight({
      defaultLocale: "ja",
      locales: {
        en: {
          label: "English",
          lang: "en",
        },
        ja: {
          label: "日本語",
          lang: "ja",
        },
      },
      sidebar: [
        {
          items: [
            { slug: "guides/getting-started" },
            { slug: "guides/package-design" },
            { slug: "guides/release-operations" },
          ],
          label: "ガイド",
          translations: { en: "Guides" },
        },
        {
          items: [
            { slug: "tools/commitlint" },
            { slug: "tools/eslint" },
            { slug: "tools/eslint-troubleshooting" },
            { slug: "tools/lefthook" },
            { slug: "tools/oxfmt" },
            { slug: "tools/remark" },
            { slug: "tools/tsconfig" },
          ],
          label: "ツール",
          translations: { en: "Tools" },
        },
      ],
      social: [
        {
          href: "https://github.com/nozomiishii/config",
          icon: "github",
          label: "GitHub",
        },
      ],
      title: "@nozomiishii/config",
    }),
  ],
  redirects: {
    "/": "/ja/",
  },
  site: "https://config.nozomiishii.dev",
});
