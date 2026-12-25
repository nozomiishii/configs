---
title: "commitlint"
description: "Default commitlint rules tailored for GitHub squash merges and Release Please, plus how to override them."
tags:
  - commitlint
---

`@nozomiishii/config/commitlint` extends `@commitlint/config-conventional` with four additional rules tailored to GitHub squash merges and Release Please.

## Config File

Add this to `commitlint.config.ts`:

```ts
export default { extends: ["@nozomiishii/config/commitlint"] };
```

## Default Rules

| Rule | Behavior | Example (OK / NG) | Reason |
| --- | --- | --- | --- |
| `type-enum` | Allows only `feat`, `fix`, `chore`, and `revert` | OK: `feat: add login` / NG: `docs: update` | Keeps release notes and categories minimal and consistent |
| `scope-empty` | Disallows scopes | OK: `fix: typo` / NG: `fix(ui): typo` | Avoids inconsistent scope names in single-package or small repos |
| `commit-message-ascii-only` | Allows ASCII characters only across header, body, and footer | OK: `chore: update deps` / NG: `chore: 依存更新` | Standardizes commit messages and PR titles in English |
| `breaking-change-requires-bang` | Requires `!` for breaking changes | OK: `feat!: drop v1` / NG: `BREAKING CHANGE:` only | GitHub squash commits collapse footers so `!` keeps breaking changes visible |

## Overriding Rules

In monorepos or projects that need scopes, override only the relevant rule in `commitlint.config.ts`:

```ts
export default {
  extends: ["@nozomiishii/config/commitlint"],
  rules: {
    "scope-empty": [0, "always"],
    // Optional: restrict allowed scopes
    "scope-enum": [2, "always", ["api", "ui", "infra"]],
  },
};
```
