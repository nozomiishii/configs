# @nozomiishii/config

[English](./README.md) | 日本語

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/3o7bujyYv1d9ZVD3z2/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via Adult Swim Games on GIPHY</small>
</div>
<br>

<!-- shields -->
<div align="center">
  <a target="_blank" href="https://badge.fury.io/js/@nozomiishii%2Fconfig">
    <img alt="npm version" src="https://badge.fury.io/js/@nozomiishii%2Fconfig.svg">
  </a>
  <a target="_blank" href="https://open.vscode.dev/nozomiishii/config">
    <img alt="Open in VSCode" src="https://img.shields.io/static/v1?logo=visualstudiocode&label=&message=Open%20in%20VSCode&labelColor=2c2c32&color=007acc&logoColor=007acc">
  </a>
  <a target="_blank" href="https://twitter.com/nozomiishii_dev">
    <img alt="twitter" src="https://img.shields.io/twitter/follow/nozomiishii_dev?style=social&label=Follow">
  </a>
</div>
<br>

commitlint・ESLint・lefthook・oxfmt・remark・Storybook・TypeScript・Vitest の共有設定を 1 つのパッケージにまとめた設定集。

## 含まれる設定

| ツール | 参照先 | 必要な peer 依存 | 補足 |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [ルール一覧](docs/commitlint.ja.md) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`・`typescript` | [Config Inspector](https://nozomiishii.github.io/config/eslint/) / [トラブルシューティング](docs/eslint/troubleshooting.ja.md) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | なし（`mise` 等で導入） | [設定ルール](docs/lefthook.ja.md) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | [フォーマッタ設定](docs/oxfmt.ja.md) |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [ルール一覧](docs/remark.ja.md) |
| [Storybook](https://storybook.js.org) | `@nozomiishii/config/storybook/{main,preview,manager,vitest.setup}` | `storybook` | [Storybook・Vitest](docs/storybook.ja.md) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [プリセット選定理由](docs/tsconfig.ja.md) |
| [Vitest](https://vitest.dev) | `@nozomiishii/config/vitest` | `vitest`・`@vitest/browser-playwright`・`playwright` | [Storybook・Vitest](docs/storybook.ja.md) |

## 再利用ワークフロー

Storybook の VRT と Cloudflare Workers 配信用の GitHub Actions reusable workflow も同梱しています（安定後に [nozomiishii/workflows](https://github.com/nozomiishii/workflows) へ切り出し予定）。

| ワークフロー | 用途 |
| --- | --- |
| [.github/workflows/storybook-test.yaml](.github/workflows/storybook-test.yaml) | Vitest による全 story の VRT・A11y 検証と基準画像の自動 commit・push |
| [.github/workflows/storybook-preview.yaml](.github/workflows/storybook-preview.yaml) | PR ごとの Storybook Preview 配信・Cloudflare Access 検証・PR コメント |
| [.github/workflows/storybook-deploy.yaml](.github/workflows/storybook-deploy.yaml) | `main` マージ時の Storybook 本番配信・Cloudflare Access 検証 |

## AI で導入する

リポジトリの構成に合わせて必要なツールと設定ファイルだけを導入できる Agent Skill（[skills/nozomiishii-config-setup/SKILL.md](skills/nozomiishii-config-setup/SKILL.md)）を同梱しています。

AI コーディングアプリのチャット欄へ下のプロンプトを貼ると、そのまま導入まで実行できます：

```text
このリポジトリに @nozomiishii/config を導入してください。
https://github.com/nozomiishii/config/blob/main/skills/nozomiishii-config-setup/SKILL.md の手順に従って、このリポジトリの構成に合うツールと設定ファイルを選び、インストール・設定ファイル配置・package.json scripts 追加・動作確認まで行ってください。
```

複数のリポジトリで繰り返し使う場合は、グローバルへスキル登録しておくと `/nozomiishii-config-setup` などで呼べます：

```bash
npx skills add nozomiishii/config --skill nozomiishii-config-setup -g
```

## ドキュメント

パッケージ設計・リリース運用・各ツールのルール設計は [docs/index.ja.md](docs/index.ja.md) にまとめています（英語: [docs/index.en.md](docs/index.en.md)）。

## ライセンス

MIT
