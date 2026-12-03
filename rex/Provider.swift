// Provider.swift — 统一内容源接口 + 各格式实现
import Foundation
import UIKit

protocol Provider: AnyObject {
    var source: Source { get }
    var sections: [Section] { get }
    func list(section: Section, page: Int) async throws -> [MediaItem]
    func search(_ keyword: String) async throws -> [MediaItem]
    func detail(link: String) async throws -> DetailData
    func play(link: String) async throws -> [PlaySource]
    func prepare() async
}

extension Provider {
    func prepare() async { }
}

// MARK: - JS（ForwardWidget / WidgetMetadata / WeBox）

final class JSProvider: Provider {
    let source: Source
    private let runtime: JSRuntime
    private var meta: [String: Any] = [:]

    var sections: [Section] {
        ((meta["modules"] as? [[String: Any]]) ?? []).compactMap { m in
            guard let fn = m["functionName"] as? String else { return nil }
            if (m["type"] as? String) == "stream" { return nil }
            if fn.lowercased().contains("resource") || fn.lowercased() == "loadplay" { return nil }
            return Section(id: fn, title: (m["title"] as? String) ?? "列表", payload: m)
        }
    }

    private var searchFunction: String {
        if let s = meta["search"] as? [String: Any], let f = s["functionName"] as? String { return f }
        return "search"
    }

    private var streamFunction: String {
        if let m = ((meta["modules"] as? [[String: Any]]) ?? []).first(where: { ($0["type"] as? String) == "stream" }),
           let f = m["functionName"] as? String { return f }
        return "loadResource"
    }

    init(_ source: Source) throws {
        self.source = source
        runtime = JSRuntime(namespace: source.id.replacingOccurrences(of: ".", with: "_"))
        guard let code = Library.shared.code(source) else { throw AppError(message: "源文件丢失，请重新导入") }
        let raw = runtime.loadModule(code)
        if let e = (jsonObject(raw) as? [String: Any])?["__error__"] as? String {
            throw AppError(message: "源加载失败：" + e)
        }
        meta = (jsonObject(raw) as? [String: Any]) ?? [:]
        if sections.isEmpty { throw AppError(message: "这个源没有可浏览的列表函数") }
    }

    private func call(_ fn: String, _ arg: [String: Any], timeout: Double = 45) async throws -> Any {
        let raw = await runtime.invoke(fn, argsJSON: jsonString([arg]), timeout: timeout)
        guard let v = jsonObject(raw) else { throw AppError(message: "源返回了非 JSON 数据") }
        if let o = v as? [String: Any], let e = o["__error__"] as? String { throw AppError(message: e) }
        return v
    }

    private func defaults(_ module: [String: Any]) -> [String: Any] {
        var p: [String: Any] = [:]
        for param in (module["params"] as? [[String: Any]]) ?? [] {
            guard let name = param["name"] as? String else { continue }
            if let v = param["value"], !(v is NSNull) { p[name] = v }
            else if (param["type"] as? String) == "enumeration",
                    let opts = param["enumOptions"] as? [[String: Any]], let f = opts.first?["value"] { p[name] = f }
        }
        return p
    }

    func list(section: Section, page: Int) async throws -> [MediaItem] {
        var p = defaults(section.payload)
        let params = (section.payload["params"] as? [[String: Any]]) ?? []
        if params.contains(where: { ($0["name"] as? String) == "page" }) || p["page"] != nil || page > 1 {
            p["page"] = page
        }
        if p["pg"] != nil { p["pg"] = page }
        let v = try await call(section.id, p)
        return normalize(v)
    }

    func search(_ keyword: String) async throws -> [MediaItem] {
        var p: [String: Any] = ["keyword": keyword, "wd": keyword, "key": keyword, "q": keyword, "w": keyword]
        if let s = meta["search"] as? [String: Any] { for (k, v) in defaults(s) { p[k] = v } }
        let v = try await call(searchFunction, p, timeout: 30)
        return normalize(v)
    }

    private func normalize(_ v: Any) -> [MediaItem] {
        if let a = v as? [[String: Any]] { return a.map { MediaItem($0) } }
        if let o = v as? [String: Any] {
            for k in ["items", "list", "childItems", "videos", "data"] {
                if let a = o[k] as? [[String: Any]] { return a.map { MediaItem($0) } }
            }
        }
        if let s = v as? String, s != "null", let a = jsonObject(s) as? [[String: Any]] { return a.map { MediaItem($0) } }
        return []
    }

