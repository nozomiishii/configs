# Repository Guidelines

単一パッケージ `@nozomiishii/config` のリポジトリ。公開ソースは `src/`、ビルド成果物は `dist/` に分離している。

## セットアップ

```sh
mise run setup
```

## ドキュメントの入口

全体マップは [docs/index.ja.md](docs/index.ja.md) にある。

- [パッケージ設計](docs/guides/package-design.ja.md): 単一パッケージ構成・subpath・`src/` と `dist/` の分離
- [リリース運用](docs/guides/release-operations.ja.md): Release Please 設定と npm OIDC 公開
- [導入スキル（nozomiishii-config-setup）](skills/nozomiishii-config-setup/SKILL.md): 利用側リポジトリへの導入手順（Agent Skill）

## ESLint 設定のルール方針

- 各 rule ファイルのコメントには概要を掴める短い 1 文だけ書き、詳細は公式ドキュメントへの `@see` リンクに委ねる。
- Auto Fix できる rule は `warn`、Auto Fix できない rule は `error` を基本にする。
- `src/eslint/rules/vitest.ts` は `configs.all` から不要ルールを実体験ベースで off にし、将来 `recommended` へ切り替える予定（追跡: [#2358](https://github.com/nozomiishii/config/issues/2358)）。
