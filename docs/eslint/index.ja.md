---
title: "ESLint"
description: "@nozomiishii/config/eslint のプリセット構成、ルール方針、import 拡張子と JSDoc の設計判断をまとめています。"
tags:
  - eslint
  - import
  - jsdoc
  - typescript
  - unicorn
aliases:
  - importの拡張子
  - import-x/extensions
  - JSDocの行頭アスタリスク
  - no-asterisk-prefix
---

`@nozomiishii/config/eslint` は用途別のプリセット（`node`・`nextjs`・`tanstackStart`）を提供します。有効なルール一覧は [ESLint Config Inspector](https://nozomiishii.github.io/config/eslint/) で検索できます。

## 基本セットアップ

`eslint.config.ts` でプロジェクト構成に合うプリセットを選び、`tsconfigRootDir` に `import.meta.dirname` を渡します。

```ts
import { defineConfig, node } from "@nozomiishii/config/eslint";

export default defineConfig([...node({ typescript: { tsconfigRootDir: import.meta.dirname } })]);
```

## ルール方針

- Auto Fix できるルールは `warn`、Auto Fix できないルールは `error` を基本にしています。
- インラインの disable コメントは `noInlineConfig: true` で無効化しています。
- 違反の直し方は [ESLint トラブルシューティング](/ja/docs/eslint/troubleshooting) にまとめています。

## ESLint で import の拡張子を強制しない

`@nozomiishii/config/eslint` では、`import-x/extensions`（相対 import の拡張子ルール）を有効にせず、拡張子の妥当性チェックは `tsc` に任せています。

| 対象 | 扱い |
| --- | --- |
| 通常の TypeScript / バンドラ構成 | ESLint で強制しない（`tsc` の設定で検査する） |
| Node.js が直接実行する ESM（`bin/**/*.js` 等） | 拡張子が必須なため、対象リポジトリの `eslint.config.ts` で個別に有効化する |

Node.js が直接実行する ESM があるリポジトリでは、次のように該当ファイルだけルールを足します。

```ts
{
  files: ["bin/**/*.js"],
  rules: {
    "import-x/extensions": ["warn", "ignorePackages"],
    "import-x/no-useless-path-segments": ["warn", { noUselessIndex: false }],
  },
}
```

### 無効にしている理由

- 生成ファイル（`.js` と `.d.ts` のペア）で回避不能な警告が出る
  - Paraglide JS（`emitTsDeclarations`）などが出す `.js` + `.d.ts` ペアは、`import-x/extensions` の `"never"` 設定だと拡張子を書いても省いても警告になり、コード側で直せません（[eslint-plugin-import-x#497](https://github.com/un-ts/eslint-plugin-import-x/issues/497)・[Biome#8893](https://github.com/biomejs/biome/issues/8893)）。
- 必要なチェックは `tsc` で足りている
  - `@nozomiishii/config/tsconfig` の base は、Vite 設定などで必要な `.ts` 付き相対 import と拡張子なしの両方を許可しています（`allowImportingTsExtensions: true`）。
  - `tsc` で出力する `/tsc`・`/lib` では `allowImportingTsExtensions: false` にしてあるため、誤った `.ts` 付き import は `tsc` が止めてくれます。
- 主要な TypeScript 向け共有設定でも無効が一般的
  - `antfu`・`sxzz`・`@nuxt`・`eslint-config-next`・`SvelteKit`・`eslint-config-xo`（[xojs/eslint-config-xo#119](https://github.com/xojs/eslint-config-xo/issues/119)）でもこのルールは無効にしています。

### 見送った代替案（import 拡張子）

| 案 | 見送った理由 |
| --- | --- |
| `import-x/extensions` の設定で回避する（空文字キー `"": "never"`・`pathGroupOverrides`・resolver 優先順変更） | 非公式な抜け道や特定ツール名の埋め込みになり、resolver 変更では拡張子あり・なしのどちらも通って検査が機能しなくなる |
| `import-x/extensions` を `js: "always"` に切り替える | ディレクトリ import の自動修正で存在しないパスを書くバグがある（[eslint-plugin-import-x#413](https://github.com/un-ts/eslint-plugin-import-x/issues/413)） |
| `n/file-extension-in-import` を使う | `.js` + `.d.ts` ペアを自動修正できず、プラグイン側も recommended 入りを見送っている（[eslint-plugin-n#39](https://github.com/eslint-community/eslint-plugin-n/issues/39)） |
| `no-restricted-syntax` で `.js` 付きだけ禁止する | 独自 selector の保守コストに見合わない |

### 注意点（import 拡張子）

コピペで混ざった不要な `.js` 拡張子や、`allowImportingTsExtensions: true` のプリセット（base・`/nextjs`・`/tanstack-start`）で Vite 設定以外に書いた `.ts` 拡張子は自動検出されません。気になったものはコードレビューで拾います。

### 見直しのタイミング（import 拡張子）

`eslint-plugin-import-x` で [`.d.ts` ペアの扱い（#497）](https://github.com/un-ts/eslint-plugin-import-x/issues/497) と [自動修正の不具合（#413）](https://github.com/un-ts/eslint-plugin-import-x/issues/413) が直ったときに再導入を検討します。

## ESLint で JSDoc の行頭にアスタリスクを書かない

`@nozomiishii/config/eslint` では、JSDoc の各行頭に `*` を書かないスタイルに統一しています。行ごとの `*` が無いぶん文章の編集やコピペがしやすく、`eslint-config-xo` でも同じ組み合わせが使われています。

```ts
/**
値を合計する。

- 空配列のときは 0 を返す
*/
```

### 設定しているルール

`eslint-plugin-unicorn` の recommended に含まれる [`unicorn/no-asterisk-prefix-in-documentation-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-asterisk-prefix-in-documentation-comments.md) に合わせ、`src/eslint/rules/jsdoc.ts`（`lib/`・`libs/`・`utils/` 配下）で次の 3 つを調整しています。

| ルール | 設定値 | 役割 |
| --- | --- | --- |
| `jsdoc/require-asterisk-prefix` | `["warn", "never"]` | `eslint-plugin-jsdoc` の自動修正が `*` を足さないようにする |
| `jsdoc/check-alignment` | `"off"` | `unicorn` との自動修正の無限ループを防ぐ |
| `jsdoc/no-multi-asterisks` | `["warn", { preventAtMiddleLines: false }]` | 中間行の `**` を多重アスタリスクと誤認しないようにする |

`jsdoc/check-alignment` が有効のままだと、次のように自動修正がぶつかって無限ループします。

```text
       unicorn が * を消す   jsdoc が空白を足す
/**          →          /**         →        /**
 * 説明                 説明                   説明
 */                     */                     */
                ↑                                │
                └────── unicorn がまた消す ───────┘
```

### 見送った案（JSDoc）

| 案 | 見送った理由 |
| --- | --- |
| `unicorn/no-asterisk-prefix-in-documentation-comments` を `"off"` にして行頭 `*` を残す | エディタの `/**` 補完とは相性が良いが、文章の書きやすさとコピペのしやすさを優先した |

### 書くときの注意点（JSDoc）

- JSDoc 内の箇条書きは `*` ではなく `-` を使います（行頭の `* ` は TypeScript が飾り記号とみなして削るため）。
- VS Code のホバー表示では行頭の字下げが詰まるため、`@example` のコード例は左寄せで表示されます。
- 行頭の `**太字**` は崩れやすいため、太字ではなく箇条書きや言い回しで伝えます。

### 見直しのタイミング（JSDoc）

エディタ補完や VS Code のホバー表示での不便が大きいと感じたときに、行頭 `*` を許可する設定へ見直します。
