/**
 * Xvideos ForwardWidget v1.1.0
 * 分类对齐官网导航：最新/最佳/说中文的/主题(/c/...)
 * 可选 PROXY_BASE / 全局参数「反代前缀」
 * 频道：t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.xvideos.tut",
  title: "AV&国产 - Xvideos",
  version: "1.1.2",
  requiredVersion: "0.0.1",
  description: "热门/最新/搜索 | t.me/nostremby",
  author: "宝宝巴士 | t.me/nostremby",
  site: "https://t.me/nostremby",
  logo: "https://www.xvideos.com/favicon-32x32.png",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "proxy",
      title: "反代前缀",
      type: "input",
      value: "",
      description: "可选。例 https://你的域名/p ；留空直连；403 时填反代或开 VPN"
    }
  ],
  modules: [
    {
      id: "loadHome",
      title: "首页热门",
      functionName: "loadHome",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadNew",
      title: "最新",
      functionName: "loadNew",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadBest",
      title: "最佳影片",
      functionName: "loadBest",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadChinese",
      title: "说中文的",
      functionName: "loadChinese",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadCategory",
      title: "主题分类",
      functionName: "loadCategory",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "cat",
          title: "分类",
          type: "enumeration",
          value: "Asian_Woman-32",
          enumOptions: [
            { title: "亚洲", value: "Asian_Woman-32" },
            { title: "少女", value: "Teen-13" },
            { title: "辣妈", value: "Milf-19" },
            { title: "成熟", value: "Mature-38" },
            { title: "业余", value: "Amateur-65" },
            { title: "巨乳", value: "Big_Tits-23" },
            { title: "巨臀", value: "Big_Ass-24" },
            { title: "口交", value: "Blowjob-15" },
            { title: "肛交", value: "Anal-12" },
            { title: "中出", value: "Creampie-40" },
            { title: "女同", value: "Lesbian-26" },
            { title: "群交", value: "Gangbang-69" },
            { title: "异族", value: "Interracial-27" },
            { title: "丝袜", value: "Stockings-28" },
            { title: "喷出", value: "Squirting-56" },
            { title: "自拍摄像", value: "Cam_Porn-58" },
            { title: "自慰", value: "Solo_and_Masturbation-33" },
            { title: "调教", value: "Femdom-235" },
            { title: "家庭乱搞", value: "Fucked_Up_Family-81" },
            { title: "出轨妻子", value: "Cuckold-237" },
            { title: "黑人", value: "Black_Woman-30" },
            { title: "拉丁", value: "Latina-16" },
            { title: "印度", value: "Indian-89" },
            { title: "AI", value: "AI-239" }
          ]
        }
      ]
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

var HOST = "https://www.xvideos.com";
/** 反代前缀，留空直连。例: "https://你的域名/p" */
var PROXY_BASE = "";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36";
var _proxy = "";

