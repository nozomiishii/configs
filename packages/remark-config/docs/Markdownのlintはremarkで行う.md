---
tags:
  - remark
  - markdown
  - lint
aliases:
  - Markdownのlint選定
  - remark-configの選定理由
---

# Markdown の lint は remark で行う

Markdown の文書規約チェックには `@nozomiishii/remark-config`（remark + `remark-lint`）を採用します。

## 方針

- `@nozomiishii/remark-config` は共有プリセットのみを提供し、利用側が `remark-cli` と `.remarkrc.js` を組み合わせて検査します。
- 整形や自動修正は扱わず検査専用とし、ルールはすべて `error`（fatal）で登録して `--frail` なしで終了コード 1 になるようにします。
- ルールを局所的に許可したい場合は、対象フォルダにサブフォルダ用の `.remarkrc.js` を置くか、`<!--lint disable <rule>-->` コメントを使います。

## 理由

- JS / TS のリンタから完全に独立しているため、将来 Oxlint へ移行しても Markdown 検査のためだけに ESLint を残さずに済みます。
- 依存が Markdown パーサと lint 関連に閉じており軽量なため、`package.json` を持たないリポジトリを含む共通 CI（`nozomiishii/workflows` の `recommended.yaml`）へ組み込みやすくなります。
- `unified` エコシステムに乗っているため、将来 MDX や Obsidian の独自構文などを検査したくなってもプラグインで拡張できます。
- ファイルごとの例外設定（`overrides`）は `unified-engine` 標準では不採用（[unifiedjs/unified-engine#56](https://github.com/unifiedjs/unified-engine/issues/56)）ですが、フォルダ単位であればサブフォルダの `.remarkrc.js` で上書きでき、自前の設定ラッパーを持たずに運用できます。

## 見送った案

| 案 | 見送った理由 |
| --- | --- |
| ESLint（`@eslint/markdown` + 自作プラグイン） | `eslint.config.ts` 1 箇所で `files` 指定や `noInlineConfig` を統一できる利点はあるが、Oxlint が `@eslint/markdown` 非対応のため移行後も ESLint が残る。また `@nozomiishii/eslint-config` は JS / TS 向け依存をまとめて持つため、共通 CI で Markdown 検査だけ実行するには重い |
| `markdownlint-cli2` + カスタムルール | `@nozomiishii/markdownlint-cli2-config` を新規導入非推奨として置き換える方針であり、標準の `MD029` では番号付きリスト自体を禁止できず AST ベースの拡張性も remark に劣るため |
| `@nozomiishii/remark-config` に自前 `defineConfig` ラッパーを持たせる | `remark` エコシステムに標準の `overrides` ライブラリが無く独自実装の保守コストが増えるため、サブフォルダ `.remarkrc.js` と標準コメントで割り切る |

## デメリット

- ESLint のようにルート設定ファイル 1 箇所で単一ファイルごとの例外を一覧管理することはできません。サブフォルダの `.remarkrc.js` は親の設定を自動継承しないため、ベースプリセットを再度読み込んで上書きする必要があります。
- `remark-lint` にはピンポイントの自動修正（`--fix`）が無く、違反は手動またはエージェントで修正します。
- 共通 CI から `--no-config --use` で実行する場合、リポジトリ内の `.remarkrc.js` は参照されず、`<!--lint disable ...-->` コメントのみが例外として機能します。

## 見直しのタイミング

Oxlint が Markdown の lint（`@eslint/markdown` 相当のカスタムルールを含む）に対応したときに、ツール統合の余地を見直します。
