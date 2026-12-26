---
title: "Overview"
description: "Shared configurations for commitlint, ESLint, lefthook, oxfmt, remark, Storybook, TypeScript, and Vitest in a single package."
tags:
  - index
---

Architecture, setup instructions, and per-tool configuration rationale for `@nozomiishii/config`.

## Included Configs

| Tool | Entry / Path | Required Peer Dependency | Notes |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [Rules](/en/docs/commitlint) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`, `typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [Troubleshooting](/en/docs/eslint/troubleshooting) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | None (install via `mise`, etc.) | [Rules & Fragments](/en/docs/lefthook) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [Formatter Config](/en/docs/oxfmt) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [Rules](/en/docs/remark) |
| [Storybook](https://storybook.js.org) | `@nozomiishii/config/storybook/{main,preview,manager,vitest.setup}` | `storybook` | [Storybook & Vitest](/en/docs/storybook) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [Preset Rationale](/en/docs/tsconfig) |
| [Vitest](https://vitest.dev) | `@nozomiishii/config/vitest` | `vitest`, `@vitest/browser-playwright`, `playwright` | [Storybook & Vitest](/en/docs/storybook) |

## Reusable Workflows

GitHub Actions reusable workflows for Storybook VRT and Cloudflare Workers deployment are also included (planned to move to [nozomiishii/workflows](https://github.com/nozomiishii/workflows) once stabilized).

| Workflow | Purpose |
| --- | --- |
| [storybook-test.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-test.yaml) | Run Storybook VRT & a11y checks via Vitest and auto-commit updated screenshots |
| [storybook-preview.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-preview.yaml) | Deploy per-PR Storybook preview to Cloudflare Workers, verify Access, and comment URL |
| [storybook-deploy.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-deploy.yaml) | Deploy production Storybook to Cloudflare Workers on `main` and verify Access |

## Overview and Operations

- [Getting Started](/en/docs/getting-started): Install only the peer dependencies you need and run the AI setup skill
- [Setup Skill (nozomiishii-config-setup)](https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md): Agent Skill for installing `@nozomiishii/config` into consumer repositories
- [Package Design](/en/docs/package-design): Why all eight tools share one package, `peerDependenciesMeta`, and `src/` vs `dist/` separation
- [Release Operations](/en/docs/release-operations): Release Please configuration rationale and npm Trusted Publishers (OIDC) publishing flow

## Per-Tool Configs and Rules

- [commitlint](/en/docs/commitlint): Default commit message rules and override examples
- [ESLint](/en/docs/eslint): Presets, severity policy, import extensions, and JSDoc formatting decisions
- [ESLint Troubleshooting](/en/docs/eslint/troubleshooting): Fix order and pre-approved fixes for common lint errors
- [lefthook](/en/docs/lefthook): Hook fragments, `extends` pitfalls, and sharing approach rationale
- [oxfmt](/en/docs/oxfmt): Usage, ignore patterns, and `package.json` sorting defaults
- [remark](/en/docs/remark): Why `remark` is used, details of all seven rules, and local overrides
- [Storybook & Vitest](/en/docs/storybook): Subpath exports, design decisions, and bundled reusable workflows
- [TSConfig](/en/docs/tsconfig): How to pick among the five presets and rationale for each option
