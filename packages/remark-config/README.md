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

Run checks:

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

## Rules

### `no-ordered-list`

Disallows ordered lists (`1.`, `2.`, `1)`). Use unordered lists (`-`) instead so inserting items does not require renumbering.

Code blocks and inline code are parsed via mdast and are not flagged. Where numbering is required (such as legal clauses), allow it locally with a standard `remark-lint` comment:

```markdown
<!--lint disable no-ordered-list-->

1. First clause
2. Second clause

<!--lint enable no-ordered-list-->
```

## License

MIT
