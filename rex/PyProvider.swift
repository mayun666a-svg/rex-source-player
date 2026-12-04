// PyProvider.swift — TVBox 风格 Python 源（内嵌 CPython，符号用 dlsym 取）
import Foundation

final class PyRuntime {
    static let shared = PyRuntime()

    private var runFn: (@convention(c) (UnsafePointer<CChar>) -> Int32)?
    private var ready = false
    private var failure: String?
    private let setupLock = NSLock()
    private let queue = DispatchQueue(label: "rex.python", qos: .userInitiated)

    private static func sym<T>(_ name: String) -> T? {
        guard let p = dlsym(UnsafeMutableRawPointer(bitPattern: -2), name) else { return nil }
        return unsafeBitCast(p, to: T.self)
    }

    static func stdlibHome() -> String? {
        let fm = FileManager.default
        let base = Bundle.main.bundlePath
        for cand in ["python", "Frameworks/python", "stdlib"] {
            let p = base + "/" + cand
            if fm.fileExists(atPath: p + "/lib/python3.15/os.py") { return p }
        }
        return nil
    }

    private func setup() throws {
        setupLock.lock(); defer { setupLock.unlock() }
        if ready { return }
        if let f = failure { throw AppError(message: f) }
        guard let initFn: @convention(c) () -> Void = PyRuntime.sym("Py_Initialize"),
              let run: @convention(c) (UnsafePointer<CChar>) -> Int32 = PyRuntime.sym("PyRun_SimpleString") else {
            failure = "这个安装包没有内嵌 Python 运行时，.py 源无法运行（其它格式不受影响）"
            throw AppError(message: failure!)
        }
        runFn = run
        if let home = PyRuntime.stdlibHome() {
            setenv("PYTHONHOME", home, 1)
            setenv("PYTHONPATH", home + "/lib/python3.15:" + home + "/lib/python3.15/lib-dynload", 1)
        }
        setenv("PYTHONDONTWRITEBYTECODE", "1", 1)
        setenv("PYTHONUTF8", "1", 1)
        initFn()
        // requests / bs4 垫片
        if let shim = Bundle.main.path(forResource: "pyshim", ofType: nil) {
            _ = exec("import sys; sys.path.insert(0, r'\(shim)')")
        }
        ready = true
    }

    @discardableResult
    private func exec(_ code: String) -> Int32 {
        guard let runFn else { return -1 }
        return code.withCString { runFn($0) }
    }

    private func runnerPath() -> String? {
        Bundle.main.path(forResource: "pyspider", ofType: "py")
            ?? Bundle.main.path(forResource: "pyspider", ofType: "py", inDirectory: "runtime")
    }

    /// 在专用串行队列上跑一次调用（Python 解释器状态不跨线程共享）
    func call(mode: String, args: [String: Any], script: String, extend: String, headers: [String: String]) async throws -> [String: Any] {
        try await withCheckedThrowingContinuation { (cont: CheckedContinuation<[String: Any], Error>) in
            queue.async {
                do { cont.resume(returning: try self.runSync(mode: mode, args: args, script: script, extend: extend, headers: headers)) }
                catch { cont.resume(throwing: error) }
            }
        }
    }

    private func runSync(mode: String, args: [String: Any], script: String, extend: String, headers: [String: String]) throws -> [String: Any] {
        try setup()
        guard let runner = runnerPath() else { throw AppError(message: "安装包缺少 pyspider.py") }
        let out = FileManager.default.temporaryDirectory.appendingPathComponent("pyout_\(UUID().uuidString).json")
        let req: [String: Any] = ["script": script, "mode": mode, "args": args,
                                  "extend": extend, "headers": headers]
        setenv("REX_MODE", mode, 1)
        setenv("REX_SRC", script, 1)
        setenv("REX_OUT", out.path, 1)
        setenv("REX_ARGS", jsonString(args), 1)
        setenv("REX_REQUEST", jsonString(req), 1)
        let code = "import runpy;runpy.run_path(r'\(runner)',run_name='__main__')"
        _ = exec(code)
        defer { try? FileManager.default.removeItem(at: out) }
        guard let d = try? Data(contentsOf: out),
              let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else {
            throw AppError(message: "Python 没有返回结果（脚本导入失败或解释器未就绪）")
        }
        if (o["ok"] as? Bool) != true {
            throw AppError(message: (o["error"] as? String) ?? "Python 源执行出错")
        }
        return o
    }
}

