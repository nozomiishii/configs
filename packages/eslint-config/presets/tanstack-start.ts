import eslintPluginPerfectionist from "eslint-plugin-perfectionist";
import { defineConfig } from "eslint/config";
import globals from "globals";
import type { Options } from "../types";
import {
  betterTailwindcss,
  jsxA11yX,
  n,
  playwright,
  prettier,
  react,
  reactHooks,
  reactRefresh,
  storybook,
  tanstackQuery,
  tanstackRouter,
} from "../rules";
import { GLOB_SRC, GLOB_SRC_EXT, GLOB_TS, GLOB_TSX } from "../utils/globs";
import { name } from "../utils/name";
import { base } from "./base";

/**
プロパティの並び順が型推論に効くオブジェクトを受け取る関数。
TanStackのproperty-order系ruleが並び順を見る対象と同じ。

@see https://github.com/TanStack/router/blob/main/packages/eslint-plugin-router/src/rules/create-route-property-order/constants.ts
@see https://github.com/TanStack/query/blob/main/packages/eslint-plugin-query/src/rules/infinite-query-property-order/constants.ts
@see https://github.com/TanStack/query/blob/main/packages/eslint-plugin-query/src/rules/mutation-property-order/constants.ts
*/
const propertyOrderFunctions = [
  "createFileRoute",
  "createRootRoute",
  "createRootRouteWithContext",
  "createRoute",
  "infiniteQueryOptions",
  "useInfiniteQuery",
  "useMutation",
  "useSuspenseInfiniteQuery",
];

/**
base の sort-objects 設定。上書きしても対象のオブジェクト以外は元の挙動を保つため、
値を書き写さず recommended-natural から取る。
*/
const sortObjectsRule =
  eslintPluginPerfectionist.configs["recommended-natural"].rules?.["perfectionist/sort-objects"];
const sortObjectsFallback = Array.isArray(sortObjectsRule) ? sortObjectsRule.slice(1) : [];

