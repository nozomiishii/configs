---
title: "ESLint Troubleshooting"
description: "How to resolve lint errors from @nozomiishii/config/eslint and pre-approved fixes for common rules."
tags:
  - eslint
  - troubleshooting
---

Recommended order for fixing lint errors under `@nozomiishii/config/eslint`, along with standard patterns for frequently triggered rules.

## Fix Order

Work through these steps from top to bottom.

- Run auto fix first (`pnpm lint:fix`).
- For issues without auto fix, follow the fix example in the rule's official documentation.
- Check the [Common Rule Fixes](#common-rule-fixes) section below.
- If none of those apply or the fix hurts readability, share the rule URL and proposed change before altering config.

## Changing Rules (Priority Order)

Outside the pre-approved patterns below, agree before changing or disabling rules, preferring options from top to bottom:

- Fix `@nozomiishii/config/eslint` itself (open an [issue](https://github.com/nozomiishii/config/issues/new) so every consumer benefits).
- Adjust rule options in the consumer's `eslint.config.ts` (`project/overrides`).
- Scope an option relaxation or `"off"` to narrow `files` (`"off"` is the last resort).

## Common Rule Fixes

These four patterns are pre-approved and safe to apply without extra sign-off.

### `n/no-process-env`

Prevents reading environment variables directly ([rule docs](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-env.md)). `**/env.ts` and `**/env.*.ts` are excluded by default so env reads stay centralized.

To allow specific variables (for example when forwarding to child processes), use `allowedVariables` instead of turning the rule off. Keep `ignores` so default exclusions stay intact and import `GLOB_SRC` from `@nozomiishii/config/eslint`.

```ts
{
  files: [GLOB_SRC],
  ignores: ["**/env.ts", "**/env.*.ts"],
  name: "project/overrides",
  rules: {
    "n/no-process-env": ["error", { allowedVariables: ["HOME", "PATH"] }],
  },
}
```

### Disallowing `process.exit()`

`process.exit()` can truncate pending logs or I/O ([n/no-process-exit](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-exit.md), [unicorn/no-process-exit](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-process-exit.md)). Assign `process.exitCode` instead.

```ts
// NG
process.exit(1);

// OK
process.exitCode = 1;
```

### `n/no-unsupported-features/node-builtins`

Without a declared Node.js version, the rule assumes `>=16.0.0` and flags modern built-ins ([rule docs](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-unsupported-features/node-builtins.md)). Declare the runtime under `devEngines.runtime` (not `engines`) in `package.json`.

```json
{
  "devEngines": {
    "runtime": {
      "name": "node",
      "version": "26.15.1"
    }
  }
}
```

### `no-console`

`console.warn` and `console.error` are allowed ([rule docs](https://eslint.org/docs/latest/rules/no-console)). For intentional stdout output, use `process.stdout.write` or a logger instead of `console.log`.
