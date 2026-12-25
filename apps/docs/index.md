---
layout: home
title: "@nozomiishii/config"
description: "commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定を 1 つのパッケージにまとめた設定集。"
hero:
  name: "@nozomiishii/config"
  text: "共有設定を 1 パッケージに"
  tagline: "commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定を 1 つのパッケージにまとめた設定集。"
  actions:
    - theme: brand
      text: "はじめに"
      link: /guides/getting-started
    - theme: alt
      text: GitHub
      link: https://github.com/nozomiishii/config
features:
  - title: commitlint / lefthook
    details: "squash merge と Release Please 向けの規約と Git hook フラグメント。"
  - title: ESLint / oxfmt / remark
    details: "TS・React・Markdown の検査とフォーマットを統一。"
  - title: TSConfig
    details: "TS 6.0 前提の 5 つのバリアントを subpath で提供。"
---

## 含まれる設定

| ツール | 参照先 | 必要な peer 依存 | 補足 |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [ルール一覧](/tools/commitlint) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`・`typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [トラブルシューティング](/tools/eslint-troubleshooting) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | `lefthook` | [設定ルール](/tools/lefthook) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [フォーマッタ設定](/tools/oxfmt) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [ルール一覧](/tools/remark) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [プリセット選定理由](/tools/tsconfig) |

## ドキュメント構成

- まずは [はじめに](/guides/getting-started) から必要な peer 依存と AI 導入スキルの手順を確認できます。
- 設計方針は [パッケージ設計](/guides/package-design) と [リリース運用](/guides/release-operations) にまとめています。
- 各ツールのルール意図やトラブルシューティングは左のメニューからツール別に参照できます。
