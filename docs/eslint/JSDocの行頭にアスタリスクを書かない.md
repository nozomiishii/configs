---
tags:
  - eslint
  - jsdoc
  - unicorn
aliases:
  - JSDocの行頭アスタリスク
  - no-asterisk-prefix
---

# JSDoc の行頭にアスタリスクを書かない

`@nozomiishii/config/eslint` では、`eslint-plugin-unicorn` の recommended に含まれる [`unicorn/no-asterisk-prefix-in-documentation-comments`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-asterisk-prefix-in-documentation-comments.md) に合わせて、JSDoc の各行頭に `*` を書かないスタイルを採用しています。

## 方針

`src/eslint/rules/jsdoc.ts`（`lib/`・`libs/`・`utils/` 配下に適用）で、行頭 `*` なしのスタイルに合わせて次の 3 ルールを設定します。

- `jsdoc/check-alignment` は `"off"` にします。
- `jsdoc/no-multi-asterisks` は `["warn", { preventAtMiddleLines: false }]` にし、中間行の行頭に `**` があるコメントを `no-multi-asterisks` 側が多重アスタリスクと誤認して警告・削除しないようにします（`eslint-config-xo` と同じ設定です）。
- `jsdoc/require-asterisk-prefix` は `["warn", "never"]` にし、`eslint-plugin-jsdoc` の自動修正が `*` を足さないようにします。

`jsdoc/check-alignment` を有効のままにすると、次のように `unicorn` と自動修正が無限ループします。

```text
       unicorn が * を消す   jsdoc が空白を足す
/**          →          /**         →        /**
 * 説明                 説明                   説明
 */                     */                     */
                ↑                                │
                └────── unicorn がまた消す ───────┘
```

## 理由

行ごとに `*` を書かなくてよいため、JSDoc の文章を編集・コピー＆ペーストしやすくなります。`eslint-config-xo` でも同じ組み合わせが採用されています。

## 見送った案

| 案                                                                                      | 見送った理由                                                                                    |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `unicorn/no-asterisk-prefix-in-documentation-comments` を `"off"` にして行頭 `*` を残す | エディタの `/**` 補完とは相性が良いものの、コメントの書きやすさ・コピペのしやすさを優先したため |

## 注意点

- VS Code のホバー表示では行頭の字下げが消えるため、`@example` のコード例が平らに表示されます。
- 行頭の `*` と空白は TypeScript が prefix とみなして削るため、JSDoc 内の箇条書きには `-` を使います。
- 行頭の `**太字**` は `jsdoc/require-asterisk-prefix` と TypeScript のホバー表示の両方で崩れるため、太字の代わりに言い回しや箇条書きで構造を伝えます。

## 見直しのタイミング

エディタや TypeScript のホバー表示での不便が大きいと感じたときに、`unicorn/no-asterisk-prefix-in-documentation-comments` を無効にする選択肢を見直します。
