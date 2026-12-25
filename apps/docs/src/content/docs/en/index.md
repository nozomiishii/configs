---
title: "@nozomiishii/config"
description: "Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, and TypeScript in a single package."
template: splash
hero:
  tagline: "Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, and TypeScript in a single package."
  actions:
    - text: "Get Started"
      link: /en/guides/getting-started/
      icon: right-arrow
    - text: GitHub
      link: https://github.com/nozomiishii/config
      icon: external
      variant: minimal
---

## Included Configs

| Tool | Entry / Path | Required Peer Dependency | Notes |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [Rules](/en/tools/commitlint/) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`, `typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [Troubleshooting](/en/tools/eslint-troubleshooting/) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | `lefthook` | [Rules & Fragments](/en/tools/lefthook/) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [Formatter Config](/en/tools/oxfmt/) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [Rules](/en/tools/remark/) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [Preset Rationale](/en/tools/tsconfig/) |

## Documentation Structure

- Start with [Getting Started](/en/guides/getting-started/) to install only the peer dependencies you need or run the AI setup skill.
- Read [Package Design](/en/guides/package-design/) and [Release Operations](/en/guides/release-operations/) for architecture and publishing decisions.
- Browse per-tool rule rationales and troubleshooting notes from the sidebar.
