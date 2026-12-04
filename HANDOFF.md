# Rex 源播放器 —— 项目交接文档

> 给接手的人/另一个 AI 看的完整上下文。目标：**接手后能在不重新踩坑的情况下继续出包**。

---

## 零、一句话现状

**代码已全部写完并通过云端编译（CodeMagic，macOS M2），产出一个 13.43 MB 的 `Rex-1.0.0.ipa`（内嵌 CPython 3.15）。**
**唯一未完成：把这个 IPA 装进没有越狱的 iPhone。** 需要拿裸 IPA → 用 Windows（Sideloadly）重签 → 安装。

---

## 一、需求

用户要一个 **Rex 风格的 iOS 媒体播放器**，核心诉求：

> "把他们的源都可以加进来，UI 就用 Rex 的"

也就是：**任意格式的影视源，统一导入 → 分类浏览 → 搜索 → 详情 → 选集 → 播放**，界面仿 Rex（白底、黑字、圆角海报、胶囊按钮）。

支持的源格式（用户明确定过）：

| 格式 | 说明 |
|---|---|
| Rex / ForwardWidget 订阅 | `.rex` / `.json`，含 `"widgets":[{id,title,url}]` |
| 单个 JS 源 | `WidgetMetadata` / `WeBox.define` 契约 |
| 苹果CMS 接口 | JSON，`ac=list / ac=videolist / ac=detail` |
| TVBox 配置 | `{"sites":[...]}`，`type 0/1` 是 CMS，`type 3` + `ext=.py` 转 Python 源 |
| TVBox Python 源 | `.py`，`Spider` 类，五接口 |
| M3U / m3u8 | 按 `group-title` 分组 |
| TXT 直播源 | `频道名,#genre#` 格式 |

不支持（代码里明确报错，不假装支持）：TVBox `type:3` 的 jar/quickjs 爬虫、`parse:1` 需要浏览器嗅探的播放、需要登录的网盘分享。

---

## 二、代码位置

**GitHub 仓库**：`https://github.com/mayun666a-svg/rex-source-player`（public，main 分支）

**本机工作副本**：`/var/minis/workspace/rexlike/`

**最新提交**：`d8524a9`

### 目录结构

```
rexlike/
├── rex/                       Swift 源码（2958 行）
│   ├── main.swift             入口、AppDelegate、RootViewController(TabBar)
│   ├── Theme.swift            配色、字体、PosterCell、SectionHeader、ImageCache
│   ├── Core.swift             Source 模型 / Library(源库+导入) / ParserKit / History
│   ├── Provider.swift         Provider 协议 + JSProvider + CMSProvider + PlaylistProvider + SessionPool
│   ├── PyProvider.swift       PyRuntime(dlsym 取 Py_Initialize) + PyProvider
│   ├── Runtime.swift          JSRuntime(JavaScriptCore) + SyncBridge + AsyncBridge + PlayerViewController
│   ├── Home.swift             首页：继续观看 + 源卡片墙
│   ├── Browse.swift           浏览页：分类胶囊 + 海报网格 + 无限翻页
│   ├── Detail.swift           详情页：大图 + 播放按钮 + 选集
│   ├── Search.swift           搜索页：并发搜所有启用的源
│   ├── Sources.swift          源管理 + 导入页 + UIDocumentPicker 文件导入
│   └── Info.plist             Bundle ID: app.rex.sourceplayer，iOS 17+
├── runtime/                   内嵌资源
│   ├── widget.js              Widget.* 桥接（ForwardWidget 契约）
│   ├── boot.js                运行时引导
│   ├── cheerio.js             HTML 解析（供 JS 源使用）
│   ├── cryptojs.js            CryptoJS（供签名/加密的源使用）
│   ├── webox.js / xptv.js     兼容层
│   └── pyspider.py            Python 源适配器（五接口派发 + 有状态缓存）
├── pyshim/
│   ├── requests.py            requests 兼容层（urllib 实现）
│   └── bs4/__init__.py        BeautifulSoup 兼容层（html.parser 实现）
├── modules_bundle/            41 个内置 JS 源 + manifest.json
├── icon/                      AppIcon（60x60@2x/@3x、1024）
├── tests/
│   ├── parser_main.swift      Swift 解析断言（16 项，macOS 上跑）
│   ├── structure_check.py     Swift 源码结构自检（括号/字符串/关键声明）
│   └── fixtures/py/mock_spider.py  Python 五接口测试夹具
├── build.sh                   打包主脚本（编译 + 嵌入 CPython + zip）
├── build_mac.sh               一键构建（下载 CPython + 跑测试 + 调 build.sh）
├── publish.sh                 构建后分发（TG bot + GitHub Release）
├── codemagic.yaml             CodeMagic 云构建配置
├── .cirrus.yml / ci/          备选 CI 配置（没用上）
└── ci_backup/                 GitHub Actions workflow 备份（因额度耗尽停用）
```

