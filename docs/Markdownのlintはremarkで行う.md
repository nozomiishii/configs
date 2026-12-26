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

Markdown の文書ルール検査には、`@nozomiishii/config/remark`（remark + `remark-lint`）を採用しています。有効にしている 7 ルールの詳細は [remark ルール一覧](remark-rules.md) にまとめています。

## 方針

- 設定プリセットだけを提供し、実行は利用側の `remark-cli` と `.remarkrc.js` に任せます。
- 整形や自動修正はせず検査専用とし、ルールはすべて `error` で登録します（`--frail` なしで終了コード 1 になるようにするため）。
- 一部だけルールを緩めたいときは、サブフォルダに `.remarkrc.js` を置くか、ファイル内で `<!--lint disable <rule>-->` を使います。

## remark を選んだ理由

- JS / TS のリンタから独立しているため、将来 Oxlint へ移行しても Markdown 検査のためだけに ESLint を残さずに済みます。
- 実行に必要な CLI が `remark-cli` だけなので、`eslint` や `typescript` を持たないリポジトリを含む共通 CI（`nozomiishii/workflows` の `recommended.yaml`）へ組み込みやすいです。
- `unified` エコシステム上にあるため、MDX や Obsidian 構文を検査したくなったときもプラグインで拡張できます。

## 見送った案

| 案 | 見送った理由 |
| --- | --- |
| ESLint（`@eslint/markdown` + 自作プラグイン） | `eslint.config.ts` に設定を一本化できるが、Oxlint が `@eslint/markdown` 非対応のため ESLint が残る。共通 CI でも Markdown 検査のためだけに ESLint 環境が必要になる |
| `markdownlint-cli2` + カスタムルール | 標準の `MD029` では番号付きリスト自体を禁止できず、AST ベースのルール拡張も remark より書きにくい |
| 自前の `defineConfig` ラッパーで `overrides` を実装する | `unified-engine` 標準では `overrides` が不採用（[unifiedjs/unified-engine#56](https://github.com/unifiedjs/unified-engine/issues/56)）。自前ラッパーを保守するより、サブフォルダ `.remarkrc.js` とコメントで割り切るほうがシンプル |

## 注意点

- ルール単位の例外（特定ファイルだけ一部ルールを無効化）をルートの `.remarkrc.js` 1 箇所で一覧管理はできません。
  - サブフォルダに `.remarkrc.js` を置く場合は親の設定を自動継承しないため、ベースプリセットをもう一度読み込んで上書きします。
- `remark-lint` には自動修正（`--fix`）が無いため、違反は手動またはエージェントで直します。
- 共通 CI（`nozomiishii/workflows` の `recommended.yaml`）でもリポジトリ内の `.remarkrc.js` は読まれますが、利用側の `devDependencies` はインストールされません。
  - `.remarkrc.js` から参照できるのは `@nozomiishii/config/remark` のエクスポートだけです。詳細は [recommended.yaml の設計](https://github.com/nozomiishii/workflows/blob/main/docs/recommended.yaml%E3%81%AE%E8%A8%AD%E8%A8%88.md) を参照してください。

## 見直しのタイミング

Oxlint が Markdown の lint（カスタムルール含む）に対応したときに、ツールを統合できるか見直します。

## 関連ノート

- [remark ルール一覧](remark-rules.md): 有効にしている 7 ルールと部分無効化の方法
- [remark の除外設定](remarkの除外設定.md): `--ignore-path .gitignore` と `.remarkignore` の使い分け
