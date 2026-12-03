#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

SDK=$(xcrun --sdk iphoneos --show-sdk-path)
APP=Payload/Rex.app
rm -rf Payload Rex-1.0.0.ipa
mkdir -p "$APP/runtime" "$APP/modules"

# 运行时
cp runtime/*.js "$APP/runtime/"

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

cp rex/Info.plist "$APP/Info.plist"
cp icon/*.png "$APP/"

/usr/libexec/PlistBuddy -c 'Add :CFBundleIcons dict' "$APP/Info.plist" 2>/dev/null || true
/usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon dict' "$APP/Info.plist" 2>/dev/null || true
/usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon:CFBundleIconFiles array' "$APP/Info.plist" 2>/dev/null || true
/usr/libexec/PlistBuddy -c 'Add :CFBundleIcons:CFBundlePrimaryIcon:CFBundleIconFiles:0 string AppIcon60x60' "$APP/Info.plist" 2>/dev/null || true

xcrun --sdk iphoneos swiftc -target arm64-apple-ios17.0 -sdk "$SDK" -swift-version 5 -O rex/*.swift -o "$APP/Rex"

codesign --force --sign - "$APP"
zip -qry Rex-1.0.0.ipa Payload
ls -la Rex-1.0.0.ipa
