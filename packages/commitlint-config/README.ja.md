# @nozomiishii/commitlint-config

[English](./README.md) | 日本語

共通の [commitlint](https://commitlint.js.org) 設定。

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/487L0pNZKONFN01oHO/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via Locaweb on GIPHY</small>
</div>
<br>

## インストール

```bash
pnpm add -D @commitlint/cli @nozomiishii/commitlint-config
```

`commitlint.config.ts` を作成する:

```ts
export default { extends: ["@nozomiishii/commitlint-config"] };
```

## デフォルト挙動

- `type-enum`: `feat` / `fix` / `chore` / `revert` のみ許可。
- `scope-empty`: デフォルトで scope 禁止。`feat: subject` は通り、`feat(api): subject` は弾かれる。
- `commit-message-ascii-only`: header / body / footer / notes すべて ASCII のみ（コミットメッセージは英語で書く）。
- `breaking-change-requires-bang`: 破壊的変更は header の `!` で宣言する。`BREAKING CHANGE:` footer 単独（header に `!` なし）は弾かれる。GitHub の squash commit では footer が畳まれて見えないため。

### ルールを上書きする

`commitlint.config.ts` で上書きする:

```ts
// commitlint.config.ts
export default {
  extends: ["@nozomiishii/commitlint-config"],
  rules: {
    "scope-empty": [0, "always"],
    // 任意: 許可する scope を絞り込みたいとき
    "scope-enum": [2, "always", ["api", "ui", "infra"]],
  },
};
```

## 使い方

```sh
# 直近のコミットを lint
pnpm exec commitlint --last --verbose

# 特定の commit-msg ファイルを lint
pnpm exec commitlint --edit .git/COMMIT_EDITMSG
```

commit-msg の git hook に組み込む方法は [`@nozomiishii/lefthook-config`](../lefthook-config) を参照。
