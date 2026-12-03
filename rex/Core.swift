// Core.swift — 数据模型 / 源库 / 历史
import Foundation
import UIKit

// MARK: - 模型

enum SourceKind: String, Codable {
    case js       // ForwardWidget / WidgetMetadata / WeBox 脚本
    case cms      // 苹果CMS / JSON / XML 接口
    case m3u      // m3u / m3u8 播放列表
    case txt      // txt 直播源
    case py       // TVBox Python 源
    case tvbox    // TVBox 配置（导入时展开成多个 cms）
}

struct Source: Codable, Hashable {
    var id: String
    var title: String
    var kind: String = SourceKind.js.rawValue
    var fileName: String = ""     // js/py 脚本文件名
    var api: String = ""          // cms/m3u/txt 地址
    var builtin: Bool = false
    var logo: String = ""
    var note: String = ""
    var enabled: Bool = true
    var sourceExt: String = ""                  // TVBox 站点 ext / 初始化参数
    var headers: [String: String] = [:]         // 源自带请求头

    enum CodingKeys: String, CodingKey { case id, title, kind, fileName, api, builtin, logo, note, enabled, sourceExt, headers }

    init(id: String, title: String, kind: String = SourceKind.js.rawValue, fileName: String = "",
         api: String = "", builtin: Bool = false, logo: String = "", note: String = "", enabled: Bool = true,
         sourceExt: String = "", headers: [String: String] = [:]) {
        self.id = id; self.title = title; self.kind = kind; self.fileName = fileName
        self.api = api; self.builtin = builtin; self.logo = logo; self.note = note; self.enabled = enabled
        self.sourceExt = sourceExt; self.headers = headers
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = try c.decode(String.self, forKey: .id)
        title = try c.decode(String.self, forKey: .title)
        kind = (try? c.decode(String.self, forKey: .kind)) ?? SourceKind.js.rawValue
        fileName = (try? c.decode(String.self, forKey: .fileName)) ?? ""
        api = (try? c.decode(String.self, forKey: .api)) ?? ""
        builtin = (try? c.decode(Bool.self, forKey: .builtin)) ?? false
        logo = (try? c.decode(String.self, forKey: .logo)) ?? ""
        note = (try? c.decode(String.self, forKey: .note)) ?? ""
        enabled = (try? c.decode(Bool.self, forKey: .enabled)) ?? true
        sourceExt = (try? c.decode(String.self, forKey: .sourceExt)) ?? ""
        headers = (try? c.decode([String: String].self, forKey: .headers)) ?? [:]
    }

    var kindEnum: SourceKind { SourceKind(rawValue: kind) ?? .js }
}

