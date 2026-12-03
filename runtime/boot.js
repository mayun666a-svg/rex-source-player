// boot.js —— 宿主在加载 widget.js 之后执行：懒加载 cheerio、把 AES 桥接到 CryptoJS、补几个常用垫片
(function () {
  var G = globalThis;
  function log(m) { try { __nativeLog(JSON.stringify({ level: 'info', message: String(m) })); } catch (e) { } }

  function ensureCheerio() {
    if (G.cheerio && typeof G.cheerio.load === 'function') return G.cheerio;
    var saved = (typeof module !== 'undefined' && module && module.exports) ? module.exports : undefined;
    try { (0, eval)(__nativeCheerioResource('')); } catch (e) { log('cheerio load failed: ' + e); }
    if (!G.cheerio && typeof module !== 'undefined' && module && module.exports && typeof module.exports.load === 'function') {
      G.cheerio = module.exports;
    }
    if (typeof module !== 'undefined' && module) module.exports = saved || {};
    return G.cheerio;
  }

  // 覆盖 Widget.html.load，第一次用到才加载 159KB 的 cheerio
  if (G.Widget && G.Widget.html) {
    var origLoad = G.Widget.html.load;
    G.Widget.html.load = function (html, options, isDocument) {
      var c = ensureCheerio();
      if (!c) throw new Error('HTML 解析库加载失败');
      return c.load(String(html), options, isDocument);
    };
    void origLoad;
  }

  // Widget.crypto.aes* 走纯 JS 的 CryptoJS，避免原生 CommonCrypto 依赖
  if (G.Widget && G.Widget.crypto) {
    G.Widget.crypto.aesEncrypt = function (text, key, iv, options) {
      var o = options || {}, C = G.CryptoJS;
      var k = C.enc.Utf8.parse(String(key));
      var cfg = { padding: C.pad.Pkcs7, mode: (String(o.mode || 'CBC').toUpperCase() === 'ECB') ? C.mode.ECB : C.mode.CBC };
      if (iv) cfg.iv = C.enc.Utf8.parse(String(iv));
      var enc = C.AES.encrypt(C.enc.Utf8.parse(String(text)), k, cfg);
      var fmt = String(o.format || 'base64').toLowerCase();
      if (fmt === 'hex') return enc.ciphertext.toString(C.enc.Hex);
      return enc.toString();
    };
    G.Widget.crypto.aesDecrypt = function (text, key, iv, options) {
      var o = options || {}, C = G.CryptoJS;
      var k = C.enc.Utf8.parse(String(key));
      var cfg = { padding: C.pad.Pkcs7, mode: (String(o.mode || 'CBC').toUpperCase() === 'ECB') ? C.mode.ECB : C.mode.CBC };
      if (iv) cfg.iv = C.enc.Utf8.parse(String(iv));
      var src = String(text);
      var ct = /^[0-9a-fA-F]+$/.test(src) && src.length % 32 === 0 ? { ciphertext: C.enc.Hex.parse(src) } : src;
      var dec = C.AES.decrypt(ct, k, cfg);
      return dec.toString(C.enc.Utf8);
    };
  }

  // 某些模块会用到 TextDecoder / TextEncoder
  if (typeof G.TextDecoder === 'undefined') {
    G.TextDecoder = function () { this.decode = function (buf) { var b = new Uint8Array(buf.buffer || buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); try { return decodeURIComponent(escape(s)); } catch (e) { return s; } }; };
  }
  if (typeof G.TextEncoder === 'undefined') {
    G.TextEncoder = function () { this.encode = function (str) { var u = unescape(encodeURIComponent(String(str))), a = new Uint8Array(u.length); for (var i = 0; i < u.length; i++) a[i] = u.charCodeAt(i); return a; }; };
  }
  if (typeof G.setTimeout === 'undefined') {
    // 无原生定时器：立即执行（仅少数模块用它做 debounce/轮询，立即执行一般可接受）
    G.setTimeout = function (fn) { try { Promise.resolve().then(fn); } catch (e) { } return 0; };
    G.clearTimeout = function () { };
  }
  if (typeof G.queueMicrotask === 'undefined') {
    G.queueMicrotask = function (fn) { Promise.resolve().then(fn); };
  }
  G.__wbEnsureCheerio = ensureCheerio;
})();
