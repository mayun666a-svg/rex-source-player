/**
 * 肉视频 Rou07 ForwardWidget
 * 分类页=单片(movie)；首页系列=短剧(tv) 分开解析，避免货不对版
 * 播放：HLS 反代 https://roiu.uou.qzz.io
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.rou07.tut",
  title: "AV&国产 - 肉视频",
  version: "1.5.2",
  requiredVersion: "0.0.1",
  description: "分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://rou07.com",
  detailCacheDuration: 600,
  globalParams: [
    {
      name: "hlsProxy",
      title: "HLS 反代根地址",
      type: "input",
      value: "https://roiu.uou.qzz.io",
      description: "默认 https://roiu.uou.qzz.io"
    }
  ],
  modules: [
    {
      id: "loadHome",
      title: "首页推荐",
      functionName: "loadHome",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadSeries",
      title: "AI短剧",
      functionName: "loadSeries",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadGuochan",
      title: "國產AV",
      functionName: "loadGuochan",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadTanhua",
      title: "探花",
      functionName: "loadTanhua",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadSelfie",
      title: "自拍流出",
      functionName: "loadSelfie",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadOnlyfans",
      title: "OnlyFans",
      functionName: "loadOnlyfans",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadJapan",
      title: "日本",
      functionName: "loadJapan",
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

var BASE = "https://rou07.com";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
var _cache = {};
var CACHE_TTL = 180000;
var _hlsProxy = "https://roiu.uou.qzz.io";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function applyParams(params) {
  params = params || {};
  if (params.hlsProxy != null && String(params.hlsProxy).trim()) {
    _hlsProxy = String(params.hlsProxy).trim().replace(/\/+$/, "");
  }
}

function hdrs(ref) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,zh-TW;q=0.8",
    Referer: ref || BASE + "/"
  };
}

function playHeaders(id) {
  return {
    "User-Agent": UA,
    Referer: BASE + "/v/" + id,
    Origin: BASE,
    Accept: "application/vnd.apple.mpegurl,*/*"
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
  item.imageUrl = pic;
  return item;
}

function cacheGet(key) {
  var e = _cache[key];
  if (!e) return null;
  if (Date.now() > e.exp) {
    delete _cache[key];
    return null;
  }
  return e.v;
}

function cacheSet(key, v, ttl) {
  _cache[key] = { v: v, exp: Date.now() + (ttl || CACHE_TTL) };
}

async function fetchHtml(url) {
  var hit = cacheGet("html:" + url);
  if (hit) return hit;
  var res = await Widget.http.get(url, { headers: hdrs(BASE + "/") });
  var body = res && (res.data != null ? res.data : res);
  var html = typeof body === "string" ? body : body ? String(body) : "";
  if (html && html.length > 500) cacheSet("html:" + url, html, CACHE_TTL);
  return html;
}

function directHls(id) {
  return BASE + "/api/hls/" + id;
}

function playUrl(id) {
  id = t(id);
  if (_hlsProxy) {
    return _hlsProxy.replace(/\/+$/, "") + "/hls?id=" + encodeURIComponent(id);
  }
  return directHls(id);
}

function makeLink(id, title, pic, kind) {
  return (
    "rou:" +
    id +
    "||" +
    encodeURIComponent(title || id) +
    "||" +
    encodeURIComponent(pic || "") +
    "||" +
    (kind || "movie")
  );
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  var kind = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(
      link.coverUrl ||
        link.posterPath ||
        link.detailPoster ||
        link.backdropPath ||
        ""
    );
    kind = t(link.mediaType) === "tv" ? "series" : "";
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("rou:") === 0) link = link.slice(4);
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      listTitle = listTitle || decodeURIComponent(parts[1] || "");
      listPic = listPic || decodeURIComponent(parts[2] || "");
      if (parts[3]) kind = parts[3];
    } catch (e) {}
  }
  var m = link.match(/\/v\/([a-z0-9]+)/i);
  if (m) link = m[1];
  if (link.indexOf("#") >= 0) link = link.split("#")[0];
  return { id: t(link), listTitle: listTitle, listPic: listPic, kind: kind };
}

function cleanSeriesTitle(s) {
  s = t(s);
  if (!s) return "";
  s = s
    .replace(/\s*-\s*肉視頻.*$/i, "")
    .replace(/\s*-\s*rou07.*$/i, "")
    .replace(/\s*[·•]\s*第\d+集\s*$/i, "")
    .replace(/\s+第\d+集\s*$/i, "");
  if (/^第?\s*\d+\s*集$/.test(s)) return "";
  return s;
}

