---
title: "リリース運用"
description: "Release Please の設定意図と、npm Trusted Publishers（OIDC）を使った自動公開フローをまとめています。"
tags:
  - release
  - github-actions
aliases:
  - リリース運用
  - release-please
  - include-component-in-tag
  - bootstrap-sha
---

`@nozomiishii/config` のバージョン更新と npm 公開は、[nozomiishii/workflows](https://github.com/nozomiishii/workflows) の `release-please.yaml` と [.github/workflows/release.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/release.yaml) で自動化しています。

## Release Please の設定意図

[.github/.release-please-config.json](https://github.com/nozomiishii/config/blob/main/.github/.release-please-config.json) は標準 JSON のみ対応でコメントを書けない（[公式スキーマ](https://github.com/googleapis/release-please/blob/main/schemas/config.json) が `additionalProperties: false`）ため、各項目の理由をここに残します。

| 設定キー | 値 | 理由 |
| --- | --- | --- |
| `include-component-in-tag` | `false` | 既定の `true` だとタグ名が `@nozomiishii/config-v1.0.0` になる。単一パッケージなので `v1.0.0` に揃えるため明示的に `false` にしている |
| `pull-request-title-pattern` | `"chore: release ${version}"` | [commitlint のルール](/ja/docs/commitlint)（scope 禁止）に合わせ、既定の `chore(main): ...` から scope を外すため |
| `bootstrap-sha` | 起点のコミット SHA | 過去の履歴を遡りすぎて大量のコミットを再集計したり、GitHub API のレート制限に引っかかったりするのを防ぐため |

## npm 公開の流れ

- リリース PR がマージされて新しいタグが作られたときだけ（`releases_created == 'true'`）、[.github/workflows/release.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/release.yaml) の `publish` ジョブが動きます。
- チェックアウト先は `ref: ${{ needs.release-please.outputs.tag_name }}` でリリースタグに固定し、連続マージで古いコミットが公開されるのを防ぎます。
- 公開時の認証は長期の npm トークンを使わず、[npm Trusted Publishers（OIDC）](https://docs.npmjs.com/trusted-publishers) を利用します（`publishConfig.provenance: true`）。

## リポジトリ設定の管理先

ブランチ保護・squash merge・必須チェック（`CI / required`・`recommended / required`）は [nozomiishii/infra](https://github.com/nozomiishii/infra) の OpenTofu で管理しています。GitHub の管理画面や `gh api` から直接書き換えません。
