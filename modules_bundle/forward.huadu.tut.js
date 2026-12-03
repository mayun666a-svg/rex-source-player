/**
 * 花都影院 ForwardWidget v1.3.0
 * 源站: rb.huaduys.org 等（发布页 3.hdfby.net）
 * 分类对齐官网：中文字幕/无字幕/国产/欧美/动漫
 * 标题写入 link；封面多字段；播放 loadResource
 * t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.huadu.tut",
  title: "AV&国产 - 花都",
  version: "1.3.0",
  requiredVersion: "0.0.1",
  description: "分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  logo: "https://fwd.uou.qzz.io/icon.png",
  site: "https://t.me/nostremby",
  detailCacheDuration: 300,
  modules: [
    {
      id: "home",
      title: "首页推荐",
      functionName: "loadHome",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "chinese",
      title: "中文字幕",
      functionName: "loadChinese",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "nosub",
      title: "无字幕",
      functionName: "loadNoSub",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "domestic",
      title: "国产",
      functionName: "loadDomestic",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "western",
      title: "欧美",
      functionName: "loadWestern",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "anime",
      title: "动漫",
      functionName: "loadAnime",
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

/* 候选域名（发布页可改数字/字母；按可用性排序） */
var HOSTS = [
  "https://rb.huaduys.org",
  "https://hd3.huaduys.org",
  "https://a.huaduys.org",
  "https://huaduys.vip",
  "https://huaduys.com"
];
var HOST = HOSTS[0];
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36";
var PIC_PROXY = "https://ik.bug.qzz.io/img?url=";
var _cookie = "";
var _titleCache = {};
var _picCache = {};
var _hostReady = false;

function t(v) {
  return String(v == null ? "" : v).trim();
}
function decodeHtml(s) {
  s = t(s);
  if (!s) return "";
  s = s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, function (_, h) {
      return String.fromCharCode(parseInt(h, 16));
    })
    .replace(/&#(\d+);/g, function (_, d) {
      return String.fromCharCode(parseInt(d, 10));
    });
  return s.replace(/\s+/g, " ").trim();
}

function headers(referer) {
  var h = {
    "User-Agent": UA,
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: referer || HOST + "/"
  };
  if (_cookie) h.Cookie = _cookie;
  return h;
}

function b64decode(str) {
  str = t(str).replace(/[\r\n\s]/g, "");
  if (!str) return "";
  if (typeof atob === "function") {
    try {
      return atob(str);
    } catch (e) {}
  }
  var table =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var out = [];
  var i = 0;
  str = str.replace(/[^A-Za-z0-9+/=]/g, "");
  while (i < str.length) {
    var a = table.indexOf(str.charAt(i++));
    var b = table.indexOf(str.charAt(i++));
    var c = table.indexOf(str.charAt(i++));
    var d = table.indexOf(str.charAt(i++));
    var n = (a << 18) | (b << 12) | ((c & 63) << 6) | (d & 63);
    if (c !== 64 && c !== -1) out.push((n >> 16) & 255);
    if (d !== 64 && d !== -1) {
      out.push((n >> 8) & 255);
      out.push(n & 255);
    } else if (c !== 64 && c !== -1) {
      out.push((n >> 8) & 255);
    }
  }
  var s = "";
  for (var j = 0; j < out.length; j++) s += String.fromCharCode(out[j]);
  try {
    return decodeURIComponent(escape(s));
  } catch (e2) {
    return s;
  }
}

function absUrl(u) {
  u = t(u).replace(/&amp;/g, "&");
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u;
  if (u.indexOf("/") === 0) return HOST + u;
  return HOST + "/" + u;
}

function proxyPic(u) {
  u = absUrl(u);
  if (!u) return "";
  if (/ik\.bug\.qzz\.io|weserv\.nl|wulii\./i.test(u)) return u;
  if (/3010\.top/i.test(u)) return u;
  return PIC_PROXY + encodeURIComponent(u);
}

function fillCover(item, pic) {
  var url = proxyPic(pic);
  if (!url) return item;
  item.coverUrl = url;
  item.posterPath = url;
  item.backdropPath = url;
  item.detailPoster = url;
  item.posterUrl = url;
  item.pic = url;
  item.image = url;
  item.cover = url;
  return item;
}

