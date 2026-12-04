// Runtime.swift — JavaScriptCore 宿主：把 ForwardWidget / WidgetMetadata 契约跑起来
import Foundation
import JavaScriptCore
import CryptoKit
import AVFoundation
import UIKit

// MARK: - 桥接请求

struct BridgeRequest: Decodable {
    let method: String
    let params: [String: AnyBox]?
}

struct AnyBox: Decodable {
    let value: Any
    init(from decoder: Decoder) throws {
        let c = try decoder.singleValueContainer()
        if c.decodeNil() { value = NSNull() }
        else if let b = try? c.decode(Bool.self) { value = b }
        else if let i = try? c.decode(Int.self) { value = i }
        else if let d = try? c.decode(Double.self) { value = d }
        else if let s = try? c.decode(String.self) { value = s }
        else if let a = try? c.decode([AnyBox].self) { value = a.map { $0.value } }
        else if let o = try? c.decode([String: AnyBox].self) { value = o.mapValues { $0.value } }
        else { value = NSNull() }
    }
}

func jsonString(_ v: Any) -> String {
    guard JSONSerialization.isValidJSONObject(v) else { return "null" }
    guard let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed]),
          let s = String(data: d, encoding: .utf8) else { return "null" }
    return s
}

func jsonObject(_ s: String) -> Any? {
    s.data(using: .utf8).flatMap { try? JSONSerialization.jsonObject(with: $0, options: [.fragmentsAllowed]) }
}

func jsQuote(_ s: String) -> String {
    guard let d = try? JSONSerialization.data(withJSONObject: [s]),
          let t = String(data: d, encoding: .utf8) else { return "''" }
    return String(t.dropFirst().dropLast())
}

// MARK: - 同步桥

final class SyncBridge {
    let ns: String
    private let defaults = UserDefaults.standard
    private var handles: [String: Data] = [:]

    init(ns: String) { self.ns = ns }

    private func key(_ k: String, _ extra: String = "") -> String { "wb.\(ns).\(extra)\(k)" }

