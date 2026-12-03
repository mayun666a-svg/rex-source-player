/**
 * Hanime1 ForwardWidget
 * 站点: https://hanime1.me · 镜像: https://hanimeone.me
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.hanime1.tut",
  title: "AV&国产 - Hanime1",
  version: "1.0.1",
  requiredVersion: "0.0.1",
  description: "裏番/分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://hanime1.me",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "host",
      title: "站点",
      type: "enumeration",
      value: "https://hanimeone.me",
      enumOptions: [
        { title: "hanimeone.me(镜像)", value: "https://hanimeone.me" },
        { title: "hanime1.me(主站)", value: "https://hanime1.me" }
      ]
    }
  ],
  modules: [
    {
      id: "loadHome",
      title: "首页最新",
      functionName: "loadHome",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadUra",
      title: "裏番",
      functionName: "loadUra",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadPao",
      title: "泡麵番",
      functionName: "loadPao",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadMotion",
      title: "Motion Anime",
      functionName: "loadMotion",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "load3d",
      title: "3D動畫",
      functionName: "load3d",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadDoujin",
      title: "同人作品",
      functionName: "loadDoujin",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadMmd",
      title: "MMD",
      functionName: "loadMmd",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadCosplay",
      title: "Cosplay",
      functionName: "loadCosplay",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadJK",
      title: "JK",
      functionName: "loadJK",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadSub",
      title: "中文字幕",
      functionName: "loadSub",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadPure",
      title: "純愛",
      functionName: "loadPure",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadNtr",
      title: "NTR",
      functionName: "loadNtr",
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

var DEFAULT_HOST = "https://hanimeone.me";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function getHost(params) {
  params = params || {};
  var h = t(params.host || DEFAULT_HOST).replace(/\/+$/, "");
  return h || DEFAULT_HOST;
}

function headers(params) {
  var host = getHost(params);
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
    Referer: host + "/"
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

function absUrl(url, params) {
  url = t(url);
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  var host = getHost(params);
  if (url.charAt(0) === "/") return host + url;
  return host + "/" + url;
}

async function fetchHtml(url, params) {
  var res = await Widget.http.get(url, { headers: headers(params) });
  var body = res && (res.data != null ? res.data : res);
  if (typeof body !== "string") body = body ? String(body) : "";
  return body;
}

function isCoverImg(src) {
  src = t(src).toLowerCase();
  if (!src) return false;
  if (src.indexOf("icon") >= 0 || src.indexOf("logo") >= 0) return false;
  if (src.indexOf("/image/cover/") >= 0) return true;
  if (src.indexOf("cover") >= 0) return true;
  if (/\.(jpg|jpeg|png|webp)(\?|$)/i.test(src)) return true;
  return false;
}

function pickCover(block) {
  var imgs = [];
  var re = /<img[^>]+(?:src|data-src)=["']([^"']+)["'][^>]*>/gi;
  var m;
  while ((m = re.exec(block))) imgs.push(m[1]);
  for (var i = 0; i < imgs.length; i++) {
    if (imgs[i].indexOf("/image/cover/") >= 0) return imgs[i];
  }
  for (var j = 0; j < imgs.length; j++) {
    if (isCoverImg(imgs[j])) return imgs[j];
  }
  return "";
}

function parseListHtml(html, params) {
  html = String(html || "");
  var out = [];
  var seen = {};
  var blocks = html.split(/(?=<a[^>]*href=["'][^"']*watch\?v=\d+)/i);
  for (var i = 1; i < blocks.length; i++) {
    var b = blocks[i];
    var hm = b.match(/href=["']([^"']*watch\?v=(\d+)[^"']*)["']/i);
    if (!hm) continue;
    var vid = hm[2];
    if (seen[vid]) continue;
    seen[vid] = 1;
    var title = "";
    var tm =
      b.match(/class=["'][^"']*home-rows-videos-title[^"']*["'][^>]*>\s*([^<]+)/i) ||
      b.match(/title=["']([^"']+)["']/i);
    if (tm) title = t(tm[1]);
    if (!title) title = "视频 " + vid;
    var cover = pickCover(b);
    var link = "ha:" + vid + "||" + encodeURIComponent(title) + "||" + encodeURIComponent(cover || "");
    var row = {
      id: "ha:" + vid,
      type: "url",
      title: title,
      name: title,
      description: "",
      mediaType: "movie",
      link: link
    };
    out.push(fillCover(row, cover));
  }
  return out;
}

function buildSearchUrl(params, query, genre, tags, sort, page) {
  var host = getHost(params);
  page = parseInt(page, 10) || 1;
  var qs = [];
  qs.push("query=" + encodeURIComponent(query || ""));
  if (genre && genre !== "全部") qs.push("genre=" + encodeURIComponent(genre));
  if (sort) qs.push("sort=" + encodeURIComponent(sort));
  if (page > 1) qs.push("page=" + page);
  tags = tags || [];
  for (var i = 0; i < tags.length; i++) {
    if (tags[i]) qs.push("tags[]=" + encodeURIComponent(tags[i]));
  }
  return host + "/search?" + qs.join("&");
}

async function loadSearchPage(params, query, genre, tags, sort) {
  params = params || {};
  var page = (params && params.page) || 1;
  var url = buildSearchUrl(params, query, genre, tags, sort, page);
  var html = await fetchHtml(url, params);
  return parseListHtml(html, params);
}

async function loadHome(params) {
  params = params || {};
  var page = parseInt(params.page, 10) || 1;
  if (page > 1) {
    return loadSearchPage(params, "", "全部", [], "最新上傳");
  }
  var host = getHost(params);
  var html = await fetchHtml(host + "/", params);
  var list = parseListHtml(html, params);
  if (list.length) return list;
  return loadSearchPage(params, "", "裏番", [], "最新上市");
}

async function loadUra(params) {
  return loadSearchPage(params, "", "裏番", [], "最新上市");
}
async function loadPao(params) {
  return loadSearchPage(params, "", "泡麵番", [], "最新上市");
}
async function loadMotion(params) {
  return loadSearchPage(params, "", "Motion+Anime", [], "最新上市");
}
async function load3d(params) {
  return loadSearchPage(params, "", "3D動畫", [], "最新上市");
}
async function loadDoujin(params) {
  return loadSearchPage(params, "", "同人作品", [], "最新上市");
}
async function loadMmd(params) {
  return loadSearchPage(params, "", "MMD", [], "最新上市");
}
async function loadCosplay(params) {
  return loadSearchPage(params, "", "Cosplay", [], "最新上市");
}
async function loadJK(params) {
  return loadSearchPage(params, "", "裏番", ["JK"], "最新上市");
}
async function loadSub(params) {
  return loadSearchPage(params, "", "裏番", ["中文字幕"], "最新上市");
}
async function loadPure(params) {
  return loadSearchPage(params, "", "裏番", ["純愛"], "最新上市");
}
async function loadNtr(params) {
  return loadSearchPage(params, "", "裏番", ["NTR"], "最新上市");
}

async function search(params) {
  params = params || {};
  var key = t(params.keyword || params.wd || params.q);
  if (!key) return [];
  return loadSearchPage(params, key, "", [], "最新上市");
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || link.pic || "");
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("ha:") === 0) link = link.slice(3);
  if (/^\d+$/.test(link)) {
    return { id: link, listTitle: listTitle, listPic: listPic };
  }
  var m = link.match(/watch\?v=(\d+)/i) || link.match(/(?:^|[^\d])(\d{4,})/);
  var id = m ? m[1] : "";
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    id = parts[0].replace(/^ha:/, "");
    if (parts[1] && !listTitle) {
      try {
        listTitle = decodeURIComponent(parts[1]);
      } catch (e) {
        listTitle = parts[1];
      }
    }
    if (parts[2] && !listPic) {
      try {
        listPic = decodeURIComponent(parts[2]);
      } catch (e) {
        listPic = parts[2];
      }
    }
  }
  return { id: t(id), listTitle: listTitle, listPic: listPic };
}

function extractSources(html) {
  var sources = [];
  var seen = {};
  var re = /<source[^>]+src=["']([^"']+)["'][^>]*>/gi;
  var m;
  while ((m = re.exec(html))) {
    var tag = m[0];
    var url = m[1];
    if (!url || seen[url]) continue;
    seen[url] = 1;
    var size = "";
    var sm = tag.match(/size=["'](\d+)["']/i);
    if (sm) size = sm[1];
    else {
      var qm = url.match(/-(\d{3,4})p\./i);
      if (qm) size = qm[1];
    }
    sources.push({ url: url, quality: size ? parseInt(size, 10) : 0 });
  }
  // fallback regex mp4
  if (!sources.length) {
    var re2 = /https?:\/\/[^"'\\s]+-\d{3,4}p\.mp4[^"'\\s]*/gi;
    var m2;
    while ((m2 = re2.exec(html))) {
      if (seen[m2[0]]) continue;
      seen[m2[0]] = 1;
      var q = 0;
      var qm2 = m2[0].match(/-(\d{3,4})p\./i);
      if (qm2) q = parseInt(qm2[1], 10);
      sources.push({ url: m2[0], quality: q });
    }
  }
  sources.sort(function (a, b) {
    return (b.quality || 0) - (a.quality || 0);
  });
  return sources;
}

