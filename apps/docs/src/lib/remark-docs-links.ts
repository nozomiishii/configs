import { replaceSource } from "fumadocs-core/mdx-plugins/stringifier";
import path from "node:path";

type StringifierFile = Parameters<typeof replaceSource>[0];
type StringifierNode = Parameters<typeof replaceSource>[1];

const GITHUB_BLOB_BASE = "https://github.com/nozomiishii/config/blob/main/";
const SCHEME_REGEX = /^[a-z][a-z\d+.-]*:/i;
const QUERY_OR_HASH_REGEX = /[?#]/;
const MARKDOWN_EXT_REGEX = /\.mdx?$/i;
const LOCALE_SUFFIX_REGEX = /^(?<base>.+)\.(?<locale>ja|en)$/;
const INDEX_SLUG_REGEX = /(?:^|\/)index$/;

const REPO_DIR = path.resolve(import.meta.dirname, "../../../..");
const DOCS_DIR = path.resolve(REPO_DIR, "docs");

/**
Creates a remark plugin that rewrites relative Markdown links inside `docs/`.

- Links to `.md` / `.mdx` files under `docs/` become `/<locale>/docs/<slug>` (preserving query/hash).
- Other relative links inside the repository become GitHub blob URLs pointing to `main`.
- Updates both the mdast node (for HTML output) and processed Markdown (for `llms.mdx` / `llms-full.txt`).

@returns Remark transformer function.
*/
export function remarkDocsLinks(): (tree: StringifierNode, file: StringifierFile) => void {
  return transformDocsLinks;
}

/**
Decodes a URL path segment safely, returning the input on malformed percent-encoding.

@param rawPath - Raw URL path portion.

@returns Decoded path string.
*/
function decodePath(rawPath: string): string {
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return rawPath;
  }
}

/**
Encodes a doc slug segment to match Fumadocs's `getSlugs()` encoding.

@param segment - Decoded slug path segment.

@returns URI-encoded slug segment.
*/
function encodeSlugSegment(segment: string): string {
  return encodeURI(segment).replaceAll("#", "%23").replaceAll("?", "%3F");
}

/**
Escapes spaces and parentheses so emitted Markdown link destinations remain valid.

@param url - Rewritten URL destination.

@returns Escaped Markdown link destination.
*/
function escapeMarkdownDestination(url: string): string {
  return url.replaceAll(" ", "%20").replaceAll("(", "%28").replaceAll(")", "%29");
}

/**
Checks whether `targetPath` resides strictly inside `directory`.

@param targetPath - Absolute candidate path.

@param directory - Absolute directory boundary.

@returns True when `targetPath` is inside `directory`.
*/
function isWithinDirectory(targetPath: string, directory: string): boolean {
  const relative = path.relative(directory, targetPath);

  return relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative);
}

/**
Rewrites a single link URL relative to the source Markdown file path.

@param url - Original Markdown link URL.

@param filePath - Absolute path of the Markdown file containing the link.

@returns Rewritten URL or the original URL when unchanged.
*/
function rewriteLinkUrl(url: string, filePath: string): string {
  if (!url || url.startsWith("#") || url.startsWith("/") || SCHEME_REGEX.test(url)) {
    return url;
  }

  const suffixIndex = url.search(QUERY_OR_HASH_REGEX);
  const rawPath = suffixIndex === -1 ? url : url.slice(0, suffixIndex);

  if (!rawPath) {
    return url;
  }

  const suffix = suffixIndex === -1 ? "" : url.slice(suffixIndex);
  const targetAbs = path.resolve(path.dirname(filePath), decodePath(rawPath));

  if (isWithinDirectory(targetAbs, DOCS_DIR) && MARKDOWN_EXT_REGEX.test(targetAbs)) {
    const docsRel = toPosixPath(path.relative(DOCS_DIR, targetAbs)).replace(MARKDOWN_EXT_REGEX, "");
    const localeMatch = LOCALE_SUFFIX_REGEX.exec(docsRel);
    const locale = localeMatch?.groups?.locale ?? "ja";
    const basePath = localeMatch?.groups?.base ?? docsRel;
    const rawSlug = basePath.replace(INDEX_SLUG_REGEX, "");
    const slug = rawSlug
      ? rawSlug
          .split("/")
          .map((segment) => encodeSlugSegment(segment))
          .join("/")
      : "";

    return slug ? `/${locale}/docs/${slug}${suffix}` : `/${locale}/docs${suffix}`;
  }

  if (isWithinDirectory(targetAbs, REPO_DIR)) {
    const encodedRel = toPosixPath(path.relative(REPO_DIR, targetAbs))
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");

    return `${GITHUB_BLOB_BASE}${encodedRel}${suffix}`;
  }

  return url;
}

/**
Converts OS-specific path separators to POSIX forward slashes.

@param filePath - Path string using platform separators.

@returns Path string using `/` separators.
*/
function toPosixPath(filePath: string): string {
  return filePath.split(path.sep).join("/");
}

/**
Applies link rewriting across a Markdown AST for files inside `docs/`.

@param tree - Root mdast node.

@param file - Virtual file metadata.
*/
function transformDocsLinks(tree: StringifierNode, file: StringifierFile): void {
  if (!file.path) {
    return;
  }

  const resolvedPath = file.cwd ? path.resolve(file.cwd, file.path) : path.resolve(file.path);

  if (!isWithinDirectory(resolvedPath, DOCS_DIR)) {
    return;
  }

  visitNode(tree, file, resolvedPath);
}

/**
Recursively visits mdast nodes and rewrites relative `link` URLs in both AST and LLM Markdown output.

@param node - Current mdast node.

@param file - Virtual file metadata passed to `replaceSource`.

@param filePath - Absolute path of the source Markdown file.
*/
function visitNode(node: StringifierNode, file: StringifierFile, filePath: string): void {
  if (node.type === "link") {
    const rewritten = rewriteLinkUrl(node.url, filePath);

    if (rewritten !== node.url) {
      node.url = rewritten;
      const destination = escapeMarkdownDestination(rewritten);
      replaceSource(
        file,
        node,
        (stringifier) => {
          const title = typeof node.title === "string" ? ` ${JSON.stringify(node.title)}` : "";

          return `[${stringifier.inner(node)}](${destination}${title})`;
        },
        "markdown",
      );
    }
  }

  if (!("children" in node)) {
    return;
  }

  for (const child of node.children) {
    visitNode(child, file, filePath);
  }
}
