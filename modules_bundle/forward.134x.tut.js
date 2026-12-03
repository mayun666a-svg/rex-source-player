/**
 * 134X ForwardWidget v1.1.0
 * 站点: https://134x.com
 * 封面：优先 posterUrl / 详情页正片图，不用头像
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.134x.tut",
  title: "AV&国产 - 134X",
  version: "1.1.0",
  requiredVersion: "0.0.1",
  description: "热门/精选/搜索 | t.me/nostremby",
  author: "宝宝巴士 | t.me/nostremby",
  site: "https://134x.com",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "useProxy",
      title: "播放走站内代理",
      type: "enumeration",
      value: "0",
      enumOptions: [
        { title: "直连 twimg", value: "0" },
        { title: "134x 代理", value: "1" }
      ]
    }
  ],
  modules: [
    {
      id: "popular",
      title: "热门",
      functionName: "loadPopular",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "featured",
      title: "精选",
      functionName: "loadFeatured",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "searchAll",
      title: "搜索",
      functionName: "search",
      cacheDuration: 300,
      params: [
        { name: "keyword", title: "关键词", type: "input" },
        { name: "page", title: "页码", type: "page" }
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

var SITE = "https://134x.com";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

var _cursors = {};
var _posterCache = {};

function t(v) {
  return String(v == null ? "" : v).trim();
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  // 拒绝头像当封面
  if (/profile_images/i.test(pic)) return item;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  item.pic = pic;
  item.cover = pic;
  return item;
}

function jsStrDecode(s) {
  s = String(s || "");
  var out = "";
  for (var i = 0; i < s.length; i++) {
    if (s.charAt(i) === "\\" && i + 1 < s.length) {
      var n = s.charAt(i + 1);
      if (n === "n") {
        out += "\n";
        i++;
      } else if (n === "t") {
        out += "\t";
        i++;
      } else if (n === "r") {
        out += "\r";
        i++;
      } else if (n === '"') {
        out += '"';
        i++;
      } else if (n === "\\") {
        out += "\\";
        i++;
      } else if (n === "u" && i + 5 < s.length) {
        out += String.fromCharCode(parseInt(s.slice(i + 2, i + 6), 16));
        i += 5;
      } else {
        out += n;
        i++;
      }
    } else {
      out += s.charAt(i);
    }
  }
  return out;
}

async function fetchHtml(path) {
  var url = path.indexOf("http") === 0 ? path : SITE + path;
  var res = await Widget.http.get(url, {
    headers: {
      "User-Agent": UA,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
      Referer: SITE + "/"
    }
  });
  var body = res && (res.data != null ? res.data : res);
  if (typeof body !== "string") body = body ? String(body) : "";
  return body;
}

function extractPosterFromHtml(html) {
  html = String(html || "");
  var pm =
    html.match(/posterUrl:"(https:\/\/[^"]+)"/) ||
    html.match(/property="og:image"\s+content="(https:\/\/[^"]+)"/) ||
    html.match(/content="(https:\/\/pbs\.twimg\.com\/media\/[^"]+)"/);
  if (!pm) return "";
  var u = pm[1];
  if (/profile_images/i.test(u)) return "";
  return u;
}

/** 从详情页取正片封面（带缓存） */
async function fetchPoster(tweetId) {
  tweetId = t(tweetId);
  if (!tweetId) return "";
  if (_posterCache[tweetId]) return _posterCache[tweetId];
  try {
    var html = await fetchHtml("/video/" + encodeURIComponent(tweetId));
    var poster = extractPosterFromHtml(html);
    if (poster) _posterCache[tweetId] = poster;
    return poster;
  } catch (e) {
    return "";
  }
}

/**
 * 列表 SSR：id/name/screenName/profileImage/tweetId/text/media/posterUrl
 * 列表页 posterUrl 常为空，media 是 mp4 —— 不能把头像当封面
 */
function parseItems(html) {
  var out = [];
  // 按 tweetId 切片，尽量吃到 posterUrl
  var parts = String(html || "").split(/tweetId:"(\d+)"/);
  // parts: text, id, after, id, after...
  for (var i = 1; i < parts.length; i += 2) {
    var tweetId = parts[i];
    var before = parts[i - 1] || "";
    var after = parts[i + 1] || "";
    // name / profile / text / media 多在 before 尾部；posterUrl 在 after 前部
    var chunk = before.slice(-800) + 'tweetId:"' + tweetId + '"' + after.slice(0, 600);

    var name = "";
    var nm = chunk.match(/name:"((?:\\.|[^"\\])*)"/);
    if (nm) name = jsStrDecode(nm[1]);

    var screenName = "";
    var sm = chunk.match(/screenName:"((?:\\.|[^"\\])*)"/);
    if (sm) screenName = jsStrDecode(sm[1]);

    var text = "";
    var tm = chunk.match(/text:"((?:\\.|[^"\\])*)"/);
    if (tm) text = jsStrDecode(tm[1]).replace(/\s+/g, " ").trim();

    var media = "";
    var mm = chunk.match(/media:"(https:\/\/[^"]*)"/);
    if (mm) media = mm[1];

    var poster = "";
    var pm = chunk.match(/posterUrl:"(https:\/\/[^"]+)"/);
    if (pm && !/profile_images/i.test(pm[1])) poster = pm[1];

    // id 字段
    var id = tweetId;
    var im = before.match(/id:"([a-f0-9]+)"[^}]*$/);
    if (im) id = im[1];

    var title = text || name || tweetId;
    if (title.length > 80) title = title.slice(0, 80) + "…";

    out.push({
      id: id,
      tweetId: tweetId,
      name: name,
      screenName: screenName,
      text: text,
      title: title,
      media: media,
      cover: poster // 可能为空，后面补详情封面
    });
  }
  return out;
}

