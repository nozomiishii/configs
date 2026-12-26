#!/usr/bin/env bash
set -euo pipefail

# ビルド済みのドキュメント Worker を Cloudflare Workers の preview へデプロイし、URL を出力する。
: "${OP_SERVICE_ACCOUNT_TOKEN:?}"
: "${PREVIEW_NAME:?}"
: "${CF_PREVIEW_OUTPUT_PATH:?}"
: "${GITHUB_OUTPUT:?}"

(
  cd apps/docs
  op run --env-file=.env.deploy -- env -u OP_SERVICE_ACCOUNT_TOKEN pnpm exec cf previews deploy \
    --prebuilt \
    --preview-name="$PREVIEW_NAME"
) > "$CF_PREVIEW_OUTPUT_PATH"

preview_url=$(jq -er '.preview_urls[0] | strings | select(test("^https://[^\\r\\n]+\\z"))' "$CF_PREVIEW_OUTPUT_PATH")
echo "preview-url=$preview_url" >> "$GITHUB_OUTPUT"
