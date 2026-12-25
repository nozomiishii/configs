---
title: "remark"
description: "Why remark is used for Markdown linting, the seven enabled rules, and how to disable a rule locally."
---

# remark

Markdown linting uses `@nozomiishii/config/remark` (remark + `remark-lint`). Code blocks and inline code are parsed via mdast, avoiding false positives.

## Config File

Ensure `"type": "module"` is set in `package.json` and add `.remarkrc.js` (`remark-cli` does not auto-load `.remarkrc.ts`).

```js
export { default } from "@nozomiishii/config/remark";
```

## Why remark

- Independent from the JS / TS linter, so migrating to Oxlint will not force keeping ESLint just for Markdown.
- Requires only `remark-cli`, making it easy to run inside shared CI workflows even for repos without `eslint` or `typescript`.
- Built on `unified`, so MDX or Obsidian syntax plugins can be added later if needed.

## Enabled Rules

| Rule | Export | Requirement | Implementation |
| --- | --- | --- | --- |
| `fenced-code-flag` | `remarkLintFencedCodeFlag` | Require language flags on fenced code blocks | Official plugin |
| `heading-increment` | `remarkLintHeadingIncrement` | Disallow skipping heading levels (e.g. `##` to `####`) | Official plugin |
| `no-multiple-toplevel-headings` | `remarkLintNoMultipleToplevelHeadings` | Disallow multiple `#` headings per file | Official plugin |
| `no-ordered-list` | `noOrderedList` | Disallow ordered lists (`1.`, `2.`) | Custom rule |
| `no-strong` | `noStrong` | Disallow bold text (`**...**`, `__...__`) | Custom rule |
| `no-em-dash` | `noEmDash` | Disallow em dashes (U+2014) | Custom rule |
| `no-raw-encoded-url` | `noRawEncodedUrl` | Disallow raw percent-encoded URLs | Custom rule |

## Disabling a Rule Locally

Place a `.remarkrc.js` inside a subdirectory alongside the base preset, or use `<!--lint disable <rule>-->` inline.

```js
import remarkConfig, { noOrderedList } from "@nozomiishii/config/remark";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

## Caveats

- `unified-engine` does not support root-level file `overrides` ([unifiedjs/unified-engine#56](https://github.com/unifiedjs/unified-engine/issues/56)).
- `remark-lint` has no `--fix` flag, so violations must be edited directly.