function parseNextCursor(html, sortKind) {
  var re = new RegExp(
    "/" +
      sortKind +
      "\\?page=\\d+[^\"']*cursor=([^\"'&]+)[^\"']*direction=next",
    "i"
  );
  var m = html.match(re);
  if (!m) return "";
  try {
    return decodeURIComponent(m[1].replace(/&amp;/g, "&"));
  } catch (e) {
    return m[1];
  }
}

function toListItem(it) {
  var link =
    "x134:" +
    it.tweetId +
    "||" +
    encodeURIComponent(it.title) +
    "||" +
    encodeURIComponent(it.cover || "") +
    "||" +
    encodeURIComponent(it.media || "");
  var row = {
    id: "x134:" + it.tweetId,
    type: "url",
    title: it.title,
    name: it.title,
    description: it.screenName ? "@" + it.screenName : "",
    mediaType: "movie",
    link: link
  };
  return fillCover(row, it.cover);
}

/** 列表缺封面时，分批拉详情正片图（不用头像） */
async function enrichPosters(items, limit) {
  items = items || [];
  limit = limit || 16;
  var need = [];
  for (var i = 0; i < items.length && need.length < limit; i++) {
    if (!items[i].cover && items[i].tweetId) need.push(items[i]);
  }
  // 串行过慢；按 4 个一批并行
  for (var off = 0; off < need.length; off += 4) {
    var batch = need.slice(off, off + 4);
    await Promise.all(
      batch.map(function (it) {
        return fetchPoster(it.tweetId).then(function (p) {
          if (p) it.cover = p;
        });
      })
    );
  }
  return items;
}

async function loadListPath(basePath, sortKey, params) {
  params = params || {};
  var page = parseInt(params.page, 10) || 1;
  var path = basePath;
  if (page > 1) {
    var cur = _cursors[sortKey + ":" + (page - 1)];
    if (cur) {
      path =
        basePath +
        (basePath.indexOf("?") >= 0 ? "&" : "?") +
        "page=" +
        page +
        "&cursor=" +
        encodeURIComponent(cur) +
        "&direction=next";
    } else {
      path =
        basePath +
        (basePath.indexOf("?") >= 0 ? "&" : "?") +
        "page=" +
        page;
    }
  }
  var html = await fetchHtml(path);
  var items = parseItems(html);
  var next = parseNextCursor(html, sortKey);
  if (next) _cursors[sortKey + ":" + page] = next;
  await enrichPosters(items, 16);
  return items.map(toListItem);
}

async function loadPopular(params) {
  return loadListPath("/popular", "popular", params);
}

async function loadFeatured(params) {
  return loadListPath("/featured", "featured", params);
}

async function search(params) {
  params = params || {};
  var key = t(params.keyword || params.wd || params.q);
  if (!key) return [];
  var page = parseInt(params.page, 10) || 1;
  var path = "/search?q=" + encodeURIComponent(key);
  if (page > 1) {
    var cur = _cursors["search:" + key + ":" + (page - 1)];
    if (cur) {
      path +=
        "&page=" +
        page +
        "&cursor=" +
        encodeURIComponent(cur) +
        "&direction=next";
    } else {
      path += "&page=" + page;
    }
  }
  var html = await fetchHtml(path);
  var items = parseItems(html);
  var next = parseNextCursor(html, "search");
  if (next) _cursors["search:" + key + ":" + page] = next;
  await enrichPosters(items, 16);
  return items.map(toListItem);
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  var listMedia = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || "");
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("x134:") === 0) link = link.slice(5);
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      if (parts[1] && !listTitle) listTitle = decodeURIComponent(parts[1]);
    } catch (e) {}
    try {
      if (parts[2] && !listPic) listPic = decodeURIComponent(parts[2]);
    } catch (e) {}
    try {
      if (parts[3]) listMedia = decodeURIComponent(parts[3]);
    } catch (e) {
      listMedia = parts[3] || "";
    }
  }
  if (/profile_images/i.test(listPic)) listPic = "";
  return {
    tweetId: link,
    listTitle: listTitle,
    listPic: listPic,
    listMedia: listMedia
  };
}

