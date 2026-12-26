---
title: "はじめに"
description: "利用側リポジトリへ @nozomiishii/config を導入する手順、必要な peer 依存、Agent Skill の使い方をまとめています。"
tags:
  - getting-started
  - setup
aliases:
  - はじめに
  - 導入手順
  - getting-started
---

## 使うツールと CLI を選ぶ

`@nozomiishii/config` に加えて、使う設定に対応する CLI だけを導入します（`lefthook` は `mise.toml` の `[tools]`、それ以外は `devDependencies`）。不要な CLI を入れる必要はありません。

| 設定 | 追加する CLI | 導入する目安 |
| --- | --- | --- |
| commitlint | `@commitlint/cli`（`devDependencies`） | コミットメッセージを検査したい |
| ESLint | `eslint`・`typescript`（`devDependencies`） | JS / TS のコードがある |
| lefthook | `lefthook`（`mise.toml` の `[tools]`） | Git hook を自動で動かしたい |
| oxfmt | `oxfmt`（`devDependencies`） | コードや設定ファイルを整形したい |
| remark | `remark-cli`（`devDependencies`） | Markdown の書式を検査したい |
| Storybook | `storybook`・フレームワーク（例: `@storybook/tanstack-react`）（`devDependencies`） | UI カタログ・Storybook を使いたい |
| TSConfig | `typescript`（`devDependencies`） | TypeScript を使っている |
| Vitest（Storybook VRT） | `vitest`・`@vitest/browser-playwright`・`playwright`（`devDependencies`） | Storybook の VRT・A11y 自動テストを回したい |

```bash
# 例: 全ツールを入れる場合
pnpm add -D @nozomiishii/config @commitlint/cli eslint oxfmt remark-cli storybook @storybook/tanstack-react typescript vitest @vitest/browser-playwright playwright
mise use lefthook
```

## AI エージェントで導入する

リポジトリの構成に合わせて必要なツールと設定ファイルだけを導入できる Agent Skill（[skills/nozomiishii-config-setup/SKILL.md](https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md)）を同梱しています。

AI コーディングアプリのチャット欄へ下のプロンプトを貼ると、そのまま導入まで実行できます。

```text
このリポジトリに @nozomiishii/config を導入してください。
https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md の手順に従って、このリポジトリの構成に合うツールと設定ファイルを選び、インストール・設定ファイル配置・package.json scripts 追加・動作確認まで行ってください。
```

複数のリポジトリで繰り返し使う場合は、グローバルへスキル登録しておくと `/nozomiishii-config-setup` などで呼べます。

```bash
npx skills add nozomiishii/config --skill nozomiishii-config-setup -g
```

## `package.json` の推奨スクリプト

導入したツールに対応するコマンドだけを `scripts` へ追加します。

```json
{
  "scripts": {
    "eslint": "eslint --max-warnings=0",
    "format": "pnpm oxfmt --check .",
    "format:fix": "pnpm oxfmt .",
    "lint": "pnpm eslint .",
    "lint:fix": "pnpm eslint . --fix",
    "lint:md": "pnpm remark .",
    "oxfmt": "oxfmt",
    "remark": "remark --silently-ignore --no-stdout --quiet --ignore-path .gitignore --ignore-pattern .git",
    "storybook:build": "storybook build",
    "storybook:dev": "storybook dev",
    "test": "vitest",
    "tsc": "tsc"
  }
}
```

`.remarkignore` を使う場合やルートに `.gitignore` が無い場合は `--ignore-path .gitignore` を外します。`.remarkignore` を使うときは、除外したい `.gitignore` のパターンも `.remarkignore` へ移します。詳細は [remark](/ja/docs/remark) を参照してください。

## `mise.toml` にセットアップタスクを足す

`lefthook` を導入した場合は、`mise.toml` の `[tasks.setup]` に `lefthook install` を含めます。

```toml
[tasks.setup]
description = "Install tools, dependencies, and git hooks"
run = '''
mise install
pnpm install
lefthook install
'''
```

## 完了の目安

- `lefthook` を導入した場合は `mise run setup`（`lefthook install`）が成功している。
- 導入したツールの検査コマンド（`pnpm format`・`pnpm lint`・`pnpm lint:md`・`pnpm tsc`・`pnpm exec commitlint --last`）がすべてエラーなく通っている。
- Storybook / Vitest を導入した場合は `pnpm storybook:build` と `pnpm test --project storybook` が成功している。

## 関連ドキュメント

- [パッケージ設計](/ja/docs/package-design)
- [ESLint](/ja/docs/eslint)
- [Storybook・Vitest](/ja/docs/storybook)
- [TSConfig](/ja/docs/tsconfig)
