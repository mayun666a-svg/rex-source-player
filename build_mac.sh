# iOS 云编译脚本（在 Mac / Xcode Command Line Tools 上执行）
#
# 用法：
#   ./build_mac.sh                # 完整包：内嵌 CPython 3.15 + 41 个内置 JS 源
#   NO_PY=1 ./build_mac.sh        # 精简包：不含 Python 运行时（.py 源不可用）
#
# 需要：Xcode 或 Command Line Tools、curl、unzip、python3
set -euo pipefail
cd "$(dirname "$0")"

echo "== 解析器离线测试 =="
swiftc -O tests/parser_main.swift -o /tmp/rex_parser_test
/tmp/rex_parser_test

PY_URL="https://github.com/beeware/Python-Apple-support/releases/download/3.15-b3/Python-3.15-iOS-support.b3.tar.gz"

if [ "${NO_PY:-0}" != "1" ] && [ ! -d "py/Python.xcframework/ios-arm64/Python.framework" ]; then
  echo "== 下载 CPython for iOS（约 40MB，首次较慢）=="
  for i in 1 2 3 4 5 6; do
    curl -fL --retry 3 --retry-delay 5 --retry-all-errors --connect-timeout 30 -C - --max-time 900 -o py.tar.gz "$PY_URL" && break
    echo "下载失败，第 $i 次重试..." ; sleep 10
  done
  test -s py.tar.gz || { echo "CPython 下载失败，改出精简包"; export NO_PY=1; }
  mkdir -p py
  tar xzf py.tar.gz -C py
  rm -f py.tar.gz
fi

chmod +x build.sh
set +e
./build.sh
rc=$? || true
set -e
if [ "$rc" -ne 0 ]; then
  echo "==== 编译失败（rc=$rc），最近的 error 行： ===="
  echo "请把上面 Build IPA 步骤的完整日志发给开发者"
  exit "$rc"
fi

echo
echo "== 产物 =="
ls -la Rex-1.0.0.ipa
shasum -a 256 Rex-1.0.0.ipa