function extractTitle(html, fallback) {
  var m =
    html.match(/property=["']og:title["']\s+content=["']([^"']+)["']/i) ||
    html.match(/<title>([^<]+)/i);
  if (!m) return fallback || "";
  var s = t(m[1])
    .replace(/&nbsp;/g, " ")
    .replace(/\s*-\s*H動漫.*$/i, "")
    .replace(/\s*-\s*Hanime1.*$/i, "");
  return t(s) || fallback || "";
}

function extractPoster(html, fallback) {
  var m = html.match(/property=["']og:image["']\s+content=["']([^"']+)["']/i);
  if (m && isCoverImg(m[1])) return m[1];
  if (m) return m[1];
  return fallback || "";
}

function extractDesc(html) {
  var m =
    html.match(/property=["']og:description["']\s+content=["']([^"']+)["']/i) ||
    html.match(/name=["']description["']\s+content=["']([^"']+)["']/i);
  return m ? t(m[1]) : "";
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id) return null;
  var params = {};
  var host = getHost(params);
  var pageUrl = host + "/watch?v=" + encodeURIComponent(p.id);
  var html = await fetchHtml(pageUrl, params);
  var title = p.listTitle || extractTitle(html, p.id);
  var pic = p.listPic || extractPoster(html, "");
  var desc = extractDesc(html);
  var sources = extractSources(html);
  var hdrs = {
    "User-Agent": UA,
    Referer: pageUrl,
    Origin: host
  };
  var best = sources.length ? sources[0].url : "";
  var detail = {
    id: "ha:" + p.id,
    type: "url",
    title: title,
    name: title,
    description: desc,
    mediaType: "movie",
    link:
      "ha:" +
      p.id +
      "||" +
      encodeURIComponent(title) +
      "||" +
      encodeURIComponent(pic || ""),
    videoUrl: best,
    playerType: "app",
    customHeaders: hdrs
  };
  return fillCover(detail, pic);
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['ha'];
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
  var host = getHost(params);
  var pageUrl = host + "/watch?v=" + encodeURIComponent(p.id);
  var html = await fetchHtml(pageUrl, params);
  var sources = extractSources(html);
  var hdrs = {
    "User-Agent": UA,
    Referer: pageUrl,
    Origin: host
  };
  return sources.map(function (s) {
    var q = s.quality ? s.quality + "p" : "原画";
    return {
      name: q,
      description: "MP4 " + q,
      url: s.url,
      playerType: "app",
      customHeaders: hdrs
    };
  });
}
