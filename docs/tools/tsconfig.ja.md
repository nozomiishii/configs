---
title: "TSConfig"
description: "src/tsconfig/ に置いている 5 つのプリセットの選び方と、各オプションの選定理由をまとめています。"
tags:
  - typescript
  - tsconfig
aliases:
  - tsconfigの選定理由
  - プリセットの選定理由
---

`src/tsconfig/` に置いている 5 つのプリセットの選び方と、各オプションをその値にした理由をまとめています。各オプションの 1 行説明は JSON ファイル内のコメントに書いています。

```text
tsconfig.json（base）
├─ /tsc             （tsc で JS を出力）
├─ /lib             （.d.ts を配布）
├─ /nextjs          （Next.js）
└─ /tanstack-start  （TanStack Start）
```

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

- TypeScript 6.0 以降を前提にしています
  - TS 6.0 で既定が `true` になった `strict` と `noUncheckedSideEffectImports` は重複指定していません（[TS 6.0 リリースノート](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/)、`exactOptionalPropertyTypes` との併用バグ [microsoft/TypeScript#63232](https://github.com/microsoft/TypeScript/issues/63232) は 6.0.3 で修正済み）。
  - `noUncheckedSideEffectImports` が有効なため、CSS などのアセットを直接 import するプロジェクトでは `declare module "*.css";` の型宣言を追加します（[公式リファレンス](https://www.typescriptlang.org/tsconfig/#noUncheckedSideEffectImports)）。
- 既定では `tsc` を型チェック専用（`noEmit: true`）にしています
  - JS 出力はバンドラに任せ、`tsc` で出力する `/tsc` と `/lib` だけ `noEmit: false` を上書きします。
  - `noEmit: false` と `allowImportingTsExtensions: true` は併用できないため、`/tsc` と `/lib` では `allowImportingTsExtensions: false` へ戻しています。

## base（`tsconfig.json`）の設計

全バリアントの土台となる基本設定です。

### モジュール解決とトランスパイル

| オプション | 値 | 理由 |
| --- | --- | --- |
| `module` | `"preserve"` | import / export を変換せず残し、`moduleResolution: "bundler"` を自動で有効にする（[公式リファレンス](https://www.typescriptlang.org/tsconfig/module.html#preserve)） |
| `noEmit` | `true` | `tsc` を型チェック専用にし、JS 出力はバンドラへ任せる |
| `allowImportingTsExtensions` | `true` | Node ネイティブ ESM が求める `.ts` 付き相対 import（Vite 設定など）を通す（拡張子なしも引き続き有効。[Vite#21546](https://github.com/vitejs/vite/issues/21546)・[Vite#22850](https://github.com/vitejs/vite/pull/22850)） |
| `esModuleInterop`・`allowJs`・`resolveJsonModule` | `true` | CommonJS・`.js`・`.json` を標準的に import できるようにする（`/lib` では `allowJs: false` で打ち消す） |
| `forceConsistentCasingInFileNames` | `true` | macOS と Linux（CI）の間でファイル名の大文字・小文字違いによるエラーを防ぐ |
| `moduleDetection` | `"force"` | 全ファイルをモジュールとして扱い、別ファイル間の同名変数衝突を防ぐ（[解説](https://www.totaltypescript.com/cannot-redeclare-block-scoped-variable)） |
| `isolatedModules` | `true` | ファイル単位で変換するツール（tsdown・Vite・esbuild）で壊れない書き方だけ許可する |
| `verbatimModuleSyntax` | `true` | `import type` / `export type` を明示させ、変換後に不要な import が残るのを防ぐ |
| `erasableSyntaxOnly` | `true` | `enum` や runtime `namespace` など型除去だけでは消せない構文を禁止し、Node ネイティブ TS 実行や `tsgo` でも動く範囲に絞る（[TS 5.8 リリースノート](https://devblogs.microsoft.com/typescript/announcing-typescript-5-8/)） |

### 型チェックの厳格さと速度

| オプション | 値 | 理由 |
| --- | --- | --- |
| `noUncheckedIndexedAccess` | `true` | `strict` に含まれない追加チェック。配列やオブジェクトの添字アクセスに `undefined` を含めて安全に扱う |
| `exactOptionalPropertyTypes` | `true` | `strict` に含まれない追加チェック。`x?: T` へ明示的に `undefined` を渡せないようにする |
| `noImplicitOverride` | `true` | 継承クラスのメソッド上書き時に `override` の明示を必須にする |
| `skipLibCheck` | `true` | `node_modules` 内の `.d.ts` 再検査を省いて型チェックを速くする（[解説動画](https://www.youtube.com/watch?v=zu-EgnbmcLY)） |

### 対象ランタイムと標準ライブラリ

| オプション | 値 | 理由 |
| --- | --- | --- |
| `target` | `"ES2025"` | Node 22+・主要モダンブラウザで対応済みの Iterator helpers・Set メソッド・`Promise.try` を使う（[Node Target Mapping](https://github.com/microsoft/TypeScript/wiki/Node-Target-Mapping)） |
| `lib` | `["ES2025", "ESNext.Disposable"]` | `ESNext` 全体だと未実装 API（Temporal 等）まで通るため、`ES2025` に Node 24+ で使える `using` / `await using` 用型だけ足す（[MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/dispose)・[caniuse](https://caniuse.com/wf-explicit-resource-management)。Safari は未対応のためブラウザコードでは注意） |

## バリアントごとの差分

### `/tsc`（`tsconfig.tsc.json`）

`tsc` 単体で JS を出力する Node / CLI プロジェクト向けです。

| オプション | 値 | 理由 |
| --- | --- | --- |
| `module`・`moduleResolution` | `"NodeNext"` | バンドラ前提の `preserve` から、Node 向け ESM 出力へ切り替える |
| `noEmit` | `false` | JS ファイルの出力を有効にする |
| `allowImportingTsExtensions` | `false` | `noEmit: false` では `tsc` がエラーにするため無効へ戻す |
| `outDir`・`sourceMap` | `"${configDir}/dist"`・`true` | 出力先を `dist` に揃え、デバッグ用ソースマップを出力する |

### `/lib`（`tsconfig.lib.json`）

型定義（`.d.ts`）を配布するライブラリ向けです。

| オプション | 値 | 理由 |
| --- | --- | --- |
| `noEmit`・`allowImportingTsExtensions` | `false` | 型定義の出力を有効にし、`tsc` の併用エラーを避ける |
| `declaration` | `true` | `.d.ts` ファイルを生成する |
| `isolatedDeclarations` | `true` | tsdown 等が `.d.ts` を並列に高速生成できるようにする（全 export に明示的な型注釈が必要。[公式リファレンス](https://www.typescriptlang.org/tsconfig/isolatedDeclarations.html)） |
| `allowJs` | `false` | `isolatedDeclarations` と `allowJs: true` は併用不可（TS5053）のため base の許可を打ち消す |
| `outDir` | `"${configDir}/dist"` | 出力先を `dist` に揃える |

- 注意: このリポジトリ自身の `tsc` は base プリセットを使うため、`/lib` 単体の不整合は CI で自動検知されません。

### `/nextjs`（`tsconfig.nextjs.json`）

Next.js アプリ向けです。

| オプション | 値 | 理由 |
| --- | --- | --- |
| `incremental` | `true` | `.tsbuildinfo` を使った差分チェックで再検査を速くする |
| `module`・`moduleResolution` | `"ESNext"`・`"Bundler"` | Next.js 公式の推奨値に合わせる |
| `jsx` | `"react-jsx"` | Next.js が React automatic runtime を必須とするため（[Next.js writeConfigurationDefaults.ts](https://github.com/vercel/next.js/blob/canary/packages/next/src/lib/typescript/writeConfigurationDefaults.ts)） |
| `lib` | `["dom", "ESNext"]` | Next.js 公式の既定に合わせてブラウザ DOM 型と `ESNext` を指定（TS 6.0 で `dom.iterable` は `dom` に統合済み。[比較 gist](https://gist.github.com/privatenumber/3d2e80da28f84ee30b77d53e1693378f)） |
| `plugins` | `[{ "name": "next" }]` | Next.js のエディタ向け型チェックプラグインを有効にする |

### `/tanstack-start`（`tsconfig.tanstack-start.json`）

TanStack Start（Vite）アプリ向けです。[公式の build-from-scratch 手順](https://tanstack.com/start/latest/docs/framework/react/build-from-scratch)を基準にしています。

| オプション | 値 | 理由 |
| --- | --- | --- |
| `module`・`moduleResolution` | `"ESNext"`・`"Bundler"` | TanStack Start・Vite 公式の推奨値に合わせる（`target` は公式の最低要件 `ES2022` を base の `ES2025` が満たすため上書きしない。出力ターゲットは Vite 側の設定が使われる。[Vite の TypeScript](https://vite.dev/guide/features.html#typescript)） |
| `jsx` | `"react-jsx"` | React automatic runtime を有効にする |
| `verbatimModuleSyntax` | `false` | サーバー側モジュールがクライアントバンドルへ混ざるのを防ぐため公式案内に従い無効にする |
| `lib` | `["DOM", "DOM.Iterable", "ES2025", "ESNext.Disposable"]` | DOM 型を足しつつ、上書きで消える base の `ES2025` と `ESNext.Disposable`（Playwright 等で `await using` を使うため）を補う |
| `types` | `["vite/client"]` | アセット import や `import.meta.env` の型を有効にする（[Vite client types](https://vite.dev/guide/features.html#client-types)） |
