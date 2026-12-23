---
name: nozomiishii-config-setup
description: >-
  リポジトリへ @nozomiishii/config（commitlint・ESLint・lefthook・oxfmt・remark・TSConfig）を導入・初期設定するときに使う。対象リポジトリの構成確認、必要な peer 依存のインストール、設定ファイル配置、package.json scripts 追加、動作確認までを行う。
---

# nozomiishii-config-setup

対象リポジトリに `@nozomiishii/config` を導入し、構成に合うツールだけが正しく動く状態にする。

## 進める前のルール

- 先に対象リポジトリのフレームワーク・パッケージマネージャ・既存設定ファイルの有無を確認する。
- このリポジトリで実際に使うツールの CLI だけを `devDependencies` へ追加し、不要なツールは入れない。
- 既存の設定ファイルがある場合は、プロジェクト固有のルールや除外設定を消さないよう差分を確認してから置き換える。

## 使うツールと CLI を選ぶ

`@nozomiishii/config` に加えて、使う設定に対応する peer 依存だけを `devDependencies` へ追加する。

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

## 設定ファイルを配置する

導入したツールに対応するファイルだけをリポジトリルートへ置く。

### `commitlint.config.ts`

```ts
export default { extends: ["@nozomiishii/config/commitlint"] };
```

### `eslint.config.ts`

プロジェクトに合うプリセットを `nextjs`・`tanstackStart`・`node` から選び、`tsconfigRootDir` に `import.meta.dirname` を渡す。

```ts
import { defineConfig, node } from "@nozomiishii/config/eslint";

export default defineConfig([...node({ typescript: { tsconfigRootDir: import.meta.dirname } })]);
```

### `lefthook.yaml`

`recommended.yaml` は `commitlint` と `remark` を動かすため、`@commitlint/cli` と `remark-cli` も一緒に導入する。`format` / `lint` ジョブは `oxfmt` / `eslint` を入れた場合だけ書く。一部のフックだけ使いたいときは `node_modules/@nozomiishii/config/dist/lefthook/hooks/` 配下（`commit-msg/commitlint.yaml`・`post-merge/update-node-modules.yaml`・`pre-commit/remark.yaml`・`pre-commit/yaml.yaml`）を個別に指定する（`recommended.yaml` との併用は不可。詳細は [lefthook の設定ルール](https://github.com/nozomiishii/configs/blob/main/docs/lefthook%E3%81%AE%E8%A8%AD%E5%AE%9A%E3%83%AB%E3%83%BC%E3%83%AB.md)）。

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

設定を上書きする場合は `defineConfig` で展開する：

```ts
import config from "@nozomiishii/config/oxfmt";
import { defineConfig } from "oxfmt";

export default defineConfig({
  ...config,
});
```

### `.remarkrc.js`

`package.json` に `"type": "module"` が必要（`remark-cli` は `.remarkrc.ts` を自動認識しない）。

```js
export { default } from "@nozomiishii/config/remark";
```

### `tsconfig.json`

プロジェクト構成に合うバリアントを選ぶ（詳細は [TSConfig のプリセット選定理由](https://github.com/nozomiishii/configs/blob/main/docs/tsconfig%E3%81%AE%E3%83%97%E3%83%AA%E3%82%BB%E3%83%83%E3%83%88%E9%81%B8%E5%AE%9A%E7%90%86%E7%94%B1.md)）。

- `@nozomiishii/config/tsconfig`（バンドラ前提・型チェック専用）
- `@nozomiishii/config/tsconfig/tsc`（`tsc` で JS 出力）
- `@nozomiishii/config/tsconfig/lib`（`.d.ts` 配布ライブラリ）
- `@nozomiishii/config/tsconfig/nextjs`（Next.js アプリ）
- `@nozomiishii/config/tsconfig/tanstack-start`（TanStack Start / Vite アプリ）

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "@nozomiishii/config/tsconfig",
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## `package.json` にスクリプトを足す

導入したツールに対応するコマンドだけを `scripts` へ追加する。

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

## 完了条件

- `lefthook` を導入した場合は `pnpm exec lefthook install` が成功している。
- 導入したツールの検査コマンド（`pnpm format`・`pnpm lint`・`pnpm lint:md`・`pnpm tsc`・`pnpm exec commitlint --last`）がすべてエラーなく通っている。
