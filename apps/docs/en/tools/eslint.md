---
title: "ESLint"
description: "Presets, severity policy, and design rationale for import extensions and JSDoc formatting in @nozomiishii/config/eslint."
---

# ESLint

`@nozomiishii/config/eslint` provides presets for `node`, `nextjs`, and `tanstackStart`. Browse every enabled rule in the [ESLint Config Inspector](https://nozomiishii.github.io/config/eslint/).

## Basic Setup

Choose the preset matching your repository in `eslint.config.ts` and pass `import.meta.dirname` to `tsconfigRootDir`.

```ts
import { defineConfig, node } from "@nozomiishii/config/eslint";

export default defineConfig([...node({ typescript: { tsconfigRootDir: import.meta.dirname } })]);
```

## Rule Policy

- Auto-fixable rules default to `warn`; non-auto-fixable rules default to `error`.
- Inline disable comments are turned off via `noInlineConfig: true`.
- See [ESLint Troubleshooting](/en/tools/eslint-troubleshooting) for the recommended fix order.

## Do Not Enforce Import Extensions

`import-x/extensions` is left disabled so `tsc` owns extension validation.

| Target | Policy |
| --- | --- |
| Standard TypeScript / bundler projects | Do not enforce in ESLint (checked by `tsc`) |
| ESM executed directly by Node.js (`bin/**/*.js`, etc.) | Enable per-file in the consumer's `eslint.config.ts` |

```ts
{
  files: ["bin/**/*.js"],
  rules: {
    "import-x/extensions": ["warn", "ignorePackages"],
    "import-x/no-useless-path-segments": ["warn", { noUselessIndex: false }],
  },
}
```

- Generated `.js` + `.d.ts` pairs (such as Paraglide JS output) trigger unavoidable warnings under `"never"` ([eslint-plugin-import-x#497](https://github.com/un-ts/eslint-plugin-import-x/issues/497), [Biome#8893](https://github.com/biomejs/biome/issues/8893)).
- The base TSConfig allows `.ts` extensions for Vite native config loading, while `/tsc` and `/lib` set `allowImportingTsExtensions: false`.
- `js: "always"` has an autofix bug on directory imports ([eslint-plugin-import-x#413](https://github.com/un-ts/eslint-plugin-import-x/issues/413)). Re-evaluate once both issues are resolved.

## Omit Leading Asterisks in JSDoc

JSDoc comments omit leading `*` prefixes on each line to make editing and copying prose easier, matching `eslint-config-xo`.

```ts
/**
Sum the provided values.

- Returns 0 for an empty array
*/
```

| Rule | Setting | Purpose |
| --- | --- | --- |
| `jsdoc/require-asterisk-prefix` | `["warn", "never"]` | Prevent `eslint-plugin-jsdoc` autofix from adding `*` |
| `jsdoc/check-alignment` | `"off"` | Avoid an autofix loop against `unicorn/no-asterisk-prefix-in-documentation-comments` |
| `jsdoc/no-multi-asterisks` | `["warn", { preventAtMiddleLines: false }]` | Avoid flagging `**` inside middle lines |

- Use `-` instead of `*` for bullet lists inside JSDoc.
- These overrides are scoped to `**/{lib,libs,utils}/**/*.{ts,tsx}`.
- VS Code hover popups collapse leading indentation, so `@example` snippets render flush left.
