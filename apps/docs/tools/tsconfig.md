---
title: "TSConfig"
description: "src/tsconfig/ に置いている 5 つのプリセットの選び方と、主要オプションの選定理由をまとめています。"
---

# TSConfig

`src/tsconfig/` に置いている 5 つのプリセットの選び方と、各オプションをその値にした理由をまとめています。各オプションの 1 行説明は JSON ファイル内のコメントに書いています。

## プリセットの選び方

| 用途 | `extends` の指定 | 主な特徴・base との違い |
| --- | --- | --- |
| バンドラ（tsdown・Vite・esbuild 等）でビルドするプロジェクト | `@nozomiishii/config/tsconfig`（別名 `/base`） | 型チェック専用（`noEmit: true`）、`module: "preserve"` |
| `tsc` 単体で JS を出力するプロジェクト | `@nozomiishii/config/tsconfig/tsc` | `module: "NodeNext"`、`noEmit: false`、`outDir`・`sourceMap` を有効化 |
| 型定義（`.d.ts`）を配布するライブラリ | `@nozomiishii/config/tsconfig/lib` | `declaration`・`isolatedDeclarations` を有効化、`allowJs: false` |
| Next.js アプリ | `@nozomiishii/config/tsconfig/nextjs` | `jsx: "react-jsx"`、DOM 型、Next.js プラグインを追加 |
| TanStack Start（Vite）アプリ | `@nozomiishii/config/tsconfig/tanstack-start` | `jsx: "react-jsx"`、DOM 型、`vite/client` 型を追加、`verbatimModuleSyntax: false` |

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "@nozomiishii/config/tsconfig",
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## 全プリセットの共通前提

- TypeScript 6.0 以降を前提にしています。
  - TS 6.0 で既定が `true` になった `strict` と `noUncheckedSideEffectImports` は重複指定していません（[TS 6.0 リリースノート](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/)）。
  - CSS などのアセットを直接 import するプロジェクトでは `declare module "*.css";` の型宣言を追加します。
- 既定では `tsc` を型チェック専用（`noEmit: true`）にしています。
  - `/tsc` と `/lib` だけ `noEmit: false` と `allowImportingTsExtensions: false` に上書きします。

## base（`tsconfig.json`）の主なオプション

| オプション | 値 | 理由 |
| --- | --- | --- |
| `module` | `"preserve"` | import / export を変換せず残し、`moduleResolution: "bundler"` を自動で有効にする |
| `noEmit` | `true` | `tsc` を型チェック専用にし、JS 出力はバンドラへ任せる |
| `allowImportingTsExtensions` | `true` | Vite 設定など Node ネイティブ ESM が求める `.ts` 付き相対 import を通す |
| `verbatimModuleSyntax` | `true` | `import type` / `export type` を明示させ、不要な import が残るのを防ぐ |
| `erasableSyntaxOnly` | `true` | `enum` など型除去だけでは消せない構文を禁止し、Node ネイティブ TS 実行でも動く範囲に絞る |
| `noUncheckedIndexedAccess` | `true` | 配列やオブジェクトの添字アクセスに `undefined` を含めて安全に扱う |
| `exactOptionalPropertyTypes` | `true` | `x?: T` と `x?: T | undefined` を区別する |
| `noImplicitOverride` | `true` | 継承クラスのメソッド上書き時に `override` の明示を必須にする |
| `target` | `"ES2025"` | Node 22+・主要モダンブラウザ対応の標準 API を使う |
| `lib` | `["ES2025", "ESNext.Disposable"]` | Node 24+ で使える `using` / `await using` 用型だけ足す |

## バリアントごとの主な差分

- `/tsc`: `module`・`moduleResolution` を `"NodeNext"` にし、`outDir: "${configDir}/dist"` と `sourceMap: true` を有効化します。
- `/lib`: `declaration: true` と `isolatedDeclarations: true` を有効にし、併用不可の `allowJs` を `false` にします。
- `/nextjs`: `incremental: true`、`jsx: "react-jsx"`、`lib: ["dom", "ESNext"]`、Next.js プラグインを有効にします。
- `/tanstack-start`: `jsx: "react-jsx"`、`verbatimModuleSyntax: false`、`lib: ["DOM", "DOM.Iterable", "ES2025", "ESNext.Disposable"]`、`types: ["vite/client"]` を設定します。
