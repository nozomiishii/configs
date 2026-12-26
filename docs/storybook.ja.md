---
title: "Storybook・Vitest"
description: "Storybook・Vitest ブラウザ VRT・アクセシビリティ自動検査のベース設定 subpath、設計のポイント、同梱 reusable workflow をまとめています。"
tags:
  - storybook
  - vitest
  - vrt
  - a11y
  - github-actions
aliases:
  - Storybook と VRT の設定
  - baseMain
  - basePreview
  - storybookProject
  - storybook-test.yaml
  - storybook-preview.yaml
  - storybook-deploy.yaml
---

Storybook・Vitest ブラウザ VRT・アクセシビリティ自動検査の共通ベース設定を `@nozomiishii/config` の subpath として提供し、CI 実行用の reusable workflow も同じリポジトリに同梱しています。

## 提供する設定（subpath）

独自ラッパーで隠蔽せず、ESLint や oxfmt と同様に公式 API（`defineMain`・`definePreview`・`mergeConfig`）で展開・上書きして使います。

| subpath | 用途 | 主な中身 |
| --- | --- | --- |
| `@nozomiishii/config/storybook/main` | `.storybook/main.ts` | 同梱アドオン 4 件、`disableTelemetry` / `disableWhatsNewNotifications`、既定の `stories` |
| `@nozomiishii/config/storybook/preview` | `.storybook/preview.tsx` | 共通アドオン 3 件、`MockDate` による時刻固定、`a11y.test: "error"`、`controls` / `docs` / `layout` 既定値 |
| `@nozomiishii/config/storybook/manager` | `.storybook/manager.ts` | `sidebar.showRoots: true`、ライトテーマのベース（`brandTitle`・`brandImage` は利用側で指定） |
| `@nozomiishii/config/storybook/vitest.setup` | `.storybook/vitest.setup.ts` | 失敗時の撮影スキップ、撮影前の `blur()`、`toMatchScreenshot` 実行（利用側の `.storybook/vitest.setup.ts` から import） |
| `@nozomiishii/config/vitest` | `vitest.config.ts` | `storybookProject`（`storybookTest`・`test.api.allowWrite: true`・viewport `1920x1200`・`threshold: 0.2`・`-screenshots/` パス解決） |

## 設計のポイント

- 同梱するアドオンは全プロジェクトで副作用なく使える 4 つに絞る
  - `@storybook/addon-a11y`・`@storybook/addon-docs`・`@storybook/addon-vitest`・`storybook-addon-pseudo-states` を `dependencies` に同梱しています。
  - `storybook` 本体に統合済みの機能（Controls・Actions・Viewport・Backgrounds・Test など）は追加しません。
  - `msw-storybook-addon`（`mockServiceWorker.js` が必要）や `@storybook/addon-designs`（Figma 連携向け）など個別準備が必要なアドオンは利用側で追加します。
- pnpm 環境では `pnpm-workspace.yaml` に `publicHoistPattern: ["*storybook*"]` を設定する
  - 同梱アドオンは利用側ワークスペースへ巻き上げて解決します。
- `basePreview` や `storybookProject` の拡張時は浅いスプレッドと配列結合に注意する
  - `definePreview({ ...basePreview, parameters: { ...basePreview.parameters, ... } })` のようにネストした `parameters` は展開して上書きし、`a11y.test: "error"` などが消えないようにします。
  - `mergeConfig` は配列を結合するため、`test.browser.instances` を差し替えたい場合は `mergeConfig` ではなく展開で上書きします。
- `basePreview` の `satisfies` には `Renderer & { csf4: true }` を含める
  - Storybook 11 の `ProjectAnnotations` は `TRenderer["csf4"] extends true` のときだけ `parameters` の型検査とリテラル推論が有効になります。
  - `Renderer` だけだと `layout`・`a11y.test`・`docs.toc`・`docs.canvas.sourceState` が `string` や `boolean` へ広がり、利用側の `definePreview({ ...basePreview })` で型エラーになります。
