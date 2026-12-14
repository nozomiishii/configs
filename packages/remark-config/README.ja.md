# @nozomiishii/remark-config

[English](./README.md) | 日本語

共通の [remark](https://remark.js.org) lint プリセット。

## インストール

```bash
pnpm add -D remark-cli @nozomiishii/remark-config
```

## 使い方

`.remarkrc.js` を作成する（`package.json` に `"type": "module"` が必要。`remark-cli` は `.remarkrc.ts` を自動検出しない）:

```js
export { default } from "@nozomiishii/remark-config";
```

`package.json` の `scripts` に追加する（プリセット内のルールは error 設定のため `--frail` は不要。単一ファイル指定時に Markdown 本文が標準出力へ流れないよう `--no-stdout` を付ける）:

```json
{
  "scripts": {
    "remark": "remark --no-stdout",
    "lint:md": "pnpm remark ."
  }
}
```

検査を実行する（`dist/` などの生成物を除外したい場合は `.remarkignore` を置く）:

```bash
pnpm lint:md
pnpm remark README.md
```

## カスタマイズ

```js
import remarkConfig, { noOrderedList } from "@nozomiishii/remark-config";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

局所的に許可したい箇所は、`remark-lint` 標準のコメントでルールごとに無効化できる:

```markdown
<!--lint disable no-ordered-list-->

1. 第一条
2. 第二条

<!--lint enable no-ordered-list-->
```

## ルール

コードブロックやインラインコード内の記述は mdast で区別されるため誤検知しない。

### `no-ordered-list`

番号付きリスト（`1.`、`2.`、`1)`）を禁止し、箇条書き（`-`）での記述を促す。

### `no-strong`

太字（`**...**`）による装飾を禁止する。強調や構造は見出し・箇条書き・表で表す。

### `no-em-dash`

em dash（`—`）による装飾を禁止する。

### `no-emoji`

絵文字による装飾を禁止する。

### `no-raw-encoded-url`

パーセントエンコードされた生 URL（`https://example.com/%E3%81%82` や `<https://example.com/%E3%81%82>`）を禁止し、内容が分かるラベル付きの Markdown リンク（`[ラベル](URL)`）を促す。

### `no-frontmatter-updated`

YAML frontmatter 内の `updated` フィールドを禁止する。更新履歴は Git に任せる。

## License

MIT
