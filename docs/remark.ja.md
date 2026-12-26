---
title: "remark"
description: "Markdown の lint に remark を採用した理由と、有効にしている 7 ルールの内容・無効化方法をまとめています。"
tags:
  - remark
  - markdown
  - lint
aliases:
  - Markdownのlint選定
  - remark-configの選定理由
  - remarkルール一覧
  - remark rules
  - remarkignore
  - remarkのgitignore
  - ignore-path
---

Markdown の文書ルール検査には、`@nozomiishii/config/remark`（remark + `remark-lint`）を採用しています。コードブロックやインラインコードの中身は構文木（mdast）で区別されるため、誤検知しません。

## 設定ファイル

`package.json` に `"type": "module"` を設定し、`.remarkrc.js` を置きます（`remark-cli` は `.remarkrc.ts` を自動認識しません）。

```js
export { default } from "@nozomiishii/config/remark";
```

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

## ルール一覧

| ルール名 | export 名 | 禁止・必須にする内容 | 実装 |
| --- | --- | --- | --- |
| [`fenced-code-flag`](#fenced-code-flag) | `remarkLintFencedCodeFlag` | コードブロックの言語指定を必須 | 公式プラグイン |
| [`heading-increment`](#heading-increment) | `remarkLintHeadingIncrement` | 見出しレベルの飛ばし（`##` → `####` 等）を禁止 | 公式プラグイン |
| [`no-multiple-toplevel-headings`](#no-multiple-toplevel-headings) | `remarkLintNoMultipleToplevelHeadings` | `#` 見出しの 2 個以上を禁止 | 公式プラグイン |
| [`no-ordered-list`](#no-ordered-list) | `noOrderedList` | 番号付きリスト（`1.`・`2.`）を禁止 | カスタムルール |
| [`no-strong`](#no-strong) | `noStrong` | 太字（`**...**`・`__...__`）を禁止 | カスタムルール |
| [`no-em-dash`](#no-em-dash) | `noEmDash` | em dash（`—`）を禁止 | カスタムルール |
| [`no-raw-encoded-url`](#no-raw-encoded-url) | `noRawEncodedUrl` | パーセントエンコード済み URL の直貼りを禁止 | カスタムルール |

### `fenced-code-flag`

コードブロックに `ts`・`bash`・`text` などの言語指定を必須にします（[`remark-lint-fenced-code-flag`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-fenced-code-flag)）。

- プレビューやエディタで正しいシンタックスハイライトが効くようにするためです。

### `heading-increment`

見出しレベルを 1 段以上飛ばすこと（例: `##` の直後に `####`）を禁止します（[`remark-lint-heading-increment`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-heading-increment)）。

- 見出しの階層が飛ぶとアウトラインや目次構造が崩れるためです。
- 先頭が `##` から始まる文書や、`##` が複数並ぶ構成は違反になりません。

### `no-multiple-toplevel-headings`

1 つの文書に `#` を 2 つ以上置くことを禁止します（[`remark-lint-no-multiple-toplevel-headings`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-no-multiple-toplevel-headings)）。

- 文書の主題を表す `#` を 1 つに絞ることで、全体の階層を分かりやすくします。
- `#` を持たない文書は違反になりません。

### `no-ordered-list`

番号付きリスト（`1.`・`2.`・`1)`）を禁止し、箇条書き（`-`）での記述を促します。

- 手順や順番は上から読めば分かるため、番号は冗長になりやすいです。
- 途中の追加・削除・並べ替えのたびに番号がズレて余計な差分が出ます。

### `no-strong`

太字（`**...**`・`__...__`）を禁止します。

- 文中に太字があると、読み手が太字だけ拾って本文を読み飛ばしやすくなります。
- 強調や構造は見出し・箇条書き・表で表します。

### `no-em-dash`

em dash（`—`）を禁止します。

- 生成 AI が書いた文章の癖として目立ちやすく、日本語の文体でも浮きやすいためです。区切りには見出し・箇条書き・句読点を使います。

### `no-raw-encoded-url`

`https://.../%E3%81%82` のようなエンコード済み URL の直貼りを禁止し、`[ラベル](URL)` 形式を促します。

- エンコードされた文字列だけだとリンクを開かずに内容が判別できず、レビュー時の負担になるためです。

## 一部だけルールを無効化する

サブフォルダ単位でルールを無効化したいときは、対象フォルダへ `.remarkrc.js` を置いてベースプリセットと並べて指定します（ファイル内の局所無効化は `<!--lint disable <rule>-->` を使います）。

```js
import remarkConfig, { noOrderedList } from "@nozomiishii/config/remark";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

## 除外設定

各リポジトリの `package.json` では `--ignore-path .gitignore --ignore-pattern .git` で除外し、`.remarkignore` を使うかルートに `.gitignore` が無いリポジトリでは `--ignore-path .gitignore` を外します。

`remark-cli`（`unified-engine`）は既定でフォルダ探索時に `node_modules` を飛ばし、`.remarkignore` を自動探索するだけなので、`.gitignore` や `.git` は除外されません。リポジトリの状況に合わせて次のどちらかにします。

| リポジトリの状況 | `package.json` の除外オプション | 除外を書く場所 |
| --- | --- | --- |
| ルートに `.gitignore` があり、`.remarkignore` を使わない | `--ignore-path .gitignore --ignore-pattern .git` | ルートの `.gitignore` |
| `.remarkignore` を使う、またはルートに `.gitignore` が無い | `--ignore-pattern .git` | `.remarkignore`（置く場合） |

- `--ignore-path` を指定すると `.remarkignore` の自動探索が止まります。
  - `.remarkignore` へ切り替えるときは、除外したい `.gitignore` のパターンも `.remarkignore` へ移します。
- `--ignore-path .gitignore` はルートの `.gitignore` だけを読みます。
  - ルートに `.gitignore` が無いと `--silently-ignore` 付きでも `Cannot find file` で終了します。
  - サブディレクトリの `.gitignore` は読まれないため、サブディレクトリ側の除外はルートへ寄せるか `--ignore-pattern` を足します。
- `hooks/pre-commit/remark.yaml` には `--ignore-path` と `--ignore-pattern` のどちらも付けていません。
  - ステージ済みファイルのみを対象とするため `.gitignore` や `.git` の除外は不要で、`.remarkignore` の自動探索もそのまま活かせます。

## 注意点

- ルール単位の例外（特定ファイルだけ一部ルールを無効化）をルートの `.remarkrc.js` 1 箇所で一覧管理はできません。
  - サブフォルダに `.remarkrc.js` を置く場合は親の設定を自動継承しないため、ベースプリセットをもう一度読み込んで上書きします。
- `remark-lint` には自動修正（`--fix`）が無いため、違反は手動またはエージェントで直します。
- 共通 CI（`nozomiishii/workflows` の `recommended.yaml`）でもリポジトリ内の `.remarkrc.js` は読まれますが、利用側の `devDependencies` はインストールされません。
  - `.remarkrc.js` から参照できるのは `@nozomiishii/config/remark` のエクスポートだけです。詳細は [recommended.yaml の設計](https://github.com/nozomiishii/workflows/blob/main/docs/recommended.yaml%E3%81%AE%E8%A8%AD%E8%A8%88.md) を参照してください。

## 見直しのタイミング

Oxlint が Markdown の lint（カスタムルール含む）に対応したときに、ツールを統合できるか見直します。
