---
tags:
  - eslint
  - tanstack-start
  - preset
aliases:
  - tanstackStart preset
  - TanStack Start向けESLint
---

# tanstackStart()

TanStack Start 向けプリセットの構成と、既存ルールを調整している理由をまとめています。

## 組み立て

- `node()` からではなく `base()` から組み、末尾で `prettier()` を一度だけ付けています（`node()` は末尾に `prettier()` を含むためです）。そのうえで Node.js 層（`eslint-plugin-n`）も組み込んでいます。SPA mode でも[server function と server route が使え](https://tanstack.com/start/latest/docs/framework/react/guide/spa-mode)、shell は SSR ビルドで prerender されて root route の loader がサーバー側で動くためです。
- `@tanstack/eslint-plugin-router` は `flat/recommended` を有効にしています。`route-param-names` は TanStack Router の import があるファイルだけを見ますが、`create-route-property-order` は callee の名前だけで判定するため、別パッケージの `createRoute` にも反応します。誤検知が出る場合は利用側で `files` を絞ります。
- `@tanstack/eslint-plugin-query` は `flat/recommended-strict` を有効にしています。どのルールも `@tanstack/` で始まり `-query` で終わるパッケージからの import があるファイルだけを見るため、TanStack Query を使わないプロジェクトでも誤検知しません。`recommended` との差は `prefer-query-options` の 1 つで、`queryKey` と `queryFn` を `queryOptions()` / `infiniteQueryOptions()` に閉じ込め、[同じ key に別の `queryFn` が紐づく事故](https://tanstack.com/query/latest/docs/eslint/prefer-query-options)を防ぎます。
- TanStack Start 固有の他プラグイン調整は、各ルールモジュールではなく組み合わせ側のプリセット末尾にまとめています。上書き対象より後に置く必要があるためです。

## 生成物の除外

`**/routeTree.gen.ts` を lint 対象から外しています。

- generator が `vite dev` や `vite build` のたびにファイルを書き直すため、lint で修正しても次回の生成で上書きされます。
- ファイル先頭の `/* eslint-disable */` は、`base()` の `noInlineConfig: true` によって無効化されるため機能しません。
- 公式の start-basic テンプレートでは `routeTree.gen.ts` をリポジトリにコミットしているため、`.gitignore` だけでは除外できません。

## @typescript-eslint/only-throw-error

`@tanstack/router-core` の `Redirect` と `NotFoundError` を throw できる型として許可しています。

TanStack Router は `throw redirect()` と `throw notFound()` で制御を移す設計ですが、`base()` の `strictTypeChecked` が `only-throw-error` を error にしているためそのままでは落ちます。許可する型は[公式ドキュメントの案内](https://tanstack.com/router/latest/docs/eslint/eslint-plugin-router)に合わせています。

## perfectionist/sort-objects

TanStack の property-order 系ルールが順序を検査するオブジェクトを、アルファベット順の並べ替え対象から外しています。対象は route 定義（`createFileRoute` など）と、`useMutation`・`useInfiniteQuery`・`useSuspenseInfiniteQuery`・`infiniteQueryOptions` です。

これらのプロパティ順は型推論に影響します。たとえば route 定義では `context` が組み立てた値を `beforeLoad` が受け取り、それを `loader` が受け取ります。`useMutation` では `onMutate` が返した context を `onError` と `onSettled` が受け取ります。

```tsx
// TanStack が要求する順
{ context: ..., beforeLoad: ... } // route 定義
{ onMutate: ..., onError: ... } // useMutation

// perfectionist が要求する順
{ beforeLoad: ..., context: ... }
{ onError: ..., onMutate: ... }
```

両方のルールが自動修正を持つため、競合すると `--fix` が往復して `ESLintCircularFixesWarning` が出ます。型推論に効く TanStack 側を優先しています。

除外は `useConfigurationIf.callingFunctionNamePattern` でオブジェクト単位に絞っています。route 定義は `src/router.tsx` など `routes` 配下以外にも書けるためファイル単位では切れず、同じファイル内の通常オブジェクトはそのまま並べ替えを維持したいためです。

判定に使われるのは callee のソース文字列で `createFileRoute("/about")` のように引数まで含むため、関数名の直後で切るパターンにしています。alias import（`createFileRoute as route`）は対象外です。

## no-restricted-syntax（import.meta.env）

`n/no-process-env` と同じ運用にするため、`import.meta.env` の直接参照を禁止して `env.ts` に集約させています。専用ルールがないため AST selector で検出しています。

例外は `**/env.ts` と `**/env.*.ts` です。ランタイムの都合で `env.server.ts` や `env.client.ts`（`env.public.ts`）のように分割する構成を想定しているためです（環境変数の扱いは [TanStack Start のドキュメント](https://tanstack.com/start/latest/docs/framework/react/guide/environment-variables)を参照してください）。

## unicorn/filename-case

`**/src/routes/**` で `"off"` にしています。

TanStack Router はファイル名をルーティング API として扱い、`-` prefix や末尾 `_`、パスパラメータなど通常の kebab-case と両立しない[特殊な命名規約](https://tanstack.com/router/latest/docs/routing/file-naming-conventions)を複数持つためです。

## react-refresh/only-export-components

`**/src/routes/**` で `"off"` にしています。

route ファイルは `export const Route` が構造上必須で、コンポーネントだけを export する形にできないためです。`tanstackStart()` で使っている `reactRefresh("vite")`（`configs.vite`）の `allowConstantExport` は `CallExpression` を対象にせず、`allowExportNames: ["Route"]` も報告を抑えるだけで判定分岐を変えないため解消しません。

## storybook/csf-component

`**/src/routes/**/*.stories.{ts,tsx}` で `"off"` にしています。

[route の story](https://storybook.js.org/docs/get-started/frameworks/tanstack-react) の `Meta<typeof Route>` は `component` プロパティを型で受け付けないため、ルールが要求する形に合わせられません（経緯は [#2913](https://github.com/nozomiishii/configs/issues/2913)）。

## unicorn/no-top-level-side-effects

`**/src/server.ts` で `"off"` にしています。

`src/server.ts` は TanStack Start が起動するサーバーのエントリーポイントであり、`export default createServerEntry(...)` が定型のためです。`eslint-plugin-unicorn` がグローバル変数の書き換えだけを既定で報告するバージョンに上がったら（[eslint-plugin-unicorn#3915](https://github.com/sindresorhus/eslint-plugin-unicorn/pull/3915)）、この除外を見直します。

## 採用していないプラグイン

`@tanstack/eslint-plugin-start` は入れていません。peerDependencies が ESLint 8 / 9 止まりで ESLint 10 に入らないうえ、含まれる 2 つのルールがいずれも RSC の `'use client'` 境界の検査で SPA mode には効かないためです（追跡は [#2646](https://github.com/nozomiishii/configs/issues/2646)）。

## 既定値を変更している場合

`routesDirectory` を `src/routes` から、`generatedRouteTree` を `src/routeTree.gen.ts` から変更している場合は、対応する `files` と `ignores` を利用側の `eslint.config.ts` で追加します。