function t(v) {
  return String(v == null ? "" : v).trim();
}
function applyParams(params) {
  params = params || {};
  if (t(params.proxy)) _proxy = t(params.proxy);
}
function activeProxy() {
  return t(_proxy) || t(PROXY_BASE);
}
function siteUrl(pathOrUrl) {
  pathOrUrl = t(pathOrUrl);
  if (!pathOrUrl) return HOST + "/";
  var proxy = activeProxy();
  if (!proxy) {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    if (pathOrUrl.indexOf("//") === 0) return "https:" + pathOrUrl;
    return HOST + (pathOrUrl[0] === "/" ? "" : "/") + pathOrUrl;
  }
  proxy = proxy.replace(/\/$/, "");
  var path = pathOrUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    var m = pathOrUrl.match(/^https?:\/\/[^/]+(\/.*)?$/i);
    path = m && m[1] ? m[1] : "/";
  } else if (path.indexOf("//") === 0) {
    var m2 = path.match(/^\/\/[^/]+(\/.*)?$/);
    path = m2 && m2[1] ? m2[1] : "/";
  } else if (path[0] !== "/") {
    path = "/" + path;
  }
  return proxy + path;
}
function headers(ref) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Referer: ref || HOST + "/"
  };
}
function decodeHtml(s) {
  return t(s)
    .replace(/&comma;/g, ",")
    .replace(/&excl;/g, "!")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, function (_, n) {
      return String.fromCharCode(Number(n));
    });
}
async function getHtml(pathOrUrl) {
  var url = siteUrl(pathOrUrl);
  var res = await Widget.http.get(url, { headers: headers(HOST + "/") });
  var html = res && res.data != null ? String(res.data) : "";
  if (/Just a moment|cf-browser-verification|challenge-platform/i.test(html)) {
    throw new Error(
      "Cloudflare 拦截：请开境外 VPN，或配置 PROXY_BASE / 全局参数「反代前缀」 | t.me/nostremby"
    );
  }
  return html;
}
function absUrl(u) {
  u = t(u);
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf("//") === 0) return "https:" + u;
  return HOST + (u[0] === "/" ? "" : "/") + u;
}
function parseList(html) {
  var out = [];
  var seen = {};
  html = String(html || "");
  // 首页 frame-block；最佳/中文/主题页多为 thumb-block（没有 frame-block）
  var parts = html.split(/(?=<div[^>]*class="[^"]*(?:frame-block|thumb-block)[^"]*")/i);
  for (var i = 1; i < parts.length; i++) {
    var p = parts[i];
    if (!/\/video\./i.test(p)) continue;
    var hm = p.match(/href="(\/video\.[^"]+)"/i);
    if (!hm) continue;
    var href = hm[1];
    if (seen[href]) continue;
    seen[href] = 1;

    var title = "";
    var img = "";
    var dur = "";
    var hd = "";

    // data-video JSON（最佳/中文页封面）
    var jsm = p.match(/data-video='(\{[^']+\})'/i);
    if (jsm) {
      try {
        var js = JSON.parse(jsm[1]);
        if (js && js.sfwThumbUrl) img = String(js.sfwThumbUrl).replace(/\\\//g, "/");
      } catch (e) {}
    }

    // 标题：class="title" title="真实片名"
    var tm =
      p.match(/class="title"\s+title="([^"]+)"/i) ||
      p.match(/class="title"[^>]*title="([^"]+)"/i) ||
      p.match(/class="title"[^>]*>\s*<a[^>]*title="([^"]+)"/i) ||
      p.match(/class="title"[^>]*>\s*<a[^>]*>([^<]+)/i);
    if (tm) title = decodeHtml(tm[1]);
    if (!title || title === "视频" || title === "Video" || title.length < 2) {
      var slug = href.split("/").pop() || "";
      title = decodeHtml(slug.replace(/_/g, " "));
    }

    if (!img) {
      var im =
        p.match(/data-src="(https?:\/\/[^"]+\/(?:xv_|thumb)[^"]*\.(?:jpg|jpeg|png|webp)[^"]*)"/i) ||
        p.match(/data-src="(https?:\/\/[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i) ||
        p.match(/data-src="(https?:\/\/[^"]+)"/i);
      if (im) img = im[1];
    }
    if (img && /blank\.gif|lightbox-blank/i.test(img)) img = "";

    var dm = p.match(/class="duration"[^>]*>([^<]+)/i);
    if (dm) dur = t(dm[1]);
    var hdm = p.match(/video-hd-mark[^>]*>([^<]*)/i);
    if (hdm) hd = t(hdm[1]);

    var remarks = [hd, dur].filter(Boolean).join(" · ");
    var link = absUrl(href);
    out.push({
      id: link,
      type: "url",
      title: title || link,
      coverUrl: img,
      posterPath: img,
      backdropPath: img, posterUrl: img, image: img, pic: img, cover: img,
      description: remarks,
      durationText: dur,
      mediaType: "movie",
      link: link
    });
  }
  return out;
}
function pagePath(base, page) {
  page = Number(page || 1) || 1;
  base = t(base).replace(/\/$/, "");
  // 官网分页规则（除 /new 外）：
  //   第1页 = /path
  //   第2页 = /path/1
  //   第3页 = /path/2  （页码-1）
  // /new 例外：第1页=/new/1，第2页=/new/2
  if (base === "" || base === "/") {
    return page <= 1 ? "/" : "/new/" + page;
  }
  if (base === "/new") {
    return "/new/" + (page <= 1 ? "1" : String(page));
  }
  if (page <= 1) return base;
  return base + "/" + (page - 1);
}
/** 解析 /best/ 当前月份路径，如 /best/2026-08 */
async function resolveBestMonth() {
  try {
    var html = await getHtml("/best/");
    var m = String(html).match(/href="(\/best\/\d{4}-\d{2})(?:\/\d+)?"/i);
    if (m) return m[1];
  } catch (e) {}
  var d = new Date();
  var y = d.getUTCFullYear();
  var mo = d.getUTCMonth() + 1;
  var mm = mo < 10 ? "0" + mo : String(mo);
  return "/best/" + y + "-" + mm;
}

