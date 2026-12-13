---
tags:
  - index
  - eslint
aliases:
  - ドキュメント一覧
  - eslint-config docs
---

# ドキュメント一覧

このディレクトリには、`@nozomiishii/eslint-config` のルール設計やトラブルシューティングを、1 ノート＝1 トピックでまとめています。

## ルール設計

- [tanstackStart()](tanstack-start.md): TanStack Start 向けプリセットの構成と個別ルールの調整理由
- [import の拡張子を lint で強制しない](importの拡張子をlintで強制しない.md): `import-x/extensions` を共通設定に入れない理由と `bin/**/*.js` の扱い
- [JSDoc の行頭にアスタリスクを書かない](JSDocの行頭にアスタリスクを書かない.md): `unicorn` と `jsdoc` の競合を避けつつ行頭 `*` なしで統一する設定と注意点

## 運用

- [トラブルシューティング](troubleshooting.md): lint エラーへの対応手順と事前承認済みの対応パターン
