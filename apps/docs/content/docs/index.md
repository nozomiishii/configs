---
title: "@nozomiishii/config"
description: "commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定を 1 つのパッケージにまとめた設定集。"
---

## 含まれる設定

| ツール | 参照先 | 必要な peer 依存 | 補足 |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [ルール一覧](/ja/docs/tools/commitlint) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`・`typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [トラブルシューティング](/ja/docs/tools/eslint-troubleshooting) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | `lefthook` | [設定ルール](/ja/docs/tools/lefthook) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [フォーマッタ設定](/ja/docs/tools/oxfmt) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [ルール一覧](/ja/docs/tools/remark) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [プリセット選定理由](/ja/docs/tools/tsconfig) |

## ドキュメント構成

- まずは [はじめに](/ja/docs/guides/getting-started) から必要な peer 依存と AI 導入スキルの手順を確認できます。
- 設計方針は [パッケージ設計](/ja/docs/guides/package-design) と [リリース運用](/ja/docs/guides/release-operations) にまとめています。
- 各ツールのルール意図やトラブルシューティングは左のメニューからツール別に参照できます。
