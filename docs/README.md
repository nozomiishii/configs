---
tags:
  - index
aliases:
  - ドキュメント一覧
  - docs
---

# ドキュメント一覧

`@nozomiishii/config` のパッケージ設計・導入手順・リリース運用・ツールごとの設定方針を、1 ノート 1 トピックでまとめています。

## 全体設計・運用

- [パッケージ設計](パッケージ設計.md): 単一パッケージ構成・subpath exports・任意 `peerDependencies`・`src/` と `dist/` の分離方針
- [AI での導入手順](AIでの導入手順.md): 利用側リポジトリへの導入を AI エージェントへ依頼するプロンプトと手順
- [リリース運用](リリース運用.md): Release Please 設定（`include-component-in-tag: false`・`bootstrap-sha`）と npm OIDC 公開

## ツール別の設計・運用

### commitlint

- [ルール設計](commitlint/ルール設計.md): 既定ルール（`type-enum`・`scope-empty`・ASCII 限定・`!` 必須）の意図と上書き方法

### ESLint

- [ESLint ドキュメント一覧](eslint/README.md): ルール設計・トラブルシューティングの目次
- [ESLint 設定のガイドライン](eslint/AGENTS.md): ルール記述コメント・severity・vitest ルールの運用指針

### lefthook

- [設定のルールとフラグメント](lefthook/設定のルールとフラグメント.md): `extends` パス規則・重複禁止ルールと利用可能なフラグメント一覧

### remark

- [Markdown の lint は remark で行う](remark/Markdownのlintはremarkで行う.md): `remark` を採用した理由と見送った案
- [remark ルール一覧](remark/rules.md): 有効化している 7 ルールの内容と意図

### TSConfig

- [プリセットの選定理由](tsconfig/プリセットの選定理由.md): 各 TSConfig バリアントとオプションの選定理由
