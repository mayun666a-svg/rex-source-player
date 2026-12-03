// Core.swift — 数据模型 / 源库 / 模块会话
import Foundation
import UIKit

// MARK: - 模型

struct Source: Codable, Hashable {
    var id: String
    var title: String
    var fileName: String      // bundle 内 modules/ 或 Documents/js/ 下的文件名
    var builtin: Bool = false
    var logo: String = ""
    var note: String = ""
    var enabled: Bool = true
}

struct MediaItem {
    var id: String
    var title: String
    var subtitle: String
    var cover: String
    var link: String
    var mediaType: String
    var raw: [String: Any]

    init(_ d: [String: Any]) {
        raw = d
        id = "\(d["id"] ?? "")"
        title = (d["title"] as? String) ?? (d["name"] as? String) ?? ""
        subtitle = (d["description"] as? String) ?? (d["subTitle"] as? String) ?? ""
            .replacingOccurrences(of: "\n", with: " ")
        cover = MediaItem.pick(d, ["coverUrl", "posterUrl", "cover", "pic", "image", "posterPath", "backdropPath", "detailPoster", "thumb", "icon"])
        link = (d["link"] as? String) ?? (d["id"] as? String) ?? ""
        mediaType = (d["mediaType"] as? String) ?? (d["type"] as? String) ?? "tv"
        if cover.hasPrefix("//") { cover = "https:" + cover }
    }

    static func pick(_ d: [String: Any], _ keys: [String]) -> String {
        for k in keys {
            if let s = d[k] as? String, !s.isEmpty, s.lowercased().hasPrefix("http") { return s }
        }
        for k in keys {
            if let s = d[k] as? String, !s.isEmpty { return s }
        }
        return ""
    }
}

struct Episode {
    var title: String
    var link: String
    var videoURL: String
    var headers: [String: String]
    var season: Int
    var number: Int
}

struct DetailData {
    var title: String
    var cover: String
    var desc: String
    var episodes: [Episode]
    var raw: [String: Any]
}

struct PlaySource {
    var name: String
    var url: String
    var headers: [String: String]
}

struct AppError: LocalizedError {
    var message: String
    var errorDescription: String? { message }
}

// MARK: - 源库

@MainActor
final class Library {
    static let shared = Library()
    let dir: URL
    var sources: [Source] = []
    var lastWarning = ""

    private var indexURL: URL { dir.appendingPathComponent("sources.json") }
    var jsDir: URL { dir.appendingPathComponent("js", isDirectory: true) }

    init() {
        dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("Rex", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        try? FileManager.default.createDirectory(at: jsDir, withIntermediateDirectories: true)
        if let d = try? Data(contentsOf: indexURL), let s = try? JSONDecoder().decode([Source].self, from: d) {
            sources = s
        }
        if sources.isEmpty { seedBuiltin() }
    }

    func save() {
        if let d = try? JSONEncoder().encode(sources) { try? d.write(to: indexURL, options: .atomic) }
        NotificationCenter.default.post(name: .libraryChanged, object: nil)
    }

    private func seedBuiltin() {
        guard let u = Bundle.main.url(forResource: "manifest", withExtension: "json", subdirectory: "modules"),
              let d = try? Data(contentsOf: u),
              let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
              let list = o["widgets"] as? [[String: Any]] else { return }
        for w in list {
            guard let id = w["id"] as? String, let file = w["file"] as? String else { continue }
            sources.append(Source(id: id, title: (w["title"] as? String) ?? id, fileName: file,
                                  builtin: true, logo: (w["logo"] as? String) ?? "",
                                  note: (w["description"] as? String) ?? ""))
        }
        save()
    }

    func code(_ s: Source) -> String? {
        if s.builtin {
            guard let u = Bundle.main.url(forResource: (s.fileName as NSString).deletingPathExtension, withExtension: "js", subdirectory: "modules") else { return nil }
            return try? String(contentsOf: u, encoding: .utf8)
        }
        return try? String(contentsOf: jsDir.appendingPathComponent(s.fileName), encoding: .utf8)
    }

    func remove(_ id: String) {
        sources.removeAll { $0.id == id }
        save()
    }

    func move(from: Int, to: Int) {
        guard from != to, sources.indices.contains(from), to >= 0, to <= sources.count else { return }
        let s = sources.remove(at: from)
        sources.insert(s, at: min(to, sources.count))
        save()
    }

    // 导入：订阅合集（widgets[]）/ 单个 js / 纯 URL 列表
    func importURLs(_ raw: String) async -> (added: [Source], failed: [String]) {
        var added: [Source] = [], failed: [String] = []
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return (added, ["内容为空"]) }

        // 1) 已是 JSON 订阅体
        if let o = jsonObject(text) as? [String: Any],
           let widgets = (o["widgets"] as? [[String: Any]]) ?? (o["sources"] as? [[String: Any]]) {
            for w in widgets {
                guard let u = w["url"] as? String, let url = URL(string: u) else { continue }
                let title = (w["title"] as? String) ?? (w["name"] as? String) ?? ""
                let r = await importOne(url, title: title)
                added += r.0; failed += r.1
            }
            save()
            return (added, failed)
        }

        // 2) URL 行
        let lines = text.split(whereSeparator: { $0 == "\n" || $0 == "\r" }).map(String.init)
            .map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        for line in lines {
            guard let url = URL(string: line) else { failed.append("无效地址：\(line)"); continue }
            let r = await importOne(url, title: "")
            added += r.0; failed += r.1
        }
        save()
        return (added, failed)
    }

