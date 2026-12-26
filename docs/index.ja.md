---
title: "概要"
description: "commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定を 1 つのパッケージにまとめた設定集。"
tags:
  - index
aliases:
  - 概要
  - ドキュメント一覧
  - docs
---

`@nozomiishii/config` の構成・導入方法・各ツールの設定意図をまとめています。

## 含まれる設定

| ツール | 参照先 | 必要な peer 依存 | 補足 |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [ルール一覧](/ja/docs/commitlint) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`・`typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [トラブルシューティング](/ja/docs/eslint/troubleshooting) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | なし（`mise` 等で導入） | [設定ルール](/ja/docs/lefthook) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [フォーマッタ設定](/ja/docs/oxfmt) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [ルール一覧](/ja/docs/remark) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [プリセット選定理由](/ja/docs/tsconfig) |

## 全体と運用

- [はじめに](/ja/docs/getting-started): 利用側リポジトリへ `@nozomiishii/config` を導入する手順、必要な peer 依存、Agent Skill の使い方
- [導入スキル（nozomiishii-config-setup）](https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md): 利用側リポジトリへ `@nozomiishii/config` を導入する Agent Skill
- [パッケージ設計](/ja/docs/package-design): 1 パッケージにまとめた理由、`peerDependenciesMeta`、`src/` と `dist/` の分離
- [リリース運用](/ja/docs/release-operations): Release Please の設定意図（`include-component-in-tag: false` 等）と npm 公開の流れ

## ツール別の設定とルール

- [commitlint](/ja/docs/commitlint): コミットメッセージの既定ルールと上書き方法
- [ESLint](/ja/docs/eslint): プリセット構成、ルール方針、import 拡張子と JSDoc の設計判断
- [ESLint トラブルシューティング](/ja/docs/eslint/troubleshooting): lint エラーが出たときの直し方とよくある対応パターン
- [lefthook](/ja/docs/lefthook): 使えるフラグメント一覧、`extends` の落とし穴、共有方式の選定理由
- [oxfmt](/ja/docs/oxfmt): 使い方、除外パターン、`package.json` の並び替え設定
- [remark](/ja/docs/remark): `remark` を選んだ理由、7 ルールの内容と理由、無効化方法
- [TSConfig](/ja/docs/tsconfig): 5 つのバリアントの選び方と各オプションの意図