- `a11y.test` は既定で `"error"` にする
  - `@storybook/addon-a11y` と `@storybook/addon-vitest` の連携により、個別のテストコードを書かずに全 story で `axe-core` の違反を自動検知します。
  - 例外的に許容したい story だけ `parameters: { a11y: { test: "todo" } }` で個別に上書きします。
- `@vitest/browser-playwright` は同梱せず利用側の `peerDependencies` に置く
  - `@vitest/browser-playwright` は `vitest` のパッチバージョンまで厳密一致を要求するため、利用側で `vitest` と組にして管理します。
  - `storybookProject({ provider: playwright })` のように利用側から関数を渡すことで、viewport `1920x1200` の設定だけを共通化しています。
- `storybookProject` で `test.api.allowWrite: true` を明示する
  - `@storybook/addon-vitest` 11.1 以降は既定で `allowWrite` を `false` に上書きするため、明示しないと Vitest 5 の `toMatchScreenshot` で基準画像を保存できません。
- 基準画像の保存先ディレクトリ名は `-screenshots/` にする
  - 先頭に `-` を付けることで、`src/routes/` 配下に story を置いても TanStack Router のルート認識から自動除外されます。

## 同梱する reusable workflow

VRT と Cloudflare Workers への Storybook 配信ワークフローも `.github/workflows/` に同梱しています。

| ワークフロー | 役割 | 主な前提 |
| --- | --- | --- |
| [storybook-test.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-test.yaml) | 同一リポジトリの PR では `--update` で全 story の検証・画像更新と GitHub App による自動 commit・push、fork PR や `push` / `workflow_dispatch` では差分検知のみ実行 | `OP_SERVICE_ACCOUNT_TOKEN`（`op://nozomiishii-ci/github/APP_ID`・`APP_PRIVATE_KEY`）、`mise.toml`（`node`・`pnpm`・`gh`）、`pnpm test --project storybook` |
| [storybook-preview.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-preview.yaml) | `pull_request` ごとの Storybook ビルド・Cloudflare Workers preview 配信・Access 保護検証・PR への URL コメント | `OP_SERVICE_ACCOUNT_TOKEN`、`mise.toml`（`node`・`pnpm`・`op`・`jq`・`gh`）、`pnpm storybook:build`、`cf`、`.env.deploy`、`.storybook/cloudflare.config.ts` |
| [storybook-deploy.yaml](https://github.com/nozomiishii/config/blob/main/.github/workflows/storybook-deploy.yaml) | `main` マージ時の Storybook ビルド・Cloudflare Workers 本番配信・Access 保護検証 | `OP_SERVICE_ACCOUNT_TOKEN`、`mise.toml`（`node`・`pnpm`・`op`）、`pnpm storybook:build`、`cf`、`.env.deploy`、`.storybook/cloudflare.config.ts`、`verify-url` |

- `storybook-test.yaml` の VRT 処理と複数箇所で共用する Access 検証（`cloudflare-access-verify`）は `.github/actions/` 配下の Composite Action へ切り出し、`uses: $/.github/actions/...`（self-repository syntax）で参照しています。`storybook-preview.yaml`・`storybook-deploy.yaml` のデプロイ手順は各ワークフローへ直書きしています。
- 既定の `runs-on` は `ubuntu-latest` とし、private リポジトリでは `with: { runs-on: self-hosted }` を渡します。

## 見直しのタイミング

- 各リポジトリでの運用が安定したら、`.github/workflows/storybook-{test,preview,deploy}.yaml` と対応する `.github/actions/` を [nozomiishii/workflows](https://github.com/nozomiishii/workflows) へ切り出し、リリース周期を `@nozomiishii/config` から分離します。
- Storybook 系の依存増加が非 Web リポジトリで問題になったときは、別パッケージへの分割を検討します（[パッケージ設計](/ja/docs/package-design)）。