async function fetchHtml(url, referer) {
  var res = await Widget.http.get(url, { headers: headers(referer || HOST + "/") });
  try {
    var rh = (res && res.headers) || {};
    var sc = rh["set-cookie"] || rh["Set-Cookie"] || "";
    if (sc && typeof sc === "string") {
      var parts = sc.split(/,(?=[^;]+?=)/);
      var jar = [];
      for (var i = 0; i < parts.length; i++) {
        var kv = t(parts[i].split(";")[0]);
        if (kv) jar.push(kv);
      }
      if (jar.length) _cookie = jar.join("; ");
    }
  } catch (e) {}
  var body = res && (res.data != null ? res.data : res);
  if (typeof body !== "string") {
    try {
      body = JSON.stringify(body);
    } catch (e2) {
      body = String(body || "");
    }
  }
  return body || "";
}

/** 探测可用 HOST（只做一次） */
async function ensureHost() {
  if (_hostReady) return;
  for (var i = 0; i < HOSTS.length; i++) {
    try {
      var h = HOSTS[i];
      var html = await fetchHtml(h + "/", h + "/");
      if (html && html.length > 500 && /voddetail|stui-vodlist|花都/i.test(html)) {
        HOST = h;
        _hostReady = true;
        return;
      }
    } catch (e) {}
  }
  HOST = HOSTS[0];
  _hostReady = true;
}

async function ensureCookie() {
  await ensureHost();
  if (_cookie) return;
  try {
    await fetchHtml(HOST + "/", HOST + "/");
  } catch (e) {}
}

function parseList(html) {
  var items = [];
  var seen = {};
  if (!html) return items;

  function push(href, name, pic, remark) {
    href = t(href);
    name = decodeHtml(name).replace(/\s+/g, " ");
    if (!href || !name) return;
    if (seen[href]) return;
    if (/广告|点赞|VPN|发布页|首页|棋牌|澳门|开元|葡京|注册送|发财|约炮|看片|助你/.test(name))
      return;
    if (/alicdn|fleamarket|cloudfront|amazonaws|channelCode|shareName/i.test(href + name + (pic || "")))
      return;
    if (href.indexOf("http") === 0 && href.indexOf("huaduys") < 0 && href.indexOf("3010.top") < 0)
      return;
    if (!/voddetail\/\d+/i.test(href)) return;
    if (name.length > 100) return;
    seen[href] = 1;
    _titleCache[href] = name;
    _titleCache["hd:" + href] = name;
    var idm = href.match(/voddetail\/(\d+)/i);
    if (idm) {
      _titleCache[idm[1]] = name;
      _titleCache["/voddetail/" + idm[1] + ".html"] = name;
    }
    if (pic) {
      _picCache[href] = pic;
      if (idm) _picCache["/voddetail/" + idm[1] + ".html"] = pic;
    }
    var item = {
      id: "hd:" + href,
      type: "url",
      title: name,
      name: name,
      description: t(remark || ""),
      mediaType: "movie",
      link: "hd:" + href + "||" + encodeURIComponent(name)
    };
    items.push(fillCover(item, pic || ""));
  }

  var blocks = html.split(/<li[^>]*>/i);
  for (var bi = 1; bi < blocks.length; bi++) {
    var blk = blocks[bi].split(/<\/li>/i)[0] || "";
    if (blk.length < 30) continue;
    var hm =
      blk.match(/href="([^"]*voddetail[^"]*)"/i) ||
      blk.match(/class="[^"]*stui-vodlist__thumb[^"]*"[^>]*href="([^"]+)"/i) ||
      blk.match(/href="([^"]+)"[^>]*class="[^"]*stui-vodlist__thumb[^"]*"/i) ||
      blk.match(/href="(\/[^"]+\.html)"/i);
    if (!hm) continue;
    var href = hm[1];
    var nm =
      blk.match(/<h4[^>]*>[\s\S]*?<a[^>]*>([^<]+)<\/a>/i) ||
      blk.match(/title="([^"]+)"/i) ||
      blk.match(/alt="([^"]+)"/i);
    var name = nm ? nm[1] : "";
    var pm =
      blk.match(/data-original="([^"]+)"/i) ||
      blk.match(/data-src="([^"]+)"/i) ||
      blk.match(/<img[^>]+src="([^"]+)"/i);
    var pic = pm ? pm[1] : "";
    var rm = blk.match(/pic-text[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    var remark = rm ? rm[1].replace(/<[^>]+>/g, "") : "";
    push(href, name, pic, remark);
  }

  if (!items.length) {
    var re = /href="((?:https?:\/\/[^"]+)?\/?voddetail\/[^"]+\.html)"[^>]*>([\s\S]*?)<\/a>/gi;
    var m;
    while ((m = re.exec(html))) {
      var href2 = m[1];
      var inner = m[2] || "";
      var name2 = t(inner.replace(/<[^>]+>/g, ""));
      if (!name2 || name2.length > 60) {
        var near = html.slice(Math.max(0, m.index - 50), m.index + 400);
        var n3 =
          near.match(/<h4[^>]*>[\s\S]*?<a[^>]*>([^<]+)<\/a>/i) ||
          near.match(/title="([^"]+)"/i) ||
          near.match(/alt="([^"]+)"/i);
        name2 = n3 ? n3[1] : name2;
      }
      var near2 = html.slice(m.index, m.index + 500);
      var p2 =
        near2.match(/data-original="([^"]+)"/i) ||
        near2.match(/data-src="([^"]+)"/i);
      push(href2, name2, p2 ? p2[1] : "", "");
    }
  }

  if (!items.length) {
    var re3 =
      /stui-vodlist__thumb[^>]*href="([^"]+)"[\s\S]{0,400}?data-original="([^"]+)"[\s\S]{0,400}?<h4[\s\S]{0,120}?<a[^>]*>([^<]+)<\/a>/gi;
    var m3;
    while ((m3 = re3.exec(html))) {
      push(m3[1], m3[3], m3[2], "");
    }
  }

  return items;
}

