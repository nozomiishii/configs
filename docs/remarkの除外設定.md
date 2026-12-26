---
tags:
  - remark
  - markdown
  - lint
aliases:
  - remarkignore
  - remarkのgitignore
  - ignore-path
---

# remark の除外設定

各リポジトリの `package.json` では `--ignore-path .gitignore --ignore-pattern .git` で除外し、`.remarkignore` を使うかルートに `.gitignore` が無いリポジトリでは `--ignore-path .gitignore` を外します。

## 除外方式の選び方

`remark-cli`（`unified-engine`）は既定でフォルダ探索時に `node_modules` を飛ばし、`.remarkignore` を自動探索するだけなので、`.gitignore` や `.git` は除外されません。リポジトリの状況に合わせて次のどちらかにします。

| リポジトリの状況 | `package.json` の除外オプション | 除外を書く場所 |
| --- | --- | --- |
| ルートに `.gitignore` があり、`.remarkignore` を使わない | `--ignore-path .gitignore --ignore-pattern .git` | ルートの `.gitignore` |
| `.remarkignore` を使う、またはルートに `.gitignore` が無い | `--ignore-pattern .git` | `.remarkignore`（置く場合） |

## `--ignore-path` の動き

- `--ignore-path` を指定すると `.remarkignore` の自動探索が止まります。
  - `.remarkignore` へ切り替えるときは、除外したい `.gitignore` のパターンも `.remarkignore` へ移します。
- `--ignore-path .gitignore` はルートの `.gitignore` だけを読みます。
  - ルートに `.gitignore` が無いと `--silently-ignore` 付きでも `Cannot find file` で終了します。
  - サブディレクトリの `.gitignore` は読まれないため、サブディレクトリ側の除外はルートへ寄せるか `--ignore-pattern` を足します。

## pre-commit フックで除外オプションを付けない理由

- `hooks/pre-commit/remark.yaml` には `--ignore-path` と `--ignore-pattern` のどちらも付けていません。
  - ステージ済みファイルのみを対象とするため `.gitignore` や `.git` の除外は不要で、`.remarkignore` の自動探索もそのまま活かせます。

## 関連ノート

- [Markdown の lint は remark で行う](Markdownのlintはremarkで行う.md): remark を選んだ理由と全体方針
- [remark ルール一覧](remark-rules.md): 有効にしている 7 ルールと部分無効化の方法
