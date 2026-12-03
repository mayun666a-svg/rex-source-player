/**
 * 橙果短剧 ForwardWidget
 * 站点: https://chengguodj.com
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.chengguo.tut",
  title: "短剧 - 橙果",
  version: "1.0.2",
  requiredVersion: "0.0.1",
  description: "分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://t.me/nostremby",
  logo: "https://fwd.uou.qzz.io/icon.png",
  detailCacheDuration: 300,
  modules: [
    {
      id: "yuanchuang",
      title: "原创短剧",
      functionName: "loadYuanchuang",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "mogai",
      title: "魔改短剧",
      functionName: "loadMogai",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "manju",
      title: "漫剧",
      functionName: "loadManju",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "zhenren",
      title: "真人短剧",
      functionName: "loadZhenren",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "aiduanju",
      title: "AI短剧",
      functionName: "loadAiduanju",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "browse",
      title: "片库索引",
      functionName: "loadBrowse",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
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

var SITE = "https://chengguodj.com";
var UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function headers(ref) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: ref || SITE + "/"
  };
}

async function fetchHtml(url) {
  var res = await Widget.http.get(url, { headers: headers(SITE + "/") });
  var body = res && (res.data != null ? res.data : res);
  if (typeof body !== "string") {
    try {
      body = JSON.stringify(body);
    } catch (e) {
      body = String(body || "");
    }
  }
  return body || "";
}

function absUrl(u) {
  u = t(u)
    .replace(/\\u002[fF]/g, "/")
    .replace(/\\\//g, "/")
    .replace(/\\/g, "");
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u;
  if (u.charAt(0) === "/") return SITE + u;
  return SITE + "/" + u;
}

/** 站内封面反代 /_img/base64url */
function proxyImg(raw) {
  raw = absUrl(raw);
  if (!raw) return "";
  if (raw.indexOf(SITE + "/_img/") === 0) return raw;
  try {
    var b64 = base64UrlEncode(raw);
    return SITE + "/_img/" + b64;
  } catch (e) {
    return raw;
  }
}

