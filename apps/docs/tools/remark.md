---
title: "remark"
description: "Markdown の lint に remark を採用した理由と、有効にしている 7 ルールの内容・無効化方法をまとめています。"
---

# remark

Markdown の文書ルール検査には、`@nozomiishii/config/remark`（remark + `remark-lint`）を採用しています。コードブロックやインラインコードの中身は構文木（mdast）で区別されるため、誤検知しません。

## 設定ファイル

`package.json` に `"type": "module"` を設定し、`.remarkrc.js` を置きます（`remark-cli` は `.remarkrc.ts` を自動認識しません）。

```js
export { default } from "@nozomiishii/config/remark";
```

## remark を選んだ理由

- JS / TS のリンタから独立しているため、将来 Oxlint へ移行しても Markdown 検査のためだけに ESLint を残さずに済みます。
- 実行に必要な CLI が `remark-cli` だけなので、`eslint` や `typescript` を持たないリポジトリを含む共通 CI（`nozomiishii/workflows`）へ組み込みやすいです。
- `unified` エコシステム上にあるため、MDX や Obsidian 構文を検査したくなったときもプラグインで拡張できます。

## ルール一覧

| ルール名 | export 名 | 禁止・必須にする内容 | 実装 |
| --- | --- | --- | --- |
| `fenced-code-flag` | `remarkLintFencedCodeFlag` | コードブロックの言語指定を必須 | 公式プラグイン |
| `heading-increment` | `remarkLintHeadingIncrement` | 見出しレベルの飛ばし（`##` → `####` 等）を禁止 | 公式プラグイン |
| `no-multiple-toplevel-headings` | `remarkLintNoMultipleToplevelHeadings` | `#` 見出しの 2 個以上を禁止 | 公式プラグイン |
| `no-ordered-list` | `noOrderedList` | 番号付きリスト（`1.`・`2.`）を禁止 | カスタムルール |
| `no-strong` | `noStrong` | 太字（`**...**`・`__...__`）を禁止 | カスタムルール |
| `no-em-dash` | `noEmDash` | em dash（U+2014）を禁止 | カスタムルール |
| `no-raw-encoded-url` | `noRawEncodedUrl` | パーセントエンコード済み URL の直貼りを禁止 | カスタムルール |

## 一部だけルールを無効化する

サブフォルダ単位でルールを無効化したいときは、対象フォルダへ `.remarkrc.js` を置いてベースプリセットと並べて指定します（ファイル内の局所無効化は `<!--lint disable <rule>-->` を使います）。

```js
import remarkConfig, { noOrderedList } from "@nozomiishii/config/remark";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

## 注意点

- ルートの設定ファイル 1 箇所で「このファイルだけ例外」と一覧管理はできません（[unifiedjs/unified-engine#56](https://github.com/unifiedjs/unified-engine/issues/56)）。
- `remark-lint` には自動修正（`--fix`）が無いため、違反は手動またはエージェントで直します。
