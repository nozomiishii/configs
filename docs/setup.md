---
tags:
  - setup
  - ai
aliases:
  - setup
  - AIでの導入手順
  - 導入手順
---

# AI での導入手順

利用側リポジトリへ `@nozomiishii/config` を導入するときに、AI エージェントが実行する共通手順です。先に対象リポジトリのフレームワーク・パッケージマネージャ・既存設定を確認してから進めます。

## 使うツールと CLI を選ぶ

`@nozomiishii/config` に加えて、対象リポジトリで実際に使うツールの CLI だけを `devDependencies` に入れます。使わないツールは入れません。

| 設定 | 追加する CLI（`devDependencies`） | 導入する目安 |
| --- | --- | --- |
| commitlint | `@commitlint/cli` | コミットメッセージを検査したい |
| ESLint | `eslint`、`typescript` | JS / TS のコードがある |
| lefthook | `lefthook` | Git hook を自動で動かしたい |
| oxfmt | `oxfmt` | コードや設定ファイルを整形したい |
| remark | `remark-cli` | Markdown の書式を検査したい |
| TSConfig | `typescript` | TypeScript を使っている |

```bash
# 例: 全ツールを入れる場合
pnpm add -D @nozomiishii/config @commitlint/cli eslint lefthook oxfmt remark-cli typescript
```

## 設定ファイルを置く

入れたツールに対応するファイルだけをリポジトリルートに置きます。

### `commitlint.config.ts`

```ts
export default { extends: ["@nozomiishii/config/commitlint"] };
```

### `eslint.config.ts`

プロジェクトに合うプリセットを `nextjs`・`tanstackStart`・`node` から選び、`tsconfigRootDir` に `import.meta.dirname` を渡します。

```ts
import { defineConfig, node } from "@nozomiishii/config/eslint";

export default defineConfig([...node({ typescript: { tsconfigRootDir: import.meta.dirname } })]);
```

### `lefthook.yaml`

`recommended.yaml` は `commitlint` と `remark` を動かすため、`@commitlint/cli` と `remark-cli` も一緒に導入します。`format` / `lint` ジョブは `oxfmt` / `eslint` を入れた場合だけ書きます。一部のフックだけ使いたいときは [lefthook の設定ルール](lefthookの設定ルール.md) を参照します。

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

### `oxfmt.config.ts`

```ts
export { default } from "@nozomiishii/config/oxfmt";
```

### `.remarkrc.js`

`package.json` に `"type": "module"` が必要です（`remark-cli` は `.remarkrc.ts` を自動認識しません）。

```js
export { default } from "@nozomiishii/config/remark";
```

### `tsconfig.json`

[TSConfig のプリセット選定理由](tsconfigのプリセット選定理由.md) から合うバリアント（`@nozomiishii/config/tsconfig`・`/lib`・`/nextjs`・`/tanstack-start`・`/tsc`）を選びます。

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "@nozomiishii/config/tsconfig",
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## `package.json` にスクリプトを足す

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
    "prepare": "lefthook install",
    "remark": "remark --silently-ignore --no-stdout --quiet",
    "tsc": "tsc"
  }
}
```

## 動作確認する

- `lefthook` を入れた場合は `pnpm exec lefthook install` を実行します。
- 入れたツールのコマンド（`pnpm format`・`pnpm lint`・`pnpm lint:md`・`pnpm tsc`・`pnpm exec commitlint --last`）を実行し、すべて通ることを確認します。
