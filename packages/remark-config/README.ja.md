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

整形を行わずに検査のみ実行する:

```bash
pnpm remark . --frail --no-stdout
```

## カスタマイズ

```js
import remarkConfig, { noOrderedList } from "@nozomiishii/remark-config";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

## ルール

### `no-ordered-list`

番号付きリスト（`1.`、`2.`、`1)`）を禁止し、箇条書き（`-`）での記述を促す。項目の差し込み時に番号を振り直す手間を防ぐためのルール。

コードブロックやインラインコード内の番号は mdast で区別されるため誤検知しない。法務文書の条文など番号が必要な箇所は、`remark-lint` 標準のコメントで局所的に許可できる:

```markdown
<!--lint disable no-ordered-list-->

1. 第一条
2. 第二条

<!--lint enable no-ordered-list-->
```

## License

MIT
