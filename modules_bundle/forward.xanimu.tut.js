/**
 * Xanimu ForwardWidget
 * 站点: https://xanimu.one
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.xanimu.tut",
  title: "AV&国产 - Xanimu",
  version: "1.1.0",
  requiredVersion: "0.0.1",
  description: "成人动漫 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://xanimu.one",
  detailCacheDuration: 300,
  modules: [
    {
      id: "loadLatest",
      title: "最新",
      functionName: "loadLatest",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "load3d",
      title: "3D",
      functionName: "load3d",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadHentai",
      title: "Hentai",
      functionName: "loadHentai",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadCartoon",
      title: "Cartoon",
      functionName: "loadCartoon",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadUncensored",
      title: "无码",
      functionName: "loadUncensored",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadFuta",
      title: "扶他",
      functionName: "loadFuta",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadFurry",
      title: "Furry",
      functionName: "loadFurry",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadGames",
      title: "Games",
      functionName: "loadGames",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadGenshin",
      title: "原神",
      functionName: "loadGenshin",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadNaruto",
      title: "火影",
      functionName: "loadNaruto",
      cacheDuration: 600,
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

var BASE = "https://xanimu.one";
var API = BASE + "/wp-json/wp/v2";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function hdrs(ref) {
  return {
    "User-Agent": UA,
    Accept: "application/json, text/html, */*",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Referer: ref || BASE + "/"
  };
}

function mediaHeaders(pageUrl) {
  return {
    "User-Agent": UA,
    Referer: pageUrl || BASE + "/",
    Origin: BASE,
    Accept: "*/*"
  };
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  item.pic = pic;
  item.cover = pic;
  return item;
}

function decodeHtml(s) {
  s = t(s);
  return s
    .replace(/&#(\d+);/g, function (_, n) {
      return String.fromCharCode(parseInt(n, 10));
    })
    .replace(/&#x([0-9a-fA-F]+);/g, function (_, n) {
      return String.fromCharCode(parseInt(n, 16));
    })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'");
}

async function fetchText(url, ref) {
  var res = await Widget.http.get(url, { headers: hdrs(ref || BASE + "/") });
  var body = res && (res.data != null ? res.data : res);
  if (typeof body === "object") return body;
  return typeof body === "string" ? body : body ? String(body) : "";
}

function makeLink(id, title, pic, pageUrl) {
  return (
    "xa:" +
    id +
    "||" +
    encodeURIComponent(title || "") +
    "||" +
    encodeURIComponent(pic || "") +
    "||" +
    encodeURIComponent(pageUrl || "")
  );
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  var pageUrl = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || "");
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("xa:") === 0) link = link.slice(3);
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      listTitle = listTitle || decodeURIComponent(parts[1] || "");
      listPic = listPic || decodeURIComponent(parts[2] || "");
      pageUrl = decodeURIComponent(parts[3] || "");
    } catch (e) {}
  }
  // 纯 URL
  if (/^https?:\/\//i.test(link)) {
    pageUrl = pageUrl || link;
    var m = link.match(/\/(\d{3,})(?:-[^/]*)?\/?$/);
    if (m) link = m[1];
  }
  return {
    id: t(link),
    listTitle: listTitle,
    listPic: listPic,
    pageUrl: pageUrl
  };
}

function pickFeatured(post) {
  try {
    var emb = post._embedded || {};
    var fm = (emb["wp:featuredmedia"] || [])[0];
    if (!fm) return "";
    if (fm.source_url) return fm.source_url;
    var sizes = (fm.media_details && fm.media_details.sizes) || {};
    var order = ["medium_large", "medium", "large", "thumbnail", "full"];
    for (var i = 0; i < order.length; i++) {
      if (sizes[order[i]] && sizes[order[i]].source_url)
        return sizes[order[i]].source_url;
    }
  } catch (e) {}
  return "";
}

function mapPosts(list) {
  if (!list || !list.length) return [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var p = list[i];
    var id = String(p.id);
    var title = decodeHtml((p.title && p.title.rendered) || p.slug || id);
    var pageUrl = p.link || BASE + "/" + id + "/";
    var pic = pickFeatured(p);
    var row = {
      id: "xa:" + id,
      type: "url",
      title: title,
      name: title,
      description: "",
      mediaType: "movie",
      link: makeLink(id, title, pic, pageUrl)
    };
    out.push(fillCover(row, pic));
  }
  return out;
}

async function loadPosts(params, query) {
  var page = parseInt(params && params.page, 10) || 1;
  var url =
    API +
    "/posts?per_page=24&page=" +
    page +
    "&_embed=1&_fields=id,link,title,slug,_links,_embedded";
  if (query) url += "&" + query;
  try {
    var data = await fetchText(url);
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e) {
        data = [];
      }
    }
    if (!Array.isArray(data)) data = [];
    return mapPosts(data);
  } catch (e) {
    return [];
  }
}

