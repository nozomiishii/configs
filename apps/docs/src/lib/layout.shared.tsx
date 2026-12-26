import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { i18n } from "@/lib/i18n";

/**
Fumadocs のドキュメント画面で使うレイアウト設定を組み立てる。

@param locale - 表示中のロケールコード（`ja` または `en`）。

@returns ナビゲーションと GitHub URL を含むレイアウト設定。
*/
export function baseOptions(locale: string = i18n.defaultLanguage): BaseLayoutProps {
  return {
    githubUrl: "https://github.com/nozomiishii/config",
    nav: {
      title: "@nozomiishii/config",
      url: `/${locale}/docs`,
    },
  };
}
