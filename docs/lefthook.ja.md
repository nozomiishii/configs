---
title: "lefthook"
description: "dist/lefthook/ のフラグメント構成、extends の落とし穴、共有方式の選定理由をまとめています。"
tags:
  - lefthook
  - git-hooks
aliases:
  - lefthookの設定ルール
  - lefthookフラグメント
---

`@nozomiishii/config` の lefthook 設定（`dist/lefthook/`）は、4 つの小さなフックファイル（フラグメント）と、それらを全部まとめた `recommended.yaml` の 2 層で構成しています。全部まとめて取り込むことも、必要なフックだけ個別に選ぶこともできます。

各フックは利用側の `node_modules/.bin/` にある CLI を直接呼び出すため、使うフックに対応する CLI を `devDependencies` に入れておきます。

## 基本設定

```yaml
assert_lefthook_installed: true

extends:
  - node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml

pre-commit:
  parallel: true
  jobs:
    - name: format
      run: pnpm format

pre-push:
  jobs:
    - name: lint
      run: pnpm lint
```

## 使えるフラグメント一覧

すべて `node_modules/@nozomiishii/config/dist/lefthook/` の配下にあります。`recommended.yaml` は下表の 4 つをすべて読み込みます。

| フラグメント | 動くタイミング | やること | 必要な CLI |
| --- | --- | --- | --- |
| `hooks/commit-msg/commitlint.yaml` | `commit-msg` | コミットメッセージを `commitlint` で検査 | `@commitlint/cli` |
| `hooks/post-merge/update-node-modules.yaml` | `post-merge` | lockfile が変わったら自動で依存を更新（pnpm・bun・npm・yarn 順） | なし |
| `hooks/pre-commit/remark.yaml` | `pre-commit` | ステージした `.md` を `remark` で検査 | `remark-cli` |
| `hooks/pre-commit/yaml.yaml` | `pre-commit` | `.yml` 拡張子の追加を止めて `.yaml` に統一 | なし |

## 設定を書くときの注意点

Lefthook の仕様（[evilmartians/lefthook#1258](https://github.com/evilmartians/lefthook/issues/1258) 等）により、次の 2 点に気をつけます。

### `extends` のパスは `node_modules/@nozomiishii/config/dist/lefthook/` から書く

Lefthook はネストした `extends` を辿るときも、基準ディレクトリを利用側のリポジトリルートから動かしません。相対パスで書くと見つからず、エラーも出ずに無視されます。

- NG: `./hooks/commit-msg/commitlint.yaml`
- NG: `../_shared/common.yaml`
- OK: `node_modules/@nozomiishii/config/dist/lefthook/hooks/commit-msg/commitlint.yaml`

### `recommended.yaml` と個別フラグメントを同時に書かない

同じファイルが 2 経路から読み込まれると、Lefthook が `possible recursion in extends` でエラーになります。

```yaml
# NG: recommended.yaml の中に commitlint.yaml がすでに含まれている
extends:
  - node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml
  - node_modules/@nozomiishii/config/dist/lefthook/hooks/commit-msg/commitlint.yaml
```

「`recommended.yaml` を丸ごと使う」か「必要なフラグメントだけ並べる」かのどちらか一方にします。

## 共有方式の選定理由と見直しのタイミング

Lefthook 公式の共有機能は Git リポジトリを参照する [`remotes`](https://lefthook.dev/configuration/remotes/) であり、npm パッケージ名での `extends`（例: `@nozomiishii/config/lefthook`）は未対応です（[evilmartians/lefthook#1356](https://github.com/evilmartians/lefthook/issues/1356)、追跡 Issue [#3206](https://github.com/nozomiishii/config/issues/3206)）。

| 方式 | 扱い | 理由 |
| --- | --- | --- |
| `extends`（`node_modules/...` を直指定） | 採用 | `package.json` の `@nozomiishii/config` 更新（Renovate）に自動で連動し、オフラインでも再現できる |
| `remotes`（Git リポジトリを直接参照） | 見送り | Renovate の組み込み manager が未対応のため、更新追従に custom regex manager かブランチ指定での `refetch_frequency` 運用が必要になり、取得・更新時に Git 通信も必要になる |

### 見直しのタイミング

- [evilmartians/lefthook#1356](https://github.com/evilmartians/lefthook/issues/1356) で npm パッケージ経由の解決に対応したとき
- Renovate が Lefthook の `remotes` を標準サポートしたとき

どちらかが解消したら、`node_modules/...` の直書きから移行を検討します。
