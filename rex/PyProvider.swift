// PyProvider.swift — TVBox 风格 Python 源（内嵌 CPython，符号用 dlsym 取，未启用时优雅报错）
import Foundation
import UIKit

final class PyRuntime {
    static let shared = PyRuntime()

    private var initFn: (@convention(c) () -> Void)?
    private var runFn: (@convention(c) (UnsafePointer<CChar>) -> Int32)?
    private var ready = false
    private var failed: String?
    private let lock = NSLock()

    private static func sym<T>(_ name: String) -> T? {
        guard let p = dlsym(UnsafeMutableRawPointer(bitPattern: -2), name) else { return nil } // RTLD_DEFAULT
        return unsafeBitCast(p, to: T.self)
    }

    func prepare() throws {
        lock.lock(); defer { lock.unlock() }
        if ready { return }
        if let f = failed { throw AppError(message: f) }
        guard let fi: @convention(c) () -> Void = PyRuntime.sym("Py_Initialize"),
              let fr: @convention(c) (UnsafePointer<CChar>) -> Int32 = PyRuntime.sym("PyRun_SimpleString") else {
            failed = "当前安装包没有内嵌 Python 运行时，无法运行 .py 源（其它格式的源不受影响）"
            throw AppError(message: failed!)
        }
        initFn = fi; runFn = fr

        if let home = PyRuntime.stdlibHome() {
            setenv("PYTHONHOME", home, 1)
            setenv("PYTHONPATH", home + "/lib/python3.15:" + home + "/lib/python3.15/lib-dynload:" + home + "/lib/python3.15/site-packages", 1)
        }
        setenv("PYTHONDONTWRITEBYTECODE", "1", 1)
        fi()
        // 把 requests / bs4 垫片加进 sys.path
        if let pad = Bundle.main.path(forResource: "pyshim", ofType: nil) {
            _ = exec("import sys; sys.path.insert(0, r'\(pad)')")
        }
        ready = true
    }

    static func stdlibHome() -> String? {
        let fm = FileManager.default
        let base = Bundle.main.bundlePath
        for cand in ["python", "python3.15", "stdlib"] {
            let p = base + "/" + cand
            if fm.fileExists(atPath: p + "/lib") { return p }
        }
        // 兜底：在 bundle 里找 lib/python3*
        if let items = try? fm.contentsOfDirectory(atPath: base) {
            for it in items where it.lowercased().contains("python") {
                let p = base + "/" + it
                if fm.fileExists(atPath: p + "/lib") { return p }
            }
        }
        return nil
    }

    @discardableResult
    func exec(_ code: String) -> Int32 {
        guard let runFn else { return -1 }
        return code.withCString { runFn($0) }
    }

    /// 运行一次源调用，返回解析后的 JSON
    func call(mode: String, args: [String: Any], script: String) throws -> [String: Any] {
        try prepare()
        let tmp = FileManager.default.temporaryDirectory
        let out = tmp.appendingPathComponent("pyout_\(UUID().uuidString).json")
        guard let runner = Bundle.main.path(forResource: "pyspider", ofType: "py") else {
            throw AppError(message: "缺少 pyspider.py")
        }
        setenv("REX_MODE", mode, 1)
        setenv("REX_SRC", script, 1)
        setenv("REX_OUT", out.path, 1)
        setenv("REX_ARGS", jsonString(args), 1)
        let code = "import runpy;runpy.run_path(r'\(runner)',run_name='__main__')"
        let rc = exec(code)
        if rc != 0, !FileManager.default.fileExists(atPath: out.path) {
            throw AppError(message: "Python 执行失败（返回码 \(rc)）")
        }
        guard let d = try? Data(contentsOf: out), let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else {
            throw AppError(message: "Python 没有输出结果")
        }
        try? FileManager.default.removeItem(at: out)
        if (o["ok"] as? Bool) != true {
            throw AppError(message: (o["error"] as? String) ?? "Python 源出错")
        }
        return o
    }
}