### 关键实现点

1. **Provider 协议**：`@MainActor protocol Provider`，方法 `list/section:page:`、`search`、`detail`、`play`、`prepare`。所有实现类也必须 `@MainActor`（Swift 6 并发检查）。

2. **JSProvider**：用 `JavaScriptCore` 跑 `WidgetMetadata` 脚本。`JSRuntime` 是 `@MainActor`，通过 `@convention(block)` 闭包向 JS 暴露 `__nativeSync` / `__nativeAsync`。

3. **PyProvider**：内嵌 BeeWare 的 CPython 3.15（动态 `Python.framework`）。`PyRuntime` 用 `dlsym(RTLD_DEFAULT, "Py_Initialize")` 取符号，**专用串行队列**调用（GIL 安全），`runtime/pyspider.py` 负责按 `homeContent/categoryContent/searchContent/detailContent/playerContent` 派发。

4. **导入分流**：`Library.importURLs` / `importLocalFile`，按内容嗅探：`WidgetMetadata`→JS、`#EXTM3U`→M3U、`#genre#`→TXT、`"sites"`→TVBox、`api.php/provide/vod`→CMS、`.py`→Python。

5. **CPython 打包**（`build.sh` 第 45-63 行）：
   - `cp -R py/Python.xcframework/ios-arm64/Python.framework` → `Payload/Rex.app/Frameworks/`
   - `cp -R py/Python.xcframework/lib/python3.15` → `Payload/Rex.app/python/lib/`
   - `cp -R .../lib-arm64/python3.15/lib-dynload` → 标准库目录
   - 链接参数：`-F py/Python.xcframework/ios-arm64 -framework Python -Xlinker -rpath -Xlinker @executable_path/Frameworks`

---

## 三、构建状态

### 已通过

| 检查项 | 结果 |
|---|---|
| 解析器离线测试（16 项 Swift 断言） | ✅ ALL PASS |
| Python 五接口本地测试 | ✅ 5/5（home/category/search/detail/play） |
| Swift 源码结构自检 | ✅ ALL PASS |
| 云端编译（CodeMagic macos M2 + Xcode 27.2） | ✅ 0 error |
| CPython 嵌入 | ✅ 标准库 34MB + Framework 9.3M |
| 产物 | `Rex-1.0.0.ipa` = **13.43 MB** |

**体积说明**：解压后 49MB → zip 后 14MB 是**正常压缩比**（Python 标准库全是文本，压缩率 80%+）。不要用 60MB 之类的阈值去判断"有没有内嵌 Python"，会误判。12MB 是下限。

### 已知 warning（不影响出包，未处理）

- `contentEdgeInsets` 在 iOS 15 废弃（按钮内边距失效，无功能影响）
- `PyRuntime` 非 Sendable 捕获
- `UIDocumentPickerViewController(documentTypes:in:)` 在 iOS 14 废弃

---

## 四、⚠️ 卡点：如何把 IPA 装进 iPhone

**这是唯一未解决的问题。**

### 问题本质

IPA 用 `codesign --force --sign -`（ad-hoc 自签）打包，**只能装在越狱/TrollStore 设备上**。用户设备未越狱，安装时弹：

> 无法安装 "rex-source-player" —— 无法验证其完整性

### 环境限制

| 条件 | 状态 |
|---|---|
| 用户有 Mac | ❌ 没有 |
| 用户有 Windows | ✅ 有 |
| 用户有安卓机 | ✅ 有（但不用） |
| GitHub Actions macOS 额度 | ❌ 已耗尽（1 秒 cancelled，下月重置） |
| Cirrus CI | ❌ 用户网络打不开（DNS 被代理污染成 198.18.x.x） |
| CodeMagic | ✅ **可用**（已构建成功） |

### CodeMagic 的限制

- `文物（Artifacts）` 里只有 `Rex-1.0.0.ipa [13.43 MB]` 条目，**点它只能触发 OTA 安装**（`itms-services://`），**无法直接下载裸文件**
- 长按 → 只有系统分享菜单，没有"存储到文件"
- 个人账号没有 Personal Access Token（那是 Team/Enterprise 功能）

### 已验证可用的分发通道

`publish.sh` 已写好并**实测通过**：

| 通道 | 状态 | 需要的环境变量 |
|---|---|---|
| Telegram Bot | ✅ 实测发送成功（bot: `bian3_bot`） | `TG_BOT_TOKEN`、`TG_CHAT_ID` |
| GitHub Release | ✅ 实测上传成功（建 Release + 传 asset） | `GITHUB_TOKEN`、`GH_REPO` |

