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

`@nozomiishii/config/remark` で有効化している 7 ルールの内容と意図です。コードブロックやインラインコード内の記述は mdast で区別されるため誤検知しません。

remark を採用した背景は [Markdown の lint は remark で行う](Markdownのlintはremarkで行う.md) を参照してください。

## `fenced-code-flag`

コードブロックに `ts`・`bash`・`text` などの言語指定を必須にします。公式の [`remark-lint-fenced-code-flag`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-fenced-code-flag) を有効化しています。

- 言語指定を付けることで、Markdown プレビューやエディタ上で適切なシンタックスハイライトが効きます。

## `heading-increment`

見出しレベルを 1 段以上飛ばすこと（例: `##` の直後に `####`）を禁止し、1 段ずつ下げる記述を促します。公式の [`remark-lint-heading-increment`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-heading-increment) を有効化しています。

- 見出しの階層が飛ぶと、文書のアウトラインや目次構造が崩れて読みにくくなります。
- 先頭の見出しが `##` の場合や、`##` が並列に複数並ぶ場合は違反になりません。

## `no-multiple-toplevel-headings`

1 つの文書にトップレベル見出し（`#`）を 2 つ以上置くことを禁止し、配下のセクションには `##` 以降を使うよう促します。公式の [`remark-lint-no-multiple-toplevel-headings`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-no-multiple-toplevel-headings) を有効化しています。

- 文書の主題を表す `#` は 1 つに絞るほうが、全体の階層構造が明確になります。
- `#` を持たない文書（`##` から始まる構成など）は違反になりません。

## `no-ordered-list`

番号付きリスト（`1.`・`2.`・`1)`）を禁止し、箇条書き（`-`）での記述を促します。

- 手順や順番は上から読めば分かるため、番号は冗長になりやすいです。
- 途中の追加・削除・並べ替えのたびに番号のズレや不要な差分が生じ、手順の変更に弱くなります。

## `no-strong`

太字（`**...**`・`__...__`）による装飾を禁止します。強調や構造は見出し・箇条書き・表で表します。

- 文中に太字があると、読み手が太字だけを追って本文を読み飛ばしやすくなります。
- 強調したい内容がある場合は、文字装飾ではなくセクション見出し・箇条書き・表などの構造で伝えるほうが読みやすくなります。

## `no-em-dash`

em dash（`—`）の使用を禁止します。強調や区切りは見出し・箇条書き・表や句読点で表します。

- em dash は生成 AI が書いた文章の癖として目立ちやすく、文体が不自然になりやすいです。

## `no-raw-encoded-url`

`https://.../%E3%81%82` のようなパーセントエンコード済み URL の直貼りを禁止し、`[ラベル](URL)` 形式での記述を促します。

- エンコードされた URL だけが貼られていると、リンクを開かずに何のページか判別できずレビュー時の負担になります。