/**
TanStack Start / web アプリ向け。base + Node.js 層 + ブラウザ層 + web rules。

- node() からは作らず base を元に組み、prettier は末尾で一度だけ付ける。SPA mode でも server function と server route が使え、shell は SSR ビルドで prerender されるため Node.js 層 (eslint-plugin-n) も含める。
- `@tanstack/eslint-plugin-start` は peerDependencies が ESLint 8/9 止まりで ESLint 10 に入らず、含まれるルールも RSC の `'use client'` 境界向けのため未採用。
- routesDirectory や generatedRouteTree を既定値から変更している場合は、対応する files / ignores を利用側で追加する。

@see https://tanstack.com/start/latest/docs/framework/react/guide/spa-mode
@see https://github.com/nozomiishii/configs/issues/2646
*/
export function tanstackStart(options: Options = {}) {
  return defineConfig([
    ...base(options),

    {
      /**
      generatedRouteTree の既定値。生成物なので lint 対象から外す。
      ファイル自身が付けている eslint-disable は base の noInlineConfig で効かず、
      start-basic テンプレートはコミットしているため .gitignore だけでは除外できない。
      変更した場合は利用側で同じ設定を足す。

      @see https://tanstack.com/router/latest/docs/api/file-based-routing
      */
      ignores: ["**/routeTree.gen.ts"],
      name: name("tanstack-start/generated"),
    },

    {
      files: [GLOB_SRC],
      languageOptions: {
        globals: globals.node,
      },
      name: name("languageOptions/globals/node"),
    },

    n(),

    {
      files: [GLOB_SRC],
      languageOptions: {
        globals: globals.browser,
      },
      name: name("languageOptions/globals/browser"),
    },

    react(),
    reactHooks(),
    reactRefresh("vite"),
    jsxA11yX(),

    tanstackRouter(),
    tanstackQuery(),
    betterTailwindcss(options.betterTailwindcss),

    storybook(),
    playwright(),

    // ここから下は TanStack の書き方に合わせた他 plugin の調整。
    // 上書き対象より後に置く必要がある。
    {
      files: [GLOB_TS, GLOB_TSX],
      name: name("tanstack-start/only-throw-error"),
      rules: {
        /**
        TanStack RouterはredirectとnotFoundをthrowして制御を移す。
        baseのstrictTypeCheckedがonly-throw-errorをerrorにしているため、
        この2つだけthrowできる型として許可する。

        @see https://typescript-eslint.io/rules/only-throw-error
        */
        "@typescript-eslint/only-throw-error": [
          "error",
          {
            allow: [
              {
                from: "package",
                name: ["Redirect", "NotFoundError"],
                package: "@tanstack/router-core",
              },
            ],
          },
        ],
      },
    },

    {
      files: [GLOB_SRC],
      name: name("tanstack-start/sort-objects"),
      rules: {
        /**
        route定義とquery定義のプロパティ順は型推論に効くため、TanStackの
        property-order系ruleが決めた順を守る必要がある。baseのperfectionistが
        アルファベット順に直そうとして競合し、どちらもauto fixできるので
        互いを打ち消し合う。該当のオブジェクトだけ並べ替えの対象外にする。

        @see https://perfectionist.dev/rules/sort-objects#useconfigurationif
        */
        "perfectionist/sort-objects": [
          "error",
          {
            type: "unsorted",
            // 照合対象はcalleeのソース文字列。createFileRoute("/about")のように
            // 引数まで含むため、関数名の直後で切る。
            useConfigurationIf: {
              callingFunctionNamePattern: propertyOrderFunctions.map((fn) => String.raw`^${fn}\b`),
            },
          },
          ...sortObjectsFallback,
        ],
      },
    },

    {
      files: [GLOB_SRC],
      // env.client.ts のように分割した場合も例外にする
      ignores: ["**/env.ts", "**/env.*.ts"],
      name: name("tanstack-start/import-meta-env"),
      rules: {
        /**
        n/no-process-envと同じ運用。envの読み取りをenv.tsに集約して、
        値の欠落と型付けを1箇所で扱う。
        import.meta.env向けの専用ruleが無いためselectorで書く。

        @see https://vite.dev/guide/env-and-mode
        */
        "no-restricted-syntax": [
          "error",
          {
            message: "Please read env through `env.ts` instead.",
            selector: 'MemberExpression[object.type="MetaProperty"][property.name="env"]',
          },
        ],
      },
    },

    {
      files: [`**/src/routes/**/*.${GLOB_SRC_EXT}`],
      name: name("tanstack-start/filename-case"),
      rules: {
        /**
        TanStack Routerはファイル名をrouting APIとして使い、通常のpath
        parameter以外にも複数の特殊tokenを扱うため、routes配下では無効にする。

        @see https://tanstack.com/router/latest/docs/routing/file-naming-conventions
        */
        "unicorn/filename-case": "off",
      },
    },

    {
      /**
      routesDirectoryの既定値。変更した場合は利用側で同じ設定を足す。

      @see https://tanstack.com/router/latest/docs/api/file-based-routing
      */
      files: [`**/src/routes/**/*.${GLOB_SRC_EXT}`],
      name: name("tanstack-start/react-refresh"),
      rules: {
        /**
        routeファイルは`export const Route`が必須でcomponentだけをexportする形にできない。
        router-generatorが生成するrouteファイルもcomponentをexportしないため常に落ちる。
        allowExportNames: ["Route"] でも判定分岐自体は変わらず解消しない。

        @see https://github.com/ArnaudBarre/eslint-plugin-react-refresh
        */
        "react-refresh/only-export-components": "off",
      },
    },

    {
      /**
      routesDirectoryの既定値。変更した場合は利用側で同じ設定を足す。

      @see https://tanstack.com/router/latest/docs/api/file-based-routing
      */
      files: ["**/src/routes/**/*.stories.{ts,tsx}"],
      name: name("tanstack-start/route-stories"),
      rules: {
        /**
        公式ドキュメントどおりrouteのstoryで`component`を省くとこのruleに引っかかり、
        ruleに合わせて`component`を足すと`Meta<typeof Route>`が型エラーになる。公式の形を優先する。

        @see https://storybook.js.org/docs/get-started/frameworks/tanstack-react
        @see https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/csf-component.md
        @see https://github.com/nozomiishii/configs/issues/2913
        */
        "storybook/csf-component": "off",
      },
    },

    {
      /**
      src/server.ts は TanStack Start が起動するサーバーのエントリーポイントで、`export default createServerEntry(...)` が定型

      TODO [eslint-plugin-unicorn@>78.0.0]: 既定でグローバル変数の書き換えだけを報告する版に上げたら、この除外を消す

      @see https://tanstack.com/start/latest/docs/framework/react/guide/server-entry-point
      @see https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-top-level-side-effects.md
      @see https://github.com/sindresorhus/eslint-plugin-unicorn/pull/3915
      */
      files: ["**/src/server.ts"],
      name: name("tanstack-start/server-entry"),
      rules: {
        "unicorn/no-top-level-side-effects": "off",
      },
    },

    prettier(),
  ]);
}
