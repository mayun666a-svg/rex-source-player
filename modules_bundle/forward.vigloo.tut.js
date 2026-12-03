/**
 * Vigloo ForwardWidget v1.0.0（仅免费集）
 * 需部署 mobo-vigloo-worker.js，代理地址例如 https://short.xxx.workers.dev
 *
 * t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.vigloo.tut",
  title: "短剧 - Vigloo",
  version: "1.0.1",
  requiredVersion: "0.0.1",
  description: "t.me/nostremby",
  author: "宝宝巴士",
  site: "https://www.vigloo.com",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "proxyBase",
      title: "代理地址",
      type: "input",
      value: "https://short.dnf.dpdns.org",
      description: "部署 mobo-vigloo-worker.js 后的域名"
    }
  ],
  modules: [
    {
      id: "loadHome",
      title: "热门",
      functionName: "loadHome",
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

var SITE = "https://www.vigloo.com";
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

function mapItem(b) {
  if (!b) return null;
  var id = t(b.book_id || b.id);
  var title = t(b.book_title || b.title);
  var pic = t(b.book_pic || b.pic || b.cover || "");
  if (!id || !title) return null;
  var remark = t(b.remark || "");
  if (!remark && b.free_count) remark = "免费" + b.free_count + "集";
  var link =
    "vg:" +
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
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || "");
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("vg:") === 0) link = link.slice(3);
  var isPlay = false;
  var serial = 1;
  var seasonId = "";
  if (link.indexOf("vgplay:") === 0) {
    isPlay = true;
    var segs = link.slice(7).split(":");
    link = segs[0] || "";
    seasonId = segs[1] || "";
    serial = parseInt(segs[2], 10) || 1;
  }
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      listTitle = listTitle || decodeURIComponent(parts[1] || "");
      listPic = listPic || decodeURIComponent(parts[2] || "");
    } catch (e) {}
  }
  return {
    bookId: t(link),
    listTitle: listTitle,
    listPic: listPic,
    isPlay: isPlay,
    seasonId: seasonId,
    serial: serial
  };
}

async function loadHome(params) {
  params = params || {};
  var page = parseInt(params.page, 10) || 1;
  if (page > 1) return [];
  var c = cfg(params);
  var j = await proxyGet(c, "/vigloo/home");
  var list = (j && j.list) || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var item = mapItem(list[i]);
    if (item) out.push(item);
  }
  return out;
}

async function search(params) {
  params = params || {};
  var word = t(params.keyword || params.wd || params.q || params.word);
  if (!word) return [];
  var c = cfg(params);
  var j = await proxyGet(
    c,
    "/vigloo/search?q=" + encodeURIComponent(word) + "&size=30"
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
  var c = cfg(typeof link === "object" && link ? link : {});
  var j = await proxyGet(c, "/vigloo/detail?id=" + encodeURIComponent(p.bookId));
  var title = t((j && j.book_title) || p.listTitle || p.bookId);
  var pic = t((j && j.book_pic) || p.listPic || "");
  var seasonId = t((j && j.season_id) || "");
  var eps = (j && j.episodes) || [];
  var episodeItems = [];
  for (var i = 0; i < eps.length; i++) {
    var ep = eps[i] || {};
    var no = parseInt(ep.serial_number, 10) || i + 1;
    var sid = t(ep.season_id || seasonId);
    var epLink = "vgplay:" + p.bookId + ":" + sid + ":" + no;
    episodeItems.push({
      id: epLink,
      type: "url",
      title: "第" + no + "集",
      mediaType: "tv",
      seasonNumber: 1,
      episodeNumber: no,
      link: epLink,
      videoUrl: "",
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
    id: "vg:" + p.bookId,
    type: "url",
    title: title,
    name: title,
    description:
      episodeItems.length > 0
        ? "免费 " + episodeItems.length + " 集可播"
        : "暂无免费集或代理未部署",
    mediaType: "tv",
    link:
      "vg:" +
      p.bookId +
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
  // 前缀隔离：只认 vg: / vgplay:，拒绝裸 https 与其它模块前缀
  if (raw.indexOf("vg:") !== 0 && raw.indexOf("vgplay:") !== 0) return [];
  var p = parseLink(raw);
  if (!p.bookId && !p.isPlay) return [];
  var c = cfg(params);
  var seasonId = p.seasonId;
  if (!seasonId) {
    var d = await proxyGet(
      c,
      "/vigloo/detail?id=" + encodeURIComponent(p.bookId)
    );
    seasonId = t((d && d.season_id) || "");
  }
  if (!seasonId) return [];
  var j = await proxyGet(
    c,
    "/vigloo/play?seasonId=" +
      encodeURIComponent(seasonId) +
      "&ep=" +
      encodeURIComponent(p.serial || 1)
  );
  var url = t((j && j.data && j.data.url) || (j && j.url) || "");
  if (!url) return [];
  return [
    {
      name: "Vigloo",
      description: "第" + (p.serial || 1) + "集",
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

