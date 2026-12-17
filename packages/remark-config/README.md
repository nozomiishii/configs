# @nozomiishii/remark-config

English | [日本語](./README.ja.md)

Shared [remark](https://remark.js.org) lint preset.

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/SJJIVTh7YV9MtuRFTL/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via Jimmy Arca on GIPHY</small>
</div>
<br>

## Install

Use the [`nozo`](../nozo) CLI:

```bash
pnpx nozo init
```

This adds `@nozomiishii/remark-config` (pinned) to `devDependencies`.

## Usage

This package ships the `nozo-remark` CLI, which uses `@nozomiishii/remark-config` as the fallback preset when no `.remarkrc.*` file is present. No config file is required unless you want to override rules.

Run checks (add `.remarkignore` if you want to exclude generated directories such as `dist/`):

```bash
pnpm exec nozo-remark
pnpm exec nozo-remark README.md
pnpm exec nozo-remark --verbose -- README.md
```

For `pre-commit` hooks via [`@nozomiishii/lefthook-config`](../lefthook-config), `nozo-remark --stdin0` accepts NUL-delimited file paths from `git diff -z` and skips symlinks. Run `pnpm exec nozo-remark --help` for options.

## Customize

Place a `.remarkrc.mjs` (or `.remarkrc.js` when `"type": "module"` is set in `package.json`) in the project root or in a subfolder to override rules for files under that directory (a subfolder config replaces rather than merges parent configs, so include the base preset as well):

```text
repo/
├── .remarkrc.mjs             <- default for the repo
├── README.md                 <- uses root .remarkrc.mjs
└── docs/
    ├── guide.md              <- uses root .remarkrc.mjs
    └── legal/
        ├── .remarkrc.mjs     <- only this config applies under docs/legal/
        └── terms.md          <- no-ordered-list is disabled here
```

```js
// Example: docs/legal/.remarkrc.mjs
import remarkConfig, { noOrderedList } from "@nozomiishii/remark-config";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

Where an exception is needed for a specific block, disable individual rules with standard `remark-lint` comments:

```markdown
<!--lint disable no-ordered-list-->

1. First clause
2. Second clause

<!--lint enable no-ordered-list-->
```

## Docs

The design decision behind choosing remark is documented in [Markdown の lint は remark で行う](https://github.com/nozomiishii/configs/blob/main/packages/remark-config/docs/Markdown%E3%81%AElint%E3%81%AFremark%E3%81%A7%E8%A1%8C%E3%81%86.md) (Japanese).

## Rules

Content inside code blocks and inline code is distinguished via mdast and does not trigger false positives.

### `fenced-code-flag`

Requires a language flag such as `ts`, `bash`, or `text` on fenced code blocks via [`remark-lint-fenced-code-flag`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-fenced-code-flag).

- Specifying a language enables proper syntax highlighting in Markdown previews and editors.

### `heading-increment`

Disallows skipping heading levels (for example, jumping from `##` directly to `####`) and enforces stepping down one level at a time via [`remark-lint-heading-increment`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-heading-increment).

- Skipped heading levels break document outlines and table-of-contents hierarchy.
- Documents that start at `##` or contain multiple sibling `##` headings are allowed.

### `no-multiple-toplevel-headings`

Disallows more than one top-level heading (`#`) per document and encourages using `##` or deeper for subsections via [`remark-lint-no-multiple-toplevel-headings`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-no-multiple-toplevel-headings).

- Keeping `#` unique to the document title keeps the overall section hierarchy clear.
- Documents without an `#` heading (such as those starting with `##`) are allowed.

### `no-ordered-list`

Disallows ordered lists (`1.`, `2.`, `1)`). Use unordered lists (`-`) instead.

- Reading top to bottom already communicates sequence, so explicit numbers are usually redundant.
- Inserting, removing, or reordering steps shifts numbers and creates noisy diffs, making procedures brittle to change.

### `no-strong`

Disallows bold (`**...**`, `__...__`) emphasis. Express structure with headings, lists, or tables.

- Bold text encourages skimming only the highlighted words and skipping the surrounding explanation.
- If a point deserves emphasis, conveying it structurally with headings, lists, or tables is clearer than inline styling.

### `no-em-dash`

Disallows em dashes (`—`). Express emphasis or separation with headings, lists, tables, or punctuation instead.

- Em dashes stand out as an AI-generated writing pattern and make prose read unnaturally.

### `no-raw-encoded-url`

Disallows pasting encoded URLs (e.g., `https://.../%E3%81%82`) as-is; write them as `[label](url)` instead.

- Bare percent-encoded URLs hide what the link points to unless opened, slowing down code and doc reviews.

## License

MIT
