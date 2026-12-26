---
title: "ESLint"
description: "Presets, severity policy, and design rationale for import extensions and JSDoc formatting in @nozomiishii/config/eslint."
tags:
  - eslint
  - import
  - jsdoc
  - typescript
  - unicorn
---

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
- See [ESLint Troubleshooting](/en/docs/eslint/troubleshooting) for the recommended fix order.

## Do Not Enforce Import Extensions

`import-x/extensions` is left disabled so `tsc` owns extension validation.

| Target | Policy |
| --- | --- |
| Standard TypeScript / bundler projects | Do not enforce in ESLint (checked by `tsc`) |
| ESM executed directly by Node.js (`bin/**/*.js`, etc.) | Enable per-file in the consumer's `eslint.config.ts` |

Enable the rule only for files executed directly as Node.js ESM:

```ts
{
  files: ["bin/**/*.js"],
  rules: {
    "import-x/extensions": ["warn", "ignorePackages"],
    "import-x/no-useless-path-segments": ["warn", { noUselessIndex: false }],
  },
}
```

### Why It Is Disabled

- Unavoidable warnings on generated `.js` + `.d.ts` pairs
  - Pairs emitted by tools such as Paraglide JS (`emitTsDeclarations`) trigger warnings under `"never"` whether the extension is written or omitted ([eslint-plugin-import-x#497](https://github.com/un-ts/eslint-plugin-import-x/issues/497), [Biome#8893](https://github.com/biomejs/biome/issues/8893)).
- `tsc` covers the required validation
  - The base `@nozomiishii/config/tsconfig` preset allows both extensionless imports and `.ts` extensions needed by Vite native configs (`allowImportingTsExtensions: true`).
  - `/tsc` and `/lib` set `allowImportingTsExtensions: false`, so `tsc` catches invalid `.ts` extensions.
- Common default across major TypeScript shared configs
  - `antfu`, `sxzz`, `@nuxt`, `eslint-config-next`, `SvelteKit`, and `eslint-config-xo` ([xojs/eslint-config-xo#119](https://github.com/xojs/eslint-config-xo/issues/119)) also leave this rule disabled.

### Rejected Alternatives (Import Extensions)

| Alternative | Reason Rejected |
| --- | --- |
| Work around with `import-x/extensions` options (`"": "never"`, `pathGroupOverrides`, resolver order) | Relies on unofficial loopholes or tool-specific names; changing resolver order disables validation |
| Switch `import-x/extensions` to `js: "always"` | Has an autofix bug that writes nonexistent paths on directory imports ([eslint-plugin-import-x#413](https://github.com/un-ts/eslint-plugin-import-x/issues/413)) |
| Use `n/file-extension-in-import` | Cannot autofix `.js` + `.d.ts` pairs and is not included in the plugin's recommended preset ([eslint-plugin-n#39](https://github.com/eslint-community/eslint-plugin-n/issues/39)) |
| Forbid `.js` extensions via `no-restricted-syntax` | Custom selector maintenance cost outweighs the benefit |

### Caveats (Import Extensions)

Stray `.js` extensions copied into source files, or `.ts` extensions used outside Vite configs under presets with `allowImportingTsExtensions: true` (base, `/nextjs`, `/tanstack-start`), are not caught automatically and should be flagged during code review.

### When to Revisit (Import Extensions)

Re-evaluate enabling the rule once `eslint-plugin-import-x` resolves both [`.d.ts` pair handling (#497)](https://github.com/un-ts/eslint-plugin-import-x/issues/497) and the [autofix bug (#413)](https://github.com/un-ts/eslint-plugin-import-x/issues/413).

## Omit Leading Asterisks in JSDoc

JSDoc comments omit leading `*` prefixes on each line to make editing and copying prose easier, matching `eslint-config-xo`.

```ts
/**
Sum the provided values.

- Returns 0 for an empty array
*/
```

### Configured Rules

To align with [`unicorn/no-asterisk-prefix-in-documentation-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-asterisk-prefix-in-documentation-comments.md) (included in `eslint-plugin-unicorn` recommended), `src/eslint/rules/jsdoc.ts` adjusts three rules under `lib/`, `libs/`, and `utils/`:

| Rule | Setting | Purpose |
| --- | --- | --- |
| `jsdoc/require-asterisk-prefix` | `["warn", "never"]` | Prevent `eslint-plugin-jsdoc` autofix from adding `*` |
| `jsdoc/check-alignment` | `"off"` | Avoid an autofix loop against `unicorn` |
| `jsdoc/no-multi-asterisks` | `["warn", { preventAtMiddleLines: false }]` | Avoid flagging `**` inside middle lines |

Leaving `jsdoc/check-alignment` enabled causes an autofix infinite loop:

```text
       unicorn removes *    jsdoc adds space
/**          →          /**         →        /**
 * text                 text                   text
 */                     */                     */
                ↑                                │
                └────── unicorn removes it ──────┘
```

### Rejected Alternatives (JSDoc)

| Alternative | Reason Rejected |
| --- | --- |
| Disable `unicorn/no-asterisk-prefix-in-documentation-comments` and keep leading `*` | Fits editor `/**` autocomplete, but prose editing and copy-paste ergonomics were prioritized |

### Writing Caveats (JSDoc)

- Use `-` instead of `*` for bullet lists inside JSDoc (TypeScript strips leading `* ` as decorative syntax).
- VS Code hover popups collapse leading indentation, so `@example` snippets render flush left.
- Avoid leading `**bold**` syntax because it renders inconsistently; use lists or clear phrasing instead.

### When to Revisit (JSDoc)

Re-evaluate allowing leading `*` prefixes if editor autocomplete or VS Code hover rendering friction becomes significant.
