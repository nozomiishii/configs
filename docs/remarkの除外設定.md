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

各リポジトリの `package.json` では `--ignore-path .gitignore --ignore-pattern .git` で除外し、Git 管理下のファイルまで除外したいリポジトリだけ `.remarkignore` に切り替えます。

## 除外方式の選び方

`remark-cli`（`unified-engine`）は既定でフォルダ探索時に `node_modules` を飛ばし、`.remarkignore` を自動検出するだけなので、`.gitignore` や `.git` は除外されません。リポジトリの状況に合わせて次のどちらかにします。

| リポジトリの状況 | `package.json` の `remark` オプション | 除外の管理先 |
| --- | --- | --- |
| ルートに `.gitignore` があり、`.remarkignore` を使わない（標準） | `--ignore-path .gitignore --ignore-pattern .git` | ルートの `.gitignore` |
| `.remarkignore` を使う（またはルートに `.gitignore` が無い） | `--ignore-pattern .git` のみ（`--ignore-path` を外す） | `.remarkignore`（必要な場合） |

## 運用上の制約

- `--ignore-path` を指定すると `.remarkignore` の自動探索が止まります。
  - `.remarkignore` へ切り替えるときは、除外したい `.gitignore` のパターンも `.remarkignore` へ転記します。
- `--ignore-path .gitignore` はルートの `.gitignore` だけを読みます。
  - ルートに `.gitignore` が無いと `--silently-ignore` 付きでも `Cannot find file` で終了します。
  - サブディレクトリの `.gitignore` は読まれないため、子パッケージ側の除外はルートへ寄せるか `--ignore-pattern` を足します。
- `hooks/pre-commit/remark.yaml` には `--ignore-path` を付けていません。
  - ステージ済みファイルのみを対象とするため `.gitignore` / `.git` の除外は不要で、`.remarkignore` の自動探索もそのまま活かせます。

## 関連ノート

- [Markdown の lint は remark で行う](Markdownのlintはremarkで行う.md): remark を選んだ理由と全体方針
- [remark ルール一覧](remark-rules.md): 有効にしている 7 ルールと部分無効化の方法
