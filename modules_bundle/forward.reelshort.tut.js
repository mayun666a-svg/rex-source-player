/**
 * ReelShort ForwardWidget v1.1.1（仅免费集）
 * 通过 CF Worker 代理拉列表/详情/播放，避开 App 直连 403/空页
 *
 * 1. 部署 reelshort-api-worker.js 到 CF Workers
 * 2. 绑定域名后填到「代理地址」，例如 https://short.dnf.dpdns.org
 *
 * t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.reelshort.tut",
  title: "短剧 - ReelShort",
  version: "1.1.1",
  requiredVersion: "0.0.1",
  description: "t.me/nostremby",
  author: "宝宝巴士",
  site: "https://www.reelshort.com",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "proxyBase",
      title: "代理地址",
      type: "input",
      value: "https://short.dnf.dpdns.org",
      description: "部署 reelshort-api-worker.js 后的域名，如 https://short.dnf.dpdns.org"
    }
  ],
  modules: [
    {
      id: "loadHome",
      title: "推荐",
      functionName: "loadHome",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadNew",
      title: "新剧",
      functionName: "loadNew",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadResource",
      title: "播放资源",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 120,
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

var SITE = "https://www.reelshort.com";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function cfg(params) {
  params = params || {};
  var base = t(params.proxyBase || "https://short.dnf.dpdns.org").replace(/\/+$/, "");
  return { proxyBase: base };
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  return item;
}

function slugify(title) {
  title = t(title)
    .replace(/^高清/, "")
    .replace(/['']/g, "")
    .toLowerCase();
  title = title.replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, "-").replace(/-+/g, "-");
  return title.replace(/^-|-$/g, "") || "movie";
}

function mapItem(b) {
  if (!b) return null;
  var id = t(b.book_id || b.id);
  var title = t(b.book_title || b.title || "").replace(/^高清/, "");
  var pic = t(b.book_pic || b.pic || b.cover || "");
  if (!id || !title) return null;
  var remark = "";
  if (b.chapter_count) remark = "全" + b.chapter_count + "集";
  var slug = slugify(title);
  var link =
    "rs:" +
    id +
    "||" +
    encodeURIComponent(title) +
    "||" +
    encodeURIComponent(pic) +
    "||" +
    encodeURIComponent(slug);
  var row = {
    id: link,
    type: "url",
    title: title,
    name: title,
    description: remark,
    mediaType: "tv",
    link: link
  };
  return fillCover(row, pic);
}

async function proxyGet(c, pathAndQuery) {
  var url = c.proxyBase + pathAndQuery;
  var res = await Widget.http.get(url, {
    headers: {
      "User-Agent": UA,
      Accept: "application/json, text/plain, */*"
    }
  });
  var body = res && res.data != null ? res.data : res;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      throw new Error("代理返回非 JSON: " + String(body).slice(0, 80));
    }
  }
  return body || {};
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
  if (link.indexOf("rs:") === 0) link = link.slice(3);
  var chapterId = "";
  var serial = 1;
  var isPlay = false;
  if (link.indexOf("rsplay:") === 0) {
    isPlay = true;
    var segs = link.slice(7).split(":");
    link = segs[0] || "";
    chapterId = segs[1] || "";
    serial = parseInt(segs[2], 10) || 1;
  }
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      listTitle = listTitle || decodeURIComponent(parts[1] || "");
      listPic = listPic || decodeURIComponent(parts[2] || "");
      slug = decodeURIComponent(parts[3] || "");
    } catch (e) {}
  }
  return {
    bookId: t(link),
    listTitle: listTitle,
    listPic: listPic,
    slug: slug || slugify(listTitle),
    isPlay: isPlay,
    chapterId: chapterId,
    serial: serial
  };
}

async function loadHome(params) {
  params = params || {};
  var page = parseInt(params.page, 10) || 1;
  if (page > 1) return [];
  var c = cfg(params);
  var j = await proxyGet(c, "/home");
  var list = (j && j.list) || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var item = mapItem(list[i]);
    if (item) out.push(item);
  }
  return out;
}

async function loadNew(params) {
  var all = await loadHome(params);
  return (all || []).slice(0, 24);
}

