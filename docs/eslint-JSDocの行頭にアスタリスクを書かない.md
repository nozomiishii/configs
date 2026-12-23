---
tags:
  - eslint
  - jsdoc
  - unicorn
aliases:
  - JSDocの行頭アスタリスク
  - no-asterisk-prefix
---

# ESLint で JSDoc の行頭にアスタリスクを書かない

`@nozomiishii/config/eslint` では、JSDoc の各行頭に `*` を書かないスタイルに統一しています。行ごとの `*` が無いぶん文章の編集やコピペがしやすく、`eslint-config-xo` でも同じ組み合わせが使われています。

```ts
/**
値を合計する。

- 空配列のときは 0 を返す
*/
```

## 設定しているルール

`eslint-plugin-unicorn` の recommended に含まれる [`unicorn/no-asterisk-prefix-in-documentation-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-asterisk-prefix-in-documentation-comments.md) に合わせ、`src/eslint/rules/jsdoc.ts`（`lib/`・`libs/`・`utils/` 配下）で次の 3 つを調整しています。

| ルール | 設定値 | 役割 |
| --- | --- | --- |
| `jsdoc/require-asterisk-prefix` | `["warn", "never"]` | `eslint-plugin-jsdoc` の自動修正が `*` を足さないようにする |
| `jsdoc/check-alignment` | `"off"` | `unicorn` との自動修正の無限ループを防ぐ |
| `jsdoc/no-multi-asterisks` | `["warn", { preventAtMiddleLines: false }]` | 中間行の `**` を多重アスタリスクと誤認しないようにする |

`jsdoc/check-alignment` が有効のままだと、次のように自動修正がぶつかって無限ループします。

```text
       unicorn が * を消す   jsdoc が空白を足す
/**          →          /**         →        /**
 * 説明                 説明                   説明
 */                     */                     */
                ↑                                │
                └────── unicorn がまた消す ───────┘
```

## 見送った案

| 案 | 見送った理由 |
| --- | --- |
| `unicorn/no-asterisk-prefix-in-documentation-comments` を `"off"` にして行頭 `*` を残す | エディタの `/**` 補完とは相性が良いが、文章の書きやすさとコピペのしやすさを優先した |

## 書くときの注意点

- JSDoc 内の箇条書きは `*` ではなく `-` を使います（行頭の `* ` は TypeScript が飾り記号とみなして削るため）。
- VS Code のホバー表示では行頭の字下げが詰まるため、`@example` のコード例は左寄せで表示されます。
- 行頭の `**太字**` は崩れやすいため、太字ではなく箇条書きや言い回しで伝えます。

## 見直しのタイミング

エディタ補完や VS Code のホバー表示での不便が大きいと感じたときに、行頭 `*` を許可する設定へ見直します。