function parseId(link) {
  link = t(link);
  if (link.indexOf("hd:") === 0) link = link.slice(3);
  if (link.indexOf("||") >= 0) link = link.split("||")[0];
  return link;
}

function parseEmbeddedTitle(link) {
  link = t(link);
  if (link.indexOf("hd:") === 0) link = link.slice(3);
  if (link.indexOf("||") < 0) return "";
  try {
    return decodeURIComponent(link.split("||").slice(1).join("||"));
  } catch (e) {
    return link.split("||").slice(1).join("||");
  }
}

/** 苹果CMS 分页 */
function buildShow(cid, page) {
  page = parseInt(page, 10) || 1;
  if (page <= 1) return "/vodshow/" + cid + "-----------.html";
  return "/vodshow/" + cid + "--------" + page + "---.html";
}

async function loadCategory(params) {
  await ensureCookie();
  params = params || {};
  var page = parseInt(params.page, 10) || 1;
  var cid = t(params.cid || "1") || "1";
  var candidates = [
    buildShow(cid, page),
    "/vodtype/" + cid + (page > 1 ? "-" + page : "") + ".html",
    "/vodtype/" + cid + ".html",
    "/index.php/vod/show/id/" + cid + "/page/" + page + ".html",
    "/index.php/vod/type/id/" + cid + (page > 1 ? "/page/" + page : "") + ".html"
  ];
  var list = [];
  for (var ci = 0; ci < candidates.length; ci++) {
    try {
      var html = await fetchHtml(HOST + candidates[ci], HOST + "/");
      list = parseList(html);
      if (list.length) break;
    } catch (e) {}
  }
  return list;
}

async function loadHome(params) {
  await ensureCookie();
  var page = parseInt(params && params.page, 10) || 1;
  if (page > 1) return loadChinese(params);
  var html = await fetchHtml(HOST + "/", HOST + "/");
  return parseList(html);
}

/* 官网分类：1 中文字幕 / 2 无字幕 / 3 国产 / 4 欧美 / 5 动漫 */
async function loadChinese(params) {
  return loadCategory(Object.assign({}, params, { cid: "1" }));
}
async function loadNoSub(params) {
  return loadCategory(Object.assign({}, params, { cid: "2" }));
}
async function loadDomestic(params) {
  return loadCategory(Object.assign({}, params, { cid: "3" }));
}
async function loadWestern(params) {
  return loadCategory(Object.assign({}, params, { cid: "4" }));
}
async function loadAnime(params) {
  return loadCategory(Object.assign({}, params, { cid: "5" }));
}

