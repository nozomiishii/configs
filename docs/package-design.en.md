---
title: "Package Design"
description: "Why all six tool configs ship in a single npm package, how optional peerDependenciesMeta works, and how src/ separates from dist/."
tags:
  - architecture
  - package
---

Shared configurations for six tools (commitlint, ESLint, lefthook, oxfmt, remark, and TSConfig) are distributed in a single npm package, `@nozomiishii/config`, exposed via subpath exports.

```text
Repository root
├─ src/                          ← source config files
│   ├─ commitlint/  ─┐
│   ├─ eslint/       │ tsdown (entry) → compiled to JS and .d.ts
│   ├─ oxfmt/        │
│   ├─ remark/      ─┘
│   ├─ lefthook/    ─┐ tsdown (copy)  → copied as-is (YAML / JSON)
│   └─ tsconfig/    ─┘
├─ dist/                         ← published to npm (built configs)
├─ skills/                       ← published to npm (AI setup skill)
├─ docs/                         ← documentation source (Markdown only, excluded from npm)
├─ apps/docs/                    ← documentation site (Fumadocs + TanStack Start, excluded from npm)
└─ root config files             ← repo development only (excluded from npm)
```

## Key Design Decisions

- Ship a single package
  - Splitting each tool into its own package multiplies CI workflows, releases, and Renovate PRs. Keeping them together means updates happen in one place.
- Do not bundle CLI binaries (`bin`)
  - Each export provides pure configuration data while consumers install the CLI tools they actually use (`@commitlint/cli`, `eslint`, `oxfmt`, `remark-cli`, `typescript` in `devDependencies`, and `lefthook` in `mise.toml` `[tools]` or `devDependencies`).
  - Declaring them in `peerDependencies` with `peerDependenciesMeta` (`optional: true`) suppresses warnings for unused tools while still checking version compatibility for enabled ones.
- Publish only `dist/` and `skills/`
  - `"files": ["dist", "skills"]` in `package.json` limits the npm tarball to compiled configs and the Agent Skill.
  - `tsdown` compiles `.ts` entries into `.js` + `.d.ts` so consumers can import them directly, and copies `.yaml` and `.json` assets verbatim into `dist/`.
- Rely on the [nozomiishii-config-setup skill](https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md) instead of a custom CLI
  - Skipping a scaffolding CLI keeps maintenance cost low while letting AI agents place only the files matching each consumer repository.

## Rejected Alternatives

| Alternative | Reason Rejected |
| --- | --- |
| Separate npm packages per tool | Multiplies workflows, config files, releases, and Renovate PRs by 6x for a solo maintainer |
| Bundle CLIs and ship wrapper `bin` scripts | Hides consumer CLI versions and config resolution, making integration with shared CI harder |
| Require all CLIs without `peerDependenciesMeta` | Triggers unnecessary warnings or installs in repos that only use TSConfig or oxfmt |

## Caveats

- Because ESLint plugins live in `dependencies`, even repos using only TSConfig or oxfmt download those packages (pnpm's shared store keeps disk overhead small).
- `lefthook` YAML files are referenced via `node_modules/@nozomiishii/config/dist/lefthook/...`, so moving files under `dist/lefthook/` is a breaking change.

## When to Revisit

Re-evaluate splitting packages if Oxlint replaces the ESLint plugin stack or if lightweight non-JS/TS repositories need a minimal standalone preset.
