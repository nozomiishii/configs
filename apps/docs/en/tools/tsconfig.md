---
title: "TSConfig"
description: "How to choose among the five TSConfig presets under src/tsconfig/ and the rationale behind key compiler options."
---

# TSConfig

Guide to choosing among the five presets in `src/tsconfig/` and the reasoning behind each compiler option. One-line explanations live as comments inside the JSON files.

## Choosing a Preset

| Use Case | `extends` Value | Key Differences from base |
| --- | --- | --- |
| Bundled projects (tsdown, Vite, esbuild) | `@nozomiishii/config/tsconfig` (alias `/base`) | Typecheck only (`noEmit: true`), `module: "preserve"` |
| Emit JS directly with `tsc` | `@nozomiishii/config/tsconfig/tsc` | `module: "NodeNext"`, `noEmit: false`, `outDir`, `sourceMap` |
| Libraries publishing `.d.ts` | `@nozomiishii/config/tsconfig/lib` | `declaration`, `isolatedDeclarations`, `allowJs: false` |
| Next.js apps | `@nozomiishii/config/tsconfig/nextjs` | `jsx: "react-jsx"`, DOM libs, Next.js plugin |
| TanStack Start (Vite) apps | `@nozomiishii/config/tsconfig/tanstack-start` | `jsx: "react-jsx"`, DOM libs, `vite/client`, `verbatimModuleSyntax: false` |

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "@nozomiishii/config/tsconfig",
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## Shared Assumptions

- Targets TypeScript 6.0+.
  - `strict` and `noUncheckedSideEffectImports` default to `true` in TS 6.0 and are not repeated ([TS 6.0 release notes](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/)).
  - Add `declare module "*.css";` if your project imports CSS side effects directly.
- `tsc` is typecheck-only (`noEmit: true`) by default.
  - Only `/tsc` and `/lib` override `noEmit: false` and `allowImportingTsExtensions: false`.

## Key Options in base (`tsconfig.json`)

| Option | Value | Reason |
| --- | --- | --- |
| `module` | `"preserve"` | Leaves imports/exports intact and implies `moduleResolution: "bundler"` |
| `noEmit` | `true` | Keeps `tsc` for type checking and delegates emit to bundlers |
| `allowImportingTsExtensions` | `true` | Allows `.ts` relative imports needed by native Node ESM configs such as Vite |
| `verbatimModuleSyntax` | `true` | Enforces explicit `import type` / `export type` |
| `erasableSyntaxOnly` | `true` | Disallows non-erasable syntax such as `enum` for native Node TS execution |
| `noUncheckedIndexedAccess` | `true` | Adds `undefined` to index accesses for safety |
| `exactOptionalPropertyTypes` | `true` | Distinguishes `x?: T` from `x?: T | undefined` |
| `noImplicitOverride` | `true` | Requires explicit `override` on overridden class methods |
| `target` | `"ES2025"` | Matches Node 22+ and modern browsers |
| `lib` | `["ES2025", "ESNext.Disposable"]` | Adds `using` / `await using` types available in Node 24+ |

## Variant Differences

- `/tsc`: Switches to `module`/`moduleResolution: "NodeNext"`, `outDir: "${configDir}/dist"`, and `sourceMap: true`.
- `/lib`: Enables `declaration: true` and `isolatedDeclarations: true`, setting `allowJs: false`.
- `/nextjs`: Enables `incremental: true`, `jsx: "react-jsx"`, `lib: ["dom", "ESNext"]`, and the Next.js plugin.
- `/tanstack-start`: Configures `jsx: "react-jsx"`, `verbatimModuleSyntax: false`, `lib: ["DOM", "DOM.Iterable", "ES2025", "ESNext.Disposable"]`, and `types: ["vite/client"]`.
