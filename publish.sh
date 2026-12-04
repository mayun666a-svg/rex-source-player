#!/bin/bash
# 把构建产物推送到 TG bot + GitHub Release
# 用法（在 CI 里）：
#   TG_BOT_TOKEN=xxx TG_CHAT_ID=yyy GITHUB_TOKEN=zzz ./publish.sh Rex-1.0.0.ipa "构建 #13"
#
# 两个通道都跑；任一成功即可拿到可下载的直链。
set -uo pipefail

FILE="${1:-Rex-1.0.0.ipa}"
TAG="${2:-build-$(date +%Y%m%d-%H%M%S)}"

[ -f "$FILE" ] || { echo "!! 找不到 $FILE"; exit 1; }
SIZE=$(wc -c < "$FILE")
echo "== 发布 $FILE ($SIZE 字节) =="
SHA=$( (shasum -a 256 "$FILE" 2>/dev/null || sha256sum "$FILE") | cut -d' ' -f1 )
echo "SHA256: $SHA"

# ---------- 1. Telegram ----------
if [ -n "${TG_BOT_TOKEN:-}" ] && [ -n "${TG_CHAT_ID:-}" ]; then
  echo "== 上传到 Telegram =="
  # bot API 单文件上限 50MB（20MB 以上需在 getFile 侧有其他限制，IPA 14MB 安全）
  resp=$(curl -s -m 300 \
    -F "chat_id=$TG_CHAT_ID" \
    -F "document=@$FILE" \
    -F "caption=Rex IPA
大小: $SIZE 字节
SHA256: $SHA" \
    "https://api.telegram.org/bot$TG_BOT_TOKEN/sendDocument")
  if echo "$resp" | grep -q '"ok":true'; then
    fid=$(echo "$resp" | sed -n 's/.*"file_id":"\([^"]*\)".*/\1/p' | head -1)
    echo "OK Telegram 已发送（file_id=$fid）"
    echo "TF_OK=1" >> "$GITHUB_ENV" 2>/dev/null || true
  else
    echo "!! Telegram 失败: $(echo "$resp" | head -c 200)"
  fi
fi

# ---------- 2. GitHub Release ----------
if [ -n "${GITHUB_TOKEN:-}" ] && [ -n "${GH_REPO:-}" ]; then
  echo "== 上传到 GitHub Release =="
  API="https://api.github.com/repos/$GH_REPO"
  # 建 tag
  curl -s -m 30 -X POST -H "Authorization: token $GITHUB_TOKEN" \
    -H "Accept: application/vnd.github+json" "$API/releases" \
    -d "{\"tag_name\":\"$TAG\",\"name\":\"$TAG\",\"body\":\"Rex IPA\\nSHA256: $SHA\",\"draft\":false,\"prerelease\":false}" \
    -o /tmp/rel.json
  up=$(python3 -c 'import json;print(json.load(open("/tmp/rel.json")).get("upload_url",""))' 2>/dev/null)
  if [ -n "$up" ]; then
    up="${up%%\{*}"
    code=$(curl -s -m 300 -X POST -H "Authorization: token $GITHUB_TOKEN" \
      -H "Content-Type: application/octet-stream" \
      --data-binary @"$FILE" "$up?name=$FILE" -o /tmp/asset.json -w "%{http_code}")
    url=$(python3 -c 'import json;print(json.load(open("/tmp/asset.json")).get("browser_download_url",""))' 2>/dev/null)
    if [ "$code" = "201" ]; then
      echo "OK GitHub Release: $url"
    else
      echo "!! GitHub 上传失败 ($code): $(head -c 200 /tmp/asset.json)"
    fi
  else
    echo "!! 创建 Release 失败: $(head -c 200 /tmp/rel.json)"
  fi
fi
