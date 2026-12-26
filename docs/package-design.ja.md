---
title: "パッケージ設計"
description: "8 ツールの共有設定を 1 パッケージにまとめた理由、peerDependenciesMeta、src/ と dist/ の分離方針をまとめています。"
tags:
  - architecture
  - package
aliases:
  - パッケージ設計
  - 単一パッケージ構成
  - peerDependenciesMeta
  - tsdown
---

8 ツール（commitlint・ESLint・lefthook・oxfmt・remark・Storybook・TSConfig・Vitest）の共有設定を、1 つの npm パッケージ `@nozomiishii/config` にまとめて配っています。必要な設定だけを subpath で読み込める形です。

```text
リポジトリ全体
├─ src/                          ← 配布する設定の元ファイル
│   ├─ commitlint/  ─┐
│   ├─ eslint/       │
│   ├─ oxfmt/        │ tsdown (entry) → JS と型定義 (.d.ts) にビルド
│   ├─ remark/       │
│   ├─ storybook/    │
│   ├─ vitest/      ─┘
│   ├─ lefthook/    ─┐ tsdown (copy)  → YAML / JSON をそのままコピー
│   └─ tsconfig/    ─┘
├─ dist/                         ← npm 公開対象（ビルド済み設定）
├─ skills/                       ← npm 公開対象（AI エージェント向け導入スキル）
├─ docs/                         ← ドキュメント本体（Markdown のみ、npm には含めない）
├─ apps/docs/                    ← ドキュメントサイト（Fumadocs + TanStack Start、npm には含めない）
├─ .github/workflows/            ← 開発用 CI および VRT・Storybook 配信用の reusable workflow（npm には含めない）
└─ ルートの設定ファイル           ← このリポジトリの開発専用（npm には含めない）
```

## 設計のポイント

- 1 パッケージにまとめる
  - ツールごとにパッケージを分けると、CI・リリース・Renovate PR がツール数だけ増えます。1 パッケージにまとめれば更新と管理が 1 回で済みます。
- 実行用 CLI（`bin`）は同梱しない
  - 各設定はベース設定や設定生成ヘルパーだけを提供し、実行本体は利用側が導入します（`@commitlint/cli`・`eslint`・`oxfmt`・`remark-cli`・`storybook`・`typescript`・`vitest`・`@vitest/browser-playwright`・`playwright` は `devDependencies`、`lefthook` は `mise.toml` の `[tools]` または `devDependencies`）。
  - パッケージ側では `peerDependencies` と `peerDependenciesMeta`（`optional: true`）で宣言しているため、使わないツールを入れなくても警告が出ず、入れたツールだけバージョン整合性のチェックが効きます。
- 配布物は `dist/` と `skills/` だけに絞る
  - `package.json` の `"files": ["dist", "skills"]` で、npm に入るファイルをビルド済み設定（`dist/`）と Agent Skill（`skills/`）に限定しています。
  - `.ts` は利用側がそのまま `import` できるよう `tsdown` で `.js` + `.d.ts` に変換し、変換不要な `.yaml` / `.json` はそのまま `dist/` へコピーします。
- 初期導入は専用 CLI を作らず [導入スキル（nozomiishii-config-setup）](https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md) に任せる
  - テンプレート生成 CLI を持たずに保守コストを抑え、利用側リポジトリの構成に合わせて AI が設定ファイルを置ける形にしています。

## 見送った案

| 案 | 見送った理由 |
| --- | --- |
| ツールごとに別 npm パッケージへ分ける | ワークフロー・設定ファイル・リリース・Renovate の更新が 8 倍になり、個人運用の手間が大きい |
| CLI 本体を同梱してラッパー `bin` を配る | 利用側の CLI バージョンや設定探索が隠れてしまい、他ツールや共通 CI と組み合わせにくい |
| `peerDependenciesMeta` を使わず全 CLI を必須にする | たとえば TSConfig と oxfmt だけ使いたいリポジトリで、不要な警告や自動インストールが起きる |

## 注意点

- ESLint プラグイン群や Storybook 共通アドオン群（`@storybook/addon-docs` 経由の `react` / `react-dom` を含む）が `dependencies` に入るため、TSConfig や oxfmt だけ使うリポジトリでも依存の数は増えます（pnpm のストア共有があるためローカルの負荷は小さいです）。
- Storybook / Vitest の設定を使うリポジトリでは、同梱アドオン内部の bare specifier 解決のため `pnpm-workspace.yaml` に `publicHoistPattern: ["*storybook*"]` を設定します。
- `lefthook` の YAML は `node_modules/@nozomiishii/config/dist/lefthook/...` をパス直指定で読み込むため、`dist/lefthook/` 配下の配置変更は破壊的変更になります。

## 見直しのタイミング

Oxlint 移行で ESLint プラグイン群が不要になったとき、または JS / TS を使わないリポジトリ向けに軽量な設定だけ切り出したくなったときに、パッケージ分割を再検討します。
