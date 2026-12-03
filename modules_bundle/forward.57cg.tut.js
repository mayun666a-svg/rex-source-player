/**
 * 57吃瓜网 ForwardWidget
 * 站点: https://57cg4.com
 * 列表 /events/{id}/ ，详情提取 m3u8 / mp4
 * 宣传频道: https://t.me/nostremby （欢迎加入 宝宝巴士乐园）
 */
WidgetMetadata = {
  id: "forward.57cg.tut",
  title: "AV&国产 - 57吃瓜",
  version: "1.1.0",
  requiredVersion: "0.0.1",
  description: "分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://t.me/nostremby",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "baseUrl",
      title: "站点域名",
      type: "input",
      value: "https://57cg4.com"
    },
    {
      name: "coverProxy",
      title: "封面代理前缀(防盗链)",
      type: "input",
      value: "",
      description: "封面 CDN 需 Referer。若无图可填代理，如 https://images.weserv.nl/?url= 或自建 Worker"
    }
  ],
  modules: [
    {
      id: "hot",
      title: "热门",
      functionName: "loadHot",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "home",
      title: "首页最新",
      functionName: "loadHome",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "jrcg",
      title: "今日吃瓜",
      functionName: "loadJrcg",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "aichengduanju",
      title: "成人AI短剧",
      functionName: "loadAiDuanju",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "mrds",
      title: "每日大赛",
      functionName: "loadMrds",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "wanghong",
      title: "网红黑料",
      functionName: "loadWanghong",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "video",
      title: "网黄合集",
      functionName: "loadVideo",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "cheating",
      title: "出轨劈腿",
      functionName: "loadCheating",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "live",
      title: "直播擦边",
      functionName: "loadLive",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadResource",
      title: "播放资源",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 0,
      params: []
    }
  ],
  search: {
    title: "搜索",
    functionName: "search",
    params: [
      { name: "keyword", title: "关键词", type: "input" },
      { name: "page", title: "页码", type: "page" }
    ]
  }
};

var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function baseOf(params) {
  return t((params && params.baseUrl) || "https://57cg4.com").replace(/\/+$/, "");
}

function headers(base) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Referer: base + "/"
  };
}

async function fetchHtml(url, base) {
  var resp = await Widget.http.get(url, {
    headers: headers(base),
    timeout: 20
  });
  if (!resp) throw new Error("空响应: " + url);
  if (typeof resp.data === "string") return resp.data;
  if (resp.data != null) return String(resp.data);
  throw new Error("无法读取页面: " + url);
}

function absUrl(base, u) {
  u = t(u);
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.charAt(0) === "/") return base + u;
  return base + "/" + u;
}

