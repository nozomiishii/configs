---
title: "ESLint"
description: "@nozomiishii/config/eslint のプリセット構成、ルール方針、import 拡張子と JSDoc の設計判断をまとめています。"
---

# ESLint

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
- 違反の直し方は [ESLint トラブルシューティング](/tools/eslint-troubleshooting) にまとめています。

## import の拡張子を強制しない

`import-x/extensions` は有効にせず、拡張子の妥当性チェックは `tsc` に任せています。

| 対象 | 扱い |
| --- | --- |
| 通常の TypeScript / バンドラ構成 | ESLint で強制しない（`tsc` の設定で検査する） |
| Node.js が直接実行する ESM（`bin/**/*.js` 等） | 拡張子が必須なため、対象リポジトリの `eslint.config.ts` で個別に有効化する |

```ts
{
  files: ["bin/**/*.js"],
  rules: {
    "import-x/extensions": ["warn", "ignorePackages"],
    "import-x/no-useless-path-segments": ["warn", { noUselessIndex: false }],
  },
}
```

- Paraglide JS などが生成する `.js` + `.d.ts` ペアは `"never"` 設定で回避不能な警告が出ます（[eslint-plugin-import-x#497](https://github.com/un-ts/eslint-plugin-import-x/issues/497)・[Biome#8893](https://github.com/biomejs/biome/issues/8893)）。
- `@nozomiishii/config/tsconfig` の `base` は `allowImportingTsExtensions: true`、`/tsc` と `/lib` は `false` のため、誤った `.ts` 拡張子は `tsc` が検知できます。
- `import-x/extensions` の `js: "always"` には自動修正の不具合（[eslint-plugin-import-x#413](https://github.com/un-ts/eslint-plugin-import-x/issues/413)）があるため採用していません。両 issue が修正されたタイミングで再評価します。

## JSDoc の行頭にアスタリスクを書かない

JSDoc の各行頭に `*` を書かないスタイルに統一しています。文章の編集やコピペがしやすく、`eslint-config-xo` と同じ方針です。

```ts
/**
値を合計する。

- 空配列のときは 0 を返す
*/
```

| ルール | 設定値 | 役割 |
| --- | --- | --- |
| `jsdoc/require-asterisk-prefix` | `["warn", "never"]` | `eslint-plugin-jsdoc` の自動修正が `*` を足さないようにする |
| `jsdoc/check-alignment` | `"off"` | `unicorn/no-asterisk-prefix-in-documentation-comments` との自動修正の無限ループを防ぐ |
| `jsdoc/no-multi-asterisks` | `["warn", { preventAtMiddleLines: false }]` | 中間行の `**` を多重アスタリスクと誤認しないようにする |

- JSDoc 内の箇条書きは `*` ではなく `-` を使います。
- この調整は `**/{lib,libs,utils}/**/*.{ts,tsx}` に適用しています。
- VS Code のホバー表示では行頭の字下げが詰まるため、`@example` のコード例は左寄せで表示されます。
