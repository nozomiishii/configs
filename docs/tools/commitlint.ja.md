---
title: "commitlint"
description: "GitHub の squash merge と Release Please 運用に合わせた commitlint の既定ルールと上書き方法です。"
tags:
  - commitlint
aliases:
  - commitlintのルール
  - breaking-change-requires-bang
  - commit-message-ascii-only
---

`@nozomiishii/config/commitlint` は `@commitlint/config-conventional` を土台に、GitHub の squash merge と Release Please 運用に合わせた 4 つのルールを加えています。

## 設定ファイル

`commitlint.config.ts` に次の 1 行を置きます。

```ts
export default { extends: ["@nozomiishii/config/commitlint"] };
```

## 既定ルール一覧

| ルール | 内容 | 例（OK / NG） | 理由 |
| --- | --- | --- | --- |
| `type-enum` | `feat`・`fix`・`chore`・`revert` のみ許可 | OK: `feat: add login` / NG: `docs: update` | リリースノートや分類を最小限の種類に揃えて迷いを減らす |
| `scope-empty` | scope の記述を禁止 | OK: `fix: typo` / NG: `fix(ui): typo` | 単一パッケージや小規模リポジトリで scope の表記揺れを防ぐ |
| `commit-message-ascii-only` | 本文・フッター含め ASCII のみ許可 | OK: `chore: update deps` / NG: `chore: 依存更新` | コミットメッセージと PR タイトルを英語で統一する |
| `breaking-change-requires-bang` | 破壊的変更は `!` を必須にする | OK: `feat!: drop v1` / NG: `BREAKING CHANGE:` のみ | GitHub の squash commit ではフッターが畳まれて見えなくなるため |

## ルールを上書きする

モノレポなど scope を使いたいリポジトリでは、`commitlint.config.ts` で対象ルールだけ上書きします。

```ts
export default {
  extends: ["@nozomiishii/config/commitlint"],
  rules: {
    "scope-empty": [0, "always"],
    // 任意: 許可する scope を決めたいとき
    "scope-enum": [2, "always", ["api", "ui", "infra"]],
  },
};
```