function decodeHtml(s) {
  return t(s)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

/** 去掉标题前重复的分类/栏目前缀，只保留正常片名 */
function cleanTitle(title) {
  var raw = decodeHtml(title);
  if (!raw) return "";
  var prefixes = [
    "AI成人短剧",
    "成人AI短剧",
    "每日大赛",
    "今日吃瓜",
    "网红黑料",
    "网黄合集",
    "出轨劈腿",
    "直播擦边",
    "社会事件",
    "明星八卦",
    "热门事件",
    "热门",
    "每日大"
  ];
  var out = raw;
  var changed = true;
  while (changed) {
    changed = false;
    out = t(out);
    for (var i = 0; i < prefixes.length; i++) {
      var p = prefixes[i];
      if (out.indexOf(p) === 0) {
        out = out.slice(p.length).replace(/^[\s\-_|｜·:：]+/, "");
        changed = true;
        break;
      }
    }
  }
  out = t(out);
  return out || raw;
}

function listUrl(base, category, page) {
  page = Number(page || 1) || 1;
  category = t(category || "hot");
  if (category === "home" || category === "") {
    return page <= 1 ? base + "/" : base + "/page/" + page + "/";
  }
  var path = base + "/" + category + "/";
  if (page > 1) path += "?page=" + page;
  return path;
}

function searchUrl(base, keyword, page) {
  page = Number(page || 1) || 1;
  var u = base + "/search/?q=" + encodeURIComponent(keyword);
  if (page > 1) u += "&page=" + page;
  return u;
}

function wrapCover(url, base, proxy) {
  url = t(url);
  if (!url) return "";
  url = absUrl(base, url);
  proxy = t(proxy);
  if (!proxy) return url;
  // 支持两种写法：
  // 1) https://xxx/?url=   → 自动 encode 完整地址
  // 2) https://xxx/proxy?u= → 同上
  if (/[?&]url=$/.test(proxy) || /[?&]u=$/.test(proxy) || /[?&]src=$/.test(proxy)) {
    return proxy + encodeURIComponent(url);
  }
  if (proxy.charAt(proxy.length - 1) === "=") {
    return proxy + encodeURIComponent(url);
  }
  return proxy + (proxy.indexOf("?") >= 0 ? "&url=" : "?url=") + encodeURIComponent(url);
}

function cardHeaders(base) {
  return {
    "User-Agent": UA,
    Referer: base + "/",
    Origin: base
  };
}

/**
 * 解析列表页卡片：/events/{id}/
 * 封面在 <a> 内部的 img，CDN 需 Referer（无 Referer 会 403）
 */
function parseList(html, base, proxy) {
  if (!html) return [];
  var out = [];
  var seen = {};
  // 优先按完整 <a>...</a> 卡片截取，避免切分丢图
  var re = /<a[^>]+href="\/events\/(\d+)\/"[^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(html))) {
    var id = m[1];
    if (seen[id]) continue;
    var body = m[0]; // 含开标签，title/alt 都在这里
    // 只保留带图的主卡片，过滤页脚相关推荐纯文字链
    var im = body.match(
      /(?:src|data-src|data-original)=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i
    );
    if (!im) {
      im = body.match(
        /(?:src|data-src)=["'](\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i
      );
    }
    if (!im) continue; // 无封面的链直接跳过，避免一堆空白卡片
    seen[id] = 1;

    var title = "";
    var tm = body.match(/alt=["']([^"']{2,200})["']/i);
    if (tm) title = tm[1];
    if (!title) {
      tm = body.match(/title=["']([^"']{2,200})["']/i);
      if (tm) title = tm[1];
    }
    if (!title) {
      tm = body.match(/<h[123][^>]*>([^<]{2,200})<\/h/i);
      if (tm) title = tm[1];
    }
    title = cleanTitle(title);
    if (!title) title = "事件 " + id;

    var cover = wrapCover(im[1], base, proxy);
    out.push({
      id: id,
      type: "url",
      title: title,
      coverUrl: cover,
      posterPath: cover,
      backdropPath: cover, posterUrl: cover, image: cover, pic: cover, cover: cover,
      description: "",
      mediaType: "movie",
      link: "cg57:" + id,
      // 部分 Forward 版本加载封面会带上该项
      customHeaders: cardHeaders(base)
    });
  }

  // 兜底：旧切分逻辑（若上面一个都没解析到）
  if (!out.length) {
    var parts = html.split(/(?=<a[^>]+href="\/events\/\d+\/")/i);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var mm = p.match(/href="\/events\/(\d+)\/"/i);
      if (!mm || seen[mm[1]]) continue;
      var id2 = mm[1];
      var im2 = p.match(
        /(?:src|data-src|data-original)="(https?:\/\/[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i
      );
      if (!im2) continue;
      seen[id2] = 1;
      var title2 = "";
      var t2 = p.match(/alt="([^"]{2,200})"/i) || p.match(/title="([^"]{2,200})"/i);
      if (t2) title2 = cleanTitle(t2[1]);
      if (!title2) title2 = "事件 " + id2;
      var cover2 = wrapCover(im2[1], base, proxy);
      out.push({
        id: id2,
        type: "url",
        title: title2,
        coverUrl: cover2,
        posterPath: cover2,
        backdropPath: cover2, posterUrl: cover2, image: cover2, pic: cover2, cover: cover2,
        description: "",
        mediaType: "movie",
        link: "cg57:" + id2,
        customHeaders: cardHeaders(base)
      });
    }
  }
  return out;
}

