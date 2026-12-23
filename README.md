# @nozomiishii/config

English | [日本語](./README.ja.md)

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/3o7bujyYv1d9ZVD3z2/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via Adult Swim Games on GIPHY</small>
</div>
<br>

<!-- shields -->
<div align="center">
  <a target="_blank" href="https://badge.fury.io/js/@nozomiishii%2Fconfig">
    <img alt="npm version" src="https://badge.fury.io/js/@nozomiishii%2Fconfig.svg">
  </a>
  <a target="_blank" href="https://open.vscode.dev/nozomiishii/configs">
    <img alt="Open in VSCode" src="https://img.shields.io/static/v1?logo=visualstudiocode&label=&message=Open%20in%20VSCode&labelColor=2c2c32&color=007acc&logoColor=007acc">
  </a>
  <a target="_blank" href="https://twitter.com/nozomiishii_dev">
    <img alt="twitter" src="https://img.shields.io/twitter/follow/nozomiishii_dev?style=social&label=Follow">
  </a>
</div>
<br>

Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, and TypeScript in a single package.

## Included Configs

| Tool | Entry / Path | Required Peer Dependency | Notes |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [Rules (ja)](docs/commitlintのルール.md) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`, `typescript` | [Config Inspector](https://nozomiishii.github.io/configs/eslint/) / [Troubleshooting (ja)](docs/eslint-トラブルシューティング.md) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | `lefthook` | [Rules & Fragments (ja)](docs/lefthookの設定ルール.md) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | Formatter config |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [Rules (ja)](docs/remark-rules.md) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [Preset Rationale (ja)](docs/tsconfigのプリセット選定理由.md) |

## Quick Setup with AI

An Agent Skill ([skills/config-setup/SKILL.md (ja)](skills/config-setup/SKILL.md)) is included to install only the tools and config files that fit your repository.

```bash
# Install globally for use in any repository
npx skills add nozomiishii/configs --skill config-setup -g

# Or run once without installing (specify your agent)
npx skills use nozomiishii/configs@config-setup --agent claude-code
```

Or pass this prompt directly to an AI agent:

```text
Set up @nozomiishii/config in this repository.
Follow https://github.com/nozomiishii/configs/blob/main/skills/config-setup/SKILL.md to select the tools and config files matching this repository, install dependencies, add config files and package.json scripts, and verify everything passes.
```

## Install

Install `@nozomiishii/config` together with only the peer CLIs you use (all peer dependencies are marked `optional: true`, so unused tools produce no warnings).

```bash
# Example: installing all tools
pnpm add -D @nozomiishii/config @commitlint/cli eslint lefthook oxfmt remark-cli typescript
```

## Usage

### commitlint

`commitlint.config.ts`:

```ts
export default { extends: ["@nozomiishii/config/commitlint"] };
```

### ESLint

Choose a preset from `nextjs`, `tanstackStart`, or `node` in `eslint.config.ts`. Browse active rules with [Config Inspector](https://nozomiishii.github.io/configs/eslint/).

```ts
import { defineConfig, node } from "@nozomiishii/config/eslint";

export default defineConfig([...node({ typescript: { tsconfigRootDir: import.meta.dirname } })]);
```

### lefthook

`lefthook.yaml` (`recommended.yaml` runs `commitlint` and `remark`, so install `@commitlint/cli` and `remark-cli` as well; see [Rules & Fragments (ja)](docs/lefthookの設定ルール.md) for cherry-picking fragments and caveats):

```yaml
assert_lefthook_installed: true

extends:
  - node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml
```

Then run `pnpm exec lefthook install`.

### oxfmt

`oxfmt.config.ts`:

```ts
export { default } from "@nozomiishii/config/oxfmt";
```

To override options, wrap with `defineConfig`:

```ts
import config from "@nozomiishii/config/oxfmt";
import { defineConfig } from "oxfmt";

export default defineConfig({
  ...config,
});
```

### remark

`.remarkrc.js` (requires `"type": "module"` in `package.json`; `remark-cli` does not auto-detect `.remarkrc.ts`):

```js
export { default } from "@nozomiishii/config/remark";
```

To disable a rule for a subfolder, place a `.remarkrc.js` in that folder and include the base preset (or use `<!--lint disable <rule>-->` for inline exceptions):

```js
import remarkConfig, { noOrderedList } from "@nozomiishii/config/remark";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

### TSConfig

Extend the variant that fits your project (`@nozomiishii/config/tsconfig`, `/lib`, `/nextjs`, `/tanstack-start`, or `/tsc`) in `tsconfig.json`:

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "@nozomiishii/config/tsconfig",
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## Docs

Package architecture, release operations, and per-tool design decisions are documented in [docs/README.md](docs/README.md) (Japanese).

## License

MIT
