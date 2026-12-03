#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

SDK=$(xcrun --sdk iphoneos --show-sdk-path)
APP=Payload/Rex.app
rm -rf Payload Rex-1.0.0.ipa
mkdir -p "$APP/runtime" "$APP/modules"

# 运行时（JS 引擎 + Python 适配器）
cp runtime/*.js "$APP/runtime/"
cp runtime/pyspider.py "$APP/runtime/"

# 内置源：文件名里的点换成下划线，避免资源查找歧义；同步改写 manifest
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
cp icon/*.png "$APP/"

/usr/libexec/PlistBuddy -c 'Add :CFBundleIcons dict' "$APP/Info.plist" 2>/dev/null || true
/usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon dict' "$APP/Info.plist" 2>/dev/null || true
/usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon:CFBundleIconFiles array' "$APP/Info.plist" 2>/dev/null || true
/usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon:CFBundleIconFiles:0 string AppIcon60x60' "$APP/Info.plist" 2>/dev/null || true

LINK_FLAGS=""
if [ -d "py/Python.xcframework/ios-arm64" ]; then
  SLICE="py/Python.xcframework/ios-arm64"
  echo "== linking embedded CPython from $SLICE =="
  # 标准库
  if [ -d "$SLICE/lib" ]; then
    mkdir -p "$APP/python"
    cp -R "$SLICE/lib" "$APP/python/" 2>/dev/null || true
  fi
  if [ -f "$SLICE/python-stdlib.zip" ]; then
    mkdir -p "$APP/python/lib"
    cp "$SLICE/python-stdlib.zip" "$APP/python/lib/"
  fi
  LIBDIRS=$(find "$SLICE" -maxdepth 2 -type d -name lib | tr '\n' ' ')
  LIBS=""
  for d in $LIBDIRS; do LIBS="$LIBS -L$d"; done
  LIBS="$LIBS -L$SLICE"
  LIBS="$LIBS -lpython3.15 -lffi -lssl -lcrypto -lsqlite3 -lz -lbz2 -llzma -lmpdec -lintl"
  LINK_FLAGS="-Xlinker -force_load -Xlinker $SLICE/libpython3.15.a $LIBS -framework CoreFoundation -framework Security -framework UIKit"
fi

# shellcheck disable=SC2086
xcrun --sdk iphoneos swiftc -target arm64-apple-ios17.0 -sdk "$SDK" -swift-version 5 -O \
  rex/*.swift -o "$APP/Rex" $LINK_FLAGS

codesign --force --sign - "$APP"
zip -qry Rex-1.0.0.ipa Payload
ls -la Rex-1.0.0.ipa