`codemagic.yaml` 已接入：构建完成后自动执行 `./publish.sh Rex-1.0.0.ipa <tag>`。

### 下一步（三选一）

**路线 A：CodeMagic 填变量（最快，10 分钟）**

1. CodeMagic 应用页 → 齿轮 ⚙ → **Environment variables** → 新建组 `rex_secrets`
2. 填 `TG_BOT_TOKEN`、`TG_CHAT_ID`、`GITHUB_TOKEN`、`GH_REPO`（加密存储）
3. 点「开始新建造」
4. 构建完 → TG 收到 IPA 文件 / GitHub Releases 出现下载链接
5. Windows 下载 IPA → Sideloadly 重签 → 装机

**路线 B：本地交叉编译（不推荐）**

Linux 上无法编译 iOS Swift（无 iPhoneOS SDK）。放弃。

**路线 C：换签名服务**

把 IPA 交给第三方代签（淘宝、签名站），付几块钱换一个可安装链接。**需用户自行判断风险。**

### 装到 Windows 后的重签步骤（Sideloadly）

1. Windows 安装 iTunes 或 iCloud for Windows（提供驱动）
2. 下载 Sideloadly（`https://sideloadly.io`）
3. iPhone 连数据线 → 信任电脑
4. Sideloadly 拖入 IPA → 填 Apple ID → Start
5. 手机上：设置 → 通用 → VPN与设备管理 → 信任开发者
6. 有效期 7 天，到期重签

---

## 五、如果接手要继续开发

### 环境

- **不要在 Linux/iSH 里尝试编译 Swift**（无 iOS SDK）
- 云端构建：CodeMagic（`codemagic.yaml` 已配好，含 CPython 下载 + 测试 + 打包 + 分发）
- 本地只做：改 Swift 源码 → `git push` → CodeMagic 重跑

### 改代码后的检查清单

```sh
# 1. 结构自检（括号/字符串/关键声明）
python3 tests/structure_check.py

# 2. Python 五接口
PYTHONPATH=pyshim REX_SRC=tests/fixtures/py/mock_spider.py \
  REX_MODE=home REX_ARGS='{}' REX_OUT=/tmp/o.json python3 runtime/pyspider.py

# 3. 推上去
git add -A && git commit -m "..." && git push origin main
```

### 已踩过的坑（不要重复）

| 坑 | 现象 | 修法 |
|---|---|---|
| `UITabBar.selectedIndex` | 编译错 `UITabBar has no member selectedIndex` | 用 `UITabBarController.selectedIndex` |
| `AVPlayerViewController` | `cannot find type` | 要 `import AVKit`，只有 AVFoundation 不够 |
| `JSContext.setObject(闭包)` | `cannot convert` | 闭包转 `as AnyObject` |
| `JSValue(undefinedIn: JSContext())` | 类型不匹配 | `JSContext()` 是可选，用局部捕获的 ctx |
| Provider 协议未标 `@MainActor` | 3 个 actor 隔离错误 | 协议本身 `@MainActor`，实现类自动继承 |
| `SectionHeader` 用 `UIView` | `cannot convert to UICollectionReusableView` | 改为 `UICollectionReusableView` + `override init(frame:)` |
| 重构 init 后残留 `label.text = text` | `cannot find 'text' in scope` | 删掉残留行 |
| `rc=$?` 在 `set -u` 下 | `rc: unbound variable` | `rc=0; cmd \|\| rc=$?` |
| IPA 体积 60MB 阈值 | 误判"CPython 未打包" | 改为 12MB |

### 未验证的部分

- **真机运行**：JS 引擎、CPython 初始化、播放链路**全部没有在真机上跑过**
- Python 源：只用 `mock_spider.py` 测过，**没有跑过真实的第三方 `.py` 源**（可能有 requests/bs4 兼容问题）
- 41 个内置 JS 源：Node 侧 harness 跑过一部分，iOS 的 `JSCore` 上没验证

---

## 六、需要的凭证

| 变量 | 用途 | 当前状态 |
|---|---|---|
| `GITHUB_TOKEN` | 推送代码、建 Release | 已配置（本机 iSH） |
| `TG_BOT_TOKEN` | Telegram bot `bian3_bot` | 已配置 |
| `TG_CHAT_ID` | TG 接收 chat id | 已配置 |
| `CF_API_TOKEN` | Cloudflare（中转/托管，目前没用上） | 已配置 |

**注意**：这些在 iSH 本机可用，**CodeMagic 构建机看不到**，必须在 CodeMagic 后台单独配置。

---

## 七、结论

- **代码已完成**，六种源格式全支持，云端编译通过
- **瓶颈是签名分发**，不是代码问题
- **最快路径**：CodeMagic 填 4 个变量 → 构建 → 拿裸 IPA → Windows Sideloadly 重签 → 装机
