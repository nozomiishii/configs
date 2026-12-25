import { type CollectionEntry, getCollection } from "astro:content";

export const LOCALES = ["ja", "en"] as const;

export type DocEntry = CollectionEntry<"docs">;

export type Locale = (typeof LOCALES)[number];

/**
Builds the full concatenated Markdown document for LLM consumption.

@param entries - Documentation entries to concatenate.

@returns Combined Markdown text separated by horizontal rules.
*/
export function buildLlmsFull(entries: DocEntry[]): string {
  return entries.map((entry) => formatDocMarkdown(entry)).join("\n---\n\n");
}

/**
Builds an `llms.txt` index linking to each page's Markdown representation.

@param entries - Documentation entries to list.
 
@param site - Configured site URL used to build absolute links.
 
@param locale - Optional locale to scope the index to a single language.

@returns Formatted `llms.txt` contents.
*/
export function buildLlmsIndex(
  entries: DocEntry[],
  site: undefined | URL,
  locale?: Locale,
): string {
  const origin = site?.origin ?? "https://config.nozomiishii.dev";
  const heading = locale === undefined ? "@nozomiishii/config" : `@nozomiishii/config (${locale})`;
  const summary =
    locale === "en"
      ? "> Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, and TypeScript."
      : "> commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定パッケージ。";

  const lines = [`# ${heading}`, "", summary, ""];

  if (locale === undefined) {
    lines.push(
      "## Locales",
      "",
      `- [日本語](${origin}/ja/llms.txt)`,
      `- [English](${origin}/en/llms.txt)`,
      `- [Full Markdown](${origin}/llms-full.txt)`,
      "",
    );

    const localeLabels: Record<Locale, string> = {
      en: "English (en)",
      ja: "日本語 (ja)",
    };

    for (const currentLocale of LOCALES) {
      lines.push(`## ${localeLabels[currentLocale]}`, "");

      for (const entry of entries) {
        if (getEntryLocale(entry) === currentLocale) {
          lines.push(formatLlmsLink(entry, origin));
        }
      }

      lines.push("");
    }
  } else {
    lines.push(
      `- [Full Markdown (${locale})](${origin}/${locale}/llms-full.txt)`,
      "",
      "## Docs",
      "",
    );

    for (const entry of entries) {
      lines.push(formatLlmsLink(entry, origin));
    }
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

/**
Formats a single Starlight doc entry as standalone Markdown.

@param entry - Starlight documentation entry.

@returns Markdown text with H1 title, description, and body.
*/
export function formatDocMarkdown(entry: DocEntry): string {
  const description = entry.data.description ?? "";
  const body = entry.body?.trim() ?? "";
  const parts = [`# ${entry.data.title}`];

  if (description !== "") {
    parts.push(description);
  }

  if (body !== "") {
    parts.push(body);
  }

  return `${parts.join("\n\n")}\n`;
}

/**
Extracts the locale prefix (`ja` or `en`) from a Starlight doc entry id.

@param entry - Starlight documentation entry.

@returns Matched locale code, or `undefined` if outside configured locales.
*/
export function getEntryLocale(entry: DocEntry): Locale | undefined {
  const [prefix] = entry.id.split("/", 1);

  return isLocale(prefix) ? prefix : undefined;
}

/**
Returns Starlight doc entries sorted deterministically by id, optionally filtered by locale.

@param locale - Optional locale filter.

@returns Sorted documentation entries.
*/
export async function getSortedDocs(locale?: Locale): Promise<DocEntry[]> {
  const entries = await getCollection("docs");

  return entries
    .filter((entry) => locale === undefined || getEntryLocale(entry) === locale)
    .toSorted((a, b) => a.id.localeCompare(b.id));
}

/**
Checks whether a value is a Starlight doc entry object.

@param value - Unknown route prop value.

@returns True when the value has `id` and `data` fields.
*/
export function isDocEntry(value: unknown): value is DocEntry {
  return typeof value === "object" && value !== null && "id" in value && "data" in value;
}

/**
Checks whether a value is a supported documentation locale.

@param value - Candidate locale string.

@returns True when the value is `ja` or `en`.
*/
export function isLocale(value: string | undefined): value is Locale {
  return value === "ja" || value === "en";
}

/**
Formats a single Markdown list entry for `llms.txt`.

@param entry - Starlight documentation entry.
 
@param origin - Site origin URL.

@returns Formatted Markdown list item line.
*/
function formatLlmsLink(entry: DocEntry, origin: string): string {
  const desc = entry.data.description ? `: ${entry.data.description}` : "";

  return `- [${entry.data.title}](${origin}/${entry.id}.md)${desc}`;
}