    private func importOne(_ url: URL, title: String) async -> ([Source], [String]) {
        do {
            var req = URLRequest(url: url)
            req.timeoutInterval = 30
            req.setValue("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", forHTTPHeaderField: "User-Agent")
            let (data, resp) = try await URLSession.shared.data(for: req)
            guard let h = resp as? HTTPURLResponse, (200...299).contains(h.statusCode) else {
                return ([], ["\(title.isEmpty ? url.absoluteString : title)：HTTP \((resp as? HTTPURLResponse)?.statusCode ?? 0)"])
            }
            guard data.count < 8 * 1024 * 1024 else { return ([], [(title.isEmpty ? url.lastPathComponent : title) + "：文件超过 8MB"]) }
            guard let text = String(data: data, encoding: .utf8) else {
                return ([], [(title.isEmpty ? url.lastPathComponent : title) + "：不是文本文件"])
            }
            // 子订阅（.rex 里套 .rex）
            if let o = jsonObject(text) as? [String: Any],
               let widgets = (o["widgets"] as? [[String: Any]]) ?? (o["sources"] as? [[String: Any]]) {
                var a: [Source] = [], f: [String] = []
                for w in widgets {
                    guard let us = w["url"] as? String, let u2 = URL(string: us) else { continue }
                    let r = await importOne(u2, title: (w["title"] as? String) ?? (w["name"] as? String) ?? "")
                    a += r.0; f += r.1
                }
                return (a, f)
            }
            return (try addScript(text, title: title, url: url), [])
        } catch {
            return ([], [(title.isEmpty ? url.lastPathComponent : title) + "：" + error.localizedDescription])
        }
    }

    private func addScript(_ text: String, title: String, url: URL) throws -> [Source] {
        let t = text.trimmingCharacters(in: CharacterSet.whitespacesAndNewlines.union(CharacterSet(charactersIn: "\u{FEFF}")))
        guard t.contains("WidgetMetadata") || t.contains("WeBox.define") || t.contains("getPlayinfo") else {
            throw AppError(message: "不是有效的源脚本（缺少 WidgetMetadata）")
        }
        // 校验：能注册出元数据
        let rt = JSRuntime(namespace: "verify")
        let raw = rt.loadModule(t)
        if let e = (jsonObject(raw) as? [String: Any])?["__error__"] as? String {
            throw AppError(message: "脚本执行失败：" + e)
        }
        guard let meta = jsonObject(raw) as? [String: Any], let mid = meta["id"] as? String, !mid.isEmpty else {
            throw AppError(message: "脚本没有注册出 WidgetMetadata.id")
        }
        let name = "\(mid).js".replacingOccurrences(of: "/", with: "_")
        try t.write(to: jsDir.appendingPathComponent(name), atomically: true, encoding: .utf8)
        var s = Source(id: mid, title: title.isEmpty ? ((meta["title"] as? String) ?? mid) : title,
                       fileName: name, builtin: false,
                       logo: (meta["logo"] as? String) ?? "", note: (meta["description"] as? String) ?? "")
        s.enabled = true
        if let i = sources.firstIndex(where: { $0.id == mid }) { sources[i] = s } else { sources.append(s) }
        _ = url
        return [s]
    }
}

extension Notification.Name {
    static let libraryChanged = Notification.Name("rex.libraryChanged")
}

// MARK: - 模块会话

final class ModuleSession {
    let source: Source
    let runtime: JSRuntime
    var meta: [String: Any] = [:]

    /// 可浏览的模块（排除播放资源类）
    var browseModules: [[String: Any]] {
        ((meta["modules"] as? [[String: Any]]) ?? []).filter { m in
            guard let fn = m["functionName"] as? String else { return false }
            if (m["type"] as? String) == "stream" { return false }
            if fn.lowercased().contains("resource") || fn.lowercased().contains("play") { return false }
            return true
        }
    }

    var searchFunction: String {
        if let s = meta["search"] as? [String: Any], let f = s["functionName"] as? String { return f }
        return "search"
    }

    var streamFunction: String {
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
    }

