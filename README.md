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

An Agent Skill ([skills/nozomiishii-config-setup/SKILL.md (ja)](skills/nozomiishii-config-setup/SKILL.md)) is included to install only the tools and config files that fit your repository.

```bash
# Install globally for use in any repository
npx skills add nozomiishii/configs --skill nozomiishii-config-setup -g

# Or run once without installing (specify your agent)
npx skills use nozomiishii/configs@nozomiishii-config-setup --agent claude-code
```

Or pass this prompt directly to an AI agent:

```text
Set up @nozomiishii/config in this repository.
Follow https://github.com/nozomiishii/configs/blob/main/skills/nozomiishii-config-setup/SKILL.md to select the tools and config files matching this repository, install dependencies, add config files and package.json scripts, and verify everything passes.
```

## Install

Install `@nozomiishii/config` together with only the peer CLIs you use (all peer dependencies are marked `optional: true`, so unused tools produce no warnings).

```bash
# Example: installing all tools
pnpm add -D @nozomiishii/config @commitlint/cli eslint lefthook oxfmt remark-cli typescript
```

See [skills/nozomiishii-config-setup/SKILL.md (ja)](skills/nozomiishii-config-setup/SKILL.md) for per-tool config files and `package.json` script examples.

## Docs

Package architecture, release operations, and per-tool design decisions are documented in [docs/README.md](docs/README.md) (Japanese).

## License

MIT