    func detail(link: String) async throws -> DetailData {
        let v = try await call("loadDetail", ["link": link])
        guard let o = v as? [String: Any] else {
            return DetailData(title: "", cover: "", desc: "", episodes: [], raw: [:])
        }
        let eps = (o["episodeItems"] as? [[String: Any]]) ?? (o["childItems"] as? [[String: Any]]) ?? (o["episodes"] as? [[String: Any]]) ?? []
        var list: [Episode] = []
        for (i, e) in eps.enumerated() {
            var h: [String: String] = [:]
            for (k, val) in (e["customHeaders"] as? [String: Any] ?? [:]) { if let s = val as? String { h[k] = s } }
            if h.isEmpty, let hv = e["headers"] as? [String: Any] { for (k, val) in hv { if let s = val as? String { h[k] = s } } }
            list.append(Episode(
                title: (e["title"] as? String) ?? (e["name"] as? String) ?? "第 \(i + 1) 集",
                link: (e["link"] as? String) ?? (e["id"] as? String) ?? "",
                videoURL: (e["videoUrl"] as? String) ?? "",
                headers: h,
                season: (e["seasonNumber"] as? Int) ?? 1,
                number: (e["episodeNumber"] as? Int) ?? (i + 1)))
        }
        var cover = MediaItem.pick(o, ["coverUrl", "posterUrl", "cover", "pic", "posterPath", "backdropPath", "detailPoster"])
        if cover.hasPrefix("//") { cover = "https:" + cover }
        return DetailData(title: (o["title"] as? String) ?? "", cover: cover,
                          desc: (o["description"] as? String) ?? "", episodes: list, raw: o)
    }

    func play(link: String) async throws -> [PlaySource] {
        let v = try await call(streamFunction, ["link": link, "id": link])
        var out: [PlaySource] = []
        let arr = (v as? [[String: Any]]) ?? ((v as? [String: Any])?["items"] as? [[String: Any]]) ?? []
        for d in arr {
            let u = (d["url"] as? String) ?? (d["playUrl"] as? String) ?? ""
            guard !u.isEmpty else { continue }
            var h: [String: String] = [:]
            for (k, val) in (d["customHeaders"] as? [String: Any] ?? [:]) { if let s = val as? String { h[k] = s } }
            if h.isEmpty, let hv = d["headers"] as? [String: Any] { for (k, val) in hv { if let s = val as? String { h[k] = s } } }
            out.append(PlaySource(name: (d["name"] as? String) ?? "播放", url: u, headers: h))
        }
        return out
    }
}

// MARK: - 通用 HTTP 工具

enum Net {
    static func get(_ url: String, headers: [String: String] = [:], timeout: Double = 20) async throws -> (Int, String) {
        guard let u = URL(string: url) else { throw AppError(message: "地址无效：\(url)") }
        var r = URLRequest(url: u)
        r.timeoutInterval = timeout
        r.setValue("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1", forHTTPHeaderField: "User-Agent")
        for (k, v) in headers { r.setValue(v, forHTTPHeaderField: k) }
        let (d, resp) = try await URLSession.shared.data(for: r)
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        if let s = String(data: d, encoding: .utf8) { return (code, s) }
        if let s = String(data: d, encoding: .isoLatin1) { return (code, s) }
        throw AppError(message: "响应不是文本（HTTP \(code)）")
    }

    static func encode(_ s: String) -> String {
        s.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? s
    }
}

// MARK: - 苹果CMS / JSON 接口源

final class CMSProvider: Provider {
    let source: Source
    let api: String
    private var categories: [Section]?

    var sections: [Section] { categories ?? [Section(id: "", title: "全部", payload: [:])] }

    init(_ s: Source) throws {
        source = s
        api = s.api
        guard !api.isEmpty, URL(string: api) != nil else { throw AppError(message: "接口地址无效") }
    }

    private func url(_ query: String) -> String {
        var base = api
        if !base.contains("?") { base += "?" } else if !base.hasSuffix("&") && !base.hasSuffix("?") { base += "&" }
        return base + query
    }

    private func fetch(_ query: String) async throws -> Any {
        let (code, body) = try await Net.get(url(query))
        guard code >= 200, code < 300 else { throw AppError(message: "接口返回 HTTP \(code)") }
        if let o = jsonObject(body) { return o }
        throw AppError(message: "接口没有返回 JSON（可能是 XML 接口）")
    }

    func prepare() async { await loadCategories() }

