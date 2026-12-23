---
tags:
  - typescript
  - tsconfig
aliases:
  - tsconfigの選定理由
  - プリセットの選定理由
---

# TSConfig のプリセット選定理由

`src/tsconfig/` に置いている 5 つのプリセットの選び方と、各オプションをその値にした理由をまとめています。各オプションの 1 行説明は JSON ファイル内のコメントに書いています。

## どのプリセットを選ぶか

| 参照先（`extends`） | 対象プロジェクト | ベースとの主な違い |
| --- | --- | --- |
| `@nozomiishii/config/tsconfig`（別名 `/base`） | バンドラ（tsdown / Vite / esbuild 等）でビルドする一般プロジェクト | 型チェック専用（`noEmit: true`）、`module: "preserve"` |
| `@nozomiishii/config/tsconfig/tsc` | `tsc` でそのまま JS を出力するプロジェクト | `module: "NodeNext"`、`noEmit: false`、`outDir`・`sourceMap` 有効 |
| `@nozomiishii/config/tsconfig/lib` | 型定義（`.d.ts`）を配布するライブラリ | `declaration`・`isolatedDeclarations` 有効、`allowJs: false` |
| `@nozomiishii/config/tsconfig/nextjs` | Next.js アプリ | `jsx: "react-jsx"`、`lib: ["dom", "ESNext"]`、Next.js プラグイン |
| `@nozomiishii/config/tsconfig/tanstack-start` | TanStack Start（Vite）アプリ | `jsx: "react-jsx"`、DOM + `ESNext.Disposable`、`vite/client` 型 |

## 共通の前提（TypeScript 6 以降）