struct Section {
    var id: String
    var title: String
    var payload: [String: Any] = [:]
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
        subtitle = ((d["description"] as? String) ?? (d["subTitle"] as? String) ?? "").replacingOccurrences(of: "\n", with: " ")
        cover = MediaItem.pick(d, ["coverUrl", "posterUrl", "cover", "pic", "image", "posterPath", "backdropPath", "detailPoster", "thumb", "icon"])
        link = (d["link"] as? String) ?? (d["id"] as? String) ?? ""
        mediaType = (d["mediaType"] as? String) ?? (d["type"] as? String) ?? "tv"
        if cover.hasPrefix("//") { cover = "https:" + cover }
    }

    init(id: String, title: String, subtitle: String, cover: String, link: String, mediaType: String = "tv") {
        self.id = id; self.title = title; self.subtitle = subtitle
        self.cover = cover; self.link = link; self.mediaType = mediaType; self.raw = [:]
    }

    static func pick(_ d: [String: Any], _ keys: [String]) -> String {
        for k in keys { if let s = d[k] as? String, !s.isEmpty, s.lowercased().hasPrefix("http") { return s } }
        for k in keys { if let s = d[k] as? String, !s.isEmpty { return s } }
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
    var pyDir: URL { dir.appendingPathComponent("py", isDirectory: true) }

    init() {
        dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("Rex", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        try? FileManager.default.createDirectory(at: jsDir, withIntermediateDirectories: true)
        try? FileManager.default.createDirectory(at: pyDir, withIntermediateDirectories: true)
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
            sources.append(Source(id: id, title: (w["title"] as? String) ?? id, kind: SourceKind.js.rawValue,
                                  fileName: file, builtin: true,
                                  logo: (w["logo"] as? String) ?? "", note: (w["description"] as? String) ?? ""))
        }
        save()
    }

    func code(_ s: Source) -> String? {
        if s.builtin {
            guard let u = Bundle.main.url(forResource: (s.fileName as NSString).deletingPathExtension,
                                          withExtension: (s.fileName as NSString).pathExtension,
                                          subdirectory: "modules") else { return nil }
            return try? String(contentsOf: u, encoding: .utf8)
        }
        return try? String(contentsOf: jsDir.appendingPathComponent(s.fileName), encoding: .utf8)
    }

    func remove(_ id: String) {
        sources.removeAll { $0.id == id }
        save()
    }

    // MARK: 导入

    /// 本地文件导入（js / py / rex / json / m3u / txt）
    func importLocalFile(_ url: URL) async -> (added: [Source], failed: [String]) {
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        guard let data = try? Data(contentsOf: url), data.count < 16 * 1024 * 1024 else {
            return ([], [url.lastPathComponent + "：读取失败或文件过大"])
        }
        guard let text = String(data: data, encoding: .utf8) else {
            return ([], [url.lastPathComponent + "：不是文本文件"])
        }
        let ext = url.pathExtension.lowercased()
        let title = url.deletingPathExtension().lastPathComponent
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        do {
            switch ext {
            case "py":
                let r = try addPython(trimmed, title: title, api: ""); save(); return (r, [])
            case "js":
                let r = try addScript(trimmed, title: title, url: nil); save(); return (r, [])
            case "rex", "json":
                if let o = jsonObject(trimmed) as? [String: Any] {
                    return await importJSONObject(o, base: nil)
                }
                if trimmed.contains("WidgetMetadata") || trimmed.contains("WeBox.define") {
                    let r = try addScript(trimmed, title: title, url: nil); save(); return (r, [])
                }
                return ([], [title + "：JSON 里没有 widgets / sites"])
            case "m3u", "m3u8", "txt":
                let fake = URL(string: "file://" + url.path)!
                let r = try addPlaylist(trimmed, title: title, url: fake,
                                        kind: trimmed.hasPrefix("#EXTM3U") ? .m3u : .txt)
                save(); return (r, [])
            default:
                if trimmed.contains("WidgetMetadata") || trimmed.contains("WeBox.define") {
                    let r = try addScript(trimmed, title: title, url: nil); save(); return (r, [])
                }
                return ([], [title + "：不支持的扩展名 ." + ext])
            }
        } catch {
            return ([], [title + "：" + error.localizedDescription])
        }
    }

    func importURLs(_ raw: String) async -> (added: [Source], failed: [String]) {
        var added: [Source] = [], failed: [String] = []
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return (added, ["内容为空"]) }

        // 直接粘贴脚本内容
        if text.contains("WidgetMetadata") || text.contains("WeBox.define") || text.contains("getPlayinfo") {
            do { added += try addScript(text, title: "", url: nil) } catch { failed.append(error.localizedDescription) }
            save(); return (added, failed)
        }
        if text.contains("import ") && (text.contains("def ") || text.contains("class ")) {
            do { added += try addPython(text, title: "", api: "") } catch { failed.append(error.localizedDescription) }
            save(); return (added, failed)
        }
        if text.hasPrefix("{") || text.hasPrefix("[") || text.contains("\"widgets\"") || text.contains("\"sites\"") {
            if let o = jsonObject(text) as? [String: Any] {
                let r = await importJSONObject(o, base: nil)
                save(); return r
            }
        }

        // URL 行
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
        let abs = url.absoluteString
        let low = abs.lowercased()
        if low.contains("provide/vod") || low.contains("api.php/provide") {
            let name = title.isEmpty ? (url.host ?? "CMS 源") : title
            let src = Source(id: "cms:" + abs, title: name, kind: SourceKind.cms.rawValue,
                             api: abs, note: "苹果CMS JSON 接口")
            upsert(src); save()
            return ([src], [])
        }
        do {
            var req = URLRequest(url: url)
            req.timeoutInterval = 30
            req.setValue("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", forHTTPHeaderField: "User-Agent")
            let (data, resp) = try await URLSession.shared.data(for: req)
            guard let h = resp as? HTTPURLResponse, (200...299).contains(h.statusCode) else {
                return ([], ["\(title.isEmpty ? url.absoluteString : title)：HTTP \((resp as? HTTPURLResponse)?.statusCode ?? 0)"])
            }
            guard data.count < 16 * 1024 * 1024 else { return ([], [(title.isEmpty ? url.lastPathComponent : title) + "：文件超过 16MB"]) }
            guard let text = String(data: data, encoding: .utf8) else {
                return ([], [(title.isEmpty ? url.lastPathComponent : title) + "：不是文本文件"])
            }
            let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)

            // 订阅合集
            if let o = jsonObject(trimmed) as? [String: Any],
               (o["widgets"] as? [[String: Any]])?.isEmpty == false || (o["sites"] as? [[String: Any]])?.isEmpty == false {
                return await importJSONObject(o, base: url)
            }
            // 脚本
            if trimmed.contains("WidgetMetadata") || trimmed.contains("WeBox.define") || trimmed.contains("getPlayinfo") {
                return (try addScript(trimmed, title: title, url: url), [])
            }
            // Python 源
            if url.pathExtension.lowercased() == "py" || (trimmed.contains("import ") && trimmed.contains("def ") && !trimmed.contains("WidgetMetadata")) {
                return (try addPython(trimmed, title: title, api: url.absoluteString), [])
            }
            // m3u / txt
            if trimmed.hasPrefix("#EXTM3U") { return (try addPlaylist(trimmed, title: title, url: url, kind: .m3u), []) }
            if trimmed.contains("#genre#") || (trimmed.contains(",") && trimmed.contains("http") && !trimmed.contains("<")) {
                return (try addPlaylist(trimmed, title: title, url: url, kind: .txt), [])
            }
            return ([], [(title.isEmpty ? url.lastPathComponent : title) + "：未识别的格式"])
        } catch {
            return ([], [(title.isEmpty ? url.lastPathComponent : title) + "：" + error.localizedDescription])
        }
    }

    private func importJSONObject(_ o: [String: Any], base: URL?) async -> ([Source], [String]) {
        var added: [Source] = [], failed: [String] = []
        if let widgets = o["widgets"] as? [[String: Any]] {
            for w in widgets {
                guard let us = w["url"] as? String else { continue }
                let u = URL(string: us, relativeTo: base)?.absoluteURL ?? URL(string: us)
                guard let u else { continue }
                let r = await importOne(u, title: (w["title"] as? String) ?? (w["name"] as? String) ?? "")
                added += r.0; failed += r.1
            }
        }
        if let sites = o["sites"] as? [[String: Any]] {
            for s in sites {
                let name = (s["name"] as? String) ?? (s["key"] as? String) ?? "未命名"
                let type = (s["type"] as? Int) ?? 0
                guard let api = s["api"] as? String, !api.isEmpty else { continue }
                // type 1 = CMS JSON / 0 = XML；type 3 = 需 jar/py，跳过
                if type == 0 || type == 1 {
                    var src = Source(id: "cms:" + name + ":" + api, title: name, kind: SourceKind.cms.rawValue, api: api,
                                     note: type == 1 ? "JSON 接口源" : "XML 接口源")
                    src.enabled = true
                    upsert(src); added.append(src)
                } else if type == 3 {
                    let ext = (s["ext"] as? String) ?? ""
                    if ext.lowercased().hasSuffix(".py"), let eu = URL(string: ext), eu.scheme?.hasPrefix("http") == true {
                        let r = await importOne(eu, title: name)
                        added += r.0
                        failed += r.1
                    } else {
                        failed.append(name + "：spider 需要 jar/quickjs 运行时，暂不支持")
                    }
                }
            }
        }
        if let lives = o["lives"] as? [[String: Any]] {
            for l in lives {
                guard let us = l["url"] as? String, !us.isEmpty else { continue }
                let name = (l["name"] as? String) ?? "直播源"
                var src = Source(id: "live:" + name, title: name, kind: SourceKind.m3u.rawValue, api: us, note: "直播源")
                src.enabled = true; upsert(src); added.append(src)
            }
        }
        save()
        return (added, failed)
    }

    private func upsert(_ s: Source) {
        if let i = sources.firstIndex(where: { $0.id == s.id }) { sources[i] = s } else { sources.append(s) }
    }

    private func addScript(_ text: String, title: String, url: URL?) throws -> [Source] {
        let t = text.trimmingCharacters(in: CharacterSet.whitespacesAndNewlines.union(CharacterSet(charactersIn: "\u{FEFF}")))
        guard t.contains("WidgetMetadata") || t.contains("WeBox.define") || t.contains("getPlayinfo") else {
            throw AppError(message: "不是有效的源脚本（缺少 WidgetMetadata）")
        }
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
        let s = Source(id: mid, title: title.isEmpty ? ((meta["title"] as? String) ?? mid) : title,
                       kind: SourceKind.js.rawValue, fileName: name, api: url?.absoluteString ?? "",
                       logo: (meta["logo"] as? String) ?? "", note: (meta["description"] as? String) ?? "")
        upsert(s)
        return [s]
    }

    static func safeModuleName(_ title: String) -> String {
        var out = ""
        for ch in title.lowercased() {
            if ch.isASCII, ch.isLetter || ch.isNumber { out.append(ch) }
            else if ch == "_" || ch == "-" { out.append("_") }
            if out.count >= 24 { break }
        }
        return out.isEmpty ? "source" : out
    }

    private func addPython(_ text: String, title: String, api: String, ext: String = "") throws -> [Source] {
        guard text.contains("def ") || text.contains("class ") else { throw AppError(message: "不是有效的 Python 源") }
        let name = Library.safeModuleName(title.isEmpty ? "python" : title) + "_" + String(UUID().uuidString.prefix(6)) + ".py"
        try text.write(to: pyDir.appendingPathComponent(name), atomically: true, encoding: .utf8)
        let s = Source(id: "py:" + name, title: title.isEmpty ? "Python 源" : title,
                       kind: SourceKind.py.rawValue, fileName: name, api: api,
                       note: "TVBox Python 源", sourceExt: ext)
        upsert(s)
        return [s]
    }

    private func addPlaylist(_ text: String, title: String, url: URL, kind: SourceKind) throws -> [Source] {
        let name = (title.isEmpty ? url.deletingPathExtension().lastPathComponent : title)
        let s = Source(id: "\(kind.rawValue):" + url.absoluteString, title: name, kind: kind.rawValue,
                       api: url.absoluteString, note: kind == .m3u ? "m3u 播放列表" : "txt 直播源")
        upsert(s)
        return [s]
    }
}

extension Notification.Name {
    static let libraryChanged = Notification.Name("rex.libraryChanged")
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

// MARK: - 静态解析工具（离线可测）

enum ParserKit {
    /// 苹果CMS 播放串：from="A$$$B"，url="第1集$http://x#第2集$http://y$$$..."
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

    /// M3U / TXT 直播源 → [(分组, 条目)]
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
}
