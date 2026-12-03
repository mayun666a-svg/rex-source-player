/**
 * 剧屋 ForwardWidget v1.2.0
 * 官方分类仅: 1 短剧 / 2 情色电影
 * 封面：API 假图床 img.test.com → https://www.juwu.tv（避免 m 站 301 导致客户端不显示）
 * 部分条目官方就无播放地址（play_url 空），详情会提示
 */
WidgetMetadata = {
  id: "forward.juwu.tut",
  title: "影视 - 剧屋",
  version: "1.2.2",
  requiredVersion: "0.0.1",
  description: "影视聚合 | t.me/nostremby",
  author: "宝宝巴士",
  logo: "https://fwd.uou.qzz.io/icon.png",
  site: "https://t.me/nostremby",
  detailCacheDuration: 300,
  modules: [
    {
      id: "latest",
      title: "最新",
      functionName: "loadLatest",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "hot",
      title: "热门",
      functionName: "loadHot",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "duanju",
      title: "短剧",
      functionName: "loadDuanju",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "by",
          title: "排序",
          type: "enumeration",
          value: "time",
          enumOptions: [
            { title: "最新", value: "time" },
            { title: "最热", value: "hits" },
            { title: "评分", value: "score" }
          ]
        }
      ]
    },
    {
      id: "movie",
      title: "情色电影",
      functionName: "loadMovie",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "by",
          title: "排序",
          type: "enumeration",
          value: "time",
          enumOptions: [
            { title: "最新", value: "time" },
            { title: "最热", value: "hits" },
            { title: "评分", value: "score" }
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

var HOST = "https://m.juwu.tv";
/** 图片真实在 www，m 会 301；客户端跟跳不稳，封面一律用 www */
var IMG_HOST = "https://www.juwu.tv";
var API = HOST + "/api.php/provide/vod/";
var UA =
  "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

var LINE_NAMES = {
  modum3u8: "魔豆",
  bfzym3u8: "暴风",
  mtm3u8: "秒播",
  hhm3u8: "花花",
  zuidam3u8: "最大",
  lzm3u8: "量子",
  dyttm3u8: "电影天堂"
};

function t(v) {
  return String(v == null ? "" : v).trim();
}

function headers() {
  return {
    "User-Agent": UA,
    Referer: HOST + "/",
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9"
  };
}

function fixPic(pic) {
  pic = t(pic).replace(/\\\//g, "/");
  if (!pic) return "";
  // 假图床 / 相对路径 → www 图床（可直出 200，无 301）
  pic = pic.replace(/https?:\/\/img\.test\.com/gi, IMG_HOST);
  pic = pic.replace(/\/\/img\.test\.com/gi, IMG_HOST.replace(/^https?:/, ""));
  pic = pic.replace(/img\.test\.com/gi, "www.juwu.tv");
  pic = pic.replace(/https?:\/\/static\.juwu\.tv/gi, IMG_HOST);
  pic = pic.replace(/https?:\/\/m\.juwu\.tv/gi, IMG_HOST);
  pic = pic.replace(/https?:\/\/www\.juwu\.tv/gi, IMG_HOST);
  if (pic.indexOf("//") === 0) pic = "https:" + pic;
  if (pic.indexOf("http://") === 0) pic = "https://" + pic.slice(7);
  if (pic.charAt(0) === "/") pic = IMG_HOST + pic;
  // 只剩路径时
  if (pic.indexOf("http") !== 0 && pic.indexOf("upload/") >= 0) {
    pic = IMG_HOST + (pic.charAt(0) === "/" ? "" : "/") + pic;
  }
  return pic;
}

function fillCover(item, url) {
  url = fixPic(url);
  if (!url) return item;
  item.coverUrl = url;
  item.posterPath = url;
  item.backdropPath = url;
  item.detailPoster = url;
  item.posterUrl = url;
  item.pic = url;
  return item;
}

async function apiGet(query) {
  var url = API + (query.charAt(0) === "?" ? query : "?" + query);
  var res = await Widget.http.get(url, { headers: headers() });
  var body = res && (res.data != null ? res.data : res);
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      throw new Error("API 非 JSON");
    }
  }
  return body || {};
}

function mapCard(v) {
  var id = t(v.vod_id);
  var item = {
    id: "juwu:" + id,
    type: "url",
    title: t(v.vod_name) || id,
    description: t(v.vod_remarks || v.vod_year || ""),
    mediaType: "tv",
    link: "juwu:" + id
  };
  return fillCover(item, v.vod_pic || "");
}

async function fetchList(opt) {
  opt = opt || {};
  var page = parseInt(opt.page, 10) || 1;
  var q = "ac=videolist&pg=" + page + "&pagesize=24";
  if (opt.t) q += "&t=" + encodeURIComponent(opt.t);
  if (opt.by) q += "&by=" + encodeURIComponent(opt.by);
  if (opt.wd) q += "&wd=" + encodeURIComponent(opt.wd);
  var data = await apiGet(q);
  return (data.list || []).map(mapCard);
}

async function loadLatest(params) {
  return fetchList({ page: params && params.page, by: "time" });
}
async function loadHot(params) {
  return fetchList({ page: params && params.page, by: "hits" });
}
async function loadDuanju(params) {
  params = params || {};
  return fetchList({
    page: params.page,
    t: "1",
    by: t(params.by) || "time"
  });
}
async function loadMovie(params) {
  params = params || {};
  return fetchList({
    page: params.page,
    t: "2",
    by: t(params.by) || "time"
  });
}
async function search(params) {
  params = params || {};
  var kw = t(params.keyword || params.wd || params.q);
  if (!kw) return [];
  return fetchList({ page: params.page, wd: kw });
}

function parseLink(link) {
  link = t(link);
  if (link.indexOf("juwu:") === 0) return link.slice(5);
  if (link.indexOf("juwuplay:") === 0) {
    return link.slice(9).split("|")[0];
  }
  return link;
}

function parsePlayGroups(playFrom, playUrl) {
  var fromList = t(playFrom).split("$$$");
  var urlGroups = t(playUrl).split("$$$");
  var groups = [];
  for (var i = 0; i < fromList.length; i++) {
    if (i >= urlGroups.length) break;
    var g = t(urlGroups[i]);
    if (!g) continue;
    var line = t(fromList[i]);
    var display = LINE_NAMES[line] || line || "线路" + (i + 1);
    var eps = [];
    g.split("#").forEach(function (ep, idx) {
      ep = t(ep);
      if (!ep) return;
      var name = "第" + (idx + 1) + "集";
      var u = ep;
      if (ep.indexOf("$") >= 0) {
        var p = ep.split("$");
        name = t(p[0]) || name;
        u = t(p.slice(1).join("$")).replace(/\\\//g, "/");
      } else {
        u = ep.replace(/\\\//g, "/");
      }
      if (!u || u.indexOf("http") !== 0) return;
      eps.push({ name: name, url: u });
    });
    if (eps.length) groups.push({ line: display, eps: eps });
  }
  return groups;
}

function playHeaders(url) {
  var ref = HOST + "/";
  try {
    if (url && url.indexOf("://") > 0) {
      var host = url.split("://")[1].split("/")[0];
      ref = url.split("://")[0] + "://" + host + "/";
    }
  } catch (e) {}
  return {
    "User-Agent": UA,
    Referer: ref
  };
}

async function loadDetail(link) {
  var id = parseLink(typeof link === "object" ? link.link || link.id : link);
  if (!id) return null;

  var data = await apiGet("ac=detail&ids=" + encodeURIComponent(id));
  var list = data.list || [];
  if (!list.length) return null;
  var d = list[0];
  var groups = parsePlayGroups(d.vod_play_from, d.vod_play_url);

  var episodeItems = [];
  var firstUrl = "";
  var firstHeaders = playHeaders(HOST);

  groups.forEach(function (g, gi) {
    g.eps.forEach(function (ep, ei) {
      if (!firstUrl) {
        firstUrl = ep.url;
        firstHeaders = playHeaders(ep.url);
      }
      var title = groups.length > 1 ? g.line + " · " + ep.name : ep.name;
      episodeItems.push({
        id: "juwuplay:" + id + "|" + gi + "|" + ei,
        type: "url",
        title: title,
        mediaType: "tv",
        seasonNumber: gi + 1,
        episodeNumber: ei + 1,
        link:
          "juwuplay:" +
          id +
          "|" +
          gi +
          "|" +
          ei +
          "|" +
          encodeURIComponent(ep.url),
        videoUrl: ep.url,
        playerType: "app",
        customHeaders: playHeaders(ep.url)
      });
    });
  });

  var desc = t(String(d.vod_content || "").replace(/<[^>]+>/g, "")).slice(
    0,
    400
  );
  var remark = t(d.vod_remarks || "");
  if (!episodeItems.length) {
    desc =
      "【官方无播放源】此条目站方未提供播放地址，请换一部。" +
      (desc ? "\n" + desc : "");
  } else if (remark) {
    desc = remark + (desc ? "\n" + desc : "");
  }

  var detail = {
    id: "juwu:" + id,
    type: "url",
    title: t(d.vod_name) || id,
    description: desc,
    mediaType: "tv",
    link: "juwu:" + id,
    videoUrl: "",
    playerType: "app",
    customHeaders: firstHeaders,
    episodeItems: episodeItems
  };
  return fillCover(detail, d.vod_pic || "");
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['juwu', 'juwuplay'];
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
  var link = t(params.link || params.id || "");
  if (link.indexOf("juwuplay:") === 0) {
    var parts = link.slice(9).split("|");
    var playUrl = parts[3] ? decodeURIComponent(parts[3]) : "";
    if (playUrl && playUrl.indexOf("http") === 0) {
      return [
        {
          name: "播放",
          url: playUrl,
          playerType: "app",
          customHeaders: playHeaders(playUrl)
        }
      ];
    }
    var id = parts[0];
    var gi = parseInt(parts[1], 10) || 0;
    var ei = parseInt(parts[2], 10) || 0;
    var data = await apiGet("ac=detail&ids=" + encodeURIComponent(id));
    var d = (data.list || [])[0];
    if (!d) return [];
    var groups = parsePlayGroups(d.vod_play_from, d.vod_play_url);
    var g = groups[gi] || groups[0];
    if (!g || !g.eps.length) return [];
    var ep = g.eps[ei] || g.eps[0];
    return [
      {
        name: ep.name,
        url: ep.url,
        playerType: "app",
        customHeaders: playHeaders(ep.url)
      }
    ];
  }

  var d2 = await loadDetail(link);
  if (d2 && d2.videoUrl) {
    return [
      {
        name: "播放",
        url: d2.videoUrl,
        playerType: "app",
        customHeaders: d2.customHeaders || playHeaders(d2.videoUrl)
      }
    ];
  }
  return [];
}