    func loadCategories() async {
        guard categories == nil else { return }
        do {
            let o = try await fetch("ac=list")
            if let d = o as? [String: Any], let classes = d["class"] as? [[String: Any]] {
                categories = [Section(id: "", title: "全部", payload: [:])] + classes.compactMap { c in
                    guard let id = c["type_id"].map({ "\($0)" }) else { return nil }
                    return Section(id: id, title: (c["type_name"] as? String) ?? "分类", payload: [:])
                }
            }
        } catch { }
        if categories == nil { categories = [Section(id: "", title: "全部", payload: [:])] }
    }

    func list(section: Section, page: Int) async throws -> [MediaItem] {
        var q = "ac=videolist&pg=\(page)"
        if !section.id.isEmpty { q += "&t=\(Net.encode(section.id))" }
        let o = try await fetch(q)
        return parseList(o)
    }

    func search(_ keyword: String) async throws -> [MediaItem] {
        let o = try await fetch("ac=videolist&wd=\(Net.encode(keyword))")
        return parseList(o)
    }

    private func parseList(_ o: Any) -> [MediaItem] {
        guard let d = o as? [String: Any], let list = d["list"] as? [[String: Any]] else { return [] }
        return list.map { v in
            MediaItem(id: "\(v["vod_id"] ?? "")",
                      title: (v["vod_name"] as? String) ?? "",
                      subtitle: (v["vod_remarks"] as? String) ?? "",
                      cover: MediaItem.pick(v, ["vod_pic", "vod_pic_thumb"]),
                      link: "cms:\(v["vod_id"] ?? "")")
        }
    }

    func detail(link: String) async throws -> DetailData {
        let id = link.hasPrefix("cms:") ? String(link.dropFirst(4)) : link
        let o = try await fetch("ac=detail&ids=\(Net.encode(id))")
        guard let d = o as? [String: Any], let list = d["list"] as? [[String: Any]], let v = list.first else {
            throw AppError(message: "详情为空")
        }
        let eps = CMSProvider.parseEpisodes(playFrom: (v["vod_play_from"] as? String) ?? "",
                                            playURL: (v["vod_play_url"] as? String) ?? "")
        return DetailData(title: (v["vod_name"] as? String) ?? "",
                          cover: MediaItem.pick(v, ["vod_pic", "vod_pic_thumb"]),
                          desc: ((v["vod_content"] as? String) ?? "").replacingOccurrences(of: "<[^>]+>", with: "", options: .regularExpression),
                          episodes: eps, raw: v)
    }

    static func parseEpisodes(playFrom: String, playURL: String) -> [Episode] {
        let groups = playURL.components(separatedBy: "$$$")
        let names = playFrom.components(separatedBy: "$$$")
        var out: [Episode] = []
        for (gi, g) in groups.enumerated() {
            let line = gi < names.count ? names[gi] : "线路\(gi + 1)"
            for (ei, part) in g.components(separatedBy: "#").enumerated() {
                let kv = part.components(separatedBy: "$")
                guard kv.count >= 2 else { continue }
                let name = kv[0].trimmingCharacters(in: .whitespaces)
                let url = kv[1].trimmingCharacters(in: .whitespaces)
                guard !url.isEmpty else { continue }
                out.append(Episode(title: groups.count > 1 ? "\(line) · \(name)" : name,
                                   link: "cmsplay:\(url)", videoURL: url, headers: [:],
                                   season: gi + 1, number: ei + 1))
            }
        }
        return out
    }

    func play(link: String) async throws -> [PlaySource] {
        let u = link.hasPrefix("cmsplay:") ? String(link.dropFirst(8)) : link
        return [PlaySource(name: "播放", url: u, headers: [:])]
    }
}

// MARK: - m3u / txt 播放列表

final class PlaylistProvider: Provider {
    let source: Source
    private var groups: [(String, [Episode])] = []
    private var loaded = false

    var sections: [Section] {
        groups.isEmpty ? [Section(id: "all", title: "全部", payload: [:])]
                       : groups.map { Section(id: $0.0, title: $0.0, payload: [:]) }
    }

    init(_ s: Source) throws {
        source = s
    }

