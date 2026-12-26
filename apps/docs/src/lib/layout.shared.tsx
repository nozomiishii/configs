import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { i18n } from "@/lib/i18n";

/**
Fumadocs のホーム画面・ドキュメント画面で共有するレイアウト設定を組み立てる。

@param locale - 表示中のロケールコード（`ja` または `en`）。

@returns ナビゲーションと GitHub URL を含む共有レイアウト設定。
*/
export function baseOptions(locale: string = i18n.defaultLanguage): BaseLayoutProps {
  return {
    githubUrl: "https://github.com/nozomiishii/config",
    nav: {
      title: "@nozomiishii/config",
      url: `/${locale}`,
    },
  };
}