async function search(params) {
  params = params || {};
  var word = t(params.keyword || params.wd || params.q || params.word);
  if (!word) return [];
  var page = parseInt(params.page, 10) || 1;
  var c = cfg(params);
  var j = await proxyGet(
    c,
    "/search?q=" + encodeURIComponent(word) + "&page=" + page
  );
  var list = (j && j.list) || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var item = mapItem(list[i]);
    if (item) out.push(item);
  }
  return out;
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.bookId) return null;
  var c = cfg({ proxyBase: "https://short.dnf.dpdns.org" });
  var qs =
    "/detail?id=" +
    encodeURIComponent(p.bookId) +
    "&slug=" +
    encodeURIComponent(p.slug || "") +
    "&title=" +
    encodeURIComponent(p.listTitle || "");
  var j = await proxyGet(c, qs);
  var title = t((j && j.book_title) || p.listTitle || p.bookId);
  var pic = t((j && j.book_pic) || p.listPic || "");
  var eps = (j && j.episodes) || [];
  var episodeItems = [];
  for (var i = 0; i < eps.length; i++) {
    var ep = eps[i] || {};
    var no = parseInt(ep.serial_number, 10) || i + 1;
    var playUrl = t(ep.play_url || "");
    if (!playUrl) continue;
    var epLink = "rsplay:" + p.bookId + ":" + t(ep.chapter_id) + ":" + no;
    episodeItems.push({
      id: epLink,
      type: "url",
      title: "第" + no + "集",
      mediaType: "tv",
      seasonNumber: 1,
      episodeNumber: no,
      link: epLink,
      videoUrl: playUrl,
      playerType: "app",
      customHeaders: {
        "User-Agent": UA,
        Referer: SITE + "/",
        Origin: SITE
      }
    });
  }
  episodeItems.sort(function (a, b) {
    return a.episodeNumber - b.episodeNumber;
  });

  var detail = {
    id: "rs:" + p.bookId,
    type: "url",
    title: title,
    name: title,
    description:
      episodeItems.length > 0
        ? "免费 " + episodeItems.length + " 集可播（付费集已隐藏）"
        : "暂无免费集或代理未部署",
    mediaType: "tv",
    link:
      "rs:" +
      p.bookId +
      "||" +
      encodeURIComponent(title) +
      "||" +
      encodeURIComponent(pic) +
      "||" +
      encodeURIComponent(p.slug || slugify(title)),
    videoUrl: "",
    playerType: "app",
    episodeItems: episodeItems
  };
  return fillCover(detail, pic);
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['rs', 'rsplay'];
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
  var raw = t(params.link || params.id || "");
  if (/^https?:\/\//i.test(raw)) {
    return [
      {
        name: "ReelShort",
        url: raw,
        playerType: "app",
        customHeaders: { "User-Agent": UA, Referer: SITE + "/" }
      }
    ];
  }
  var p = parseLink(raw);
  if (!p.bookId) return [];
  var c = cfg(params);
  var j = await proxyGet(
    c,
    "/detail?id=" +
      encodeURIComponent(p.bookId) +
      "&slug=" +
      encodeURIComponent(p.slug || "") +
      "&title=" +
      encodeURIComponent(p.listTitle || "")
  );
  var eps = (j && j.episodes) || [];
  for (var i = 0; i < eps.length; i++) {
    var ep = eps[i] || {};
    var no = parseInt(ep.serial_number, 10) || i + 1;
    var cid = t(ep.chapter_id);
    if (p.chapterId && cid !== p.chapterId) continue;
    if (!p.chapterId && p.serial && no !== p.serial) continue;
    var url = t(ep.play_url || "");
    if (!url) continue;
    return [
      {
        name: "ReelShort",
        description: "第" + no + "集",
        url: url,
        playerType: "app",
        customHeaders: {
          "User-Agent": UA,
          Referer: SITE + "/",
          Origin: SITE
        }
      }
    ];
  }
  if (eps.length && eps[0].play_url) {
    return [
      {
        name: "ReelShort",
        url: t(eps[0].play_url),
        playerType: "app",
        customHeaders: { "User-Agent": UA, Referer: SITE + "/" }
      }
    ];
  }
  return [];
}
