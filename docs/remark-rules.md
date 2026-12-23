---
tags:
  - remark
  - markdown
  - lint
aliases:
  - remarkルール一覧
  - remark rules
---

# remark ルール一覧

`@nozomiishii/config/remark` で有効にしている 7 ルールの一覧と理由です。コードブロックやインラインコードの中身は構文木（mdast）で区別されるため、誤検知しません。

remark を採用した背景は [Markdown の lint は remark で行う](Markdownのlintはremarkで行う.md) を参照してください。

## ルール早見表

| ルール名 | export 名 | 禁止・必須にする内容 | 実装 |
| --- | --- | --- | --- |
| [`fenced-code-flag`](#fenced-code-flag) | `remarkLintFencedCodeFlag` | コードブロックの言語指定を必須 | 公式プラグイン |
| [`heading-increment`](#heading-increment) | `remarkLintHeadingIncrement` | 見出しレベルの飛ばし（`##` → `####` 等）を禁止 | 公式プラグイン |
| [`no-multiple-toplevel-headings`](#no-multiple-toplevel-headings) | `remarkLintNoMultipleToplevelHeadings` | `#` 見出しの 2 個以上を禁止 | 公式プラグイン |
| [`no-ordered-list`](#no-ordered-list) | `noOrderedList` | 番号付きリスト（`1.`・`2.`）を禁止 | カスタムルール |
| [`no-strong`](#no-strong) | `noStrong` | 太字（`**...**`・`__...__`）を禁止 | カスタムルール |
| [`no-em-dash`](#no-em-dash) | `noEmDash` | em dash（`—`）を禁止 | カスタムルール |
| [`no-raw-encoded-url`](#no-raw-encoded-url) | `noRawEncodedUrl` | パーセントエンコード済み URL の直貼りを禁止 | カスタムルール |

## `fenced-code-flag`

コードブロックに `ts`・`bash`・`text` などの言語指定を必須にします（[`remark-lint-fenced-code-flag`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-fenced-code-flag)）。

- プレビューやエディタで正しいシンタックスハイライトが効くようにするためです。

## `heading-increment`

見出しレベルを 1 段以上飛ばすこと（例: `##` の直後に `####`）を禁止します（[`remark-lint-heading-increment`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-heading-increment)）。

- 見出しの階層が飛ぶとアウトラインや目次構造が崩れるためです。
- 先頭が `##` から始まる文書や、`##` が複数並ぶ構成は違反になりません。

## `no-multiple-toplevel-headings`

1 つの文書に `#` を 2 つ以上置くことを禁止します（[`remark-lint-no-multiple-toplevel-headings`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-no-multiple-toplevel-headings)）。

- 文書の主題を表す `#` を 1 つに絞ることで、全体の階層を分かりやすくします。
- `#` を持たない文書は違反になりません。

## `no-ordered-list`

番号付きリスト（`1.`・`2.`・`1)`）を禁止し、箇条書き（`-`）での記述を促します。

- 手順や順番は上から読めば分かるため、番号は冗長になりやすいです。
- 途中の追加・削除・並べ替えのたびに番号がズレて余計な差分が出ます。

## `no-strong`

太字（`**...**`・`__...__`）を禁止します。

- 文中に太字があると、読み手が太字だけ拾って本文を読み飛ばしやすくなります。
- 強調や構造は見出し・箇条書き・表で表します。

## `no-em-dash`

em dash（`—`）を禁止します。

- 生成 AI が書いた文章の癖として目立ちやすく、日本語の文体でも浮きやすいためです。区切りには見出し・箇条書き・句読点を使います。

## `no-raw-encoded-url`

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
