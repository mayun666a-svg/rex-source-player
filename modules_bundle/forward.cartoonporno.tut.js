/**
 * Cartoonporno ForwardWidget
 * 站点: https://www.cartoonporno.cc
 * 播放反代: https://toon.flix.qzz.io
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.cartoonporno.tut",
  title: "AV&国产 - Cartoonporno",
  version: "1.4.0",
  requiredVersion: "0.0.1",
  description: "分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://www.cartoonporno.cc",
  detailCacheDuration: 300,
  modules: [
    {
      id: "loadNew",
      title: "最新",
      functionName: "loadNew",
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
      id: "load3d",
      title: "3D",
      functionName: "load3d",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadBigAss",
      title: "Big Ass",
      functionName: "loadBigAss",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadSexy",
      title: "Sexy",
      functionName: "loadSexy",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadStockings",
      title: "Stockings",
      functionName: "loadStockings",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadTits",
      title: "Tits",
      functionName: "loadTits",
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

var BASE = "https://www.cartoonporno.cc";
var PROXY = "https://toon.flix.qzz.io/p";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function hdrs(ref) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Referer: ref || BASE + "/"
  };
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  if (pic.indexOf("//") === 0) pic = "https:" + pic;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  item.pic = pic;
  item.cover = pic;
  return item;
}

async function fetchHtml(url, ref) {
  var res = await Widget.http.get(url, { headers: hdrs(ref || BASE + "/") });
  var body = res && (res.data != null ? res.data : res);
  return typeof body === "string" ? body : body ? String(body) : "";
}

function absPic(pic) {
  pic = t(pic);
  if (!pic) return "";
  if (pic.indexOf("//") === 0) return "https:" + pic;
  if (pic.indexOf("http") === 0) return pic;
  if (pic.charAt(0) === "/") return BASE + pic;
  return pic;
}

function isPreviewUrl(u) {
  u = String(u || "");
  if (!u) return true;
  if (/p320-180/i.test(u)) return true;
  if (/\/vp\//i.test(u)) return true;
  if (/preview/i.test(u)) return true;
  if (/tip\.ts/i.test(u)) return true;
  if (/centercdn\.top/i.test(u)) return true;
  return false;
}

function isFullMp4(u) {
  u = String(u || "");
  if (!u || isPreviewUrl(u)) return false;
  if (/\.mp4/i.test(u) && /utc=/i.test(u)) return true;
  if (/\.mp4/i.test(u) && u.indexOf("jmpres") >= 0) return true;
  return false;
}

/** 反代播放地址（Worker 会带 Referer） */
function proxyPlay(url, id) {
  url = t(url);
  if (!url) return "";
  var q =
    PROXY +
    "?u=" +
    encodeURIComponent(url) +
    "&r=" +
    encodeURIComponent(BASE + "/embed/" + (id || "")) +
    (id ? "&id=" + encodeURIComponent(id) : "");
  return q;
}