/** 单片：分类页 / 搜索结果 */
function parseMoviesFromHtml(html) {
  html = String(html || "");
  var out = [];
  var seen = {};

  // 主路径：卡片 id + name + coverImageUrl（cover 在 videoId 后）
  var reCard =
    /id:"([a-z0-9]{15,})",vid:null,name:"([^"]*)"[\s\S]{0,1200}?coverImageUrl:"(https:\/\/[^"]+)"/g;
  var m;
  while ((m = reCard.exec(html))) {
    var vid = m[1];
    if (seen[vid]) continue;
    var chunk = m[0];
    if (/firstEpisodeId:|episodeCount:|totalEpisodes:/.test(chunk)) continue;
    var title =
      t((chunk.match(/nameZh:"([^"]*)"/) || [])[1]) || t(m[2]) || vid;
    var pic = t(m[3]);
    seen[vid] = 1;
    var row = {
      id: "rou:" + vid,
      type: "url",
      title: title,
      name: title,
      description: "",
      mediaType: "movie",
      link: makeLink(vid, title, pic, "movie")
    };
    out.push(fillCover(row, pic));
    if (out.length >= 48) return out;
  }

  // 兜底：videoId 锚点，窗口加大（封面在后面约 100~400 字）
  var re = /videoId:"([a-z0-9]{15,})"/g;
  while ((m = re.exec(html))) {
    var vid2 = m[1];
    if (seen[vid2]) continue;
    var start = Math.max(0, m.index - 600);
    var chunk2 = html.substring(start, m.index + 700);
    if (/firstEpisodeId:|episodeCount:|totalEpisodes:/.test(chunk2)) continue;
    var title2 =
      t((chunk2.match(/nameZh:"([^"]*)"/) || [])[1]) ||
      t((chunk2.match(/name:"([^"]*)"/) || [])[1]);
    var pic2 = t((chunk2.match(/coverImageUrl:"(https:\/\/[^"]+)"/) || [])[1]);
    if (!title2 && !pic2) continue;
    seen[vid2] = 1;
    var row2 = {
      id: "rou:" + vid2,
      type: "url",
      title: title2 || vid2,
      name: title2 || vid2,
      description: "",
      mediaType: "movie",
      link: makeLink(vid2, title2, pic2, "movie")
    };
    out.push(fillCover(row2, pic2));
    if (out.length >= 48) break;
  }
  return out;
}

/** 系列/短剧：nameZh + firstEpisodeId */
function parseSeriesFromHtml(html) {
  html = String(html || "");
  var out = [];
  var seen = {};
  var re =
    /nameZh:"([^"]*)"[\s\S]{0,180}?firstEpisodeId:"([a-z0-9]+)"/g;
  var m;
  while ((m = re.exec(html))) {
    var title = cleanSeriesTitle(m[1]) || t(m[1]);
    var fe = m[2];
    if (!fe || seen[fe]) continue;
    seen[fe] = 1;
    var start = Math.max(0, m.index - 200);
    var chunk = html.substring(start, m.index + 200);
    var pic = (chunk.match(/coverImageUrl:"(https:\/\/[^"]+)"/) || [])[1] || "";
    // 向前再找 coverVideoId 对应封面较难，尝试更大窗口
    if (!pic) {
      var chunk2 = html.substring(Math.max(0, m.index - 800), m.index + 100);
      pic = (chunk2.match(/coverImageUrl:"(https:\/\/[^"]+)"/) || [])[1] || "";
    }
    var remark = "";
    var ec = chunk.match(/episodeCount:(\d+)/) || chunk2.match(/episodeCount:(\d+)/);
    if (ec) remark = "全" + ec[1] + "集";
    var row = {
      id: "rou:" + fe,
      type: "url",
      title: title || fe,
      name: title || fe,
      description: remark || "系列",
      mediaType: "tv",
      link: makeLink(fe, title, pic, "series")
    };
    out.push(fillCover(row, pic));
    if (out.length >= 48) break;
  }
  return out;
}

async function loadHome(params) {
  applyParams(params);
  var page = parseInt(params && params.page, 10) || 1;
  if (page > 1) return [];
  var html = await fetchHtml(BASE + "/home");
  // 首页：优先单片；没有再退系列（避免整页都是短剧）
  var movies = parseMoviesFromHtml(html);
  if (movies.length >= 8) return movies;
  var series = parseSeriesFromHtml(html);
  return movies.concat(series).slice(0, 48);
}

async function loadSeries(params) {
  applyParams(params);
  var page = parseInt(params && params.page, 10) || 1;
  if (page > 1) return [];
  var html = await fetchHtml(BASE + "/home");
  return parseSeriesFromHtml(html);
}

async function loadTag(tag, params) {
  applyParams(params);
  var page = parseInt(params && params.page, 10) || 1;
  // 路径直接拼中文；部分环境 encode 后站方 404/回首页
  var url = BASE + "/t/" + tag;
  if (page > 1) url += "?page=" + page;
  var html = await fetchHtml(url);
  // 若异常回到首页结构（出现大量 firstEpisodeId），改用编码再试
  var feCnt = (html.match(/firstEpisodeId:"/g) || []).length;
  var vidCnt = (html.match(/videoId:"/g) || []).length;
  if (feCnt > 5 && vidCnt < 5) {
    url = BASE + "/t/" + encodeURIComponent(tag);
    if (page > 1) url += "?page=" + page;
    html = await fetchHtml(url);
  }
  var list = parseMoviesFromHtml(html);
  // 仍空则编码路径再解析一次
  if (!list.length) {
    html = await fetchHtml(
      BASE +
        "/t/" +
        encodeURIComponent(tag) +
        (page > 1 ? "?page=" + page : "")
    );
    list = parseMoviesFromHtml(html);
  }
  return list;
}

async function loadGuochan(params) {
  return loadTag("國產AV", params);
}
async function loadTanhua(params) {
  return loadTag("探花", params);
}
async function loadSelfie(params) {
  return loadTag("自拍流出", params);
}
async function loadOnlyfans(params) {
  return loadTag("OnlyFans", params);
}
async function loadJapan(params) {
  return loadTag("日本", params);
}

async function search(params) {
  applyParams(params);
  params = params || {};
  var key = t(params.keyword || params.wd || params.q);
  if (!key) return [];
  var page = parseInt(params.page, 10) || 1;
  var url = BASE + "/search?q=" + encodeURIComponent(key);
  if (page > 1) url += "&page=" + page;
  var html = await fetchHtml(url);
  var movies = parseMoviesFromHtml(html);
  var series = parseSeriesFromHtml(html);
  return movies.concat(series).slice(0, 48);
}

/**
 * 详情：单片 movie；系列才出分集
 */
async function loadDetail(link) {
  applyParams({});
  var p = parseLink(link);
  if (!p.id) return null;

  var entryId = p.id;
  var html = "";
  try {
    html = await fetchHtml(BASE + "/v/" + entryId);
  } catch (e) {}

  // 分集列表
  var eps = [];
  var seenEp = {};
  if (html) {
    var epRe = /id:"([a-z0-9]{15,})",name:"([^"]*)",episode:(\d+)/g;
    var em;
    while ((em = epRe.exec(html))) {
      if (seenEp[em[1]]) continue;
      seenEp[em[1]] = 1;
      eps.push({
        id: em[1],
        ep: parseInt(em[3], 10) || 0,
        name: t(em[2])
      });
    }
    eps.sort(function (a, b) {
      return a.ep - b.ep;
    });
  }

  // 是否系列：
  // 1) 列表明确 kind=series
  // 2) 当前片自己的分集 episode:N（不能用整页推荐里的 firstEpisodeId/episodeCount，会串到短剧）
  var isSeries = p.kind === "series" || p.kind === "tv" || eps.length > 1;

  // 仅「系列壳」且当前页几乎无本片分集时，才跳 firstEpisodeId
  // 单片(movie) 绝对不跳，避免点探花播成 AI 短剧
  if (isSeries && p.kind === "series" && html && eps.length < 2) {
    var fe0 = html.match(/firstEpisodeId:"([a-z0-9]+)"/);
    if (fe0 && fe0[1] !== entryId) {
      entryId = fe0[1];
      try {
        html = await fetchHtml(BASE + "/v/" + entryId);
        eps = [];
        seenEp = {};
        epRe = /id:"([a-z0-9]{15,})",name:"([^"]*)",episode:(\d+)/g;
        while ((em = epRe.exec(html))) {
          if (seenEp[em[1]]) continue;
          seenEp[em[1]] = 1;
          eps.push({
            id: em[1],
            ep: parseInt(em[3], 10) || 0,
            name: t(em[2])
          });
        }
        eps.sort(function (a, b) {
          return a.ep - b.ep;
        });
      } catch (e2) {}
      isSeries = eps.length > 1 || p.kind === "series";
    }
  }

  // 单片强制：忽略页面推荐区的系列字段
  if (p.kind === "movie" || p.kind === "") {
    // 无本片分集 → 按单片播，ID 保持列表点进来的 videoId
    if (eps.length <= 1) {
      isSeries = false;
      eps = [];
    }
  }

  var seriesTitle = cleanSeriesTitle(p.listTitle);
  if (!seriesTitle && html) {
    // 优先：与当前 entryId 绑定的 name/nameZh，避免吃到推荐短剧标题
    var bound = html.match(
      new RegExp(
        'nameZh:"([^"]*)"[\\s\\S]{0,400}?videoId:"' + entryId + '"|videoId:"' + entryId + '"[\\s\\S]{0,200}?nameZh:"([^"]*)"'
      )
    );
    var nm = "";
    if (bound) nm = bound[1] || bound[2] || "";
    if (!nm) {
      bound = html.match(
        new RegExp('name:"([^"]*)"[\\s\\S]{0,400}?videoId:"' + entryId + '"')
      );
      if (bound) nm = bound[1];
    }
    if (!nm) {
      nm =
        (html.match(/property="og:title"\s+content="([^"]+)"/i) || [])[1] ||
        (html.match(/<title>([^<]+)/i) || [])[1] ||
        "";
    }
    seriesTitle = cleanSeriesTitle(nm);
  }
  if (!seriesTitle) seriesTitle = entryId;

  var pic = p.listPic;
  if (!pic && html) {
    var pm =
      html.match(/coverImageUrl:"(https:\/\/[^"]+)"/) ||
      html.match(/property="og:image"\s+content="([^"]+)"/i);
    if (pm) pic = t(pm[1]);
  }

  // —— 单片：movie，不走剧集 UI ——
  if (!isSeries) {
    var playId = entryId;
    var detailMovie = {
      id: "rou:" + playId,
      type: "url",
      title: seriesTitle,
      name: seriesTitle,
      description: "",
      mediaType: "movie",
      link: makeLink(playId, seriesTitle, pic, "movie"),
      videoUrl: playUrl(playId),
      playerType: "app",
      customHeaders: playHeaders(playId)
    };
    return fillCover(detailMovie, pic);
  }

  // —— 系列短剧 ——
  var episodeItems = [];
  if (eps.length > 0) {
    for (var i = 0; i < eps.length; i++) {
      var e = eps[i];
      var epNo = e.ep || i + 1;
      var epTitle = "第" + epNo + "集";
      var epLink =
        "rou:" + e.id + "||" + encodeURIComponent(seriesTitle) + "||||series";
      episodeItems.push({
        id: epLink,
        type: "url",
        title: epTitle,
        mediaType: "tv",
        seasonNumber: 1,
        episodeNumber: epNo,
        link: epLink,
        videoUrl: "",
        playerType: "app",
        customHeaders: playHeaders(e.id)
      });
    }
  } else {
    var one =
      "rou:" +
      entryId +
      "||" +
      encodeURIComponent(seriesTitle) +
      "||||series";
    episodeItems.push({
      id: one,
      type: "url",
      title: "第1集",
      mediaType: "tv",
      seasonNumber: 1,
      episodeNumber: 1,
      link: one,
      videoUrl: "",
      playerType: "app",
      customHeaders: playHeaders(entryId)
    });
  }

  var detail = {
    id: "rou:" + entryId + "||" + encodeURIComponent(seriesTitle) + "||||series",
    type: "url",
    title: seriesTitle,
    name: seriesTitle,
    description:
      episodeItems.length > 1 ? "全" + episodeItems.length + "集" : "",
    mediaType: "tv",
    link: makeLink(entryId, seriesTitle, pic, "series"),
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
  var __own = ['rou'];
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

  applyParams(params);
  params = params || {};
  var raw = t(
    params.link ||
      params.id ||
      (params.item && (params.item.link || params.item.id)) ||
      ""
  );
  var p = parseLink(raw);
  if (!p.id) return [];
  var playId = p.id;
  var url = playUrl(playId);
  var hdr = playHeaders(playId);
  var out = [
    {
      name: "肉视频",
      description: _hlsProxy ? "HLS" : "直连",
      url: url,
      playerType: "app",
      customHeaders: hdr
    }
  ];
  if (_hlsProxy) {
    out.push({
      name: "直连",
      description: "备用",
      url: directHls(playId),
      playerType: "app",
      customHeaders: hdr
    });
  }
  return out;
}
