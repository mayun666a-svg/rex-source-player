// 离线校验 Package.swift —— 不依赖 UIKit，覆盖跨格式的纯数据解析逻辑
// 执行：swift package init --type library && 用自动生成的 Package.swift 中的 target 直接引用本文件
import Foundation

enum SourceKind: String, Codable, CaseIterable {
    case js, cms, m3u, txt, py, tvbox
}

struct Episode: Equatable {
    var title: String
    var link: String
    var videoURL: String
    var headers: [String: String]
    var season: Int
    var number: Int
}

// ---- 与 rex/Core.swift 中 ParserKit 保持同步 ----
enum ParserKit {
    static func parseCMS(playFrom: String, playURL: String) -> [Episode] {
        let groups = playURL.components(separatedBy: "$$$")
        let names = playFrom.components(separatedBy: "$$$")
        var out: [Episode] = []
        for (gi, g) in groups.enumerated() {
            let line = gi < names.count ? names[gi] : "线路\(gi + 1)"
            for (ei, part) in g.components(separatedBy: "#").enumerated() {
                let kv = part.components(separatedBy: "$")
                guard kv.count >= 2 else { continue }
                let url = kv[1].trimmingCharacters(in: .whitespaces)
                guard !url.isEmpty else { continue }
                out.append(Episode(title: groups.count > 1 ? "\(line) · \(kv[0])" : kv[0],
                                   link: "cmsplay:" + url, videoURL: url, headers: [:],
                                   season: gi + 1, number: ei + 1))
            }
        }
        return out
    }

    static func parsePlaylist(_ body: String, isM3U: Bool) -> [(String, [Episode])] {
        var map: [String: [Episode]] = [:]
        var order: [String] = []
        func add(_ g: String, _ name: String, _ url: String) {
            if !order.contains(g) { order.append(g) }
            map[g, default: []].append(Episode(title: name.isEmpty ? url : name, link: url, videoURL: url,
                                               headers: [:], season: 1, number: (map[g]?.count ?? 0) + 1))
        }
        if isM3U || body.contains("#EXTINF") {
            var name = "", group = "未分组"
            for raw in body.components(separatedBy: "\n") {
                let line = raw.trimmingCharacters(in: .whitespaces)
                if line.isEmpty { continue }
                if line.hasPrefix("#EXTINF") {
                    name = line.components(separatedBy: ",").dropFirst().joined(separator: ",")
                        .trimmingCharacters(in: .whitespaces)
                    if let g = attr(line, "group-title"), !g.isEmpty { group = g } else { group = "未分组" }
                } else if !line.hasPrefix("#"), line.hasPrefix("http") {
                    add(group, name, line)
                    name = ""
                }
            }
        } else {
            var group = "未分组"
            for raw in body.components(separatedBy: "\n") {
                let line = raw.trimmingCharacters(in: .whitespaces)
                if line.isEmpty || line.hasPrefix("//") { continue }
                if line.contains("#genre#") {
                    let g = line.components(separatedBy: ",").first ?? ""
                    group = g.isEmpty ? "未分组" : g
                    continue
                }
                let parts = line.components(separatedBy: ",")
                if parts.count >= 2, parts[1].hasPrefix("http") { add(group, parts[0], parts[1]) }
            }
        }
        return order.map { ($0, map[$0] ?? []) }
    }

    static func attr(_ line: String, _ key: String) -> String? {
        guard let r = line.range(of: "\(key)=\"") else { return nil }
        let rest = line[r.upperBound...]
        guard let end = rest.firstIndex(of: "\"") else { return nil }
        return String(rest[..<end])
    }

    // 从任意文本判定源类型（导入分流的核心规则）
    static func detect(name: String, body: String) -> SourceKind? {
        let t = body.trimmingCharacters(in: .whitespacesAndNewlines)
        if t.contains("WidgetMetadata") || t.contains("WeBox.define") { return .js }
        if (name as NSString).pathExtension.lowercased() == "py" { return .py }
        if t.hasPrefix("#EXTM3U") { return .m3u }
        if t.contains("#genre#") { return .txt }
        if t.contains("\"sites\"") || t.contains("\"widgets\"") { return .tvbox }
        if t.contains("api.php/provide/vod") { return .cms }
        return nil
    }
}

// ---- 断言 ----
var failed = 0
func check(_ ok: Bool, _ label: String) {
    print((ok ? "OK   " : "FAIL ") + label)
    if !ok { failed += 1 }
}

let eps = ParserKit.parseCMS(playFrom: "线路A$$$线路B",
                             playURL: "第1集$https://v/1.m3u8#第2集$https://v/2.m3u8$$$第1集$https://v2/1.m3u8")
check(eps.count == 3, "CMS 多线路集数=3")
check(eps[0].season == 1 && eps[2].season == 2, "CMS 线路映射到 season")
check(eps[0].link == "cmsplay:https://v/1.m3u8", "CMS 播放链接前缀")
check(eps[0].title.contains("线路A"), "CMS 多线路标题带线路名")

let single = ParserKit.parseCMS(playFrom: "m3u8", playURL: "EP01$https://v/1.m3u8")
check(single.count == 1 && single[0].title == "EP01", "CMS 单线路标题不带线路名")

let m3u = """
#EXTM3U
#EXTINF:-1 tvg-logo="x" group-title="央视",CCTV-1
http://live.example.com/cctv1.m3u8
#EXTINF:-1 group-title="央视",CCTV-2
http://live.example.com/cctv2.m3u8
#EXTINF:-1 group-title="卫视",湖南卫视
http://live.example.com/hunan.m3u8
"""
let g1 = ParserKit.parsePlaylist(m3u, isM3U: true)
check(g1.count == 2, "M3U 分组数=2")
check(g1[0].1.count == 2 && g1[0].0 == "央视", "M3U 央视 2 台")
check(g1[1].1.first?.title == "湖南卫视", "M3U 卫视标题")

let txt = """
央视频道,#genre#
CCTV-1,http://a/1.m3u8
CCTV-2,http://a/2.m3u8
卫视频道,#genre#
东方卫视,http://b/1.m3u8
"""
let g2 = ParserKit.parsePlaylist(txt, isM3U: false)
check(g2.count == 2 && g2[0].1.count == 2, "TXT 分类与条目数")
check(g2[1].0 == "卫视频道", "TXT 第二分组名")

check(ParserKit.detect(name: "a.js", body: "WidgetMetadata = {id:'x'}") == .js, "识别 JS 源")
check(ParserKit.detect(name: "a.py", body: "class Spider: pass") == .py, "识别 Python 源")
check(ParserKit.detect(name: "a.txt", body: m3u) == .m3u, "识别 M3U")
check(ParserKit.detect(name: "b.txt", body: txt) == .txt, "识别 TXT 直播源")
check(ParserKit.detect(name: "tvbox.json", body: "{\"sites\":[{\"key\":\"a\"}]}") == .tvbox, "识别 TVBox 配置")
check(ParserKit.detect(name: "api", body: "https://x/api.php/provide/vod/") == .cms, "识别 CMS 接口")

if failed == 0 { print("ALL PASS") } else { print("\(failed) FAILED") }
exit(failed == 0 ? 0 : 1)
