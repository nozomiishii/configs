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

`@nozomiishii/config/eslint` では、`import-x/extensions`（相対 import に拡張子を書くか書かないかを強制するルール）を有効にしていません。

## 方針

| 対象 | 扱い |
| --- | --- |
| 通常の TypeScript / バンドラ構成 | ESLint で拡張子の有無を強制しない（必要な検査は `tsc` に任せる） |
| Node.js が直接実行する ESM の `bin/**/*.js` | 拡張子が必須なため、該当リポジトリの `eslint.config.ts` で `"import-x/extensions": ["warn", "ignorePackages"]` を個別に有効にする |

## 理由

- `.js` と `.d.ts` をペアで生成するツール（Paraglide JS の `emitTsDeclarations` 等）を使うと、`import-x/extensions` の `"never"` 設定では拡張子を書いても省いても警告になり、コード側で直せません（[eslint-plugin-import-x#497](https://github.com/un-ts/eslint-plugin-import-x/issues/497)・[Biome#8893](https://github.com/biomejs/biome/issues/8893)）。
- `@nozomiishii/config/tsconfig` の base プリセットは、Vite などの設定ファイルで必要な `.ts` 付き相対 import と拡張子なしの相対 import の両方を許可しています（`allowImportingTsExtensions: true`）。`tsc` で JS を出力する `/tsc`・`/lib` プリセットでは `false` にしてあるため、誤った `.ts` 付き import は `tsc` が止めてくれます。
- `antfu`・`sxzz`・`@nuxt`・`eslint-config-next`・`SvelteKit`・`eslint-config-xo`（[xojs/eslint-config-xo#119](https://github.com/xojs/eslint-config-xo/issues/119)）など主要な TypeScript 向け共有設定も、このルールは無効にしています。

## 見送った案

| 案 | 見送った理由 |
| --- | --- |
| `import-x/extensions` の `pattern` に空文字キー `"": "never"` を足す | スキーマの隙間を突く非公式な回避策になる |
| 特定ツールの生成ディレクトリを `pathGroupOverrides` で除外する | 個別ツールのディレクトリ名を共有設定へ持ち込みたくない |
| resolver の拡張子解決順を `.js` 優先にする | 拡張子あり・なしのどちらも通過してしまい検査自体が機能しない |
| `js: "always"` に切り替える | ディレクトリ import の自動修正で存在しないパスを書くバグがある（[eslint-plugin-import-x#413](https://github.com/un-ts/eslint-plugin-import-x/issues/413)） |
| `n/file-extension-in-import` を使う | `.js` + `.d.ts` ペアが自動修正できず、プラグイン側も recommended 入りを見送っている（[eslint-plugin-n#39](https://github.com/eslint-community/eslint-plugin-n/issues/39)） |
| `no-restricted-syntax` で `.js` 付きだけ禁止する | 独自 selector を保守するコストに見合わない |

## 注意点

コピペで混ざった不要な `.js` 拡張子や、base プリセットで Vite 設定以外に書いた `.ts` 拡張子は自動検出されません。気になったものはコードレビューで拾います。

## 見直しのタイミング

`eslint-plugin-import-x` で [`.d.ts` ペアの扱い（#497）](https://github.com/un-ts/eslint-plugin-import-x/issues/497) と [自動修正の不具合（#413）](https://github.com/un-ts/eslint-plugin-import-x/issues/413) が直ったときに、再導入を検討します。
