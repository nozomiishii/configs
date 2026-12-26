#!/usr/bin/env bash
set -euo pipefail

# 閉じた PR に紐づくドキュメントの preview を Cloudflare Workers から削除する。
: "${OP_SERVICE_ACCOUNT_TOKEN:?}"
: "${CLOSED_PR_NUMBER:?}"

if [[ ! "$CLOSED_PR_NUMBER" =~ ^[1-9][0-9]*$ ]]; then
  echo "::error::invalid PR number (must be a positive integer)" >&2
  exit 1
fi

# preview 未作成の PR でも止まらないよう、削除時の失敗は無視する。
(
  cd apps/docs
  op run --env-file=.env.deploy -- env -u OP_SERVICE_ACCOUNT_TOKEN pnpm exec cf previews delete \
    "pr${CLOSED_PR_NUMBER}" \
    --worker=config-docs \
    --force < /dev/null || true
)