final class PyProvider: Provider {
    let source: Source
    private var classes: [(String, String)] = []
    private var prepared = false

    var sections: [Section] {
        classes.isEmpty ? [Section(id: "", title: "全部", payload: [:])]
                        : classes.map { Section(id: $0.0, title: $0.1, payload: [:]) }
    }

    init(_ s: Source) throws {
        source = s
        guard !s.fileName.isEmpty else { throw AppError(message: "Python 源文件丢失") }
    }

    private var scriptPath: String { Library.shared.jsDir.appendingPathComponent(source.fileName).path }

    func prepare() async {
        guard !prepared else { return }
        prepared = true
        do {
            let o = try PyRuntime.shared.call(mode: "home", args: [:], script: scriptPath)
            if let list = o["classes"] as? [[String: Any]] {
                classes = list.compactMap { c in
                    guard let id = c["id"] as? String, !id.isEmpty else { return nil }
                    return (id, (c["name"] as? String) ?? "分类")
                }
            }
        } catch { }
    }

    func list(section: Section, page: Int) async throws -> [MediaItem] {
        let o = try PyRuntime.shared.call(mode: "category",
                                          args: ["tid": section.id, "page": page], script: scriptPath)
        return PyProvider.items(o["data"])
    }

    func search(_ keyword: String) async throws -> [MediaItem] {
        let o = try PyRuntime.shared.call(mode: "search", args: ["keyword": keyword], script: scriptPath)
        return PyProvider.items(o["data"])
    }

    static func items(_ v: Any?) -> [MediaItem] {
        guard let d = v as? [String: Any], let list = (d["list"] as? [[String: Any]]) ?? (d as? Any as? [[String: Any]]) else { return [] }
        return list.compactMap { x in
            let id = "\(x["vod_id"] ?? x["id"] ?? "")"
            guard !id.isEmpty else { return nil }
            return MediaItem(id: id, title: (x["vod_name"] as? String) ?? (x["name"] as? String) ?? id,
                             subtitle: (x["vod_remarks"] as? String) ?? "",
                             cover: MediaItem.pick(x, ["vod_pic", "pic", "cover"]),
                             link: "py:\(id)")
        }
    }

    func detail(link: String) async throws -> DetailData {
        let id = link.hasPrefix("py:") ? String(link.dropFirst(3)) : link
        let o = try PyRuntime.shared.call(mode: "detail", args: ["ids": [id]], script: scriptPath)
        guard let d = o["data"] as? [String: Any], let list = d["list"] as? [[String: Any]], let v = list.first else {
            throw AppError(message: "详情为空")
        }
        let eps = CMSProvider.parseEpisodes(playFrom: (v["vod_play_from"] as? String) ?? "",
                                            playURL: (v["vod_play_url"] as? String) ?? "")
        return DetailData(title: (v["vod_name"] as? String) ?? "",
                          cover: MediaItem.pick(v, ["vod_pic", "pic"]),
                          desc: ((v["vod_content"] as? String) ?? "").replacingOccurrences(of: "<[^>]+>", with: "", options: .regularExpression),
                          episodes: eps, raw: v)
    }

    func play(link: String) async throws -> [PlaySource] {
        // link 形如 "py:内容id" 或 "py:flag@@@id"
        var flag = "", pid = link
        if link.hasPrefix("py:") { pid = String(link.dropFirst(3)) }
        if let r = pid.range(of: "@@@") {
            flag = String(pid[..<r.lowerBound]); pid = String(pid[r.upperBound...])
        }
        let o = try PyRuntime.shared.call(mode: "play", args: ["flag": flag, "id": pid], script: scriptPath)
        guard let d = o["data"] as? [String: Any], let u = d["url"] as? String, !u.isEmpty else {
            throw AppError(message: "没有取到播放地址")
        }
        return [PlaySource(name: "播放", url: u, headers: [:])]
    }
}

extension Provider {
    func prepare() async { }
}
