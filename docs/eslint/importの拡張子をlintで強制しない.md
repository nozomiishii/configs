---
tags:
  - eslint
  - import
  - typescript
aliases:
  - importの拡張子
  - import-x/extensions
---

# import の拡張子を lint で強制しない

`@nozomiishii/config/eslint` では `import-x/extensions` を有効にせず、相対 import の拡張子有無を lint で強制しません。

## 方針

- 共通設定には `import-x/extensions` を含めず、代替ルールも置きません。
- Node.js が直接実行する ESM の `bin/**/*.js` だけは拡張子が必須なため、該当パッケージの `eslint.config.ts` で `"import-x/extensions": ["warn", "ignorePackages"]` を個別に有効にします。

## 理由

- `.js` と `.d.ts` のペアを生成するツール（Paraglide JS の `emitTsDeclarations` など）を使うと、`import-x/extensions` の `never` 設定では相対 import が拡張子あり・なしのどちらでも警告になり、コード側で解消できません。ルールが `.d.ts` に解決されたときだけ specifier 文字列で判定する仕組みになっており、相対 import に救済分岐がないためです（[Biome の同種 issue](https://github.com/biomejs/biome/issues/8893)、[eslint-plugin-import-x#497](https://github.com/un-ts/eslint-plugin-import-x/issues/497)）。
- `@nozomiishii/config/tsconfig` の base プリセットは `allowImportingTsExtensions: true` を設定しており、Vite の native config loader などで必要な `.ts` 付きの相対 import と拡張子なしの相対 import の両方を許容しています。`tsc` で出力する `tsconfig.tsc.json` や `tsconfig.lib.json` では `allowImportingTsExtensions: false` としているため、`.ts` 付きの誤記は `tsc` が検出します。
- antfu・sxzz・@nuxt・eslint-config-next・SvelteKit・@epic-web など主要な TypeScript 向け設定もこのルールを有効にしていません。eslint-config-xo も TypeScript の拡張子慣行をモデル化できないとして[TypeScript では無効にしています](https://github.com/xojs/eslint-config-xo/issues/119)。

## 見送った案

| 案                                                                   | 見送った理由                                                                                                                                                                                         |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `import-x/extensions` の `pattern` に空文字キー `"": "never"` を足す | スキーマがキーを制限していない隙間を突く undocumented な回避策になるため                                                                                                                             |
| `pathGroupOverrides` で生成物ディレクトリを除外する                  | 特定ツールのディレクトリ名を共通設定へ持ち込むことになるため                                                                                                                                         |
| resolver の拡張子解決順を `.js` 優先にする                           | 拡張子あり・なしのどちらも通過してしまい検査自体が機能しないため                                                                                                                                     |
| `js: "always"` に切り替える                                          | ディレクトリ import の自動修正に[実在しないパスを書く不具合](https://github.com/un-ts/eslint-plugin-import-x/issues/413)があり、全利用側の import に影響するため                                     |
| `n/file-extension-in-import` に置き換える                            | `.js` + `.d.ts` ペアが自動修正できず、`settings.n.tryExtensions` の明示も必要なうえ、[plugin 側も recommended 入りを見送っている](https://github.com/eslint-community/eslint-plugin-n/issues/39)ため |
| `no-restricted-syntax` の selector で `.js` 付きだけ禁止する         | [typescript-eslint が軽い代替として案内している](https://typescript-eslint.io/troubleshooting/typed-linting/performance/)ものの、独自 selector を保守するコストに見合わないため                      |

## デメリット

コピペなどで混入した不要な `.js` 付き import は自動修正されません。また、`@nozomiishii/config/tsconfig` の base プリセット（`allowImportingTsExtensions: true`）を使う構成では、Vite の設定ファイル以外で不要な `.ts` 付き相対 import が混入しても lint・`tsc` のどちらも止めないため、コードレビューで拾います。

## 見直しのタイミング

`eslint-plugin-import-x` 側で[`.d.ts` ペアの扱い（#497）](https://github.com/un-ts/eslint-plugin-import-x/issues/497)と[自動修正の不具合（#413）](https://github.com/un-ts/eslint-plugin-import-x/issues/413)が修正されたときに、再導入の余地を見直します。
