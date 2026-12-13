# @nozomiishii/remark-config

English | [日本語](./README.ja.md)

Shared [remark](https://remark.js.org) lint preset and zero-config CLI.

## Rules

### `no-ordered-list`

Disallows ordered lists (`1.`, `2.`, `1)`). Use unordered lists (`-`) instead so inserting items does not require renumbering.

Code blocks and inline code are parsed via mdast and are never flagged. When numbering is genuinely required (such as legal clauses), allow it locally with a standard `remark-lint` comment:

```markdown
<!--lint disable no-ordered-list-->

1. First clause
2. Second clause

<!--lint enable no-ordered-list-->
```

## Bin

The package ships a `nozo-remark` binary that runs lint-only checks (equivalent to `--no-stdout` and `--frail`: never modifies files or writes formatted Markdown to stdout, and exits with code `1` on any warning or error).

- Uses the bundled preset by default and ignores local, parent, or home `.remarkrc*` files unless `--rc-path` (or `--config`) is explicitly passed.
- Inside a Git repository, collects tracked and untracked non-ignored `.md` files via `git ls-files`, excluding `.gitignore` entries and symlinks (both symlinked files and symlinked directories).
- Outside a Git repository, walks directories while skipping symlinks, `.git`, and `node_modules`.

### With mise (no package manager required)

Projects without a `package.json` can install `nozo-remark` via [mise](https://mise.jdx.dev)'s npm backend:

```toml
# mise.toml
[tools]
"npm:@nozomiishii/remark-config" = "latest"
```

```sh
# Lint Markdown files in the current directory
nozo-remark

# Lint specific files or directories
nozo-remark README.md docs/
```

### With pnpm dlx

```sh
pnpm --package=@nozomiishii/remark-config dlx nozo-remark
```

### Options

- `--rc-path <path>` / `--config <path>`: override the bundled preset with an explicit remark config file.
- `--ignore-path <path>`: pass an ignore file to `unified-engine`.
- `-v`, `--verbose`: report all checked files, including clean files.
- `-V`, `--version`: print the package version.
- `-h`, `--help`: print usage help.

## Using the preset directly

`remark-cli` does not auto-detect `.remarkrc.ts`. When placing a config file in a repository, use `.remarkrc.js` or the `remarkConfig` field in `package.json`.

```js
// .remarkrc.js
export { default } from "@nozomiishii/remark-config";
```

To customize rules:

```js
// .remarkrc.js
import remarkConfig, { noOrderedList } from "@nozomiishii/remark-config";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

```json
{
  "remarkConfig": {
    "plugins": ["@nozomiishii/remark-config"]
  }
}
```
