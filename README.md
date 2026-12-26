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
  <a target="_blank" href="https://open.vscode.dev/nozomiishii/config">
    <img alt="Open in VSCode" src="https://img.shields.io/static/v1?logo=visualstudiocode&label=&message=Open%20in%20VSCode&labelColor=2c2c32&color=007acc&logoColor=007acc">
  </a>
  <a target="_blank" href="https://twitter.com/nozomiishii_dev">
    <img alt="twitter" src="https://img.shields.io/twitter/follow/nozomiishii_dev?style=social&label=Follow">
  </a>
</div>
<br>

Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, Storybook, TypeScript, and Vitest in a single package.

## Included Configs

| Tool | Entry / Path | Required Peer Dependency | Notes |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [Rules](docs/commitlint.en.md) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`, `typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [Troubleshooting](docs/eslint/troubleshooting.en.md) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | None (install via `mise`, etc.) | [Rules & Fragments](docs/lefthook.en.md) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [Formatter config](docs/oxfmt.en.md) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [Rules](docs/remark.en.md) |
| [Storybook](https://storybook.js.org) | `@nozomiishii/config/storybook/{main,preview,manager,vitest.setup}` | `storybook` | [Storybook & Vitest](docs/storybook.en.md) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [Preset Rationale](docs/tsconfig.en.md) |
| [Vitest](https://vitest.dev) | `@nozomiishii/config/vitest` | `vitest`, `@vitest/browser-playwright`, `playwright` | [Storybook & Vitest](docs/storybook.en.md) |

## Reusable Workflows

GitHub Actions reusable workflows for Storybook VRT and Cloudflare Workers deployment are also included (planned to move to [nozomiishii/workflows](https://github.com/nozomiishii/workflows) once stabilized).

| Workflow | Purpose |
| --- | --- |
| [.github/workflows/storybook-test.yaml](.github/workflows/storybook-test.yaml) | Run Storybook VRT & a11y checks via Vitest and auto-commit updated screenshots |
| [.github/workflows/storybook-preview.yaml](.github/workflows/storybook-preview.yaml) | Deploy per-PR Storybook preview to Cloudflare Workers, verify Access, and comment URL |
| [.github/workflows/storybook-deploy.yaml](.github/workflows/storybook-deploy.yaml) | Deploy production Storybook to Cloudflare Workers on `main` and verify Access |

## Quick Setup with AI

An Agent Skill ([skills/nozomiishii-config-setup/SKILL.md (ja)](skills/nozomiishii-config-setup/SKILL.md)) is included to install only the tools and config files that fit your repository.

Paste this prompt into your AI coding app to run the setup directly:

```text
Set up @nozomiishii/config in this repository.
Follow https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md to select the tools and config files matching this repository, install dependencies, add config files and package.json scripts, and verify everything passes.
```

If you reuse this skill across multiple repositories, install it globally so you can invoke it (for example, `/nozomiishii-config-setup`):

```bash
npx skills add nozomiishii/config --skill nozomiishii-config-setup -g
```

## Docs

Package architecture, release operations, and per-tool design decisions are documented in [docs/index.en.md](docs/index.en.md) (Japanese: [docs/index.ja.md](docs/index.ja.md)).

## License

MIT
