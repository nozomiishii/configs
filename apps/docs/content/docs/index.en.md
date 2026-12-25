---
title: "@nozomiishii/config"
description: "Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, and TypeScript in a single package."
---

## Included Configs

| Tool | Entry / Path | Required Peer Dependency | Notes |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [Rules](/en/docs/tools/commitlint) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`, `typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [Troubleshooting](/en/docs/tools/eslint-troubleshooting) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | `lefthook` | [Rules & Fragments](/en/docs/tools/lefthook) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [Formatter Config](/en/docs/tools/oxfmt) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [Rules](/en/docs/tools/remark) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [Preset Rationale](/en/docs/tools/tsconfig) |

## Documentation Structure

- Start with [Getting Started](/en/docs/guides/getting-started) to install only the peer dependencies you need or run the AI setup skill.
- Read [Package Design](/en/docs/guides/package-design) and [Release Operations](/en/docs/guides/release-operations) for architecture and publishing decisions.
- Browse per-tool rule rationales and troubleshooting notes from the sidebar.
