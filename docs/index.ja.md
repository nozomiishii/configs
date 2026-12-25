---
title: "@nozomiishii/config"
description: "commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定を 1 つのパッケージにまとめた設定集。"
tags:
  - index
aliases:
  - ドキュメント一覧
  - docs
---

`@nozomiishii/config` の構成・導入方法・各ツールの設定意図をまとめています。

## 含まれる設定

| ツール | 参照先 | 必要な peer 依存 | 補足 |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [ルール一覧](./tools/commitlint.ja.md) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`・`typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [トラブルシューティング](./tools/eslint-troubleshooting.ja.md) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | なし（`mise` 等で導入） | [設定ルール](./tools/lefthook.ja.md) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [フォーマッタ設定](./tools/oxfmt.ja.md) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [ルール一覧](./tools/remark.ja.md) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [プリセット選定理由](./tools/tsconfig.ja.md) |

## 全体と運用

- [はじめに](./guides/getting-started.ja.md): 利用側リポジトリへ `@nozomiishii/config` を導入する手順、必要な peer 依存、Agent Skill の使い方
- [導入スキル（nozomiishii-config-setup）](../skills/nozomiishii-config-setup/SKILL.md): 利用側リポジトリへ `@nozomiishii/config` を導入する Agent Skill
- [パッケージ設計](./guides/package-design.ja.md): 1 パッケージにまとめた理由、`peerDependenciesMeta`、`src/` と `dist/` の分離
- [リリース運用](./guides/release-operations.ja.md): Release Please の設定意図（`include-component-in-tag: false` 等）と npm 公開の流れ

## ツール別の設定とルール

- [commitlint](./tools/commitlint.ja.md): コミットメッセージの既定ルールと上書き方法
- [ESLint](./tools/eslint.ja.md): プリセット構成、ルール方針、import 拡張子と JSDoc の設計判断
- [ESLint トラブルシューティング](./tools/eslint-troubleshooting.ja.md): lint エラーが出たときの直し方とよくある対応パターン
- [lefthook](./tools/lefthook.ja.md): 使えるフラグメント一覧、`extends` の落とし穴、共有方式の選定理由
- [oxfmt](./tools/oxfmt.ja.md): 使い方、除外パターン、`package.json` の並び替え設定
- [remark](./tools/remark.ja.md): `remark` を選んだ理由、7 ルールの内容と理由、無効化方法
- [TSConfig](./tools/tsconfig.ja.md): 5 つのバリアントの選び方と各オプションの意図
