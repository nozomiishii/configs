---
tags:
  - index
aliases:
  - ドキュメント一覧
  - docs
---

# ドキュメント一覧

`@nozomiishii/config` の構成・導入方法・各ツールの設定意図を、1 話題 1 ノートでまとめています。

## 全体と運用

- [導入スキル（nozomiishii-config-setup）](../skills/nozomiishii-config-setup/SKILL.md): 利用側リポジトリへ `@nozomiishii/config` を導入する Agent Skill
- [パッケージ設計](パッケージ設計.md): 1 パッケージにまとめた理由、`peerDependenciesMeta`、`src/` と `dist/` の分離
- [リリース運用](リリース運用.md): Release Please の設定意図（`include-component-in-tag: false` 等）と npm 公開の流れ

## ツール別の設定とルール

### commitlint

- [commitlint のルール](commitlintのルール.md): コミットメッセージの既定ルールと上書き方法

### ESLint

- [ESLint トラブルシューティング](eslint-トラブルシューティング.md): lint エラーが出たときの直し方とよくある対応パターン
- [ESLint で import の拡張子を強制しない](eslint-importの拡張子を強制しない.md): `import-x/extensions` を入れない理由と例外
- [ESLint で JSDoc の行頭にアスタリスクを書かない](eslint-JSDocの行頭にアスタリスクを書かない.md): 行頭 `*` なしで統一する設定と注意点

### lefthook

- [lefthook の設定ルール](lefthookの設定ルール.md): 使えるフラグメント一覧と `extends` の落とし穴

### remark

- [Markdown の lint は remark で行う](Markdownのlintはremarkで行う.md): `remark` を選んだ理由と運用のコツ
- [remark ルール一覧](remark-rules.md): 有効にしている 7 ルールの内容と理由
- [remark の除外設定](remarkの除外設定.md): `--ignore-path .gitignore` と `.remarkignore` の使い分け

### Storybook / Vitest

- [Storybook と VRT の設定](storybookとVRTの設定.md): ベース設定の構成、同梱アドオン、`a11y.test: "error"`、reusable workflow の設計

### TSConfig

- [TSConfig のプリセット選定理由](tsconfigのプリセット選定理由.md): 5 つのバリアントの選び方と各オプションの意図