async function loadHome(params) {
  applyParams(params);
  var page = Number(params && params.page) || 1;
  if (page <= 1) return parseList(await getHtml("/"));
  return parseList(await getHtml("/new/" + page));
}
async function loadNew(params) {
  applyParams(params);
  return parseList(await getHtml(pagePath("/new", params && params.page)));
}
async function loadBest(params) {
  applyParams(params);
  var month = await resolveBestMonth();
  return parseList(await getHtml(pagePath(month, params && params.page)));
}
async function loadChinese(params) {
  applyParams(params);
  // 官网：「說中文的色情」→ /lang/chinese
  return parseList(await getHtml(pagePath("/lang/chinese", params && params.page)));
}
async function loadCategory(params) {
  applyParams(params);
  var cat = t((params && params.cat) || "Asian_Woman-32");
  // 官网主题：/c/Asian_Woman-32 、/c/Teen-13 等
  return parseList(await getHtml(pagePath("/c/" + cat, params && params.page)));
}
async function search(params) {
  applyParams(params);
  var kw = t(params && params.keyword);
  if (!kw) return [];
  var page = Number(params.page || 1) || 1;
  // 官网搜索：/?k=xxx&p=0 起算
  var url = "/?k=" + encodeURIComponent(kw) + "&p=" + (page - 1);
  return parseList(await getHtml(url));
}

function extractSources(html) {
  html = String(html || "");
  var list = [];
  var hls = html.match(/setVideoHLS\(\s*['"]([^'"]+)['"]\s*\)/i);
  if (hls) list.push({ name: "HLS", url: hls[1] });
  var high = html.match(/setVideoUrlHigh\(\s*['"]([^'"]+)['"]\s*\)/i);
  if (high) list.push({ name: "High", url: high[1] });
  var low = html.match(/setVideoUrlLow\(\s*['"]([^'"]+)['"]\s*\)/i);
  if (low) list.push({ name: "Low", url: low[1] });
  // 去重
  var seen = {};
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var u = list[i].url;
    if (!u || seen[u]) continue;
    seen[u] = 1;
    out.push(list[i]);
  }
  return out;
}
function extractMeta(html) {
  var title = "";
  var m =
    html.match(/setVideoTitle\(\s*['"]([^'"]+)['"]\s*\)/i) ||
    html.match(/property="og:title"\s+content="([^"]+)"/i) ||
    html.match(/<title>([^<]+)<\/title>/i);
  if (m) title = decodeHtml(m[1]).replace(/\s*-\s*XVIDEOS\.COM\s*$/i, "");
  var cover = "";
  var c =
    html.match(/property="og:image"\s+content="([^"]+)"/i) ||
    html.match(/setThumbUrl\d*\(\s*['"]([^'"]+)['"]\s*\)/i);
  if (c) cover = c[1];
  return { title: title, cover: cover };
}

async function loadDetail(link) {
  applyParams({});
  link = t(typeof link === "object" ? link.link || link.id : link);
  if (!link) return null;
  if (!/^https?:\/\//i.test(link) && link[0] !== "/") link = "/" + link;
  var html = await getHtml(link);
  var meta = extractMeta(html);
  var plays = extractSources(html);
  var full = absUrl(link);
  return {
    id: full,
    type: "url",
    title: meta.title || full,
    coverUrl: meta.cover,
    posterPath: meta.cover,
    backdropPath: meta.cover, posterUrl: meta.cover, image: meta.cover, pic: meta.cover, cover: meta.cover,
    mediaType: "movie",
    link: full,
    videoUrl: plays.length ? plays[0].url : "",
    customHeaders: headers(full)
  };
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['xv', 'xvideos'];
  var __domains = ['xvideos.com', 'xvideos'];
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

  applyParams(params);
  var link = t(params && (params.link || params.id) || "");
  if (!link) return [];
  if (!/^https?:\/\//i.test(link) && link[0] !== "/") link = "/" + link;
  var html = await getHtml(link);
  var plays = extractSources(html);
  var full = absUrl(link);
  var hdr = headers(full);
  return plays.map(function (p) {
    return {
      name: p.name || "Xvideos",
      description: p.name === "HLS" ? "HLS" : "MP4",
      url: p.url,
      playerType: "app",
      customHeaders: hdr
    };
  });
}
