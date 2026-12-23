---
tags:
  - setup
  - ai
aliases:
  - AIでの導入手順
  - 導入手順
  - セットアップ
---

# AI での導入手順

新しいリポジトリや既存リポジトリへ `@nozomiishii/config` を導入するときに、AI エージェントが実行する共通手順です。対象リポジトリの既存構成（フレームワーク・パッケージマネージャ・既存設定ファイルの有無）を確認したうえで進めます。

## 必要なツールと peer 依存を選ぶ

`@nozomiishii/config` に加えて、このリポジトリで使うツールの CLI だけを `devDependencies` へ追加します。不要なツールは入れません。

| 導入する設定 | 追加する peer 依存 | 対象になるリポジトリ |
| --- | --- | --- |
| commitlint | `@commitlint/cli` | コミットメッセージを検証するリポジトリ |
| ESLint | `eslint`、`typescript` | JS / TS コードがあるリポジトリ |
| lefthook | `lefthook` | Git hook を使うリポジトリ |
| oxfmt | `oxfmt` | フォーマットを行うリポジトリ |
| remark | `remark-cli` | Markdown を検証するリポジトリ |
| TSConfig | `typescript` | TypeScript を使うリポジトリ |

```bash
# 例: 全ツールを導入する場合
pnpm add -D @nozomiishii/config @commitlint/cli eslint lefthook oxfmt remark-cli typescript
```

## 設定ファイルを配置する

導入したツールに対応するファイルだけをリポジトリルートへ配置します。

- `commitlint.config.ts`

```ts
export default { extends: ["@nozomiishii/config/commitlint"] };
```

- `eslint.config.ts`（プロジェクトに合うプリセットを `nextjs`・`tanstackStart`・`node` から選ぶ）

```ts
import { defineConfig, node } from "@nozomiishii/config/eslint";

export default defineConfig([...node({ typescript: { tsconfigRootDir: import.meta.dirname } })]);
```

- `lefthook.yaml`（`recommended.yaml` を使う場合、`@commitlint/cli` と `remark-cli` も導入する。`format` / `lint` ジョブは `oxfmt` / `eslint` を導入した場合だけ追加する。一部フラグメントだけ使う場合は [設定のルールとフラグメント](lefthook/設定のルールとフラグメント.md) を参照）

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

- `oxfmt.config.ts`

```ts
export { default } from "@nozomiishii/config/oxfmt";
```

- `.remarkrc.js`（`package.json` に `"type": "module"` が必要。`remark-cli` は `.remarkrc.ts` を自動検出しない）

```js
export { default } from "@nozomiishii/config/remark";
```

- `tsconfig.json`（プロジェクトに合うバリアントを `@nozomiishii/config/tsconfig`・`/lib`・`/nextjs`・`/tanstack-start`・`/tsc` から選ぶ）

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "@nozomiishii/config/tsconfig",
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## `package.json` の `scripts` を揃える

導入したツールに合わせて、必要なスクリプトを追加します。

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

## 動作確認を行う

- `lefthook` を導入した場合は `pnpm exec lefthook install` を実行する。
- 導入したツールの検査コマンド（`pnpm format`・`pnpm lint`・`pnpm lint:md`・`pnpm tsc`・`pnpm exec commitlint --last`）を実行し、すべて成功することを確認する。