    func run(_ raw: String) -> String? {
        guard let data = raw.data(using: .utf8),
              let req = try? JSONDecoder().decode(BridgeRequest.self, from: data) else { return nil }
        let p: [String: Any] = (req.params ?? [:]).mapValues { $0.value }

        switch req.method {
        case "runtime.capabilities":
            return jsonString(["compute": true, "dom": false, "memoryHls": true,
                               "mediaProcessor": true, "binary": true, "protocol": "0.0.7"])
        case "url.validate":
            let u = p["url"] as? String ?? ""
            return (u.hasPrefix("http://") || u.hasPrefix("https://")) ? jsonString(u) : nil
        case "url.resolve":
            let u = p["url"] as? String ?? "", b = p["base"] as? String ?? ""
            if let base = URL(string: b), let r = URL(string: u, relativeTo: base) { return jsonString(r.absoluteString) }
            return jsonString(u)
        case "url.origin":
            if let c = URLComponents(string: p["url"] as? String ?? ""), let h = c.host {
                return jsonString((c.scheme ?? "https") + "://" + h + (c.port.map { ":\($0)" } ?? ""))
            }
            return jsonString("")

        case "native.cancelled": return jsonString(false)
        case "native.cache.generation": return jsonString(1)
        case "native.cache.seconds": return jsonString(p["seconds"] as? Int ?? 3600)

        case "storage.getItem":
            return jsonString(defaults.string(forKey: key(p["key"] as? String ?? "")) as Any)
        case "storage.setItem":
            defaults.set(p["value"] as? String ?? "", forKey: key(p["key"] as? String ?? ""))
            return nil
        case "storage.removeItem":
            defaults.removeObject(forKey: key(p["key"] as? String ?? "")); return nil
        case "storage.clear":
            for k in defaults.dictionaryRepresentation().keys where k.hasPrefix("wb.\(ns).") {
                defaults.removeObject(forKey: k)
            }
            return nil
        case "storage.keys":
            let pre = "wb.\(ns)."
            return jsonString(defaults.dictionaryRepresentation().keys.filter { $0.hasPrefix(pre) }.map { String($0.dropFirst(pre.count)) })
        case "sharedCache.getItem":
            let k = key(p["key"] as? String ?? "", (p["namespace"] as? String ?? "") + ".")
            return jsonString(defaults.string(forKey: k) as Any)
        case "sharedCache.setItem":
            let k = key(p["key"] as? String ?? "", (p["namespace"] as? String ?? "") + ".")
            defaults.set(p["value"] as? String ?? "", forKey: k); return nil
        case "sharedCache.removeItem":
            let k = key(p["key"] as? String ?? "", (p["namespace"] as? String ?? "") + ".")
            defaults.removeObject(forKey: k); return nil
        case "sharedCache.keys":
            let pre = key("", (p["namespace"] as? String ?? "") + ".")
            return jsonString(defaults.dictionaryRepresentation().keys.filter { $0.hasPrefix(pre) }.map { String($0.dropFirst(pre.count)) })

        case "crypto.encode": return cryptoEncode(p)
        case "crypto.random":
            var b = [UInt8](repeating: 0, count: max(0, p["size"] as? Int ?? 16))
            _ = SecRandomCopyBytes(kSecRandomDefault, b.count, &b)
            return jsonString(b)
        case "crypto.hash": return jsonString(hash(p["text"] as? String ?? "", alg: p["algorithm"] as? String ?? "MD5"))
        case "crypto.hmac": return jsonString(hmac(p["text"] as? String ?? "", key: p["key"] as? String ?? "", alg: p["algorithm"] as? String ?? "SHA256"))
        case "crypto.aes", "crypto.rsa": return jsonString("")
        case "i18n": return jsonString(p["value"] as? String ?? "")

        case "binary.size": return jsonString(handles[p["handle"] as? String ?? ""]?.count ?? 0)
        case "binary.read":
            guard let h = p["handle"] as? String, let d = handles[h] else { return jsonString("") }
            let off = p["offset"] as? Int ?? 0
            let len = p["length"] as? Int ?? (d.count - off)
            let end = min(d.count, off + max(0, len))
            guard off >= 0, off <= end else { return jsonString("") }
            return jsonString(Data(d[off..<end]).base64EncodedString())
        case "binary.slice":
            guard let h = p["handle"] as? String, let d = handles[h] else { return nil }
            let off = p["offset"] as? Int ?? 0
            let len = p["length"] as? Int ?? (d.count - off)
            let nh = "h\(handles.count)"
            handles[nh] = Data(d[max(0, off)..<min(d.count, max(0, off) + max(0, len))])
            return jsonString(nh)
        case "binary.write":
            guard let h = p["handle"] as? String, let b64 = p["data"] as? String,
                  let bytes = Data(base64Encoded: b64) else { return nil }
            var d = handles[h] ?? Data()
            let off = max(0, p["offset"] as? Int ?? 0)
            if d.count < off { d.append(Data(repeating: 0, count: off - d.count)) }
            let end = min(d.count, off + bytes.count)
            d.replaceSubrange(off..<end, with: bytes.prefix(end - off))
            if off + bytes.count > d.count { d.append(bytes.dropFirst(end - off)) }
            handles[h] = d
            return nil
        case "binary.concat":
            var out = Data()
            for h in (p["handles"] as? [String] ?? []) { if let d = handles[h] { out.append(d) } }
            let nh = "h\(handles.count)"; handles[nh] = out
            return jsonString(nh)
        default:
            return nil
        }
    }

