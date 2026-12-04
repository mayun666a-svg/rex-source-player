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
PY_ROOT="py/Python.xcframework/lib/python3.15/os.py"
PY_DYLIB="py/Python.xcframework/ios-arm64/Python.framework/Python"

WANT_PY=1
[ "${NO_PY:-0}" = "1" ] && WANT_PY=0

if [ "$WANT_PY" = "1" ] && { [ ! -f "$PY_ROOT" ] || [ ! -f "$PY_DYLIB" ]; }; then
  echo "== 下载 CPython for iOS（约 40MB）=="
  rm -rf py py.tar.gz
  ok=0
  for i in 1 2 3 4 5 6 7 8; do
    if curl -fL --retry 3 --retry-delay 5 --retry-all-errors --connect-timeout 30 --max-time 600 -o py.tar.gz "$PY_URL"; then
      if [ -s py.tar.gz ]; then ok=1; break; fi
    fi
    echo "下载失败，第 $i 次重试..."
    sleep 10
  done
  if [ "$ok" != "1" ]; then
    echo "!!!!! CPython 下载失败 8 次，构建中止（不输出缺少 Python 的包）"
    exit 21
  fi
  echo "下载完成：$(wc -c < py.tar.gz) 字节"
  mkdir -p py
  tar xzf py.tar.gz -C py || { echo "!!!!! 解压失败"; exit 22; }
  rm -f py.tar.gz
fi

# ---- 硬校验：要 Python 就必须真的有 ----
if [ "$WANT_PY" = "1" ]; then
  echo "== CPython 文件校验 =="
  if [ ! -f "$PY_ROOT" ]; then
    echo "!!!!! 标准库缺失：$PY_ROOT"
    echo "--- py/ 实际结构（前 40 项）---"
    ls -la py 2>/dev/null | head -20
    ls -la py/Python.xcframework 2>/dev/null | head -20
    exit 23
  fi
  if [ ! -f "$PY_DYLIB" ]; then
    echo "!!!!! Python.framework 动态库缺失：$PY_DYLIB"
    find py -maxdepth 4 -name "Python" -o -maxdepth 4 -name "libpython*" | head -10
    exit 24
  fi
  echo "OK  标准库 $(du -sh py/Python.xcframework/lib/python3.15 | cut -f1)"
  echo "OK  Python.framework $(du -sh py/Python.xcframework/ios-arm64/Python.framework | cut -f1)"
fi

chmod +x build.sh
rc=0
./build.sh || rc=$?
if [ "$rc" -ne 0 ]; then
  echo "==== 编译失败（rc=${rc:-0}） ===="
  echo "请把上面 Build IPA 步骤的完整日志发给开发者"
  exit "$rc"
fi

echo
echo "== 产物 =="
ls -la Rex-1.0.0.ipa
shasum -a 256 Rex-1.0.0.ipa
