# Rex 源播放器

Rex 风格的 iOS 多格式源聚合播放器：把不同格式的源统一导入、按分类浏览、搜索、看详情、选集播放。

## 支持的源

| 格式 | 导入方式 | 运行方式 |
|---|---|---|
| Rex / ForwardWidget 订阅（`.rex` / `.json`，含 `"widgets":[...]`） | 粘贴订阅地址或文件 | 内置 JavaScriptCore 跑 WidgetMetadata 脚本 |
| 单个 JS 源（`WidgetMetadata` / `WeBox.define`） | 粘贴地址 / 直接粘贴脚本 / 从文件导入 `.js` | 同上，自带 cheerio、CryptoJS、Widget.http/storage 桥 |
| 苹果CMS 接口（JSON，`ac=videolist`） | 粘贴接口地址（含 `api.php/provide/vod`）/ 从文件导入 | 原生解析 ac=list、ac=videolist、ac=detail |
| TVBox 配置（`.json`，含 `"sites"`） | 粘贴地址 / 文件导入 | 展开为 CMS 源；`ext` 为 `.py` 地址的 spider 导入为 Python 源 |
| TVBox Python 源（`.py`，Spider 类） | 粘贴 `.py` 地址 / 文件导入 | 内嵌 CPython 3.15 跑 `homeContent/categoryContent/searchContent/detailContent/playerContent` |
| M3U / m3u8 播放列表 | 粘贴地址 / 文件导入 | 按 `group-title` 分组 |
| TXT 直播源（`频道名,#genre#` 格式） | 粘贴地址 / 文件导入 | 按 `#genre#` 分组 |

不支持（导入时会明确提示，不会假装能跑）：TVBox `type:3` 的 jar / quickjs 爬虫、需要浏览器嗅探的 `parse:1` 播放、需要登录的网盘分享。

Python 源依赖：内嵌 CPython 3.15 + `pyshim/requests.py`（urllib 实现）+ `pyshim/bs4`（html.parser 实现）。只覆盖标准库与这两个常用库；需要 lxml / PyCryptodome / execjs 等第三方包的源会报导入错误。

## 构建

在 Mac 上（Xcode 或 Command Line Tools）：

```sh
./build_mac.sh              # 完整包：内嵌 CPython 3.15 + 41 个内置 JS 源
NO_PY=1 ./build_mac.sh      # 精简包：不含 Python 运行时（.py 源不可用，其它格式正常）
```

产物 `Rex-1.0.0.ipa`（arm64，最低 iOS 17），未签名，需要用自己的证书或 AltStore/SideStore 重签。

## 使用

1. 首页右上角 `+` → 粘贴订阅地址 / 源地址，一行一个；或「源管理 → 从文件导入」选择本地 `.js/.py/.rex/.json/.m3u/.txt`
2. 点源卡片进入浏览页，顶部胶囊切换分类，下拉刷新、滚到底翻页
3. 点海报进详情页，选集后自动解析播放地址

## 目录

- `rex/`：Swift 源码（UI、Provider、JS 运行时、Python 运行时桥）
- `runtime/`：widget.js / boot.js / cheerio.js / cryptojs.js / pyspider.py
- `modules_bundle/`：内置 41 个 JS 源 + manifest.json
- `pyshim/`：Python 的 requests / bs4 兼容层
- `tests/fixtures/py/mock_spider.py`：Python 源五接口的测试夹具