function extractPlay(html) {
  var sources = [];
  var seen = {};
  function add(url, name) {
    url = t(url);
    if (!url || seen[url]) return;
    if (!/^https?:\/\//i.test(url)) return;
    seen[url] = 1;
    sources.push({ name: name || "播放", url: url });
  }
  var m3 = html.match(/https?:\/\/[^"'\s<>]+\.m3u8[^"'\s<>]*/gi) || [];
  for (var i = 0; i < m3.length; i++) add(m3[i], "HLS");
  var mp = html.match(/https?:\/\/[^"'\s<>]+\.mp4[^"'\s<>]*/gi) || [];
  for (var j = 0; j < mp.length; j++) add(mp[j], "MP4");
  // 兜底：json 字段
  var fields = html.match(
    /["'](?:url|play_url|playUrl|src|file|video)["']\s*:\s*["'](https?:\/\/[^"']+)["']/gi
  );
  if (fields) {
    for (var k = 0; k < fields.length; k++) {
      var um = fields[k].match(/https?:\/\/[^"']+/);
      if (um) {
        var u = um[0];
        if (/\.m3u8/i.test(u)) add(u, "HLS");
        else if (/\.mp4/i.test(u)) add(u, "MP4");
      }
    }
  }
  return sources;
}

function extractTitle(html, fallback) {
  var m = html.match(/property=["']og:title["'][^>]*content=["']([^"']+)/i);
  if (m) return cleanTitle(m[1]);
  m = html.match(/content=["']([^"']+)["'][^>]*property=["']og:title["']/i);
  if (m) return cleanTitle(m[1]);
  m = html.match(/<h1[^>]*>([^<]{2,200})<\/h1>/i);
  if (m) return cleanTitle(m[1]);
  m = html.match(/<title>([^<]+)<\/title>/i);
  if (m) {
    return cleanTitle(m[1].replace(/\s*[-|_｜].*57.*/, "").trim());
  }
  return fallback || "";
}

function extractCover(html, base) {
  var m = html.match(/property=["']og:image["'][^>]*content=["']([^"']+)/i);
  if (m) return absUrl(base, m[1]);
  m = html.match(/content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
  if (m) return absUrl(base, m[1]);
  m = html.match(
    /(?:src|data-src)="(https?:\/\/s\.chigua\.media\/media\/[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i
  );
  if (m) return m[1];
  return "";
}

async function loadByCat(params, category) {
  params = params || {};
  var base = baseOf(params);
  var proxy = t(params.coverProxy || "");
  var page = params.page || 1;
  var url = listUrl(base, category, page);
  var html = await fetchHtml(url, base);
  return parseList(html, base, proxy);
}

async function loadHot(params) {
  return loadByCat(params, "hot");
}
async function loadHome(params) {
  return loadByCat(params, "home");
}
async function loadJrcg(params) {
  return loadByCat(params, "jrcg");
}
async function loadAiDuanju(params) {
  return loadByCat(params, "aichengduanju");
}
async function loadMrds(params) {
  return loadByCat(params, "mrds");
}
async function loadWanghong(params) {
  return loadByCat(params, "wanghong");
}
async function loadVideo(params) {
  return loadByCat(params, "video");
}
async function loadCheating(params) {
  return loadByCat(params, "cheating");
}
async function loadLive(params) {
  return loadByCat(params, "live");
}

async function loadList(params) {
  // 兼容旧调用
  params = params || {};
  return loadByCat(params, t(params.category || "hot"));
}


async function search(params) {
  params = params || {};
  var base = baseOf(params);
  var proxy = t(params.coverProxy || "");
  var kw = t(params.keyword || params.wd || params.q || "");
  if (!kw) return [];
  var page = params.page || 1;
  var url = searchUrl(base, kw, page);
  var html = await fetchHtml(url, base);
  return parseList(html, base, proxy);
}

async function loadDetail(link) {
  var id = t(link);
  // 兼容 params 对象
  if (id && typeof link === "object") {
    id = t(link.link || link.id || "");
  }
  if (!id) return null;
  // 去掉可能的前缀
  var mm = id.match(/events\/(\d+)/);
  if (mm) id = mm[1];
  id = id.replace(/[^0-9]/g, "");
  if (!id) return null;

  var base = baseOf({});
  var pageUrl = base + "/events/" + id + "/";
  var html = await fetchHtml(pageUrl, base);
  var title = extractTitle(html, id);
  var proxy = "";
  try {
    // loadDetail 有的环境不传 globalParams，尽量从 link 对象取
    if (link && typeof link === "object") proxy = t(link.coverProxy || "");
  } catch (e) {}
  var cover = wrapCover(extractCover(html, base), base, proxy);
  var sources = extractPlay(html);
  var best = sources.length ? sources[0].url : "";

  // 简介：截一点正文
  var desc = "";
  var dm = html.match(
    /property=["']og:description["'][^>]*content=["']([^"']+)/i
  );
  if (dm) desc = decodeHtml(dm[1]);

  return {
    id: id,
    type: "url",
    title: title,
    description: desc,
    coverUrl: cover,
    posterPath: cover,
    backdropPath: cover, posterUrl: cover, image: cover, pic: cover, cover: cover,
    videoUrl: best,
    mediaType: "movie",
    link: "cg57:" + id,
    customHeaders: {
      "User-Agent": UA,
      Referer: pageUrl,
      Origin: base
    }
  };
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['cg57'];
  var __domains = ['57cg', 'cg57'];
  if (/^https?:\/\//i.test(__raw)) {
    if (!__domains.length) return [];
    var __hit = false;
    var __low = __raw.toLowerCase();
    for (var __j = 0; __j < __domains.length; __j++) {
      if (__domains[__j] === "*" || __low.indexOf(__domains[__j]) >= 0) {
        __hit = true;
        break;
      }
    }
    if (!__hit) return [];
  } else if (/^magnet:/i.test(__raw)) {
    var __magOk = false;
    for (var __k = 0; __k < __own.length; __k++) {
      if (__own[__k] === "bf" || __own[__k] === "bfplay") { __magOk = true; break; }
    }
    if (!__magOk) return [];
  } else {
    var __m = __raw.match(/^([a-zA-Z][a-zA-Z0-9]{0,16}):/);
    if (!__m) return [];
    var __pref = __m[1].toLowerCase();
    var __ok = false;
    for (var __i = 0; __i < __own.length; __i++) {
      if (__pref === __own[__i]) { __ok = true; break; }
    }
    if (!__ok) return [];
  }

  params = params || {};
  var id = t(params.link || params.id || "");
  if (id.indexOf("cg57:") === 0) id = id.slice(5);
  var mm = id.match(/events\/(\d+)/);
  if (mm) id = mm[1];
  id = id.replace(/[^0-9]/g, "");
  if (!id) return [];

  var base = baseOf(params);
  var pageUrl = base + "/events/" + id + "/";
  var html = await fetchHtml(pageUrl, base);
  var sources = extractPlay(html);
  var hdrs = {
    "User-Agent": UA,
    Referer: pageUrl,
    Origin: base
  };
  return sources.map(function (s, idx) {
    return {
      name: (s.name || "线路") + (sources.length > 1 ? " " + (idx + 1) : ""),
      description: s.name || "",
      url: s.url,
      customHeaders: hdrs
    };
  });
}
