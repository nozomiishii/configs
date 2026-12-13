---
tags:
  - eslint
  - troubleshooting
aliases:
  - トラブルシューティング
  - lintエラー対応
---

# トラブルシューティング

lint エラーで詰まったときの進め方と、事前承認済みの対応パターンをまとめています。

## 原則

- ルールを off にするのは最終手段とし、必ずプロジェクトリーダーが判断します。
- 実装者が行うのはコードの修正までとし、ルールの設定変更はプロジェクトリーダーが判断します。

## エラーの解決手順

- auto fix で直る違反は auto fix で直します。
- 対象ルールの公式ドキュメントにある修正パターンどおりに直します。
- [よくある対応パターン](#よくある対応パターン)に該当する場合は、それに合わせます。
- どれでも直せない、または直すと読みにくくなるときは、修正コード案と対象ルールの公式ドキュメント URL を添えてプロジェクトリーダーへ判断を求めます。方針が決まるまでそのルール設定には手をつけません。
- 相談で決めた方針は、次の優先順で反映します。
  - `@nozomiishii/eslint-config` 本体を直します（全利用側へ効く根本対応として [configs の issue](https://github.com/nozomiishii/configs/issues/new) を作成します）。
  - プロジェクトの `project/overrides` で、プロジェクト全体の統一ルールとして options を調整します。
  - `files` で対象を絞り、特定のファイルだけ options を緩めるか off にします。

## よくある対応パターン

プロジェクトリーダーが事前に承認済みの対応です。個別相談なしで適用できます。

### n/no-process-env

`process.env` の直接参照を禁止するルールです（[公式ドキュメント](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-env.md)）。既定設定では `**/env.ts` と `**/env.*.ts` を `ignores` で除外しています。

子プロセスへ渡すなど一部の変数だけ通したいときは、ルールを off にせず `allowedVariables` で必要な変数だけを許可します。その際、`env.ts` や `env.*.ts` に上書きが当たらないよう `ignores` も併せて指定します。

```ts
{
  ignores: ["**/env.ts", "**/env.*.ts"],
  name: "project/overrides",
  rules: {
    "n/no-process-env": ["error", { allowedVariables: ["HOME", "PATH"] }],
  },
}
```

### n/no-process-exit・unicorn/no-process-exit

`process.exit()` はその場でプロセスを終了させるため、未完了の I/O が切り捨てられたり、ライブラリとして呼ばれた場合に呼び出し元ごと終了させたりします（[n/no-process-exit](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-process-exit.md)、[unicorn/no-process-exit](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/no-process-exit.md)）。

代わりに `process.exitCode` を設定します。全処理の完了を待ってから終了するため安全です。

```ts
// NG
process.stdout.write("結果を表示\n");
process.exit(1);
// stdout がフラッシュされる前にプロセスが終了することがある

// OK
process.stdout.write("結果を表示\n");
process.exitCode = 1;
```

### n/no-unsupported-features/node-builtins

`package.json` に Node.js のバージョン指定がないと対象の Node.js が `>=16.0.0` 扱いになり、`Request` や `Response` など後から安定した組み込み API がエラーになります（[公式ドキュメント](https://github.com/eslint-community/eslint-plugin-n/blob/master/docs/rules/no-unsupported-features/node-builtins.md)）。

アプリでは `engines` ではなく `devEngines.runtime` に実行している Node.js のバージョンを書きます。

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

`console.log` はデバッグの消し忘れか意図的な出力かをコードから区別できません（[公式ドキュメント](https://eslint.org/docs/latest/rules/no-console)）。`@nozomiishii/eslint-config` では `console.warn` と `console.error` を許可しており、標準出力などへの意図的な出力には `process.stdout.write` やログライブラリを使います。

```ts
// NG
console.log("結果を表示");

// OK
process.stdout.write("結果を表示\n");
```
