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
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [Rules](./commitlint.en.md) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`, `typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [Troubleshooting](./eslint/troubleshooting.en.md) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | None (install via `mise`, etc.) | [Rules & Fragments](./lefthook.en.md) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [Formatter Config](./oxfmt.en.md) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [Rules](./remark.en.md) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [Preset Rationale](./tsconfig.en.md) |

## Overview and Operations

- [Getting Started](./getting-started.en.md): Install only the peer dependencies you need and run the AI setup skill
- [Setup Skill (nozomiishii-config-setup)](../skills/nozomiishii-config-setup/SKILL.md): Agent Skill for installing `@nozomiishii/config` into consumer repositories
- [Package Design](./package-design.en.md): Why all six tools share one package, `peerDependenciesMeta`, and `src/` vs `dist/` separation
- [Release Operations](./release-operations.en.md): Release Please configuration rationale and npm Trusted Publishers (OIDC) publishing flow

## Per-Tool Configs and Rules

- [commitlint](./commitlint.en.md): Default commit message rules and override examples
- [ESLint](./eslint/index.en.md): Presets, severity policy, import extensions, and JSDoc formatting decisions
- [ESLint Troubleshooting](./eslint/troubleshooting.en.md): Fix order and pre-approved fixes for common lint errors
- [lefthook](./lefthook.en.md): Hook fragments, `extends` pitfalls, and sharing approach rationale
- [oxfmt](./oxfmt.en.md): Usage, ignore patterns, and `package.json` sorting defaults
- [remark](./remark.en.md): Why `remark` is used, details of all seven rules, and local overrides
- [TSConfig](./tsconfig.en.md): How to pick among the five presets and rationale for each option