    private func cryptoEncode(_ p: [String: Any]) -> String? {
        let text = p["text"] as? String ?? ""
        let from = (p["from"] as? String ?? "utf8").lowercased()
        let to = (p["to"] as? String ?? "base64").lowercased()
        var bytes: Data
        if from == "base64" { bytes = Data(base64Encoded: text) ?? Data() }
        else if from == "latin1" { bytes = Data(text.unicodeScalars.map { UInt8($0.value & 0xff) }) }
        else if from == "hex" { bytes = Data(hexToBytes(text)) }
        else { bytes = Data(text.utf8) }
        if to == "base64" { return jsonString(bytes.base64EncodedString()) }
        if to == "hex" { return jsonString(bytes.map { String(format: "%02x", $0) }.joined()) }
        if to == "latin1" { return jsonString(String(bytes: bytes, encoding: .isoLatin1) ?? "") }
        return jsonString(String(data: bytes, encoding: .utf8) ?? "")
    }

    private func hexToBytes(_ s: String) -> [UInt8] {
        var out: [UInt8] = []; var i = s.startIndex
        while i < s.endIndex {
            let j = s.index(i, offsetBy: 2, limitedBy: s.endIndex) ?? s.endIndex
            if let b = UInt8(s[i..<j], radix: 16) { out.append(b) }
            i = j
        }
        return out
    }

    private func hash(_ s: String, alg: String) -> String {
        let d = Data(s.utf8)
        switch alg.uppercased() {
        case "MD5": return hex(Insecure.MD5.hash(data: d))
        case "SHA1": return hex(Insecure.SHA1.hash(data: d))
        case "SHA256": return hex(SHA256.hash(data: d))
        case "SHA512": return hex(SHA512.hash(data: d))
        default: return ""
        }
    }

    private func hmac(_ s: String, key: String, alg: String) -> String {
        let k = SymmetricKey(data: Data(key.utf8)), m = Data(s.utf8)
        switch alg.uppercased().replacingOccurrences(of: "-", with: "") {
        case "SHA1", "HMACSHA1": return hex(HMAC<Insecure.SHA1>.authenticationCode(for: m, using: k))
        case "SHA512", "HMACSHA512": return hex(HMAC<SHA512>.authenticationCode(for: m, using: k))
        case "MD5": return ""
        default: return hex(HMAC<SHA256>.authenticationCode(for: m, using: k))
        }
    }

    private func hex<S: Sequence>(_ b: S) -> String where S.Element == UInt8 {
        b.map { String(format: "%02x", $0) }.joined()
    }
}

// MARK: - 异步桥

final class AsyncBridge {
    func run(_ raw: String) async throws -> String {
        guard let data = raw.data(using: .utf8),
              let req = try? JSONDecoder().decode(BridgeRequest.self, from: data) else { return "{}" }
        let p: [String: Any] = (req.params ?? [:]).mapValues { $0.value }
        switch req.method {
        case "request": return try await http(p)
        case "tmdb": return try await tmdb(p)
        case "compute": return "{}"
        default: return "{}"
        }
    }

