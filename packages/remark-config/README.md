# @nozomiishii/remark-config

English | [日本語](./README.ja.md)

Shared [remark](https://remark.js.org) lint preset.

## Install

```bash
pnpm add -D remark-cli @nozomiishii/remark-config
```

## Usage

Create `.remarkrc.js` (requires `"type": "module"` in `package.json`; `remark-cli` does not auto-detect `.remarkrc.ts`):

```js
export { default } from "@nozomiishii/remark-config";
```

Add scripts to `package.json` (rules in the preset are set to error so `--frail` is not needed; `--no-stdout` prevents printing the full Markdown document when checking a single file):

```json
{
  "scripts": {
    "remark": "remark --no-stdout",
    "lint:md": "pnpm remark ."
  }
}
```

Run checks (add `.remarkignore` if you want to exclude generated directories such as `dist/`):

```bash
pnpm lint:md
pnpm remark README.md
```

## Customize

```js
import remarkConfig, { noOrderedList } from "@nozomiishii/remark-config";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

Where an exception is needed locally, disable individual rules with standard `remark-lint` comments:

```markdown
<!--lint disable no-ordered-list-->

1. First clause
2. Second clause

<!--lint enable no-ordered-list-->
```

## Rules

Code blocks and inline code are parsed via mdast and are not flagged.

### `no-ordered-list`

Disallows ordered lists (`1.`, `2.`, `1)`). Use unordered lists (`-`) instead.

### `no-strong`

Disallows bold (`**...**`) emphasis. Express structure with headings, lists, or tables.

### `no-em-dash`

Disallows em dashes (`—`).

### `no-raw-encoded-url`

Disallows pasting encoded URLs (e.g., `https://.../%E3%81%82`) as-is; write them as `[label](url)` instead.

## License

MIT
