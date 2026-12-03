/**
 * 黄豆短剧 hddj.tv ForwardWidget v1.1.1
 * 经代理拉取（避免 App 直连 hddj.tv 超时）
 * 代理：short.dnf.dpdns.org 的 /hddj/*
 *
 * 前缀：hddj: / hddjplay:
 * t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.hddj.tut",
  title: "短剧 - 黄豆",
  version: "1.1.1",
  requiredVersion: "0.0.1",
  description: "黄豆短剧（代理）· 仅免费集 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://hddj.tv",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "proxyBase",
      title: "代理地址",
      type: "input",
      value: "https://short.dnf.dpdns.org",
      description: "部署 reelshort-api-worker.js 后的域名"
    }
  ],
  modules: [
    {
      id: "loadHome",
      title: "首页",
      functionName: "loadHome",
      cacheDuration: 180,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadYuandou",
      title: "独家原创",
      functionName: "loadYuandou",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadMgdj",
      title: "魔改短剧",
      functionName: "loadMgdj",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadAi",
      title: "AI漫剧",
      functionName: "loadAi",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadReal",
      title: "真人短剧",
      functionName: "loadReal",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadErciyuan",
      title: "二次元",
      functionName: "loadErciyuan",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadCbdj",
      title: "擦边短剧",
      functionName: "loadCbdj",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadResource",
      title: "播放资源",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 60,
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

var SITE = "https://hddj.tv";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function cfg(params) {
  params = params || {};
  var base = t(params.proxyBase || "https://short.dnf.dpdns.org").replace(
    /\/+$/,
    ""
  );
  return { proxyBase: base };
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  if (pic.indexOf("//") === 0) pic = "https:" + pic;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  item.posterUrl = pic;
  item.pic = pic;
  item.image = pic;
  item.cover = pic;
  return item;
}

function toProxiedPlay(c, id, ep) {
  return (
    c.proxyBase +
    "/hddj/m3u8?id=" +
    encodeURIComponent(id) +
    "&ep=" +
    encodeURIComponent(ep)
  );
}

function playHeaders() {
  return {
    "User-Agent": UA,
    Referer: SITE + "/",
    Origin: SITE
  };
}

function mapItem(b) {
  if (!b) return null;
  var id = t(b.book_id || b.id);
  var title = t(b.book_title || b.title);
  var pic = t(b.book_pic || b.pic || b.cover || "");
  if (!id || !title) return null;
  var link =
    "hddj:" +
    id +
    "||" +
    encodeURIComponent(title) +
    "||" +
    encodeURIComponent(pic);
  var row = {
    id: link,
    type: "url",
    title: title,
    name: title,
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
      throw new Error("代理返回非 JSON: " + String(body).slice(0, 100));
    }
  }
  return body || {};
}

async function loadCat(params, cat) {
  params = params || {};
  var page = parseInt(params.page, 10) || 1;
  var c = cfg(params);
  var path =
    cat === "home"
      ? "/hddj/home?page=" + page
      : "/hddj/list?cat=" + encodeURIComponent(cat) + "&page=" + page;
  var j = await proxyGet(c, path);
  var list = (j && j.list) || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var item = mapItem(list[i]);
    if (item) out.push(item);
  }
  return out;
}

async function loadHome(params) {
  return loadCat(params, "home");
}
async function loadYuandou(params) {
  return loadCat(params, "yuandou");
}
async function loadMgdj(params) {
  return loadCat(params, "mgdj");
}
async function loadAi(params) {
  return loadCat(params, "ai");
}
async function loadReal(params) {
  return loadCat(params, "real");
}
async function loadErciyuan(params) {
  return loadCat(params, "erciyuan");
}
async function loadCbdj(params) {
  return loadCat(params, "cbdj");
}

async function search(params) {
  params = params || {};
  var word = t(params.keyword || params.wd || params.q || params.word);
  if (!word) return [];
  var page = parseInt(params.page, 10) || 1;
  var c = cfg(params);
  var j = await proxyGet(
    c,
    "/hddj/search?q=" + encodeURIComponent(word) + "&page=" + page
  );
  var list = (j && j.list) || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var item = mapItem(list[i]);
    if (item) out.push(item);
  }
  return out;
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || "");
    link = link.link || link.id || "";
  }
  link = t(link);
  var isPlay = false;
  var serial = 1;
  if (link.indexOf("hddjplay:") === 0) {
    isPlay = true;
    var segs = link.slice(9).split(":");
    link = segs[0] || "";
    serial = parseInt(segs[1], 10) || 1;
  } else if (link.indexOf("hddj:") === 0) {
    link = link.slice(5);
  }
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      listTitle = listTitle || decodeURIComponent(parts[1] || "");
      listPic = listPic || decodeURIComponent(parts[2] || "");
    } catch (e) {}
  }
  var idm = /([a-f0-9]{8,})/i.exec(link);
  return {
    id: idm ? idm[1] : t(link),
    listTitle: listTitle,
    listPic: listPic,
    isPlay: isPlay,
    serial: serial
  };
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id) return null;
  var c = cfg(typeof link === "object" && link ? link : {});
  var j = await proxyGet(c, "/hddj/detail?id=" + encodeURIComponent(p.id));
  var title = t((j && j.book_title) || p.listTitle || p.id);
  var pic = t((j && j.book_pic) || p.listPic || "");
  var eps = (j && j.episodes) || [];
  var episodeItems = [];
  for (var i = 0; i < eps.length; i++) {
    var ep = eps[i] || {};
    var no = parseInt(ep.serial_number, 10) || i + 1;
    var epLink = "hddjplay:" + p.id + ":" + no;
    var playUrl = toProxiedPlay(c, p.id, no);
    episodeItems.push(
      fillCover(
        {
          id: epLink,
          type: "url",
          title: title + " 第" + no + "集",
          name: "第" + no + "集",
          mediaType: "tv",
          seasonNumber: 1,
          episodeNumber: no,
          link: epLink,
          videoUrl: playUrl,
          playerType: "app",
          customHeaders: playHeaders()
        },
        pic
      )
    );
  }
  episodeItems.sort(function (a, b) {
    return a.episodeNumber - b.episodeNumber;
  });

  var detail = {
    id: "hddj:" + p.id,
    type: "url",
    title: title,
    name: title,
    description:
      episodeItems.length > 0
        ? "免费 " + episodeItems.length + " 集可播"
        : "暂无免费集",
    mediaType: "tv",
    link:
      "hddj:" +
      p.id +
      "||" +
      encodeURIComponent(title) +
      "||" +
      encodeURIComponent(pic),
    videoUrl: "",
    playerType: "app",
    episodeItems: episodeItems
  };
  return fillCover(detail, pic);
}

async function loadResource(params) {
  params = params || {};
  var raw = t(params.link || params.id || "");
  if (!raw && params.item) raw = t(params.item.link || params.item.id || "");

  if (/^https?:\/\//i.test(raw)) {
    // 本站直链或已反代的 m3u8
    if (!/hddj\.tv\/play\//i.test(raw) && !/\/hddj\/m3u8\?/i.test(raw)) return [];
    return [
      {
        name: "黄豆",
        url: raw,
        playerType: "app",
        customHeaders: playHeaders()
      }
    ];
  }
  if (raw.indexOf("hddj:") !== 0 && raw.indexOf("hddjplay:") !== 0) return [];

  var p = parseLink(raw);
  if (!p.id) return [];
  var ep = p.isPlay ? p.serial : 1;
  if (!p.isPlay) {
    try {
      var d = await loadDetail(raw);
      if (d && d.episodeItems && d.episodeItems.length) {
        return loadResource({ link: d.episodeItems[0].link });
      }
    } catch (e) {}
  }
  var c = cfg(params);
  var url = toProxiedPlay(c, p.id, ep);
  return [
    {
      name: "黄豆",
      description: "第" + ep + "集",
      url: url,
      playerType: "app",
      customHeaders: playHeaders()
    }
  ];
}
