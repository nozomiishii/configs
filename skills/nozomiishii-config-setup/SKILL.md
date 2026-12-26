---
name: nozomiishii-config-setup
description: >-
  リポジトリへ @nozomiishii/config（commitlint・ESLint・lefthook・oxfmt・remark・Storybook・TSConfig・Vitest）を導入・初期設定するときに使う。対象リポジトリの構成確認、必要な peer 依存のインストール、設定ファイル配置、package.json scripts 追加、動作確認までを行う。
---

# nozomiishii-config-setup

対象リポジトリに `@nozomiishii/config` を導入し、構成に合うツールだけが正しく動く状態にする。

## 進める前のルール

- 先に対象リポジトリのフレームワーク・パッケージマネージャ・既存設定ファイルの有無を確認する。
- このリポジトリで実際に使うツールの CLI だけを導入し（JS/TS ツールは `devDependencies`、`lefthook` は `mise.toml` の `[tools]`）、不要なツールは入れない。
- 既存の設定ファイルがある場合は、プロジェクト固有のルールや除外設定を消さないよう差分を確認してから置き換える。

## 使うツールと CLI を選ぶ

`@nozomiishii/config` に加えて、使う設定に対応する CLI だけを導入する（`lefthook` は `mise.toml` の `[tools]`、それ以外は `devDependencies`）。

| 設定 | 追加する CLI | 導入する目安 |
| --- | --- | --- |
| commitlint | `@commitlint/cli`（`devDependencies`） | コミットメッセージを検査したい |
| ESLint | `eslint`、`typescript`（`devDependencies`） | JS / TS のコードがある |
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

`recommended.yaml` は `commitlint` と `remark` を動かすため、`@commitlint/cli` と `remark-cli` も一緒に導入する。`format` / `lint` ジョブは `oxfmt` / `eslint` を入れた場合だけ書く。一部のフックだけ使いたいときは `node_modules/@nozomiishii/config/dist/lefthook/hooks/` 配下（`commit-msg/commitlint.yaml`・`post-merge/update-node-modules.yaml`・`pre-commit/remark.yaml`・`pre-commit/yaml.yaml`）を個別に指定する（`recommended.yaml` との併用は不可。詳細は [lefthook の設定ルール](https://github.com/nozomiishii/config/blob/main/docs/lefthook%E3%81%AE%E8%A8%AD%E5%AE%9A%E3%83%AB%E3%83%BC%E3%83%AB.md)）。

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

プロジェクト構成に合うバリアントを選ぶ（詳細は [TSConfig のプリセット選定理由](https://github.com/nozomiishii/config/blob/main/docs/tsconfig%E3%81%AE%E3%83%97%E3%83%AA%E3%82%BB%E3%83%83%E3%83%88%E9%81%B8%E5%AE%9A%E7%90%86%E7%94%B1.md)）。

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

### `.storybook/main.ts`・`.storybook/preview.tsx`・`.storybook/manager.ts`

公式の `defineMain`・`definePreview`・`addons.setConfig` を使い、ベース設定を展開してプロジェクト固有の設定だけを足す（詳細は [Storybook と VRT の設定](https://github.com/nozomiishii/config/blob/main/docs/storybook%E3%81%A8VRT%E3%81%AE%E8%A8%AD%E5%AE%9A.md)）。

- 同梱アドオン内部の bare specifier 解決のため、利用側の `pnpm-workspace.yaml` に `publicHoistPattern: ["*storybook*"]` を追加する。
- `basePreview.parameters` を上書きするときは `parameters: { ...basePreview.parameters, ... }` と展開し、`a11y.test: "error"` などが消えないようにする。

```ts
// .storybook/main.ts
import { baseMain } from "@nozomiishii/config/storybook/main";
import { defineMain } from "@storybook/tanstack-react/node";

export default defineMain({
  ...baseMain,
  framework: "@storybook/tanstack-react",
  staticDirs: ["../public"],
});
```

```ts
// .storybook/preview.tsx
import { basePreview } from "@nozomiishii/config/storybook/preview";
import { definePreview } from "@storybook/tanstack-react";
import "../src/global.css";

export default definePreview({
  ...basePreview,
});
```

```ts
// .storybook/manager.ts
import { baseManagerConfig, baseManagerTheme } from "@nozomiishii/config/storybook/manager";
import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  ...baseManagerConfig,
  theme: create({
    ...baseManagerTheme,
    brandTitle: "My Storybook",
  }),
});
```

### `vitest.config.ts` と `.storybook/vitest.setup.ts`（Storybook VRT を使う場合）

`.storybook/vitest.setup.ts` で共通の撮影フックを読み込み、`vitest.config.ts` では `storybookProject` に利用側の `playwright` を渡す。アプリ固有のプラグインや `optimizeDeps` は `mergeConfig` で合成する。`mergeConfig` は配列を結合するため、`test.browser.instances` を差し替えたい場合は展開で上書きする。

```ts
// .storybook/vitest.setup.ts
import "@nozomiishii/config/storybook/vitest-setup";
```

```ts
import { storybookProject } from "@nozomiishii/config/vitest";
import tailwindcss from "@tailwindcss/vite";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      mergeConfig(storybookProject({ provider: playwright }), {
        plugins: [tailwindcss()],
      }),
    ],
  },
});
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
    "remark": "remark --silently-ignore --no-stdout --quiet --ignore-path .gitignore --ignore-pattern .git",
    "storybook:build": "storybook build",
    "storybook:dev": "storybook dev --port 6006",
    "test": "vitest",
    "tsc": "tsc"
  }
}
```

`.remarkignore` を使う場合やルートに `.gitignore` が無い場合は `--ignore-path .gitignore` を外す。`.remarkignore` を使うときは、除外したい `.gitignore` のパターンも `.remarkignore` へ移す。詳細は [remark の除外設定](https://github.com/nozomiishii/config/blob/main/docs/remark%E3%81%AE%E9%99%A4%E5%A4%96%E8%A8%AD%E5%AE%9A.md) を参照する。

## `mise.toml` にセットアップタスクを足す

`lefthook` を導入した場合は、`mise.toml` の `[tasks.setup]` に `lefthook install` を含める。

```toml
[tasks.setup]
description = "Install tools, dependencies, and git hooks"
run = '''
mise install
pnpm install
lefthook install
'''
```

## 完了条件

- `lefthook` を導入した場合は `mise run setup`（`lefthook install`）が成功している。
- 導入したツールの検査コマンド（`pnpm format`・`pnpm lint`・`pnpm lint:md`・`pnpm tsc`・`pnpm exec commitlint --last`）がすべてエラーなく通っている。
- Storybook / Vitest を導入した場合は `pnpm storybook:build` と `pnpm test --project storybook` が成功している。
