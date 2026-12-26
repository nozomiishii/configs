import { defineI18n } from "fumadocs-core/i18n";

export const i18n = defineI18n({
  defaultLanguage: "ja",
  languages: ["ja", "en"],
});

/**
ルートパラメータが対応しているロケールかどうかを判定する。

@param value - 判定対象のロケール文字列。

@returns `ja` または `en` のとき `true`。
*/
export function isValidLocale(value: string): value is "en" | "ja" {
  return value === "ja" || value === "en";
}
