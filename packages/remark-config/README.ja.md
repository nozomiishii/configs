# @nozomiishii/remark-config

[English](./README.md) | 日本語

共通の [remark](https://remark.js.org) lint プリセットと設定不要の同梱 CLI。

## ルール

### `no-ordered-list`

番号付きリスト（`1.`、`2.`、`1)`）を禁止し、箇条書き（`-`）での記述を促します。項目の差し込み時に番号を振り直す手間を防ぐためのルールです。

コードブロックやインラインコード内の番号は mdast で区別されるため誤検知しません。法務文書の条文など番号が必須な箇所は、`remark-lint` 標準のコメントで局所的に許可できます。

```markdown
<!--lint disable no-ordered-list-->

1. 第一条
2. 第二条

<!--lint enable no-ordered-list-->
```

## 同梱 bin

このパッケージは `nozo-remark` バイナリを同梱しています。`--no-stdout`・`--frail` 相当の検査専用モードで動き、ファイルの書き換えや整形結果の標準出力は行わず、警告またはエラーが 1 件でもあれば終了コード `1` を返します。

- `--rc-path`（または `--config`）を明示しない限り常に同梱プリセットを使い、ローカル・親ディレクトリ・ホームディレクトリの `.remarkrc*` は読み込みません。
- Git リポジトリ内では `git ls-files` で `.md` ファイルを収集し、`.gitignore` 対象とシンボリックリンク（ファイル・ディレクトリ双方）を除外します。
- Git リポジトリ外ではシンボリックリンク・`.git`・`node_modules` を除外してディレクトリを再帰走査します。

### mise で使う（パッケージマネージャ不要）

`package.json` の無いリポジトリでも、[mise](https://mise.jdx.dev) の npm backend で `nozo-remark` を導入できます。

```toml
# mise.toml
[tools]
"npm:@nozomiishii/remark-config" = "latest"
```

```sh
# カレントディレクトリ配下の Markdown を検査
nozo-remark

# 指定したファイルやディレクトリを検査
nozo-remark README.md docs/
```

### pnpm dlx で使う

```sh
pnpm --package=@nozomiishii/remark-config dlx nozo-remark
```

### オプション

- `--rc-path <path>` / `--config <path>`: 明示した remark 設定ファイルで同梱プリセットを上書きします。
- `--ignore-path <path>`: `unified-engine` に渡す ignore ファイルを指定します。
- `-v`, `--verbose`: 問題のないファイルも含めて検査結果を表示します。
- `-V`, `--version`: パッケージのバージョンを表示します。
- `-h`, `--help`: 使い方を表示します。

## プリセットを直接使う

`remark-cli` は `.remarkrc.ts` を自動検出しないため、リポジトリに設定ファイルを置く場合は `.remarkrc.js` または `package.json` の `remarkConfig` を使います。

```js
// .remarkrc.js
export { default } from "@nozomiishii/remark-config";
```

ルールを上書きしたい場合:

```js
// .remarkrc.js
import remarkConfig, { noOrderedList } from "@nozomiishii/remark-config";

export default {
  plugins: [remarkConfig, [noOrderedList, false]],
};
```

```json
{
  "remarkConfig": {
    "plugins": ["@nozomiishii/remark-config"]
  }
}
```
