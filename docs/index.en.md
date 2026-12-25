---
title: "@nozomiishii/config"
description: "Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, and TypeScript in a single package."
tags:
  - index
---

Architecture, setup instructions, and per-tool configuration rationale for `@nozomiishii/config`.

## Included Configs

| Tool | Entry / Path | Required Peer Dependency | Notes |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [Rules](./tools/commitlint.en.md) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`, `typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [Troubleshooting](./tools/eslint-troubleshooting.en.md) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | None (install via `mise`, etc.) | [Rules & Fragments](./tools/lefthook.en.md) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [Formatter Config](./tools/oxfmt.en.md) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [Rules](./tools/remark.en.md) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [Preset Rationale](./tools/tsconfig.en.md) |

## Overview and Operations

- [Getting Started](./guides/getting-started.en.md): Install only the peer dependencies you need and run the AI setup skill
- [Setup Skill (nozomiishii-config-setup)](../skills/nozomiishii-config-setup/SKILL.md): Agent Skill for installing `@nozomiishii/config` into consumer repositories
- [Package Design](./guides/package-design.en.md): Why all six tools share one package, `peerDependenciesMeta`, and `src/` vs `dist/` separation
- [Release Operations](./guides/release-operations.en.md): Release Please configuration rationale and npm Trusted Publishers (OIDC) publishing flow

## Per-Tool Configs and Rules

- [commitlint](./tools/commitlint.en.md): Default commit message rules and override examples
- [ESLint](./tools/eslint.en.md): Presets, severity policy, import extensions, and JSDoc formatting decisions
- [ESLint Troubleshooting](./tools/eslint-troubleshooting.en.md): Fix order and pre-approved fixes for common lint errors
- [lefthook](./tools/lefthook.en.md): Hook fragments, `extends` pitfalls, and sharing approach rationale
- [oxfmt](./tools/oxfmt.en.md): Usage, ignore patterns, and `package.json` sorting defaults
- [remark](./tools/remark.en.md): Why `remark` is used, details of all seven rules, and local overrides
- [TSConfig](./tools/tsconfig.en.md): How to pick among the five presets and rationale for each option
