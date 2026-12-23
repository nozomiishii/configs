---
tags:
  - eslint
  - troubleshooting
aliases:
  - トラブルシューティング
  - lintエラー対応
---

# トラブルシューティング

`@nozomiishii/config/eslint` で lint エラーが出たときの対応手順と、相談なしで適用できる対応パターンをまとめています。

## 対応手順

上から順に試します。

- auto fix で直します。
- 対象ルールの公式ドキュメントにある修正パターンどおりに直します。
- [ルール別の対応パターン](#ルール別の対応パターン)に当てはまる場合は、それに合わせます。
- どれでも直せない、または直すと読みにくくなるときは、修正案とルールの公式ドキュメント URL を添えてユーザーへ相談します。

## ユーザーが判断すること

[ルール別の対応パターン](#ルール別の対応パターン)を除き、ルールの設定変更や無効化はユーザーが判断します。相談前にルール設定を変えず、対応方針は上から優先して選びます。

- `@nozomiishii/config/eslint` 本体を直します（全利用側へ効く根本対応として [configs の issue](https://github.com/nozomiishii/configs/issues/new) を立てます）。
- `project/overrides` でプロジェクト全体の options を調整します。
- `files` で対象を絞って options を緩めるか off にします（off は最終手段とします）。

## ルール別の対応パターン

以下は事前に承認済みのため、ユーザーへ相談せずに適用できます。

### n/no-process-env

既定で `**/env.ts` と `**/env.*.ts` を除外しています（[公式ドキュメント](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-env.md)）。

子プロセスへ渡すなど一部の変数だけ許可したいときは、off にせず `allowedVariables` で指定します。既定の除外を打ち消さないよう `ignores` も併記し、`GLOB_SRC` は `@nozomiishii/config/eslint` から import します。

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

### process.exit() の禁止

`process.exit()` は未完了の I/O を切り捨てるため、代わりに `process.exitCode` を設定します（[n/no-process-exit](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-exit.md)、[unicorn/no-process-exit](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-process-exit.md)）。

```ts
// NG
process.exit(1);

// OK
process.exitCode = 1;
```

### n/no-unsupported-features/node-builtins

Node.js のバージョン指定がないと `>=16.0.0` 扱いになり、新しい組み込み API でエラーが出ます（[公式ドキュメント](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-unsupported-features/node-builtins.md)）。アプリでは `package.json` の `engines` ではなく `devEngines.runtime` に実行バージョンを書きます。

```json
{
  "devEngines": {
    "runtime": {
      "name": "node",
      "version": "24.20.0"
    }
  }
}
```

### no-console

`console.warn` と `console.error` は許可しています（[公式ドキュメント](https://eslint.org/docs/latest/rules/no-console)）。標準出力へ意図的に出したいときは、`console.log` の代わりに `process.stdout.write` やログライブラリを使います。