    private func ensure() async throws {
        guard !loaded else { return }
        let (code, body) = try await Net.get(source.api, timeout: 30)
        guard code == 200 else { throw AppError(message: "拉取播放列表失败 HTTP \(code)") }
        var map: [String: [Episode]] = [:]
        var order: [String] = []
        if source.kindEnum == .m3u || body.contains("#EXTINF") {
            var curName = "", curGroup = "未分组", curLogo = ""
            for raw in body.components(separatedBy: "\n") {
                let line = raw.trimmingCharacters(in: .whitespaces)
                if line.isEmpty { continue }
                if line.hasPrefix("#EXTINF") {
                    let after = line.components(separatedBy: ",").dropFirst().joined(separator: ",")
                    curName = after.trimmingCharacters(in: .whitespaces)
                    if let g = PlaylistProvider.attr(line, "group-title"), !g.isEmpty { curGroup = g } else { curGroup = "未分组" }
                    curLogo = PlaylistProvider.attr(line, "tvg-logo") ?? ""
                    if curName.isEmpty { curName = "未命名" }
                } else if line.hasPrefix("#") {
                    continue
                } else {
                    guard line.hasPrefix("http") else { continue }
                    if order.contains(curGroup) == false { order.append(curGroup) }
                    map[curGroup, default: []].append(Episode(title: curName.isEmpty ? line : curName, link: line,
                                                              videoURL: line, headers: [:], season: 1,
                                                              number: (map[curGroup]?.count ?? 0) + 1))
                    curName = ""; curLogo = ""
                    _ = curLogo
                }
            }
        } else {
            var curGroup = "未分组"
            for raw in body.components(separatedBy: "\n") {
                let line = raw.trimmingCharacters(in: .whitespaces)
                if line.isEmpty || line.hasPrefix("//") { continue }
                if line.contains("#genre#") {
                    curGroup = line.components(separatedBy: ",").first ?? "未分组"
                    if curGroup.isEmpty { curGroup = "未分组" }
                    continue
                }
                let parts = line.components(separatedBy: ",")
                guard parts.count >= 2, parts[1].hasPrefix("http") else { continue }
                if !order.contains(curGroup) { order.append(curGroup) }
                map[curGroup, default: []].append(Episode(title: parts[0], link: parts[1], videoURL: parts[1],
                                                          headers: [:], season: 1, number: (map[curGroup]?.count ?? 0) + 1))
            }
        }
        groups = order.map { ($0, map[$0] ?? []) }
        if groups.isEmpty { throw AppError(message: "播放列表是空的") }
        loaded = true
    }

    private static func attr(_ line: String, _ key: String) -> String? {
        guard let r = line.range(of: "\(key)=\"") else { return nil }
        let rest = line[r.upperBound...]
        guard let end = rest.firstIndex(of: "\"") else { return nil }
        return String(rest[..<end])
    }

    func list(section: Section, page: Int) async throws -> [MediaItem] {
        try await ensure()
        let g = groups.first(where: { $0.0 == section.id }) ?? groups.first
        guard page == 1, let g else { return [] }
        return g.1.map { e in
            MediaItem(id: e.link, title: e.title, subtitle: "", cover: "", link: e.link, mediaType: "live")
        }
    }

    func search(_ keyword: String) async throws -> [MediaItem] {
        try await ensure()
        let k = keyword.lowercased()
        return groups.flatMap { $0.1 }.filter { $0.title.lowercased().contains(k) }.prefix(80).map {
            MediaItem(id: $0.link, title: $0.title, subtitle: "", cover: "", link: $0.link, mediaType: "live")
        }
    }

    func detail(link: String) async throws -> DetailData {
        DetailData(title: link, cover: "", desc: "直播源", episodes: [
            Episode(title: "播放", link: link, videoURL: link, headers: [:], season: 1, number: 1)
        ], raw: [:])
    }

    func play(link: String) async throws -> [PlaySource] {
        [PlaySource(name: "播放", url: link, headers: [:])]
    }
}

// MARK: - 会话池

@MainActor
final class SessionPool {
    static let shared = SessionPool()
    private var cache: [String: Provider] = [:]
    private var order: [String] = []

    func provider(_ s: Source) throws -> Provider {
        if let c = cache[s.id] { return c }
        let p: Provider
        switch s.kindEnum {
        case .js: p = try JSProvider(s)
        case .cms: p = try CMSProvider(s)
        case .m3u, .txt: p = try PlaylistProvider(s)
        case .py: p = try PyProvider(s)
        case .tvbox: throw AppError(message: "TVBox 配置需要展开成具体源")
        }
        cache[s.id] = p
        order.append(s.id)
        while order.count > 6 {
            let old = order.removeFirst()
            if old != s.id { cache.removeValue(forKey: old) }
        }
        return p
    }

    /// 兼容旧名
    func session(_ s: Source) throws -> Provider { try provider(s) }

    func clear() { cache.removeAll(); order.removeAll() }
}
