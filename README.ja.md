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
  <a target="_blank" href="https://open.vscode.dev/nozomiishii/configs">
    <img alt="Open in VSCode" src="https://img.shields.io/static/v1?logo=visualstudiocode&label=&message=Open%20in%20VSCode&labelColor=2c2c32&color=007acc&logoColor=007acc">
  </a>
  <a target="_blank" href="https://twitter.com/nozomiishii_dev">
    <img alt="twitter" src="https://img.shields.io/twitter/follow/nozomiishii_dev?style=social&label=Follow">
  </a>
</div>
<br>

commitlint・ESLint・lefthook・oxfmt・remark・TypeScript の共有設定を 1 つのパッケージにまとめた設定集。

## 含まれる設定

| ツール | 参照先 | 必要な peer 依存 | 補足 |
| --- | --- | --- | --- |
| [commitlint](https://commitlint.js.org) | `@nozomiishii/config/commitlint` | `@commitlint/cli` | [ルール一覧](docs/commitlintのルール.md) |
| [ESLint](https://eslint.org/) | `@nozomiishii/config/eslint` | `eslint`・`typescript` | [Config Inspector](https://nozomiishii.github.io/configs/eslint/) / [トラブルシューティング](docs/eslint-トラブルシューティング.md) |
| [lefthook](https://github.com/evilmartians/lefthook) | `node_modules/@nozomiishii/config/dist/lefthook/recommended.yaml` | `lefthook` | [設定ルール](docs/lefthookの設定ルール.md) |
| [oxfmt](https://oxc.rs/docs/guide/usage/formatter) | `@nozomiishii/config/oxfmt` | `oxfmt` | フォーマッタ設定 |
| [remark](https://remark.js.org) | `@nozomiishii/config/remark` | `remark-cli` | [ルール一覧](docs/remark-rules.md) |
| [TSConfig](https://www.typescriptlang.org/tsconfig) | `@nozomiishii/config/tsconfig` | `typescript` | [プリセット選定理由](docs/tsconfigのプリセット選定理由.md) |

## AI で導入する

リポジトリの構成に合わせて必要なツールと設定ファイルだけを導入できる Agent Skill（[skills/nozomiishii-config-setup/SKILL.md](skills/nozomiishii-config-setup/SKILL.md)）を同梱しています。

```bash
# グローバルへ登録してどのリポジトリでも使う
npx skills add nozomiishii/configs --skill nozomiishii-config-setup -g

# スキルを登録せず 1 回だけ実行する（利用するエージェント名を指定）
npx skills use nozomiishii/configs@nozomiishii-config-setup --agent claude-code
```

または下のプロンプトをそのまま AI エージェントへ渡します：

```text
このリポジトリに @nozomiishii/config を導入してください。
https://github.com/nozomiishii/configs/blob/main/skills/nozomiishii-config-setup/SKILL.md の手順に従って、このリポジトリの構成に合うツールと設定ファイルを選び、インストール・設定ファイル配置・package.json scripts 追加・動作確認まで行ってください。
```

## インストール

`@nozomiishii/config` に加えて、そのリポジトリで使うツールの CLI だけをインストールします（全 peer 依存は `optional: true` のため、使わないツールを入れなくても警告は出ません）。

```bash
# 例: 全ツールを使う場合
pnpm add -D @nozomiishii/config @commitlint/cli eslint lefthook oxfmt remark-cli typescript
```

各ツールの設定ファイル例と `package.json` の scripts 例は [skills/nozomiishii-config-setup/SKILL.md](skills/nozomiishii-config-setup/SKILL.md) にまとめています。

## ドキュメント

パッケージ設計・リリース運用・各ツールのルール設計は [docs/README.md](docs/README.md) にまとめています。

## ライセンス

MIT
