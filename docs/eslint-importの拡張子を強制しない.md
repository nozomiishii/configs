---
tags:
  - eslint
  - import
  - typescript
aliases:
  - importの拡張子
  - import-x/extensions
---

# ESLint で import の拡張子を強制しない

`@nozomiishii/config/eslint` では、`import-x/extensions`（相対 import の拡張子ルール）を有効にせず、拡張子の妥当性チェックは `tsc` に任せています。

## 基本方針

| 対象 | 扱い |
| --- | --- |
| 通常の TypeScript / バンドラ構成 | ESLint で強制しない（`tsc` の設定で検査する） |
| Node.js が直接実行する ESM（`bin/**/*.js` 等） | 拡張子が必須なため、対象リポジトリの `eslint.config.ts` で個別に有効化する |

Node.js が直接実行する ESM があるリポジトリでは、次のように該当ファイルだけルールを足します：

```ts
{
  files: ["bin/**/*.js"],
  rules: {
    "import-x/extensions": ["warn", "ignorePackages"],
    "import-x/no-useless-path-segments": ["warn", { noUselessIndex: false }],
  },
}
```

## 無効にしている理由

- 生成ファイル（`.js` と `.d.ts` のペア）で回避不能な警告が出る
  - Paraglide JS（`emitTsDeclarations`）などが出す `.js` + `.d.ts` ペアは、`import-x/extensions` の `"never"` 設定だと拡張子を書いても省いても警告になり、コード側で直せません（[eslint-plugin-import-x#497](https://github.com/un-ts/eslint-plugin-import-x/issues/497)・[Biome#8893](https://github.com/biomejs/biome/issues/8893)）。
- 必要なチェックは `tsc` で足りている
  - `@nozomiishii/config/tsconfig` の base は、Vite 設定などで必要な `.ts` 付き相対 import と拡張子なしの両方を許可しています（`allowImportingTsExtensions: true`）。
  - `tsc` で出力する `/tsc`・`/lib` では `allowImportingTsExtensions: false` にしてあるため、誤った `.ts` 付き import は `tsc` が止めてくれます。
- 主要な TypeScript 向け共有設定でも無効が一般的
  - `antfu`・`sxzz`・`@nuxt`・`eslint-config-next`・`SvelteKit`・`eslint-config-xo`（[xojs/eslint-config-xo#119](https://github.com/xojs/eslint-config-xo/issues/119)）でもこのルールは無効にしています。

## 見送った代替案

| 案 | 見送った理由 |
| --- | --- |
| `import-x/extensions` の設定で回避する（空文字キー `"": "never"`・`pathGroupOverrides`・resolver 優先順変更） | 非公式な抜け道や特定ツール名の埋め込みになり、resolver 変更では拡張子あり・なしのどちらも通って検査が機能しなくなる |
| `import-x/extensions` を `js: "always"` に切り替える | ディレクトリ import の自動修正で存在しないパスを書くバグがある（[eslint-plugin-import-x#413](https://github.com/un-ts/eslint-plugin-import-x/issues/413)） |
| `n/file-extension-in-import` を使う | `.js` + `.d.ts` ペアを自動修正できず、プラグイン側も recommended 入りを見送っている（[eslint-plugin-n#39](https://github.com/eslint-community/eslint-plugin-n/issues/39)） |
| `no-restricted-syntax` で `.js` 付きだけ禁止する | 独自 selector の保守コストに見合わない |

## 注意点

コピペで混ざった不要な `.js` 拡張子や、`allowImportingTsExtensions: true` のプリセット（base・`/nextjs`・`/tanstack-start`）で Vite 設定以外に書いた `.ts` 拡張子は自動検出されません。気になったものはコードレビューで拾います。

## 見直しのタイミング

`eslint-plugin-import-x` で [`.d.ts` ペアの扱い（#497）](https://github.com/un-ts/eslint-plugin-import-x/issues/497) と [自動修正の不具合（#413）](https://github.com/un-ts/eslint-plugin-import-x/issues/413) が直ったときに再導入を検討します。