    private func http(_ p: [String: Any]) async throws -> String {
        guard var url = URL(string: p["url"] as? String ?? "") else { return "{}" }
        if let params = p["params"] as? [String: Any], !params.isEmpty,
           var c = URLComponents(url: url, resolvingAgainstBaseURL: false) {
            var items = c.queryItems ?? []
            for (k, v) in params where !(v is NSNull) {
                items.append(URLQueryItem(name: k, value: "\(v)"))
            }
            c.queryItems = items
            if let u = c.url { url = u }
        }
        var r = URLRequest(url: url)
        r.httpMethod = (p["method"] as? String)?.uppercased() ?? "GET"
        let t = (p["timeout"] as? Double) ?? ((p["timeoutMs"] as? Double).map { $0 / 1000 }) ?? 20
        r.timeoutInterval = max(5, t)
        var headers: [String: String] = ["User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"]
        for (k, v) in (p["headers"] as? [String: Any] ?? [:]) {
            if let s = v as? String { headers[k] = s } else { headers[k] = "\(v)" }
        }
        for (k, v) in headers { r.setValue(v, forHTTPHeaderField: k) }
        if let body = p["data"] as? String {
            r.httpBody = body.data(using: .utf8)
            if r.value(forHTTPHeaderField: "Content-Type") == nil { r.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type") }
        } else if let obj = p["data"], !(obj is NSNull), JSONSerialization.isValidJSONObject(obj) {
            r.httpBody = try? JSONSerialization.data(withJSONObject: obj)
            if r.value(forHTTPHeaderField: "Content-Type") == nil { r.setValue("application/json", forHTTPHeaderField: "Content-Type") }
        }
        let cfg = URLSessionConfiguration.ephemeral
        cfg.timeoutIntervalForRequest = r.timeoutInterval
        cfg.httpAdditionalHeaders = ["Accept-Encoding": "gzip, deflate"]
        let session = URLSession(configuration: cfg)
        let (data, resp) = try await session.data(for: r)
        let h = resp as? HTTPURLResponse
        let asBase64 = (p["base64Data"] as? Bool ?? false) || (p["decodable"] as? Bool == false)
        let body = asBase64 ? data.base64EncodedString() : (String(data: data, encoding: .utf8) ?? String(data: data, encoding: .isoLatin1) ?? "")
        var hd: [String: String] = [:]
        for (k, v) in h?.allHeaderFields ?? [:] { hd["\(k)"] = "\(v)" }
        return jsonString(["statusCode": h?.statusCode ?? 0, "status": h?.statusCode ?? 0,
                           "data": body, "body": body, "headers": hd,
                           "url": h?.url?.absoluteString ?? url.absoluteString])
    }

    private func tmdb(_ p: [String: Any]) async throws -> String {
        let api = (p["api"] as? String ?? "").trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        var params = p["params"] as? [String: Any] ?? [:]
        if params["api_key"] == nil && params["language"] == nil { params["language"] = "zh-CN" }
        return try await http(["url": "https://api.themoviedb.org/3/" + api, "method": "GET",
                               "params": params, "headers": ["Accept": "application/json"]])
    }
}

// MARK: - JSRuntime

@MainActor
final class JSRuntime {
    let ctx: JSContext
    let sync: SyncBridge
    let asyncBridge = AsyncBridge()
    var lastError: String?
    private var runtimeLoaded = false

    init(namespace: String) {
        ctx = JSContext() ?? JSContext()!
        sync = SyncBridge(ns: namespace)
        ctx.exceptionHandler = { [weak self] _, e in
            self?.lastError = e?.toString() ?? "未知脚本错误"
        }
        let syncFn: @convention(block) (String) -> String? = { [weak self] raw in self?.sync.run(raw) }
        ctx.setObject(syncFn as AnyObject, forKeyedSubscript: "__nativeSync" as NSString)

        let asyncFn: @convention(block) (String) -> JSValue = { [weak self] raw in
            guard let self else { return JSValue(newPromiseIn: JSContext()!) }
            let key = "p" + UUID().uuidString.replacingOccurrences(of: "-", with: "")
            let promise = self.ctx.evaluateScript(
                "globalThis.__rsv=globalThis.__rsv||{};new Promise(function(res,rej){__rsv[\(jsQuote(key))]={res:res,rej:rej}})"
            )!
            Task { @MainActor in
                do {
                    let out = try await self.asyncBridge.run(raw)
                    self.ctx.evaluateScript("__rsv[\(jsQuote(key))].res(\(jsQuote(out)));delete __rsv[\(jsQuote(key))]")
                } catch {
                    let msg = jsQuote(error.localizedDescription)
                    self.ctx.evaluateScript("__rsv[\(jsQuote(key))].rej(new Error(\(msg)));delete __rsv[\(jsQuote(key))]")
                }
            }
            return promise
        }
        ctx.setObject(asyncFn as AnyObject, forKeyedSubscript: "__nativeAsync" as NSString)

        let logFn: @convention(block) (String) -> Void = { s in print("[js]", s) }
        ctx.setObject(logFn as AnyObject, forKeyedSubscript: "__nativeLog" as NSString)

        let cryptoRes = Self.resource("cryptojs")
        let htmlRes = Self.resource("cheerio")
        for (hook, src) in [("__nativeCryptoResource", cryptoRes), ("__nativeHtmlResource", htmlRes), ("__nativeCheerioResource", htmlRes)] {
            let fn: @convention(block) (String) -> String = { _ in src }
            ctx.setObject(fn as AnyObject, forKeyedSubscript: hook as NSString)
        }
    }