function extractDetail(html, tweetId) {
  var title = "";
  var tm = html.match(/<title>([^<]+)/i);
  if (tm) {
    title = tm[1]
      .replace(/｜.*$/, "")
      .replace(/\|.*$/, "")
      .replace(/\s*-\s*134X\s*$/i, "")
      .trim();
  }
  var poster = extractPosterFromHtml(html);

  var mp4s = [];
  var re = /https:\/\/video\.twimg\.com[^"\s<>]+/g;
  var m;
  var seen = {};
  while ((m = re.exec(html))) {
    var u = m[0];
    if (seen[u]) continue;
    seen[u] = 1;
    if (/\.m3u8/i.test(u)) continue;
    mp4s.push(u);
  }

  var hls = [];
  var hm = html.match(/hlsUrls:\{([^}]*)\}/);
  if (hm) {
    var pairRe =
      /"([^"]+)":"(https:\/\/video\.twimg\.com[^"]+\.m3u8[^"]*)"/g;
    var p;
    while ((p = pairRe.exec(hm[1]))) {
      hls.push({ mp4: p[1], hls: p[2] });
    }
  }
  var m3 =
    html.match(/https:\/\/video\.twimg\.com[^"\s<>]+\.m3u8[^"\s<>]*/g) || [];
  for (var i = 0; i < m3.length; i++) {
    if (!seen[m3[i]]) {
      seen[m3[i]] = 1;
      hls.push({ mp4: "", hls: m3[i] });
    }
  }

  return {
    title: title,
    poster: poster,
    mp4s: mp4s,
    hls: hls,
    tweetId: tweetId
  };
}

function proxyUrl(kind, raw, useProxy) {
  raw = t(raw);
  if (!raw) return "";
  if (useProxy) {
    if (kind === "hls")
      return SITE + "/api/hls?url=" + encodeURIComponent(raw);
    return SITE + "/api/video?url=" + encodeURIComponent(raw);
  }
  return raw;
}

function qualityName(url) {
  url = t(url);
  var m = url.match(/\/(\d+x\d+)\//);
  if (m) return m[1];
  if (url.indexOf("1920x1080") >= 0 || url.indexOf("/avc1/1920") >= 0)
    return "1080p";
  if (url.indexOf("1280x720") >= 0) return "720p";
  if (url.indexOf("640x") >= 0) return "360p";
  return "默认";
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.tweetId) return null;
  var html = await fetchHtml("/video/" + encodeURIComponent(p.tweetId));
  var d = extractDetail(html, p.tweetId);
  var title = p.listTitle || d.title || p.tweetId;
  var pic = d.poster || p.listPic || "";
  if (/profile_images/i.test(pic)) pic = d.poster || "";
  if (d.poster) _posterCache[p.tweetId] = d.poster;

  var playUrl = "";
  if (d.mp4s.length) playUrl = d.mp4s[0];
  else if (p.listMedia) playUrl = p.listMedia;
  else if (d.hls.length) playUrl = d.hls[0].hls;

  var hdrs = {
    "User-Agent": UA,
    Referer: "https://x.com/",
    Origin: "https://x.com"
  };
  var detail = {
    id: "x134:" + p.tweetId,
    type: "url",
    title: title,
    name: title,
    description: title,
    mediaType: "movie",
    link:
      "x134:" +
      p.tweetId +
      "||" +
      encodeURIComponent(title) +
      "||" +
      encodeURIComponent(pic) +
      "||" +
      encodeURIComponent(playUrl || p.listMedia || ""),
    customHeaders: hdrs
  };
  if (playUrl) {
    detail.videoUrl = playUrl;
    detail.playerType = "app";
  }
  return fillCover(detail, pic);
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['x134'];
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
  if (!raw && params.item) raw = t(params.item.link || params.item.id || "");
  var useProxy = t(params.useProxy) === "1";
  var p = parseLink(raw);
  if (!p.tweetId && !p.listMedia) return [];

  var html = "";
  try {
    if (p.tweetId)
      html = await fetchHtml("/video/" + encodeURIComponent(p.tweetId));
  } catch (e) {}
  var d = html ? extractDetail(html, p.tweetId) : { mp4s: [], hls: [] };
  var hdrs = {
    "User-Agent": UA,
    Referer: useProxy ? SITE + "/" : "https://x.com/",
    Origin: useProxy ? SITE : "https://x.com",
    "X-Forward-Skip-Redirect-Probe": "1"
  };

  var list = [];
  var seen = {};

  function add(name, url, kind) {
    url = proxyUrl(kind || "mp4", url, useProxy);
    if (!url || seen[url]) return;
    seen[url] = 1;
    list.push({
      name: name,
      url: url,
      playerType: "app",
      customHeaders: hdrs
    });
  }

  var mp4s =
    d.mp4s && d.mp4s.length ? d.mp4s : p.listMedia ? [p.listMedia] : [];
  for (var i = 0; i < mp4s.length; i++) {
    add(qualityName(mp4s[i]), mp4s[i], "mp4");
  }
  if (d.hls && d.hls.length) {
    for (var j = 0; j < d.hls.length; j++) {
      add(
        "HLS " + qualityName(d.hls[j].mp4 || d.hls[j].hls),
        d.hls[j].hls,
        "hls"
      );
    }
  }

  return list;
}
