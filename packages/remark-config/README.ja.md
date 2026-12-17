# @nozomiishii/remark-config

[English](./README.md) | 日本語

共通の [remark](https://remark.js.org) lint プリセット。

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/SJJIVTh7YV9MtuRFTL/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via Jimmy Arca on GIPHY</small>
</div>
<br>

## インストール

[`nozo`](../nozo) CLI を使う:

```bash
pnpx nozo init
```

これで `@nozomiishii/remark-config` が pin で `devDependencies` に追加される。

## 使い方

このパッケージは `nozo-remark` CLI を同梱しており、`.remarkrc.*` が無いリポジトリでは `@nozomiishii/remark-config` を既定プリセットとしてそのまま検査できる。ルール上書きが不要なら設定ファイルは置かなくてよい。

検査を実行する（`dist/` などの生成物を除外したい場合は `.remarkignore` を置く）:

```bash
pnpm exec nozo-remark
pnpm exec nozo-remark README.md
pnpm exec nozo-remark --verbose -- README.md
```

[`@nozomiishii/lefthook-config`](../lefthook-config) の `pre-commit` フック向けに、`nozo-remark --stdin0` で `git diff -z` からの NUL 区切りパスを受け取り、シンボリックリンクを除外して検査できる。オプション一覧は `pnpm exec nozo-remark --help` を参照。

## カスタマイズ

ルートまたは対象サブフォルダに `.remarkrc.mjs`（`package.json` に `"type": "module"` がある場合は `.remarkrc.js` も可）を置くと、配下の Markdown に適用するルールを上書きできる（サブフォルダの設定は親を自動継承しないため、ベースプリセットも一緒に読み込む）:

```text
repo/
├── .remarkrc.mjs             ← repo 全体のデフォルト
├── README.md                 ← ルートの .remarkrc.mjs が効く
└── docs/
    ├── guide.md              ← ルートの .remarkrc.mjs が効く
    └── legal/
        ├── .remarkrc.mjs     ← docs/legal/ 配下はこっちだけ効く
        └── terms.md          ← no-ordered-list が off になる
```

```js
// 例: docs/legal/.remarkrc.mjs
import remarkConfig, { noOrderedList } from "@nozomiishii/remark-config";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

ファイル内の特定箇所だけ許可したい場合は、`remark-lint` 標準のコメントでルールごとに無効化できる:

```markdown
<!--lint disable no-ordered-list-->

1. 第一条
2. 第二条

<!--lint enable no-ordered-list-->
```

## ドキュメント

remark を採用した設計判断は [Markdown の lint は remark で行う](https://github.com/nozomiishii/configs/blob/main/packages/remark-config/docs/Markdown%E3%81%AElint%E3%81%AFremark%E3%81%A7%E8%A1%8C%E3%81%86.md) にまとめている。

## ルール

コードブロックやインラインコード内の記述は mdast で区別されるため誤検知しない。

### `fenced-code-flag`

コードブロックに `ts`・`bash`・`text` などの言語指定を必須にする。公式の [`remark-lint-fenced-code-flag`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-fenced-code-flag) を有効化している。

- 言語指定を付けることで、Markdown のプレビューやエディタ上で適切なシンタックスハイライトが効くようになる。

### `heading-increment`

見出しレベルを 1 段以上飛ばすこと（例: `##` の直後に `####`）を禁止し、1 段ずつ下げる記述を促す。公式の [`remark-lint-heading-increment`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-heading-increment) を有効化している。

- 見出しの階層が飛ぶと、文書のアウトラインや目次構造が崩れて読みにくくなる。
- 先頭の見出しが `##` の場合や、`##` が並列に複数並ぶ場合は違反にならない。

### `no-multiple-toplevel-headings`

1 つの文書にトップレベル見出し（`#`）を 2 つ以上置くことを禁止し、配下のセクションには `##` 以降を使うよう促す。公式の [`remark-lint-no-multiple-toplevel-headings`](https://github.com/remarkjs/remark-lint/tree/main/packages/remark-lint-no-multiple-toplevel-headings) を有効化している。

- 文書の主題を表す `#` は 1 つに絞るほうが、全体の階層構造が明確になる。
- `#` を持たない文書（`##` から始まる構成など）は違反にならない。

### `no-ordered-list`

番号付きリスト（`1.`、`2.`、`1)`）を禁止し、箇条書き（`-`）での記述を促す。

- 手順や順番は上から読めば分かるため番号は冗長になりやすい。
- 途中の追加・削除・並べ替えのたびに番号のズレや不要な差分が生じ、手順の変更に弱い。

### `no-strong`

太字（`**...**`、`__...__`）による装飾を禁止する。強調や構造は見出し・箇条書き・表で表す。

- 文中に太字があると読み手が太字だけを追って本文を読み飛ばしやすくなる。
- 強調したい内容がある場合は、文字装飾ではなくセクション見出し・箇条書き・表などの構造で伝えるほうが読みやすい。

### `no-em-dash`

em dash（`—`）の使用を禁止する。強調や区切りは見出し・箇条書き・表や句読点で表す。

- em dash は生成 AI が書いた文章の癖として目立ちやすく、文体が不自然になりやすい。

### `no-raw-encoded-url`

`https://.../%E3%81%82` のようなエンコード済み URL の直貼りを禁止し、`[ラベル](URL)` 形式での記述を促す。

- パーセントエンコードされた URL だけが貼られていると、リンクを開かずに何のページか判別できずレビュー時の負担になる。

## License

MIT
