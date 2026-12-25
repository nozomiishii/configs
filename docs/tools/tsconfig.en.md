---
title: "TSConfig"
description: "How to choose among the five TSConfig presets under src/tsconfig/ and the rationale behind each compiler option."
tags:
  - typescript
  - tsconfig
---

Guide to choosing among the five presets in `src/tsconfig/` and the reasoning behind each compiler option. One-line explanations live as comments inside the JSON files.

```text
tsconfig.json (base)
├─ /tsc             (emit JS with tsc)
├─ /lib             (publish .d.ts declarations)
├─ /nextjs          (Next.js)
└─ /tanstack-start  (TanStack Start)
```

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
  - `strict` and `noUncheckedSideEffectImports` default to `true` in TS 6.0 and are not repeated ([TS 6.0 release notes](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/), `exactOptionalPropertyTypes` bug [microsoft/TypeScript#63232](https://github.com/microsoft/TypeScript/issues/63232) fixed in 6.0.3).
  - Because `noUncheckedSideEffectImports` is enabled, add `declare module "*.css";` in projects that import CSS side effects directly ([reference](https://www.typescriptlang.org/tsconfig/#noUncheckedSideEffectImports)).
- `tsc` is typecheck-only (`noEmit: true`) by default.
  - JS emit is delegated to bundlers; only `/tsc` and `/lib` override `noEmit: false`.
  - Because `noEmit: false` cannot be combined with `allowImportingTsExtensions: true`, `/tsc` and `/lib` reset `allowImportingTsExtensions: false`.

## Base (`tsconfig.json`) Design

Foundation inherited by every other preset.

### Module Resolution and Transpilation

| Option | Value | Reason |
| --- | --- | --- |
| `module` | `"preserve"` | Leaves imports/exports intact and implies `moduleResolution: "bundler"` ([reference](https://www.typescriptlang.org/tsconfig/module.html#preserve)) |
| `noEmit` | `true` | Keeps `tsc` for type checking and delegates emit to bundlers |
| `allowImportingTsExtensions` | `true` | Allows `.ts` relative imports needed by native Node ESM configs such as Vite (extensionless imports remain valid; [Vite#21546](https://github.com/vitejs/vite/issues/21546), [Vite#22850](https://github.com/vitejs/vite/pull/22850)) |
| `esModuleInterop`, `allowJs`, `resolveJsonModule` | `true` | Allows importing CommonJS, `.js`, and `.json` out of the box (`/lib` disables `allowJs`) |
| `forceConsistentCasingInFileNames` | `true` | Prevents filename casing mismatches between macOS and Linux CI |
| `moduleDetection` | `"force"` | Treats every file as a module to avoid global variable collisions ([guide](https://www.totaltypescript.com/cannot-redeclare-block-scoped-variable)) |
| `isolatedModules` | `true` | Allows only syntax safe for single-file transpilers (tsdown, Vite, esbuild) |
| `verbatimModuleSyntax` | `true` | Enforces explicit `import type` / `export type` so dead imports are not left behind |
| `erasableSyntaxOnly` | `true` | Disallows non-erasable syntax such as `enum` or runtime `namespace` for native Node TS execution and `tsgo` ([TS 5.8 release notes](https://devblogs.microsoft.com/typescript/announcing-typescript-5-8/)) |

### Strictness and Speed

| Option | Value | Reason |
| --- | --- | --- |
| `noUncheckedIndexedAccess` | `true` | Extra safety beyond `strict`; includes `undefined` on array/object index reads |
| `exactOptionalPropertyTypes` | `true` | Extra safety beyond `strict`; disallows explicitly passing `undefined` to `x?: T` |
| `noImplicitOverride` | `true` | Requires explicit `override` on overridden class methods |
| `skipLibCheck` | `true` | Skips re-checking `.d.ts` files inside `node_modules` for faster checks ([video](https://www.youtube.com/watch?v=zu-EgnbmcLY)) |

### Target Runtime and Standard Library

| Option | Value | Reason |
| --- | --- | --- |
| `target` | `"ES2025"` | Enables Iterator helpers, Set methods, and `Promise.try` supported in Node 22+ and modern browsers ([Node Target Mapping](https://github.com/microsoft/TypeScript/wiki/Node-Target-Mapping)) |
| `lib` | `["ES2025", "ESNext.Disposable"]` | Avoids pulling unfinished `ESNext` APIs (such as Temporal) while adding `using` / `await using` types usable in Node 24+ ([MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/dispose), [caniuse](https://caniuse.com/wf-explicit-resource-management); note Safari lacks support in browser code) |

## Variant Differences

### `/tsc` (`tsconfig.tsc.json`)

For Node / CLI projects emitting JavaScript directly with `tsc`.

| Option | Value | Reason |
| --- | --- | --- |
| `module`, `moduleResolution` | `"NodeNext"` | Switches from bundler-oriented `preserve` to Node ESM emit |
| `noEmit` | `false` | Enables emitting JavaScript files |
| `allowImportingTsExtensions` | `false` | Disabled because `tsc` rejects it when `noEmit: false` |
| `outDir`, `sourceMap` | `"${configDir}/dist"`, `true` | Emits into `dist` alongside source maps for debugging |

### `/lib` (`tsconfig.lib.json`)

For libraries publishing `.d.ts` type declarations.

| Option | Value | Reason |
| --- | --- | --- |
| `noEmit`, `allowImportingTsExtensions` | `false` | Enables declaration emit without triggering `tsc` conflicts |
| `declaration` | `true` | Generates `.d.ts` declaration files |
| `isolatedDeclarations` | `true` | Lets tools such as tsdown emit `.d.ts` files in parallel (requires explicit types on exports; [reference](https://www.typescriptlang.org/tsconfig/isolatedDeclarations.html)) |
| `allowJs` | `false` | Overrides base because `isolatedDeclarations` and `allowJs: true` conflict (TS5053) |
| `outDir` | `"${configDir}/dist"` | Emits into `dist` |

- Caveat: This repository runs `tsc` against the base preset, so `/lib`-only regressions are not caught automatically in CI.

### `/nextjs` (`tsconfig.nextjs.json`)

For Next.js applications.

| Option | Value | Reason |
| --- | --- | --- |
| `incremental` | `true` | Speeds up repeated type checks with `.tsbuildinfo` |
| `module`, `moduleResolution` | `"ESNext"`, `"Bundler"` | Matches Next.js official recommendations |
| `jsx` | `"react-jsx"` | Required by Next.js for the React automatic runtime ([Next.js writeConfigurationDefaults.ts](https://github.com/vercel/next.js/blob/canary/packages/next/src/lib/typescript/writeConfigurationDefaults.ts)) |
| `lib` | `["dom", "ESNext"]` | Matches Next.js defaults (`dom.iterable` is merged into `dom` in TS 6.0; [comparison gist](https://gist.github.com/privatenumber/3d2e80da28f84ee30b77d53e1693378f)) |
| `plugins` | `[{ "name": "next" }]` | Enables Next.js editor type-checking plugin |

### `/tanstack-start` (`tsconfig.tanstack-start.json`)

For TanStack Start (Vite) applications, aligned with the [official build-from-scratch guide](https://tanstack.com/start/latest/docs/framework/react/build-from-scratch).

| Option | Value | Reason |
| --- | --- | --- |
| `module`, `moduleResolution` | `"ESNext"`, `"Bundler"` | Matches TanStack Start / Vite recommendations (`target` inherits `ES2025`, satisfying the `ES2022` minimum; Vite controls emit target; [Vite TypeScript](https://vite.dev/guide/features.html#typescript)) |
| `jsx` | `"react-jsx"` | Enables the React automatic runtime |
| `verbatimModuleSyntax` | `false` | Follows official guidance to avoid pulling server modules into client bundles |
| `lib` | `["DOM", "DOM.Iterable", "ES2025", "ESNext.Disposable"]` | Adds DOM types while preserving base `ES2025` and `ESNext.Disposable` (used for `await using` in Playwright, etc.) |
| `types` | `["vite/client"]` | Enables asset import and `import.meta.env` types ([Vite client types](https://vite.dev/guide/features.html#client-types)) |
