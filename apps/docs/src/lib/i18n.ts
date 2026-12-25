import { defineI18n } from "fumadocs-core/i18n";

export const i18n = defineI18n({
  defaultLanguage: "ja",
  languages: ["ja", "en"],
});

/**
Checks whether a route parameter matches one of the configured locales.

@param value - Candidate locale segment.

@returns True when the value is `ja` or `en`.
*/
export function isValidLocale(value: string): value is "en" | "ja" {
  return value === "ja" || value === "en";
}