function base64UrlEncode(str) {
  var chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var utf8 = unescape(encodeURIComponent(str));
  var out = "";
  for (var i = 0; i < utf8.length; i += 3) {
    var c1 = utf8.charCodeAt(i);
    var c2 = i + 1 < utf8.length ? utf8.charCodeAt(i + 1) : 0;
    var c3 = i + 2 < utf8.length ? utf8.charCodeAt(i + 2) : 0;
    var e1 = c1 >> 2;
    var e2 = ((c1 & 3) << 4) | (c2 >> 4);
    var e3 = ((c2 & 15) << 2) | (c3 >> 6);
    var e4 = c3 & 63;
    if (i + 1 >= utf8.length) {
      e3 = 64;
      e4 = 64;
    } else if (i + 2 >= utf8.length) {
      e4 = 64;
    }
    out +=
      chars.charAt(e1) +
      chars.charAt(e2) +
      (e3 === 64 ? "=" : chars.charAt(e3)) +
      (e4 === 64 ? "=" : chars.charAt(e4));
  }
  return out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fillCover(item, pic) {
  var url = proxyImg(pic);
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

function parseNuxtArr(html) {
  var m = html.match(
    /<script[^>]+id=["']__NUXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i
  );
  if (!m) return null;
  try {
    return JSON.parse(t(m[1]));
  } catch (e) {
    return null;
  }
}

function nuxtVal(arr, idx) {
  if (typeof idx === "number" && idx >= 0 && idx < arr.length) {
    return arr[idx];
  }
  return idx;
}

function extractListFromNuxt(html) {
  var arr = parseNuxtArr(html);
  if (!arr || !arr.length) return [];
  var items = [];
  var seen = {};

  for (var i = 0; i < arr.length; i++) {
    var item = arr[i];
    if (!item || typeof item !== "object") continue;
    if (!("title" in item)) continue;
    if (!("slug" in item) && !("detail_route" in item)) continue;

    var title = nuxtVal(arr, item.title);
    if (!title || typeof title !== "string") continue;
    title = t(title);
    if (!title) continue;

    var dramaPath = nuxtVal(arr, item.detail_route);
    if (!dramaPath || typeof dramaPath !== "string") {
      var slug = nuxtVal(arr, item.slug);
      if (slug && typeof slug === "string") {
        dramaPath = "/drama/" + slug;
      }
    }
    if (!dramaPath || typeof dramaPath !== "string") continue;
    dramaPath = t(dramaPath);
    if (seen[dramaPath]) continue;
    seen[dramaPath] = 1;

    var pic = "";
    var coverObj = nuxtVal(arr, item.cover);
    if (coverObj && typeof coverObj === "object") {
      var rawU = nuxtVal(arr, coverObj.url);
      if (rawU && typeof rawU === "string") pic = rawU;
    }

    var eps =
      nuxtVal(arr, item.total_episode_count) ||
      nuxtVal(arr, item.published_episode_count) ||
      nuxtVal(arr, item.latest_episode_number);
    if (typeof eps === "object") eps = "";
    var remarks = eps ? "全" + eps + "集" : "";

    var coverRaw = pic || "";
    var link =
      "cg:" +
      dramaPath +
      "||" +
      encodeURIComponent(title) +
      "||" +
      encodeURIComponent(coverRaw);
    var row = {
      id: "cg:" + dramaPath,
      type: "url",
      title: title,
      name: title,
      description: remarks,
      mediaType: "tv",
      link: link
    };
    items.push(fillCover(row, coverRaw));
  }
  return items;
}

function catUrl(tid, page) {
  page = parseInt(page, 10) || 1;
  if (page <= 1) return SITE + "/" + tid;
  return SITE + "/" + tid + "/page-" + page;
}

async function loadByTid(tid, params) {
  params = params || {};
  var page = params.page || 1;
  var html = await fetchHtml(catUrl(tid, page));
  return extractListFromNuxt(html);
}

async function loadYuanchuang(params) {
  return loadByTid("yuanchuang", params);
}
async function loadMogai(params) {
  return loadByTid("mogai", params);
}
async function loadManju(params) {
  return loadByTid("manju", params);
}
async function loadZhenren(params) {
  return loadByTid("zhenren", params);
}
async function loadAiduanju(params) {
  return loadByTid("aiduanju", params);
}
async function loadBrowse(params) {
  return loadByTid("browse", params);
}

async function search(params) {
  params = params || {};
  var keyword = t(params.keyword);
  if (!keyword) return [];
  var page = parseInt(params.page, 10) || 1;
  var url =
    SITE +
    "/search?keyword=" +
    encodeURIComponent(keyword) +
    (page > 1 ? "&page=" + page : "");
  var html = await fetchHtml(url);
  return extractListFromNuxt(html);
}

function parseLink(link) {
  var raw = t(typeof link === "object" ? link.link || link.id || "" : link);
  var listTitle = "";
  var listPic = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || link.pic || "");
  }
  if (raw.indexOf("cg:") === 0) raw = raw.slice(3);
  if (raw.indexOf("||") >= 0) {
    var parts = raw.split("||");
    raw = parts[0];
    if (parts.length >= 2 && !listTitle) {
      try {
        listTitle = decodeURIComponent(parts[1]);
      } catch (e) {
        listTitle = parts[1];
      }
    }
    if (parts.length >= 3 && !listPic) {
      try {
        listPic = decodeURIComponent(parts[2]);
      } catch (e) {
        listPic = parts[2];
      }
    }
  }
  return { path: raw, listTitle: listTitle, listPic: listPic };
}

function isBadPic(u) {
  u = t(u);
  if (!u) return true;
  return /social-default|shared\/logo|logo\.png|placeholder|default\.(jpg|png)/i.test(u);
}

async function resolvePlay(playPath) {
  var url = absUrl(playPath);
  var html = await fetchHtml(url);
  var arr = parseNuxtArr(html);
  if (arr) {
    for (var i = 0; i < arr.length; i++) {
      var v = arr[i];
      if (typeof v === "string" && v.indexOf(".m3u8") >= 0 && v.indexOf("http") === 0) {
        return v.replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
      }
    }
  }
  var m = html.match(/["'](https?:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*)["']/i);
  if (m) {
    return m[1].replace(/\\u002[fF]/g, "/").replace(/\\\//g, "/");
  }
  return "";
}

async function loadDetail(link) {
  var parsed = parseLink(link);
  var path = parsed.path;
  if (!path) return null;
  var listTitle = parsed.listTitle;
  var listPic = parsed.listPic;

  var detailUrl = absUrl(path);
  var html = await fetchHtml(detailUrl);

  var title = listTitle || "";
  if (!title) {
    var tm = html.match(/<title>([^<]+)<\/title>/i);
    if (tm) {
      title = t(tm[1].split("-")[0])
        .replace(/在线观看/g, "")
        .trim();
    }
  }
  if (!title) title = path;

  // 详情页几乎没有真图（只有 social-default），优先列表封面
  var pic = listPic || "";
  var wlw = html.match(/["'](https?:\/\/[^"']*wlwvch\.cn[^"']+)["']/i);
  if (wlw && !isBadPic(wlw[1])) pic = wlw[1];
  if (isBadPic(pic)) {
    var og = html.match(/property="og:image"\s+content="([^"]+)"/i);
    if (og && !isBadPic(og[1])) pic = og[1];
  }
  if (isBadPic(pic)) {
    var arr0 = parseNuxtArr(html);
    if (arr0) {
      for (var pi = 0; pi < arr0.length; pi++) {
        var pv = arr0[pi];
        if (
          typeof pv === "string" &&
          /\.(jpg|jpeg|png|webp)/i.test(pv) &&
          pv.indexOf("http") === 0 &&
          !isBadPic(pv)
        ) {
          pic = pv;
          break;
        }
      }
    }
  }
  if (isBadPic(pic)) pic = listPic || "";

  var desc = "";
  var dm = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i
  );
  if (dm) desc = t(dm[1]);

  var slug = path.replace(/\/+$/, "").split("/").pop();
  var episodes = [];
  var arr = parseNuxtArr(html);
  if (arr) {
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i];
      if (!item || typeof item !== "object") continue;
      if (!("total_episode_count" in item)) continue;
      var tot = nuxtVal(arr, item.total_episode_count);
      if (typeof tot === "number" && tot > 0) {
        for (var ep = 1; ep <= tot; ep++) {
          episodes.push({
            name: "第" + ep + "集",
            path: "/play/" + slug + "/" + ep
          });
        }
        break;
      }
    }
  }

  if (!episodes.length) {
    var links = html.match(/href=["'](\/play\/[^"']+)["']/gi) || [];
    var seen = {};
    for (var li = 0; li < links.length; li++) {
      var hm = links[li].match(/href=["'](\/play\/[^"']+)["']/i);
      if (!hm) continue;
      var p = hm[1];
      if (seen[p]) continue;
      seen[p] = 1;
      var num = p.split("/").pop();
      episodes.push({
        name: /^\d+$/.test(num) ? "第" + num + "集" : num,
        path: p
      });
    }
  }

  if (!episodes.length) {
    var totM = html.match(/(\d+)\s*(?:集|话)/);
    var maxEp = totM ? parseInt(totM[1], 10) : 1;
    if (maxEp > 200) maxEp = 40;
    for (var e = 1; e <= maxEp; e++) {
      episodes.push({ name: "第" + e + "集", path: "/play/" + slug + "/" + e });
    }
  }

  var hdrs = {
    "User-Agent": UA,
    Referer: SITE + "/"
  };
  var coverFinal = proxyImg(pic);
  var episodeItems = [];
  for (var ei = 0; ei < episodes.length; ei++) {
    var ep = episodes[ei];
    var epTitle =
      episodes.length === 1 ? title : title + " " + ep.name;
    var epItem = {
      id: "cgplay:" + ep.path,
      type: "url",
      title: epTitle,
      name: ep.name,
      mediaType: "tv",
      seasonNumber: 1,
      episodeNumber: ei + 1,
      link: "cgplay:" + encodeURIComponent(ep.path),
      playerType: "app",
      customHeaders: hdrs
    };
    episodeItems.push(epItem);
  }

  var resolveMax = Math.min(episodeItems.length, 8);
  for (var ri = 0; ri < resolveMax; ri++) {
    try {
      var real = await resolvePlay(episodes[ri].path);
      if (real) {
        episodeItems[ri].videoUrl = real;
        episodeItems[ri].url = real;
      }
    } catch (e) {}
  }

  var detail = {
    id: "cg:" + path,
    type: "url",
    title: title,
    name: title,
    description: desc,
    mediaType: "tv",
    link:
      "cg:" +
      path +
      "||" +
      encodeURIComponent(title) +
      "||" +
      encodeURIComponent(pic || listPic || ""),
    episodeItems: episodeItems,
    customHeaders: hdrs
  };

  for (var vi = 0; vi < episodeItems.length; vi++) {
    if (episodeItems[vi].videoUrl) {
      detail.videoUrl = episodeItems[vi].videoUrl;
      detail.playerType = "app";
      break;
    }
  }

  // 最后再写一遍封面，防止被其它字段冲掉
  detail = fillCover(detail, pic || coverFinal);
  if (coverFinal) {
    detail.coverUrl = coverFinal;
    detail.posterPath = coverFinal;
    detail.backdropPath = coverFinal;
    detail.detailPoster = coverFinal;
  }
  return detail;
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['cg', 'chengguo'];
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
  var link = t(params.link || params.id || params.url || params.videoUrl || "");
  var hdrs = {
    "User-Agent": UA,
    Referer: SITE + "/"
  };

  if (link.indexOf("http") === 0 && /\.m3u8/i.test(link)) {
    return [
      { name: "默认", url: link, playerType: "app", customHeaders: hdrs }
    ];
  }

  if (link.indexOf("cgplay:") === 0) {
    var path = decodeURIComponent(link.slice(7));
    var url = await resolvePlay(path);
    if (url) {
      return [
        { name: "默认", url: url, playerType: "app", customHeaders: hdrs }
      ];
    }
    return [];
  }

  if (link.indexOf("cg:") === 0 || link.indexOf("/drama/") >= 0) {
    var d = await loadDetail(link);
    if (d && d.videoUrl) {
      return [
        {
          name: "默认",
          url: d.videoUrl,
          playerType: "app",
          customHeaders: hdrs
        }
      ];
    }
  }

  return [];
}