async function loadLatest(params) {
  return loadPosts(params, "");
}
async function load3d(params) {
  return loadPosts(params, "categories=5");
}
async function loadHentai(params) {
  return loadPosts(params, "categories=5519");
}
async function loadCartoon(params) {
  return loadPosts(params, "categories=40241");
}
async function loadUncensored(params) {
  return loadPosts(params, "categories=9467");
}
async function loadFuta(params) {
  return loadPosts(params, "categories=8");
}
async function loadFurry(params) {
  return loadPosts(params, "categories=4");
}
async function loadGames(params) {
  return loadPosts(params, "categories=22");
}
async function loadGenshin(params) {
  return loadPosts(params, "categories=40979");
}
async function loadNaruto(params) {
  return loadPosts(params, "categories=614");
}

async function search(params) {
  params = params || {};
  var key = t(params.keyword || params.wd || params.q);
  if (!key) return [];
  return loadPosts(params, "search=" + encodeURIComponent(key));
}

/** 从 embed / 详情页提取 high/low 正片 */
function extractSources(html, pageUrl) {
  html = String(html || "");
  var found = [];
  var seen = {};
  function add(u, name) {
    u = t(u);
    if (!u || seen[u]) return;
    if (/trailer/i.test(u)) return;
    if (!/\.mp4/i.test(u)) return;
    seen[u] = 1;
    found.push({ url: u, name: name || "MP4" });
  }
  // video src
  var m = html.match(/<video[^>]+src=["']([^"']+)["']/i);
  if (m) add(m[1], /_high/i.test(m[1]) ? "高清" : "默认");
  // sources
  var re = /<source[^>]+src=["']([^"']+)["']/gi;
  var sm;
  while ((sm = re.exec(html))) {
    var u = sm[1];
    var name = /_high/i.test(u) ? "高清" : /_low/i.test(u) ? "标清" : "MP4";
    add(u, name);
  }
  // 全文
  var all = html.match(/https?:\/\/[^"'\\s]*nosofiles\.com[^"'\\s]*\.mp4[^"'\\s]*/gi) || [];
  for (var i = 0; i < all.length; i++) {
    if (/trailer/i.test(all[i])) continue;
    add(all[i], /_high/i.test(all[i]) ? "高清" : /_low/i.test(all[i]) ? "标清" : "MP4");
  }
  // 高清优先
  found.sort(function (a, b) {
    var ah = /_high/i.test(a.url) ? 0 : /_low/i.test(a.url) ? 2 : 1;
    var bh = /_high/i.test(b.url) ? 0 : /_low/i.test(b.url) ? 2 : 1;
    return ah - bh;
  });
  return found;
}

async function resolvePlay(id, pageUrl) {
  id = t(id);
  var urls = [];
  if (pageUrl) urls.push(pageUrl);
  urls.push(BASE + "/embed/" + encodeURIComponent(id));
  urls.push(BASE + "/" + encodeURIComponent(id) + "/");
  urls.push(BASE + "/zh-CN/" + encodeURIComponent(id) + "/");

  var title = "";
  var pic = "";
  var sources = [];
  var used = "";

  for (var i = 0; i < urls.length; i++) {
    try {
      var html = await fetchText(urls[i], BASE + "/");
      if (typeof html !== "string" || html.length < 300) continue;
      var srcs = extractSources(html, urls[i]);
      if (srcs.length) {
        sources = srcs;
        used = urls[i];
        var tm =
          html.match(/property="og:title"\s+content="([^"]+)"/i) ||
          html.match(/<title>([^<]+)/i);
        if (tm) title = decodeHtml(tm[1].replace(/\s*-\s*xanimu.*$/i, ""));
        var pm = html.match(/property="og:image"\s+content="([^"]+)"/i);
        if (pm) pic = pm[1];
        if (!pic) {
          var post = html.match(/poster=["']([^"']+)["']/i);
          if (post) pic = post[1];
        }
        break;
      }
    } catch (e) {}
  }
  return { sources: sources, title: title, pic: pic, ref: used || urls[0] };
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id) return null;
  var info = await resolvePlay(p.id, p.pageUrl);
  var title = p.listTitle || info.title || p.id;
  var pic = p.listPic || info.pic;
  var mh = mediaHeaders(info.ref || BASE + "/embed/" + p.id);
  // 不把裸地址塞进 videoUrl（CDN 要 Referer；部分环境还会 CF）
  var detail = {
    id: "xa:" + p.id,
    type: "url",
    title: title,
    name: title,
    description: info.sources.length ? "" : "未解析到正片",
    mediaType: "movie",
    link: makeLink(p.id, title, pic, info.ref || p.pageUrl),
    videoUrl: "",
    playerType: "app",
    customHeaders: mh,
    headers: mh,
    httpHeaders: mh
  };
  return fillCover(detail, pic);
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['xa'];
  var __domains = [];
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
  var raw = t(
    params.link ||
      params.id ||
      (params.item && (params.item.link || params.item.id)) ||
      ""
  );
  var p = parseLink(raw);
  if (!p.id) return [];
  var info = await resolvePlay(p.id, p.pageUrl);
  if (!info.sources.length) return [];
  var mh = mediaHeaders(info.ref || BASE + "/embed/" + p.id);
  return info.sources.map(function (s) {
    return {
      name: s.name,
      description: "Xanimu",
      url: s.url,
      playerType: "app",
      customHeaders: mh,
      headers: mh,
      httpHeaders: mh
    };
  });
}