    private func call(_ fn: String, _ arg: [String: Any], timeout: Double = 45) async throws -> Any {
        let raw = await runtime.invoke(fn, argsJSON: jsonString([arg]), timeout: timeout)
        guard let v = jsonObject(raw) else { throw AppError(message: "源返回了非 JSON 数据") }
        if let o = v as? [String: Any], let e = o["__error__"] as? String { throw AppError(message: e) }
        return v
    }

    func defaults(for module: [String: Any]) -> [String: Any] {
        var p: [String: Any] = [:]
        for param in (module["params"] as? [[String: Any]]) ?? [] {
            guard let name = param["name"] as? String else { continue }
            if let v = param["value"], !(v is NSNull) { p[name] = v }
            else if (param["type"] as? String) == "enumeration", let opts = param["enumOptions"] as? [[String: Any]], let f = opts.first?["value"] { p[name] = f }
        }
        return p
    }

    func list(module: [String: Any], page: Int) async throws -> [MediaItem] {
        guard let fn = module["functionName"] as? String else { return [] }
        var p = defaults(for: module)
        if (module["params"] as? [[String: Any]])?.contains(where: { ($0["name"] as? String) == "page" }) == true {
            p["page"] = page
        }
        let v = try await call(fn, p)
        return normalize(v)
    }

    func search(keyword: String) async throws -> [MediaItem] {
        var p: [String: Any] = ["keyword": keyword, "wd": keyword, "key": keyword, "q": keyword]
        if let s = meta["search"] as? [String: Any] { for (k, v) in defaults(for: s) { p[k] = v } }
        let v = try await call(searchFunction, p)
        return normalize(v)
    }

    private func normalize(_ v: Any) -> [MediaItem] {
        if let a = v as? [[String: Any]] { return a.map { MediaItem($0) } }
        if let o = v as? [String: Any] {
            for k in ["items", "list", "childItems", "videos", "data"] {
                if let a = o[k] as? [[String: Any]] { return a.map { MediaItem($0) } }
            }
        }
        if let s = v as? String, s != "null", let arr = jsonObject(s) as? [[String: Any]] {
            return arr.map { MediaItem($0) }
        }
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
            if h.isEmpty, let hv = (e["headers"] as? [String: Any]) {
                for (k, val) in hv { if let s = val as? String { h[k] = s } }
            }
            let ep = Episode(
                title: (e["title"] as? String) ?? (e["name"] as? String) ?? "第 \(i + 1) 集",
                link: (e["link"] as? String) ?? (e["id"] as? String) ?? "",
                videoURL: (e["videoUrl"] as? String) ?? "",
                headers: h,
                season: (e["seasonNumber"] as? Int) ?? 1,
                number: (e["episodeNumber"] as? Int) ?? (i + 1))
            list.append(ep)
        }
        var cover = MediaItem.pick(o, ["coverUrl", "posterUrl", "cover", "pic", "posterPath", "backdropPath", "detailPoster"])
        if cover.hasPrefix("//") { cover = "https:" + cover }
        return DetailData(title: (o["title"] as? String) ?? "",
                          cover: cover,
                          desc: (o["description"] as? String) ?? "",
                          episodes: list,
                          raw: o)
    }

    func play(link: String) async throws -> [PlaySource] {
        let v = try await call(streamFunction, ["link": link])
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

// MARK: - 会话缓存

@MainActor
final class SessionPool {
    static let shared = SessionPool()
    private var cache: [String: ModuleSession] = [:]
    private var order: [String] = []

    func session(_ s: Source) throws -> ModuleSession {
        if let c = cache[s.id] { return c }
        let ns = try ModuleSession(s)
        cache[s.id] = ns
        order.append(s.id)
        while order.count > 4 {
            let old = order.removeFirst()
            cache.removeValue(forKey: old)
        }
        return ns
    }

    func clear() { cache.removeAll(); order.removeAll() }
}

// MARK: - 历史

struct HistoryEntry: Codable {
    var sourceID: String
    var sourceTitle: String
    var title: String
    var link: String
    var cover: String
    var time: Double
}

@MainActor
final class History {
    static let shared = History()
    private let key = "rex.history"
    var entries: [HistoryEntry] {
        get {
            guard let d = UserDefaults.standard.data(forKey: key),
                  let a = try? JSONDecoder().decode([HistoryEntry].self, from: d) else { return [] }
            return a
        }
        set {
            let trimmed = Array(newValue.prefix(30))
            if let d = try? JSONEncoder().encode(trimmed) { UserDefaults.standard.set(d, forKey: key) }
        }
    }
    func add(_ e: HistoryEntry) {
        var a = entries.filter { !($0.sourceID == e.sourceID && $0.link == e.link) }
        a.insert(e, at: 0)
        entries = a
    }
    func clear() { UserDefaults.standard.removeObject(forKey: key) }
}