async function search(params) {
  await ensureCookie();
  params = params || {};
  var kw = t(params.keyword || params.wd || params.q);
  if (!kw) return [];
  var url = HOST + "/vodsearch/-------------.html?wd=" + encodeURIComponent(kw);
  var html = await fetchHtml(url, HOST + "/");
  var list = parseList(html);
  if (!list.length) {
    try {
      html = await fetchHtml(
        HOST + "/index.php/vod/search.html?wd=" + encodeURIComponent(kw),
        HOST + "/"
      );
      list = parseList(html);
    } catch (e) {}
  }
  return list;
}

async function resolvePlayPage(playUrl) {
  playUrl = absUrl(playUrl);
  if (!playUrl) return "";
  if (/\.(m3u8|mp4)(\?|$)/i.test(playUrl)) return playUrl;

  var html = await fetchHtml(playUrl, HOST + "/");
  if (!html) return "";

  var m =
    html.match(/["']url["']\s*:\s*["']([A-Za-z0-9+/=]{20,})["']/) ||
    html.match(/"","url":"([^"]+)"/) ||
    html.match(/var\s+player_[a-zA-Z0-9]+\s*=\s*(\{[\s\S]*?\})\s*;/);

  if (m) {
    var raw = m[1];
    if (raw.charAt(0) === "{") {
      try {
        var j = JSON.parse(raw);
        raw = j.url || "";
      } catch (e) {
        raw = "";
      }
    }
    if (raw) {
      if (raw.indexOf("http") === 0) {
        return raw.replace(/\\u0026/g, "&").replace(/\\\//g, "/");
      }
      try {
        var dec = b64decode(raw);
        try {
          dec = decodeURIComponent(dec);
        } catch (e2) {}
        dec = t(dec).replace(/\\u0026/g, "&").replace(/\\\//g, "/");
        if (dec.indexOf("http") === 0) return dec;
      } catch (e3) {}
    }
  }

  var m3 = html.match(/(https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*)/i);
  if (m3) return m3[1].replace(/&amp;/g, "&");
  var m4 = html.match(/(https?:\/\/[^\s"'<>]+\.mp4[^\s"'<>]*)/i);
  if (m4) return m4[1].replace(/&amp;/g, "&");
  return "";
}

async function loadDetail(link) {
  await ensureCookie();
  var rawLink = typeof link === "object" ? link.link || link.id || "" : link;
  var listTitle = "";
  var listPic = "";
  if (typeof link === "object" && link) {
    listTitle = decodeHtml(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || link.pic || "");
  }
  if (!listTitle) listTitle = parseEmbeddedTitle(rawLink);
  var path = parseId(rawLink);
  if (!path) return null;
  if (!listTitle) {
    listTitle =
      _titleCache[path] ||
      _titleCache["hd:" + path] ||
      _titleCache[path.replace(/^hd:/, "")] ||
      "";
    var idm0 =
      String(path).match(/voddetail\/(\d+)/i) || String(path).match(/(\d{3,})/);
    if (!listTitle && idm0) listTitle = _titleCache[idm0[1]] || "";
  }
  if (!listPic) {
    listPic = _picCache[path] || _picCache[path.replace(/^hd:/, "")] || "";
  }
  listTitle = decodeHtml(listTitle);
  var pageUrl = absUrl(path);
  var html = await fetchHtml(pageUrl, HOST + "/");

  function cleanTitle(s) {
    s = decodeHtml(s || "");
    s = s.replace(/<[^>]+>/g, "");
    s = s.split("_")[0].split("|")[0];
    s = s.replace(/在线观看.*$/i, "").replace(/花都.*$/i, "");
    s = s.replace(/[-_\s]*正片$/i, "").trim();
    if (/^正片$|^播放$|^在线播放$/i.test(s)) return "";
    return s;
  }

  var title = cleanTitle(listTitle) || "";
  if (!title && html) {
    var tm =
      html.match(/property="og:title"\s+content="([^"]+)"/i) ||
      html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) ||
      html.match(/<title>([^<]+)</i);
    if (tm) title = cleanTitle(tm[1]) || "";
  }
  var pageTitle = title || "未命名";

  var pic = "";
  if (html) {
    var pm =
      html.match(/property="og:image"\s+content="([^"]+)"/i) ||
      html.match(/data-original="([^"]+)"/i) ||
      html.match(/<img[^>]+src="([^"]+)"[^>]*class="[^"]*img-responsive/i);
    if (pm) pic = pm[1];
  }
  if (!pic && listPic && !/ik\.bug\.qzz\.io/i.test(listPic)) pic = listPic;
  if (!pic && listPic && /ik\.bug\.qzz\.io/i.test(listPic)) {
    try {
      var mu = listPic.match(/[?&]url=([^&]+)/);
      if (mu) pic = decodeURIComponent(mu[1]);
    } catch (e) {}
  }

  var desc = "";
  if (html) {
    var dm =
      html.match(/简介[：:]\s*<\/span>([\s\S]*?)<\//i) ||
      html.match(/class="[^"]*stui-content__desc[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    if (dm) desc = t(dm[1].replace(/<[^>]+>/g, "")).slice(0, 300);
  }

  var playLinks = [];
  if (html) {
    var btn = html.match(/class="btn btn-primary"[^>]*href="([^"]+)"/i);
    if (btn) playLinks.push({ name: "正片", href: btn[1] });
    var reEp = /href="(\/vodplay\/[^"]+)"[^>]*>([^<]+)<\/a>/gi;
    var em;
    var seenP = {};
    while ((em = reEp.exec(html))) {
      var h = t(em[1]);
      var n = t(em[2]);
      if (!h || seenP[h]) continue;
      if (/脚本|APP|下载/.test(n)) continue;
      seenP[h] = 1;
      playLinks.push({ name: n || "播放", href: h });
    }
  }
  if (!playLinks.length) playLinks.push({ name: "播放", href: path });

  var episodeItems = [];
  var hdrs = { "User-Agent": UA, Referer: HOST + "/" };
  // 详情不预解析全部播放地址（防超时）；交给 loadResource
  for (var i = 0; i < playLinks.length; i++) {
    var pl = playLinks[i];
    var epName =
      playLinks.length === 1 ? pageTitle : pageTitle + " 第" + (i + 1) + "集";
    episodeItems.push({
      id: "hdplay:" + pl.href,
      type: "url",
      title: epName,
      name: epName,
      mediaType: "movie",
      seasonNumber: 1,
      episodeNumber: i + 1,
      link: "hdplay:" + encodeURIComponent(pl.href),
      playerType: "app",
      customHeaders: hdrs
    });
  }

  var finalTitle =
    cleanTitle(listTitle) || cleanTitle(pageTitle) || cleanTitle(title) || path;
  if (!finalTitle || /^正片$|^播放$/i.test(finalTitle)) finalTitle = path;

  var detail = {
    id: "hd:" + path + "||" + encodeURIComponent(finalTitle),
    type: "url",
    title: finalTitle,
    name: finalTitle,
    vod_name: finalTitle,
    originalTitle: finalTitle,
    description: desc,
    mediaType: "movie",
    link: "hd:" + path + "||" + encodeURIComponent(finalTitle),
    episodeItems: episodeItems,
    childItems: episodeItems,
    customHeaders: hdrs
  };
  return fillCover(detail, pic || listPic);
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['hd', 'hdplay'];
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
  await ensureCookie();
  var link = t(params.link || params.id || params.url || params.videoUrl || "");
  if (!link && params.item) link = t(params.item.link || params.item.id || "");
  var hdrs = { "User-Agent": UA, Referer: HOST + "/" };

  if (link.indexOf("http") === 0 && /\.(m3u8|mp4)(\?|$)/i.test(link)) {
    return [{ name: "默认", url: link, playerType: "app", customHeaders: hdrs }];
  }
  if (link.indexOf("hdplay:") === 0) {
    link = decodeURIComponent(link.slice(7));
  }
  if (link.indexOf("hd:") === 0) {
    var pathOnly = parseId(link);
    // 详情页优先找播放链
    try {
      var dhtml = await fetchHtml(absUrl(pathOnly), HOST + "/");
      var btn = dhtml && dhtml.match(/href="(\/vodplay\/[^"]+)"/i);
      if (btn) link = btn[1];
    } catch (e) {}
  }

  var url = await resolvePlayPage(link);
  if (url) {
    return [{ name: "默认", url: url, playerType: "app", customHeaders: hdrs }];
  }
  return [];
}
