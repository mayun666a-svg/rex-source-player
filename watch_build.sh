# PyProbe —— 本机无法跑 macOS，所有构建/兼容验证都在 GitHub Actions 完成。
# 用法（本地 iSH）会自动触发；也会被 cron 每 30 分钟调起，直到出包为止。

set -uo pipefail
cd /var/minis/workspace/rexlike || exit 1
REPO=mayun666a-svg/rex-source-player
API=https://api.github.com/repos/$REPO
AUTH="Authorization: token $GITHUB_TOKEN"
LOG=/tmp/pyprobe.log
say() { echo "[$(date '+%H:%M:%S')] $*" | tee -a "$LOG"; }

# ---------------- 0. 不并发 ----------------
mkdir -p /tmp
if [ -f /tmp/pyprobe.lock ]; then
  pid=$(cat /tmp/pyprobe.lock 2>/dev/null)
  if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then say "busy (pid $pid)"; exit 0; fi
fi
echo $$ > /tmp/pyprobe.lock
trap 'rm -f /tmp/pyprobe.lock' EXIT

# ---------------- 1. 等网络 ----------------
code=000
for i in 1 2 3 4 5 6 7 8; do
  code=$(curl -s -m 12 -o /dev/null -w '%{http_code}' -H "$AUTH" https://api.github.com/rate_limit)
  [ "$code" = "200" ] && break
  sleep 10
done
if [ "$code" != "200" ]; then say "GitHub API unreachable ($code)"; exit 10; fi

# ---------------- 2. 有进行中的构建就等 ----------------
runs=$(curl -s -m 20 -H "$AUTH" "$API/actions/runs?per_page=10")
active=$(echo "$runs" | python3 -c 'import sys,json
try: d=json.load(sys.stdin)
except Exception: print("")
print(" ".join(str(r["id"]) for r in d.get("workflow_runs",[]) if r["status"] in ("queued","in_progress")))' 2>/dev/null)
if [ -n "$active" ]; then
  say "等待进行中的构建: $active"
  for i in $(seq 1 40); do
    st=$(curl -s -m 15 -H "$AUTH" "$API/actions/runs/$(echo "$active" | awk '{print $1}')" \
      | python3 -c 'import sys,json;r=json.load(sys.stdin);print(r["status"],r["conclusion"])' 2>/dev/null)
    say "run $(echo "$active"|awk '{print $1}'): $st"
    case "$st" in completed*) break;; esac
    sleep 30
  done
else
  # 最近 3 次是否都是原地取消（cancelled 且无步骤）→ 说明还在排队，等下一轮
  last=$(echo "$runs" | python3 -c 'import sys,json
d=json.load(sys.stdin)
rs=[r for r in d.get("workflow_runs",[]) if r["name"].startswith("Build")]
print(rs[0]["id"], rs[0]["status"], rs[0]["conclusion"]) if rs else print("none")' 2>/dev/null)
  say "最近构建: $last"
  case "$last" in
    *"completed success"*) say "已成功，不再触发"; exit 0;;
    *"completed failure"*) ;;
    *) say "重新触发";;
  esac
  if [ -f .github/workflows/build.yml ]; then
    d=$(curl -s -m 20 -X POST -H "$AUTH" -H "Accept: application/vnd.github+json" \
      "$API/actions/workflows/build.yml/dispatches" -d '{"ref":"main"}' -o /dev/null -w '%{http_code}')
    say "dispatch -> $d"
  else
    say "工作流已停用（.github/workflows 被移除），跳过"
    exit 11
  fi
fi

# ---------------- 3. 成功则取日志并尝试导出 IPA ----------------
run=$(curl -s -m 20 -H "$AUTH" "$API/actions/runs?path=.github/workflows/build.yml&per_page=1")
runid=$(echo "$run" | python3 -c 'import sys,json
d=json.load(sys.stdin)
rs=d.get("workflow_runs",[])
print(rs[0]["id"] if rs else "")' 2>/dev/null)
concl=$(echo "$run" | python3 -c 'import sys,json
d=json.load(sys.stdin)
rs=d.get("workflow_runs",[])
print(rs[0].get("conclusion") or "") if rs else print("")' 2>/dev/null)
say "runid=$runid conclusion=$concl"

if [ "$concl" = "success" ]; then
  art=$(curl -s -m 20 -H "$AUTH" "$API/actions/runs/$runid/artifacts" \
    | python3 -c 'import sys,json
d=json.load(sys.stdin)
a=d.get("artifacts",[])
print(a[0]["id"] if a else "")' 2>/dev/null)
  say "artifact=$art"
  if [ -n "$art" ]; then
    code=$(curl -sL -m 240 -H "$AUTH" -o /tmp/rex-ipa.zip -w '%{http_code}' "$API/actions/artifacts/$art/zip")
    say "下载 artifact zip -> $code ($(wc -c < /tmp/rex-ipa.zip 2>/dev/null) bytes)"
    mkdir -p /tmp/rexdl && rm -f /tmp/rexdl/*.ipa
    unzip -oq /tmp/rex-ipa.zip -d /tmp/rexdl 2>/dev/null
    ipa=$(ls /tmp/rexdl/*.ipa 2>/dev/null | head -1)
    if [ -n "$ipa" ] && [ -s "$ipa" ]; then
      sz=$(wc -c < "$ipa")
      say "IPA 大小=$sz"
      if shasum -a 256 "$ipa" > /tmp/rex.sha 2>/dev/null || sha256sum "$ipa" > /tmp/rex.sha 2>/dev/null; then :; fi
      say "$(cat /tmp/rex.sha 2>/dev/null)"
      # 上传到自建订阅托管，取出直链
      up=000
      for k in 1 2 3; do
        up=$(curl -s -m 240 --data-binary @"$ipa" \
          -H 'Content-Type: application/octet-stream' \
          "https://sub.shenyue.dpdns.org/api/put?key=aiprobe2024sub&days=30" -o /tmp/up.json -w '%{http_code}')
        [ "$up" = "200" ] && break
        sleep 8
      done
      say "上传=$up $(head -c 200 /tmp/up.json 2>/dev/null)"
      id=$(python3 -c 'import json;print(json.load(open("/tmp/up.json")).get("id",""))' 2>/dev/null)
      [ -n "$id" ] && echo "https://sub.shenyue.dpdns.org/f/$id" | tee /tmp/rex_url.txt
    else
      say "artifact 里没有 .ipa"
    fi
  fi
  say "完成"; exit 0
fi

say "本轮结束（conclusion=$concl）"
exit 0
