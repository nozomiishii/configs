---
title: "remark"
description: "Why remark is used for Markdown linting, the seven enabled rules, and how to disable a rule locally."
tags:
  - remark
  - markdown
  - lint
---

Markdown linting uses `@nozomiishii/config/remark` (remark + `remark-lint`). Code blocks and inline code are parsed via mdast, avoiding false positives.

## Config File

Ensure `"type": "module"` is set in `package.json` and add `.remarkrc.js` (`remark-cli` does not auto-load `.remarkrc.ts`).

```js
export { default } from "@nozomiishii/config/remark";
```

## Policy

- Ships a preset only; execution relies on the consumer's `remark-cli` and `.remarkrc.js`.
- Lint-only with no autofix; every rule is registered at `error` so runs fail with exit code 1 without `--frail`.
- To relax a rule locally, place a `.remarkrc.js` in a subdirectory or add `<!--lint disable <rule>-->` inline.

## Why remark

- Independent from the JS / TS linter, so migrating to Oxlint will not force keeping ESLint just for Markdown.
- Requires only `remark-cli`, making it easy to run inside shared CI workflows (`nozomiishii/workflows` `recommended.yaml`) even for repos without `eslint` or `typescript`.
- Built on `unified`, so MDX or Obsidian syntax plugins can be added later if needed.

## Rejected Alternatives

| Alternative | Reason Rejected |
| --- | --- |
| ESLint (`@eslint/markdown` + custom plugins) | Consolidates config into `eslint.config.ts`, but Oxlint does not support `@eslint/markdown` and shared CI would need ESLint just for Markdown |
| `markdownlint-cli2` + custom rules | Built-in `MD029` cannot forbid ordered lists outright, and AST-based custom rules are harder to write than in remark |
| Custom `defineConfig` wrapper with `overrides` | `unified-engine` rejects root `overrides` ([unifiedjs/unified-engine#56](https://github.com/unifiedjs/unified-engine/issues/56)); subdirectory `.remarkrc.js` and inline comments are simpler to maintain |

## Enabled Rules

| Rule | Export | Requirement | Implementation |
| --- | --- | --- | --- |
| [`fenced-code-flag`](#fenced-code-flag) | `remarkLintFencedCodeFlag` | Require language flags on fenced code blocks | Official plugin |
| [`heading-increment`](#heading-increment) | `remarkLintHeadingIncrement` | Disallow skipping heading levels (e.g. `##` to `####`) | Official plugin |
| [`no-multiple-toplevel-headings`](#no-multiple-toplevel-headings) | `remarkLintNoMultipleToplevelHeadings` | Disallow multiple `#` headings per file | Official plugin |
| [`no-ordered-list`](#no-ordered-list) | `noOrderedList` | Disallow ordered lists (`1.`, `2.`) | Custom rule |
| [`no-strong`](#no-strong) | `noStrong` | Disallow bold text (`**...**`, `__...__`) | Custom rule |
| [`no-em-dash`](#no-em-dash) | `noEmDash` | Disallow em dashes (`—`) | Custom rule |
| [`no-raw-encoded-url`](#no-raw-encoded-url) | `noRawEncodedUrl` | Disallow raw percent-encoded URLs | Custom rule |

### `fenced-code-flag`

Requires a language identifier such as `ts`, `bash`, or `text` on fenced code blocks ([`remark-lint-fenced-code-flag`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-fenced-code-flag)).

- Ensures previews and editors apply the right syntax highlighting.

### `heading-increment`

Disallows skipping heading levels such as jumping directly from `##` to `####` ([`remark-lint-heading-increment`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-heading-increment)).

- Keeps document outlines and tables of contents structurally sound.
- Documents starting at `##` or containing multiple `##` headings are valid.

### `no-multiple-toplevel-headings`

Disallows having two or more `#` headings in a single file ([`remark-lint-no-multiple-toplevel-headings`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-no-multiple-toplevel-headings)).

- Keeps document hierarchy focused on a single top-level topic.
- Files without a `#` heading are valid.

### `no-ordered-list`

Disallows ordered lists (`1.`, `2.`, `1)`) in favor of bullet lists (`-`).

- Top-to-bottom reading order already communicates sequence without redundant numbers.
- Inserting, deleting, or reordering items avoids renumbering diffs.

### `no-strong`

Disallows bold formatting (`**...**`, `__...__`).

- Bold spans encourage skimming past surrounding context.
- Express structure and emphasis with headings, lists, and tables instead.

### `no-em-dash`

Disallows em dashes (`—`).

- Stands out as a common generated-prose tic and reads awkwardly in Japanese technical writing. Use headings, lists, or punctuation instead.

### `no-raw-encoded-url`

Disallows bare percent-encoded URLs such as `https://.../%E3%81%82` in favor of labeled Markdown links (`[label](URL)`).

- Readers and reviewers cannot tell where an encoded URL points without opening it.

## Disabling a Rule Locally

Place a `.remarkrc.js` inside a subdirectory alongside the base preset, or use `<!--lint disable <rule>-->` inline.

```js
import remarkConfig, { noOrderedList } from "@nozomiishii/config/remark";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

## Caveats

- `unified-engine` does not support root-level per-file `overrides`. Subdirectory `.remarkrc.js` files do not inherit parent configs automatically, so re-import the base preset before overriding.
- `remark-lint` has no `--fix` flag, so violations must be edited directly.
- When shared CI invokes `remark` with `--no-config --use`, repository `.remarkrc.js` files are skipped; only inline `<!--lint disable ...-->` comments apply.

## When to Revisit

Re-evaluate consolidating Markdown linting if Oxlint adds Markdown lint support including custom rules.