@MainActor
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

    private var scriptPath: String { Library.shared.pyDir.appendingPathComponent(source.fileName).path }

    private var ext: String { source.sourceExt }
    private var hdrs: [String: String] { source.headers }

    func prepare() async {
        guard !prepared else { return }
        prepared = true
        do {
            let o = try await PyRuntime.shared.call(mode: "home", args: [:], script: scriptPath, extend: ext, headers: hdrs)
            if let list = o["classes"] as? [[String: Any]] {
                classes = list.compactMap { c in
                    guard let id = c["id"] as? String, !id.isEmpty else { return nil }
                    return (id, (c["name"] as? String) ?? "分类")
                }
            }
        } catch {
            // 分类拿不到时保留默认「全部」，错误留给列表页呈现
        }
    }

    func list(section: Section, page: Int) async throws -> [MediaItem] {
        var args: [String: Any] = ["tid": section.id, "page": page]
        if !section.id.isEmpty { args["extend"] = section.id }
        let o = try await PyRuntime.shared.call(mode: "category", args: args, script: scriptPath, extend: ext, headers: hdrs)
        return PyProvider.items(o["data"])
    }

    func search(_ keyword: String) async throws -> [MediaItem] {
        let o = try await PyRuntime.shared.call(mode: "search", args: ["keyword": keyword], script: scriptPath, extend: ext, headers: hdrs)
        return PyProvider.items(o["data"])
    }

    static func items(_ v: Any?) -> [MediaItem] {
        guard let d = v as? [String: Any], let list = d["list"] as? [[String: Any]] else { return [] }
        return list.compactMap { x in
            let id = "\(x["vod_id"] ?? x["id"] ?? "")"
            guard !id.isEmpty else { return nil }
            return MediaItem(id: id,
                             title: (x["vod_name"] as? String) ?? (x["name"] as? String) ?? id,
                             subtitle: (x["vod_remarks"] as? String) ?? "",
                             cover: MediaItem.pick(x, ["vod_pic", "pic", "cover"]),
                             link: "pydetail:" + id)
        }
    }

    func detail(link: String) async throws -> DetailData {
        let id = link.hasPrefix("pydetail:") ? String(link.dropFirst(9)) : link
        let o = try await PyRuntime.shared.call(mode: "detail", args: ["ids": [id]], script: scriptPath, extend: ext, headers: hdrs)
        guard let d = o["data"] as? [String: Any], let list = d["list"] as? [[String: Any]], let v = list.first else {
            throw AppError(message: "详情为空")
        }
        let from = (v["vod_play_from"] as? String) ?? (v["playFrom"] as? String) ?? ""
        let playURL = (v["vod_play_url"] as? String) ?? (v["playUrl"] as? String) ?? ""
        var eps: [Episode] = []
        let lines = playURL.components(separatedBy: "$$$")
        let names = from.components(separatedBy: "$$$")
        for (gi, line) in lines.enumerated() {
            let flag = gi < names.count ? names[gi] : "\(gi + 1)"
            for (ei, part) in line.components(separatedBy: "#").enumerated() {
                let kv = part.components(separatedBy: "$")
                guard kv.count >= 2, !kv[1].isEmpty else { continue }
                eps.append(Episode(title: lines.count > 1 ? "\(flag) · \(kv[0])" : kv[0],
                                   link: "pyplay:" + flag + "@@@" + kv[1], videoURL: "",
                                   headers: hdrs, season: gi + 1, number: ei + 1))
            }
        }
        return DetailData(title: (v["vod_name"] as? String) ?? "",
                          cover: MediaItem.pick(v, ["vod_pic", "pic"]),
                          desc: ((v["vod_content"] as? String) ?? "")
                            .replacingOccurrences(of: "<[^>]+>", with: "", options: .regularExpression),
                          episodes: eps, raw: v)
    }

    func play(link: String) async throws -> [PlaySource] {
        var flag = "", pid = link
        if link.hasPrefix("pyplay:") { pid = String(link.dropFirst(7)) }
        if let r = pid.range(of: "@@@") {
            flag = String(pid[..<r.lowerBound]); pid = String(pid[r.upperBound...])
        }
        let o = try await PyRuntime.shared.call(mode: "play", args: ["flag": flag, "id": pid],
                                                script: scriptPath, extend: ext, headers: hdrs)
        guard let d = o["data"] as? [String: Any], let u = d["url"] as? String, !u.isEmpty else {
            throw AppError(message: "没有取到播放地址")
        }
        var h = hdrs
        if let extra = d["headers"] as? [String: Any] {
            for (k, val) in extra { if let s = val as? String { h[k] = s } }
        }
        return [PlaySource(name: "播放", url: u, headers: h)]
    }
}
