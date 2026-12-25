import { defineConfig } from "vitepress";
import llmstxt from "vitepress-plugin-llms";

export default defineConfig({
  cleanUrls: true,
  locales: {
    en: {
      description:
        "Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, and TypeScript in a single package.",
      label: "English",
      lang: "en",
      link: "/en/",
      themeConfig: {
        nav: [
          { link: "/en/guides/getting-started", text: "Guides" },
          { link: "/en/tools/eslint", text: "Tools" },
          { link: "https://nozomiishii.github.io/config/eslint/", text: "Config Inspector" },
        ],
        sidebar: [
          {
            items: [
              { link: "/en/guides/getting-started", text: "Getting Started" },
              { link: "/en/guides/package-design", text: "Package Design" },
              { link: "/en/guides/release-operations", text: "Release Operations" },
            ],
            text: "Guides",
          },
          {
            items: [
              { link: "/en/tools/commitlint", text: "commitlint" },
              { link: "/en/tools/eslint", text: "ESLint" },
              { link: "/en/tools/eslint-troubleshooting", text: "ESLint Troubleshooting" },
              { link: "/en/tools/lefthook", text: "lefthook" },
              { link: "/en/tools/oxfmt", text: "oxfmt" },
              { link: "/en/tools/remark", text: "remark" },
              { link: "/en/tools/tsconfig", text: "TSConfig" },
            ],
            text: "Tools",
          },
        ],
      },
    },
    root: {
      description:
        "commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定を 1 つのパッケージにまとめた設定集。",
      label: "日本語",
      lang: "ja",
      themeConfig: {
        nav: [
          { link: "/guides/getting-started", text: "ガイド" },
          { link: "/tools/eslint", text: "ツール" },
          { link: "https://nozomiishii.github.io/config/eslint/", text: "Config Inspector" },
        ],
        sidebar: [
          {
            items: [
              { link: "/guides/getting-started", text: "はじめに" },
              { link: "/guides/package-design", text: "パッケージ設計" },
              { link: "/guides/release-operations", text: "リリース運用" },
            ],
            text: "ガイド",
          },
          {
            items: [
              { link: "/tools/commitlint", text: "commitlint" },
              { link: "/tools/eslint", text: "ESLint" },
              { link: "/tools/eslint-troubleshooting", text: "ESLint トラブルシューティング" },
              { link: "/tools/lefthook", text: "lefthook" },
              { link: "/tools/oxfmt", text: "oxfmt" },
              { link: "/tools/remark", text: "remark" },
              { link: "/tools/tsconfig", text: "TSConfig" },
            ],
            text: "ツール",
          },
        ],
      },
    },
  },
  themeConfig: {
    search: {
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonAriaLabel: "ドキュメントを検索",
                buttonText: "検索",
              },
              modal: {
                footer: {
                  closeText: "閉じる",
                  navigateText: "移動",
                  selectText: "選択",
                },
                noResultsText: "一致する結果が見つかりません",
                resetButtonTitle: "検索条件をクリア",
              },
            },
          },
        },
      },
      provider: "local",
    },
    socialLinks: [{ icon: "github", link: "https://github.com/nozomiishii/config" }],
  },
  title: "@nozomiishii/config",
  vite: {
    plugins: [
      llmstxt({
        domain: "https://config.nozomiishii.dev",
        excludeIndexPage: false,
        experimental: { depth: 2 },
      }),
    ],
  },
});
