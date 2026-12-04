#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

SDK=$(xcrun --sdk iphoneos --show-sdk-path)
APP=Payload/Rex.app
rm -rf Payload Rex-1.0.0.ipa
mkdir -p "$APP/runtime" "$APP/modules" "$APP/Frameworks"

# ---------- 运行时资源 ----------
cp runtime/*.js "$APP/runtime/"
cp runtime/pyspider.py "$APP/runtime/"
cp runtime/pyspider.py "$APP/pyspider.py"

# 内置 JS 源：文件名里的点换成下划线，避免资源查找歧义；同步改写 manifest
python3 - "$APP" <<'PY'
import json, os, shutil, sys
app = sys.argv[1]
src = 'modules_bundle'
man = json.load(open(os.path.join(src, 'manifest.json')))
for w in man['widgets']:
    f = w['file']
    safe = f.replace('.', '_')
    shutil.copy(os.path.join(src, f), os.path.join(app, 'modules', safe))
    w['file'] = safe
json.dump(man, open(os.path.join(app, 'modules', 'manifest.json'), 'w'), ensure_ascii=False)
print('modules:', len(man['widgets']))
PY

# Python 垫片（requests / bs4）
rm -rf "$APP/pyshim"
cp -R pyshim "$APP/pyshim"
find "$APP/pyshim" -name "__pycache__" -type d -exec rm -rf {} + 2>/dev/null || true

cp rex/Info.plist "$APP/Info.plist"

if compgen -G "icon/*.png" > /dev/null; then
  cp icon/*.png "$APP/"
  /usr/libexec/PlistBuddy -c 'Add :CFBundleIcons dict' "$APP/Info.plist" 2>/dev/null || true
  /usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon dict' "$APP/Info.plist" 2>/dev/null || true
  /usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon:CFBundleIconFiles array' "$APP/Info.plist" 2>/dev/null || true
  /usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon:CFBundleIconFiles:0 string AppIcon60x60' "$APP/Info.plist" 2>/dev/null || true
fi

# ---------- 内嵌 CPython（可选：py/ 存在才启用） ----------
LINK_FLAGS=""
if [ -d "py/Python.xcframework/ios-arm64/Python.framework" ]; then
  echo "== embedding CPython 3.15 =="
  cp -R "py/Python.xcframework/ios-arm64/Python.framework" "$APP/Frameworks/"
  mkdir -p "$APP/python/lib"
  cp -R "py/Python.xcframework/lib/python3.15" "$APP/python/lib/"
  if [ -d "py/Python.xcframework/ios-arm64/lib-arm64/python3.15/lib-dynload" ]; then
    cp -R "py/Python.xcframework/ios-arm64/lib-arm64/python3.15/lib-dynload" "$APP/python/lib/python3.15/"
  fi
  # 精简：去掉测试与字节码缓存
  find "$APP/python" -name "__pycache__" -type d -prune -exec rm -rf {} + 2>/dev/null || true
  rm -rf "$APP/python/lib/python3.15/test" "$APP/python/lib/python3.15/idlelib" \
         "$APP/python/lib/python3.15/tkinter" "$APP/python/lib/python3.15/ensurepip" 2>/dev/null || true
  codesign --force --sign - --timestamp=none "$APP/Frameworks/Python.framework"
  LINK_FLAGS="-F py/Python.xcframework/ios-arm64 -framework Python -Xlinker -rpath -Xlinker @executable_path/Frameworks"
else
  echo "!! py/Python.xcframework 不存在：本包不含 Python 运行时（.py 源不可用）"
fi

# ---------- 编译 ----------
# shellcheck disable=SC2086
echo "== SDK: $SDK =="
echo "== 编译 =="
xcrun --sdk iphoneos swiftc -target arm64-apple-ios17.0 -sdk "$SDK" -swift-version 5 -O \
  rex/*.swift -o "$APP/Rex" $LINK_FLAGS

codesign --force --sign - "$APP"

echo "== 体积审计 =="
du -sh "$APP" "$APP/Frameworks" "$APP/python" "$APP/modules" "$APP/runtime" "$APP/pyshim" 2>/dev/null
echo "--- 关键文件 ---"
ls -la "$APP/Frameworks/Python.framework/Python" 2>/dev/null || echo "!!! Python.framework/Python 缺失"
ls -la "$APP/python/lib/python3.15/os.py" 2>/dev/null || echo "!!! 标准库 os.py 缺失"
ls -la "$APP/python/lib/python3.15/lib-dynload/" 2>/dev/null | head -3
echo "--- 可执行文件链接 ---"
otool -L "$APP/Rex" | head -5

# 硬校验：用了 Python 就必须有 Python.framework 和标准库
if [ -n "$LINK_FLAGS" ]; then
  [ -f "$APP/Frameworks/Python.framework/Python" ] || { echo "!!!!! Python.framework 缺失，拒绝打包"; exit 31; }
  [ -f "$APP/python/lib/python3.15/os.py" ] || { echo "!!!!! 标准库缺失，拒绝打包"; exit 32; }
  du -sh "$APP/Frameworks/Python.framework" "$APP/python/lib/python3.15"
fi

zip -qry Rex-1.0.0.ipa Payload
ls -la Rex-1.0.0.ipa
du -sh "$APP"