function pickFullMp4(html) {
  html = String(html || "");
  var m = html.match(
    /<video[\s\S]{0,1500}?<source[^>]+src=["']([^"']+\.mp4[^"']*)["']/i
  );
  if (m && isFullMp4(m[1])) return m[1];
  m = html.match(/<source[^>]+src=["']([^"']+\.mp4[^"']*)["']/i);
  if (m && isFullMp4(m[1])) return m[1];
  var all = html.match(/https?:\/\/[^"'\\s]+\.mp4[^"'\\s]*/gi) || [];
  for (var i = 0; i < all.length; i++) {
    if (isFullMp4(all[i])) return all[i];
  }
  return "";
}

function parseList(html) {
  html = String(html || "");
  var out = [];
  var seen = {};
  var blocks = html.split(/class="item"/i);
  for (var i = 1; i < blocks.length; i++) {
    var b = blocks[i];
    var idm = b.match(/data-i=['"](\d+)['"]/);
    if (!idm) continue;
    var id = idm[1];
    if (seen[id]) continue;
    seen[id] = 1;

    var title = "";
    var tm = b.match(/title=["']([^"']+)["']/);
    if (tm) title = t(tm[1]);

    var slug = "";
    var um = b.match(/data-u=['"]([^'"]+)['"]/);
    if (um) {
      slug = t(um[1]);
      if (slug.charAt(0) === "/") slug = slug.slice(1);
    }
    if (!title && slug) title = slug.replace(/-/g, " ");

    var pic = "";
    var pm =
      b.match(/data-src=["']([^"']+)["']/) ||
      b.match(/src=["'](\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i);
    if (pm) pic = absPic(pm[1]);

    var dur = "";
    var dm = b.match(/>(\d{1,2}:\d{2}(?::\d{2})?)</);
    if (dm) dur = dm[1];

    var link =
      "cp:" +
      id +
      "||" +
      encodeURIComponent(title || id) +
      "||" +
      encodeURIComponent(pic) +
      "||" +
      encodeURIComponent(slug);

    var row = {
      id: "cp:" + id,
      type: "url",
      title: title || id,
      name: title || id,
      description: dur ? "时长 " + dur : "",
      mediaType: "movie",
      link: link
    };
    out.push(fillCover(row, pic));
  }
  return out;
}

function pageUrl(path, page) {
  page = parseInt(page, 10) || 1;
  var url = BASE + path;
  if (url.indexOf("?") >= 0) {
    if (url.indexOf("hl=") < 0) url += "&hl=zh";
  } else {
    url += "?hl=zh";
  }
  if (page > 1) url += "&from=" + page;
  return url;
}

async function loadNew(params) {
  return parseList(await fetchHtml(pageUrl("/videos", params && params.page)));
}
async function loadCategory(catPath, params) {
  return parseList(await fetchHtml(pageUrl(catPath, params && params.page)));
}
async function loadHentai(params) {
  return loadCategory("/categories/447/hentai/", params);
}
async function load3d(params) {
  return loadCategory("/categories/217/3d/", params);
}
async function loadBigAss(params) {
  return loadCategory("/categories/263/big-ass/", params);
}
async function loadSexy(params) {
  return loadCategory("/categories/643/sexy/", params);
}
async function loadStockings(params) {
  return loadCategory("/categories/678/stockings/", params);
}
async function loadTits(params) {
  return loadCategory("/categories/708/tits/", params);
}

async function search(params) {
  params = params || {};
  var key = t(params.keyword || params.wd || params.q);
  if (!key) return [];
  var page = parseInt(params.page, 10) || 1;
  var url =
    BASE +
    "/search/" +
    encodeURIComponent(key) +
    "/?hl=zh" +
    (page > 1 ? "&from=" + page : "");
  return parseList(await fetchHtml(url));
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  var slug = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || "");
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("cp:") === 0) link = link.slice(3);
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      listTitle = listTitle || decodeURIComponent(parts[1] || "");
      listPic = listPic || decodeURIComponent(parts[2] || "");
      slug = decodeURIComponent(parts[3] || "");
    } catch (e) {}
  }
  var m = String(link).match(/(\d{3,})/);
  return {
    id: m ? m[1] : t(link),
    listTitle: listTitle,
    listPic: listPic,
    slug: slug
  };
}

async function resolveFull(id, slug) {
  id = t(id);
  if (!id) return { url: "", poster: "", title: "", ref: "" };

  var embedUrl = BASE + "/embed/" + encodeURIComponent(id);
  var tryUrls = [embedUrl];
  if (slug) {
    tryUrls.push(
      BASE +
        "/v/" +
        encodeURIComponent(id) +
        "/" +
        encodeURIComponent(String(slug).replace(/^\//, "")) +
        "?hl=zh"
    );
  }
  tryUrls.push(BASE + "/v/" + encodeURIComponent(id) + "?hl=zh");

  var poster = "";
  var title = "";
  var best = "";
  var ref = embedUrl;

  for (var i = 0; i < tryUrls.length; i++) {
    try {
      var html = await fetchHtml(tryUrls[i], BASE + "/videos?hl=zh");
      if (!html || html.length < 200) continue;
      var u = pickFullMp4(html);
      if (u && isFullMp4(u)) {
        best = u;
        ref = tryUrls[i];
        var pm = html.match(/poster=["']([^"']+)["']/i);
        if (pm) poster = absPic(pm[1]);
        var tm =
          html.match(/class=["']videoEmbedLink["'][^>]*>([^<]+)/i) ||
          html.match(/property="og:title"\s+content="([^"]+)"/i) ||
          html.match(/<title>([^<]+)/i);
        if (tm) title = t(tm[1].replace(/\s*-\s*cartoonporno.*$/i, ""));
        break;
      }
    } catch (e) {}
  }
  return { url: best, poster: poster, title: title, ref: ref };
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id) return null;
  var info = await resolveFull(p.id, p.slug);
  var title = p.listTitle || info.title || p.id;
  var pic = p.listPic || info.poster;
  // 详情可预填反代地址（已带 Referer 代理，不怕 App 丢头）
  var play = info.url ? proxyPlay(info.url, p.id) : "";

  var detail = {
    id: "cp:" + p.id,
    type: "url",
    title: title,
    name: title,
    description: play ? "" : "正片解析失败",
    mediaType: "movie",
    link:
      "cp:" +
      p.id +
      "||" +
      encodeURIComponent(title) +
      "||" +
      encodeURIComponent(pic || "") +
      "||" +
      encodeURIComponent(p.slug || ""),
    videoUrl: play,
    playerType: "app"
  };
  return fillCover(detail, pic);
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['cp'];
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
  var info = await resolveFull(p.id, p.slug);
  if (!info.url || !isFullMp4(info.url)) return [];
  var play = proxyPlay(info.url, p.id);
  return [
    {
      name: "正片",
      description: "via toon.flix.qzz.io",
      url: play,
      playerType: "app"
    }
  ];
}
