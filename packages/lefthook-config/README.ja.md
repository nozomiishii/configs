# @nozomiishii/lefthook-config

[English](./README.md) | 日本語

共通の [lefthook](https://github.com/evilmartians/lefthook) 設定。

このパッケージはプリセット + フラグメント構成を採用しています: 薄いプリセット（`recommended.yaml`）が再利用可能なフラグメント（`hooks/<hook>/<job>.yaml`）を `extends` で取り込む形です。利用側はプリセット全体を取り込むことも、個別のフラグメントだけを cherry-pick することもできます。

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/US7vLRTU5sAPcQcEHx/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via Danielle Chenette on GIPHY</small>
</div>
<br>

## インストール

```sh
pnpm add -D lefthook @nozomiishii/lefthook-config
```

各フックは利用側の `node_modules/.bin` にある CLI（`@commitlint/cli` や `remark-cli` など）を直接呼び出します。使用するフックに対応する CLI パッケージを `devDependencies` に追加してください。

## プリセット全体を使う

`recommended.yaml` は `commitlint` と `remark` を実行するため、`devDependencies` に `@commitlint/cli`（`commitlint.config.*` と併用）と `remark-cli`（`.remarkrc.*` と併用）を追加してください。

`lefthook.yaml`:

```yaml
extends:
  - node_modules/@nozomiishii/lefthook-config/recommended.yaml
```

その後:

```sh
pnpx lefthook install
```

## フラグメントを cherry-pick する

`lefthook.yaml`:

```yaml
extends:
  - node_modules/@nozomiishii/lefthook-config/hooks/commit-msg/commitlint.yaml
  - node_modules/@nozomiishii/lefthook-config/hooks/post-merge/update-node-modules.yaml
```

## 利用可能なフラグメント

- `hooks/commit-msg/commitlint.yaml`: `commitlint`（利用側の `devDependencies` にある `@commitlint/cli` と `commitlint.config.*`）を実行
- `hooks/post-merge/update-node-modules.yaml`: pnpm > bun > npm > yarn
- `hooks/pre-commit/remark.yaml`: ステージした `.md` ファイルに `remark`（利用側の `devDependencies` にある `remark-cli` と `.remarkrc.*`）を実行
- `hooks/pre-commit/yaml.yaml`: ステージしたファイルが `.yml` 拡張子だった場合にコミットを失敗させる（`.yaml` を強制）

## 設定を書く際のルール（重要）

このルール群は [evilmartians/lefthook#1258](https://github.com/evilmartians/lefthook/issues/1258) など、モノレポでの落とし穴があるために存在します。崩さないでください。

### Rule 1: extends のパスは `node_modules/<pkg>/...` から始める

Lefthook は再帰的な `extends` の途中で `root` を切り替えません。フラグメント内のファイル相対パスは利用側の git ルートから解決されようとし、黙って無視されます。

- ❌ `extends: - ./hooks/commit-msg/commitlint.yaml`
- ❌ `extends: - ../_shared/common.yaml`
- ✅ `extends: - node_modules/@nozomiishii/lefthook-config/hooks/commit-msg/commitlint.yaml`

### Rule 2: プリセットと、プリセットが既に extend しているフラグメントを同時に extend しない

Lefthook は `possible recursion in extends: path X is specified multiple times` というエラーで落ちます。

```yaml
# bad — プリセットが既に commitlint.yaml を取り込んでいるので、再度列挙すると recursion 扱いになる
extends:
  - node_modules/@nozomiishii/lefthook-config/recommended.yaml
  - node_modules/@nozomiishii/lefthook-config/hooks/commit-msg/commitlint.yaml
```

プリセットを使うか、フラグメントを cherry-pick するかのどちらか一方を選び、両方は指定しないこと。