    static func resource(_ name: String) -> String {
        guard let u = Bundle.main.url(forResource: name, withExtension: "js", subdirectory: "runtime"),
              let s = try? String(contentsOf: u, encoding: .utf8) else { return "" }
        return s
    }

    func loadRuntime() {
        guard !runtimeLoaded else { return }
        runtimeLoaded = true
        ctx.evaluateScript(Self.resource("widget"), withSourceURL: URL(string: "wb://runtime/widget.js"))
        ctx.evaluateScript(Self.resource("boot"), withSourceURL: URL(string: "wb://runtime/boot.js"))
    }

    /// 加载模块脚本，返回元数据 JSON（失败时 {"__error__": ...}）
    func loadModule(_ js: String) -> String {
        loadRuntime()
        lastError = nil
        ctx.exception = nil
        ctx.evaluateScript(js, withSourceURL: URL(string: "wb://module.js"))
        if let e = lastError { lastError = nil; return jsonString(["__error__": e]) }
        let raw = ctx.evaluateScript("JSON.stringify(typeof __weboxMetadata==='function'?JSON.parse(__weboxMetadata()):null)")?.toString() ?? "null"
        if let e = lastError { lastError = nil; return jsonString(["__error__": e]) }
        return raw
    }

    /// 调用模块函数，返回 JSON 字符串
    func invoke(_ name: String, argsJSON: String, timeout: Double = 45) async -> String {
        loadRuntime()
        let key = "__wbR" + UUID().uuidString.replacingOccurrences(of: "-", with: "")
        let start = "globalThis.\(key)={done:false,value:null,err:null};" +
            "try{Promise.resolve(__weboxInvoke(\(jsQuote(name)),\(jsQuote(argsJSON))))" +
            ".then(function(v){globalThis.\(key)={done:true,value:v}}," +
            "function(e){globalThis.\(key)={done:true,err:String(e&&e.message||e)}})}" +
            "catch(e){globalThis.\(key)={done:true,err:String(e&&e.message||e)}};"
        ctx.evaluateScript(start)
        let deadline = Date().addingTimeInterval(timeout)
        while Date() < deadline {
            try? await Task.sleep(nanoseconds: 6_000_000)
            let raw = ctx.evaluateScript("JSON.stringify(globalThis.\(key))")?.toString() ?? ""
            guard let o = jsonObject(raw) as? [String: Any], (o["done"] as? Bool) == true else { continue }
            ctx.evaluateScript("delete globalThis.\(key)")
            if let err = o["err"] as? String, !err.isEmpty, err != "<null>" {
                return jsonString(["__error__": err])
            }
            if let v = o["value"] as? String { return v }
            if let v = o["value"], !(v is NSNull) { return jsonString(v) }
            return "null"
        }
        ctx.evaluateScript("delete globalThis.\(key)")
        return jsonString(["__error__": "脚本超时（\(Int(timeout))s）"])
    }
}

// MARK: - 播放器

final class PlayerViewController: AVPlayerViewController {
    static func present(url: String, headers: [String: String] = [:], title: String = "", from vc: UIViewController) {
        guard let u = URL(string: url) else { return }
        let v = PlayerViewController()
        v.entersFullScreenWhenPlaybackBegins = true
        var opts: [String: Any] = [:]
        if !headers.isEmpty { opts["AVURLAssetHTTPHeaderFieldsKey"] = headers }
        let asset = AVURLAsset(url: u, options: opts)
        let item = AVPlayerItem(asset: asset)
        v.player = AVPlayer(playerItem: item)
        v.title = title
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .moviePlayback)
        try? AVAudioSession.sharedInstance().setActive(true)
        vc.present(v, animated: true) { v.player?.play() }
    }
}
