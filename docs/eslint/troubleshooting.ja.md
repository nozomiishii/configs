---
title: "トラブルシューティング"
description: "@nozomiishii/config/eslint で lint エラーが出たときの対応の順番と、よく出るルール別の直し方をまとめています。"
tags:
  - eslint
  - troubleshooting
aliases:
  - ESLint トラブルシューティング
  - トラブルシューティング
  - lintエラー対応
---

`@nozomiishii/config/eslint` で lint エラーが出たときの対応の順番と、よく出るルール別の直し方をまとめています。

## 直し方の順番

上から順に試します。

- まず auto fix（`pnpm lint:fix`）で直します。
- auto fix で直らないものは、ルールの公式ドキュメントにある修正例どおりにコードを直します。
- 下の [よく出るルール別の直し方](#よく出るルール別の直し方) に当てはまる場合は、それに合わせます。
- どれでも直せない・直すと逆に読みにくくなる場合は、ルールの公式 URL と修正案を添えて相談します。

## ルール自体を変えたいときの優先順

下の [よく出るルール別の直し方](#よく出るルール別の直し方) を除き、ルールの変更や無効化は相談前に変えず、ユーザーと決めたうえで上から優先して選びます。

- `@nozomiishii/config/eslint` 本体を直す（全リポジトリに効かせるため [issue](https://github.com/nozomiishii/config/issues/new) を立てる）。
- 利用側の `eslint.config.ts`（`project/overrides`）でオプションを調整する。
- 対象 `files` を絞ってオプションを緩めるか `"off"` にする（`"off"` は最終手段）。

## よく出るルール別の直し方

次の 4 パターンは事前承認済みのため、ユーザーへ相談せずに適用できます。

### `n/no-process-env`

環境変数の直接参照を止めるルールです（[公式ドキュメント](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-env.md)）。既定で `**/env.ts` と `**/env.*.ts` は除外しているため、環境変数はそこに集約します。

子プロセスへ渡すなど一部の変数だけ許可したいときは、ルールを `"off"` にせず `allowedVariables` を使います。既定の除外を消さないよう `ignores` もあわせて書き、`GLOB_SRC` は `@nozomiishii/config/eslint` から import します。

```ts
{
  files: [GLOB_SRC],
  ignores: ["**/env.ts", "**/env.*.ts"],
  name: "project/overrides",
  rules: {
    "n/no-process-env": ["error", { allowedVariables: ["HOME", "PATH"] }],
  },
}
```

### `process.exit()` の禁止

`process.exit()` は書きかけのログや I/O を強制終了してしまうため禁止しています（[n/no-process-exit](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-exit.md)・[unicorn/no-process-exit](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-process-exit.md)）。代わりに `process.exitCode` へ終了コードを入れます。

```ts
// NG
process.exit(1);

// OK
process.exitCode = 1;
```

### `n/no-unsupported-features/node-builtins`

Node.js のバージョン指定が無いと `>=16.0.0` 扱いになり、新しい組み込み API でエラーが出ます（[公式ドキュメント](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-unsupported-features/node-builtins.md)）。アプリ側では `package.json` の `engines` ではなく `devEngines.runtime` に使っている Node バージョンを書きます。

```json
{
  "devEngines": {
    "runtime": {
      "name": "node",
      "version": "26.15.1"
    }
  }
}
```

### `no-console`

`console.warn` と `console.error` は許可しています（[公式ドキュメント](https://eslint.org/docs/latest/rules/no-console)）。デバッグ以外の標準出力には、`console.log` ではなく `process.stdout.write` やログライブラリを使います。
