#!/usr/bin/env bash
set -euo pipefail

# preview デプロイ先の URL がすべて Cloudflare Access で保護されているか確認する。
: "${CF_PREVIEW_OUTPUT_PATH:?}"

# 1 件の URL にアクセスし、Access による保護（302 / 401 / 403）が効いているか確認する。
verify_url() {
  local url="$1"
  local status

  status=$(
    curl -s \
      --proto '=https' \
      --retry 3 \
      --retry-all-errors \
      --retry-delay 5 \
      --max-time 30 \
      -o /dev/null \
      -w '%{http_code}' \
      -- "$url"
  ) || {
    echo "::error::failed to reach $url"
    return 1
  }

  case "$status" in
    302 | 401 | 403)
      echo "Access is on: $status $url"
      ;;
    200)
      echo "::error::$url returned 200: Cloudflare Access is not protecting it"
      return 1
      ;;
    *)
      echo "::error::unexpected status $status from $url"
      return 1
      ;;
  esac
}

# cf previews deploy が出力した preview / deployment の全 URL を取り出す。
urls=$(
  jq -er '
    [.preview_urls[], .deployment_urls[]]
    | if length == 0 or any(type != "string" or (test("^https://[^\\r\\n]+\\z") | not))
      then error("Expected non-empty HTTPS URL strings in preview_urls and deployment_urls")
      else .[]
      end
  ' "$CF_PREVIEW_OUTPUT_PATH"
)

# 各 URL が Cloudflare Access で保護されているか順に確認する。
while IFS= read -r url; do
  verify_url "$url"
done <<< "$urls"