- TypeScript 6.0 で既定が `true` になった `strict` と `noUncheckedSideEffectImports` は重複指定していません（[TS 6.0 リリースノート](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/)、`exactOptionalPropertyTypes` との併用バグ [microsoft/TypeScript#63232](https://github.com/microsoft/TypeScript/issues/63232) は 6.0.3 で修正済み）。
- `noUncheckedSideEffectImports` が有効なため、CSS などのアセットを import するプロジェクトでは `declare module "*.css";` の型宣言を追加します（[公式リファレンス](https://www.typescriptlang.org/tsconfig/#noUncheckedSideEffectImports)）。
- 既定では `tsc` を型チェック専用（`noEmit: true`）にし、JS 出力はバンドラに任せます。`tsc` で出力する `/tsc` と `/lib` だけ `noEmit: false` と `allowImportingTsExtensions: false` を明示しています（`noEmit: false` のまま `allowImportingTsExtensions: true` だと `tsc` がエラーになるため）。

## base（`tsconfig.json`）の主なオプション理由

| オプション | 値 | 理由 |
| --- | --- | --- |
| `skipLibCheck` | `true` | `node_modules` 内の `.d.ts` まで毎回検査すると遅くなるため（[解説動画](https://www.youtube.com/watch?v=zu-EgnbmcLY)） |
| `target` | `"ES2025"` | Iterator helpers・Set メソッド・`Promise.try` を使えるようにするため。Node 22+・主要モダンブラウザで対応済み（[Node Target Mapping](https://github.com/microsoft/TypeScript/wiki/Node-Target-Mapping)） |
| `module` | `"preserve"` | import / export を変換せずそのまま残し、`moduleResolution: "bundler"` を自動で有効にするため（[公式リファレンス](https://www.typescriptlang.org/tsconfig/module.html#preserve)） |
| `allowImportingTsExtensions` | `true` | Vite の設定ファイルなど Node ネイティブ ESM が要求する `.ts` 付き相対 import を通すため（拡張子なしも引き続き通る。[Vite#21546](https://github.com/vitejs/vite/issues/21546)・[Vite#22850](https://github.com/vitejs/vite/pull/22850)） |
| `moduleDetection` | `"force"` | 全ファイルをモジュール扱いにして、別ファイルで同名変数が衝突しないようにするため（[解説](https://www.totaltypescript.com/cannot-redeclare-block-scoped-variable)） |
| `isolatedModules` | `true` | 1 ファイル単位で変換するトランスパイラ（tsdown / Vite / esbuild）で安全に動く書き方か検査するため |
| `verbatimModuleSyntax` | `true` | `import type` / `export type` を明示させ、変換後に不要な import が残らないようにするため |
| `erasableSyntaxOnly` | `true` | `enum` や runtime `namespace` など型除去だけでは消せない構文を禁止し、Node のネイティブ TS 実行や `tsgo` でも動く範囲に絞るため（[TS 5.8 リリースノート](https://devblogs.microsoft.com/typescript/announcing-typescript-5-8/)） |
| `noUncheckedIndexedAccess`・`exactOptionalPropertyTypes` | `true` | `strict` に含まれない追加チェック。配列・オブジェクトの添字アクセスと省略可能プロパティの `undefined` を厳密に扱うため |
| `lib` | `["ES2025", "ESNext.Disposable"]` | `ESNext` 全体だと未実装 API（Temporal 等）まで型が通ってしまうため、`ES2025` を基準に Node 24+ で実装済みの `using` / `await using` 用型だけ足している（[MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/dispose)・[caniuse](https://caniuse.com/wf-explicit-resource-management)。Safari は未対応のためブラウザコードでは注意） |

## 各バリアント固有の理由

### `/tsc`（`tsconfig.tsc.json`）

`tsc` 単体で JS を出力する構成向けに、base の `module: "preserve"` を `NodeNext` へ切り替え、`noEmit: false` と `allowImportingTsExtensions: false` を設定しています。

### `/lib`（`tsconfig.lib.json`）

- `isolatedDeclarations: true`: tsdown などのビルドツールが `.d.ts` を並列に高速生成できるようにします（代わりにすべての export へ明示的な型注釈が必要です。[公式リファレンス](https://www.typescriptlang.org/tsconfig/isolatedDeclarations.html)）。
- `allowJs: false`: `tsc` は `isolatedDeclarations` と `allowJs` の同時指定を許可しないため、base の `allowJs: true` を打ち消しています（このリポジトリの `tsc` は base プリセットを使うため、`/lib` 単体の不整合は CI で自動検知されない点に注意）。

### `/nextjs`（`tsconfig.nextjs.json`）

- `jsx: "react-jsx"`: Next.js が React automatic runtime を必須としているためです（[Next.js writeConfigurationDefaults.ts](https://github.com/vercel/next.js/blob/canary/packages/next/src/lib/typescript/writeConfigurationDefaults.ts)）。
- `lib: ["dom", "ESNext"]`: TypeScript 6.0 で `dom.iterable` が `dom` に統合されたため、`dom` のみ指定しています（[比較 gist](https://gist.github.com/privatenumber/3d2e80da28f84ee30b77d53e1693378f)）。

### `/tanstack-start`（`tsconfig.tanstack-start.json`）

- `module` / `moduleResolution`: [TanStack Start 公式の build-from-scratch 手順](https://tanstack.com/start/latest/docs/framework/react/build-from-scratch)に合わせています。
- `target` は上書きしない: 公式の `ES2022` は最低要件であり base の `ES2025` で満たせます。実際の出力ターゲットは Vite 側の設定が使われます（[Vite の TypeScript](https://vite.dev/guide/features.html#typescript)）。
- `lib: ["DOM", "DOM.Iterable", "ES2025", "ESNext.Disposable"]`: `lib` を上書きすると base から消える `ES2025` と `ESNext.Disposable`（Playwright などの Node スクリプトで `await using` を使うため）を足し直しています。
- `verbatimModuleSyntax: false`: サーバー側モジュールがクライアントバンドルへ混ざるのを防ぐため、公式案内に従って無効にしています。
- `types: ["vite/client"]`: アセット import や `import.meta.env` の型を有効にします（[Vite client types](https://vite.dev/guide/features.html#client-types)）。
