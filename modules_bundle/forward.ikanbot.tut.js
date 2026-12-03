/**
 * 爱看机器人 ForwardWidget v1.1.0
 * 站点: https://www1.ikanbot.com
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.ikanbot.tut",
  title: "影视 - 爱看机器人",
  version: "1.1.5",
  requiredVersion: "0.0.1",
  description: "影视聚合 | t.me/nostremby",
  author: "宝宝巴士 | t.me/nostremby",
  site: "https://t.me/nostremby",
  logo: "https://www1.ikanbot.com/favicon.ico",
  detailCacheDuration: 180,
  globalParams: [
    {
      name: "imgProxy",
      title: "封面反代前缀",
      type: "input",
      value: "https://ik.bug.qzz.io/img?url=",
      description: "豆瓣图需反代。已默认 https://ik.bug.qzz.io/img?url="
    }
  ],
  modules: [
    {
      id: "home",
      title: "首页推荐",
      functionName: "loadHome",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "movie",
      title: "电影",
      functionName: "loadMovie",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "tv",
      title: "剧集",
      functionName: "loadTv",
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
      id: "variety",
      title: "综艺",
      functionName: "loadVariety",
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

var SITE = "https://www1.ikanbot.com";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var _imgProxy = "https://ik.bug.qzz.io/img?url=";

function t(v) {
  return String(v == null ? "" : v).trim();
}
function applyParams(params) {
  params = params || {};
  if (params.imgProxy != null && String(params.imgProxy).length) {
    _imgProxy = t(params.imgProxy);
  }
}
function wrapCover(u) {
  u = absUrl(u);
  if (!u) return "";
  // 豆瓣防盗链：走反代
  if (/doubanio\.com/i.test(u) && _imgProxy) {
    return _imgProxy + encodeURIComponent(u);
  }
  return u;
}

function hdr(ref) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Referer: ref || SITE + "/"
  };
}

async function httpText(url, extraHeaders) {
  var h = hdr(SITE + "/");
  if (extraHeaders) {
    for (var k in extraHeaders) h[k] = extraHeaders[k];
  }
  var res = await Widget.http.get(url, { headers: h });
  if (typeof res === "string") return res;
  if (res == null) return "";
  if (typeof res.data === "string") return res.data;
  if (res.data != null && typeof res.data === "object") {
    try {
      return JSON.stringify(res.data);
    } catch (e) {
      return "";
    }
  }
  if (typeof res.body === "string") return res.body;
  return String(res.data != null ? res.data : "");
}

async function httpJson(url) {
  var text = await httpText(url, {
    Accept: "application/json, text/plain, */*",
    "X-Requested-With": "XMLHttpRequest"
  });
  text = t(text);
  if (!text) return null;
  // 有的壳包一层
  try {
    var obj = JSON.parse(text);
    return obj;
  } catch (e) {
    var m = text.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]);
      } catch (e2) {}
    }
  }
  return null;
}

function absUrl(u) {
  u = t(u);
  if (!u || u.indexOf("data:") === 0) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.charAt(0) === "/") return SITE + u;
  if (!/^https?:\/\//i.test(u)) return SITE + "/" + u;
  return u;
}

function pickCover(tagOrBlock) {
  var s = String(tagOrBlock || "");
  // 1) data-src= 完整 URL（避免 svg 的 src 干扰）
  var m = /data-src\s*=\s*"([^"]+)"/i.exec(s) || /data-src\s*=\s*'([^']+)'/i.exec(s);
  if (m) {
    var u = t(m[1]);
    if (u && u.indexOf("data:") !== 0) return wrapCover(u);
  }
  m = /data-original\s*=\s*"([^"]+)"/i.exec(s) || /data-original\s*=\s*'([^']+)'/i.exec(s);
  if (m) {
    var u2 = t(m[1]);
    if (u2 && u2.indexOf("data:") !== 0) return wrapCover(u2);
  }
  // 2) 任意 http 图片
  var all = s.match(/https?:\/\/[^"'\s<>]+\.(?:jpg|jpeg|png|webp|gif)[^"'\s<>]*/gi) || [];
  for (var i = 0; i < all.length; i++) {
    var u3 = t(all[i]);
    if (u3) return wrapCover(u3);
  }
  return "";
}

function getTks(currentId, eToken) {
  var substr = String(currentId).slice(-4);
  var token = "";
  var remaining = String(eToken || "");
  for (var i = 0; i < substr.length; i++) {
    var ch = substr.charAt(i);
    var n = parseInt(ch, 10);
    if (isNaN(n)) n = 0;
    var pos = (n % 3) + 1;
    if (pos + 8 > remaining.length) break;
    token += remaining.slice(pos, pos + 8);
    remaining = remaining.slice(pos + 8);
  }
  return token;
}

function extractList(html) {
  var result = [];
  var seen = {};
  html = String(html || "");

  // 主结构: a.item
  var re = /<a[^>]*class="[^"]*item[^"]*"[^>]*href="(\/play\/\d+)"[^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(html))) {
    var href = m[1];
    var vid = (href.match(/\/play\/(\d+)/) || [])[1];
    if (!vid || seen[vid]) continue;
    seen[vid] = 1;
    var inner = m[2];
    var tm = /<p[^>]*>([^<]+)<\/p>/.exec(inner);
    var title = tm ? t(tm[1]) : "";
    var pic = pickCover(inner);
    if (!title) continue;
    result.push({
      id: "ik://" + vid,
      type: "url",
      title: title,
      coverUrl: pic,
      posterPath: pic,
      backdropPath: pic, posterUrl: pic, image: pic, pic: pic, cover: pic,
      mediaType: "tv",
      link: "ik://" + vid
    });
  }
  if (result.length) return result;

  // 搜索 media 卡片
  var cards = html.split(/<div[^>]*class="[^"]*media[^"]*"[^>]*>/i);
  for (var i = 1; i < cards.length; i++) {
    var card = cards[i].slice(0, 1200);
    var hm = /href="(\/play\/\d+)"/.exec(card);
    if (!hm) continue;
    var vid2 = (hm[1].match(/\/play\/(\d+)/) || [])[1];
    if (!vid2 || seen[vid2]) continue;
    seen[vid2] = 1;
    var title2 = "";
    var t2 =
      /class="[^"]*media-heading[^"]*"[^>]*>([\s\S]*?)<\//i.exec(card) ||
      /class="[^"]*media-body[^"]*"[^>]*>[\s\S]*?<a[^>]*>([^<]+)<\/a>/i.exec(card);
    if (t2) title2 = t(t2[1].replace(/<[^>]+>/g, ""));
    var pic2 = pickCover(card);
    result.push({
      id: "ik://" + vid2,
      type: "url",
      title: title2 || vid2,
      coverUrl: pic2,
      posterPath: pic2,
      mediaType: "tv",
      link: "ik://" + vid2
    });
  }
  return result;
}

function hotUrl(kind, page) {
  page = Number(page) || 1;
  var enc = "%E7%83%AD%E9%97%A8";
  if (page <= 1) return SITE + "/hot/index-" + kind + "-" + enc + ".html";
  return SITE + "/hot/index-" + kind + "-" + enc + "-p-" + page + ".html";
}

function catUrl(tid, page) {
  page = Number(page) || 1;
  var url = SITE + "/category/" + tid;
  if (page > 1) url += "?p=" + page;
  return url;
}

async function loadHome(params) {
  applyParams(params);
  return extractList(await httpText(SITE + "/"));
}
async function loadMovie(params) {
  applyParams(params);
  return extractList(await httpText(hotUrl("movie", (params && params.page) || 1)));
}
async function loadTv(params) {
  applyParams(params);
  return extractList(await httpText(hotUrl("tv", (params && params.page) || 1)));
}
async function loadAnime(params) {
  applyParams(params);
  return extractList(await httpText(catUrl("18", (params && params.page) || 1)));
}
async function loadVariety(params) {
  applyParams(params);
  return extractList(await httpText(catUrl("19", (params && params.page) || 1)));
}

async function search(params) {
  applyParams(params);
  params = params || {};
  var keyword = t(params.keyword);
  if (!keyword) return [];
  var page = Number(params.page) || 1;
  var url = SITE + "/search?q=" + encodeURIComponent(keyword);
  if (page > 1) url += "&page=" + page;
  return extractList(await httpText(url));
}

function parseIk(link) {
  var raw = t(link).replace(/^ik:\/\//, "");
  var p = raw.split("|");
  return { id: t(p[0]), line: t(p[1] || ""), ep: t(p[2] || "") };
}

async function fetchLines(vid) {
  var html = await httpText(SITE + "/play/" + vid);
  var title = "";
  var tm = /<title>([^<]+)</.exec(html);
  if (tm) title = t(tm[1]).replace(/\s*[-–—|].*$/, "").trim();
  var pic = pickCover(html);
  if (!pic) {
    var pm = /(https?:\/\/[^"'\s]+(?:doubanio|akamai|cdn)[^"'\s]+\.(?:jpg|png|webp))/i.exec(
      html
    );
    if (pm) pic = absUrl(pm[1]);
  }
  var desc = "";
  var dm = /(?:描述|简介|剧情)[^<]{0,10}<[^>]*>([^<]{15,})/.exec(html);
  if (dm) desc = t(dm[1]);

  var etM = /id="e_token"\s+value="([^"]+)"/.exec(html);
  var lines = [];
  if (etM) {
    var token = getTks(String(vid), etM[1]);
    if (token) {
      var api =
        SITE +
        "/api/getResN?videoId=" +
        encodeURIComponent(vid) +
        "&mtype=1&token=" +
        encodeURIComponent(token);
      var obj = await httpJson(api);
      var list =
        (obj && obj.data && obj.data.list) ||
        (obj && obj.list) ||
        [];
      for (var i = 0; i < list.length; i++) {
        var line = list[i] || {};
        var resData = [];
        try {
          resData =
            typeof line.resData === "string"
              ? JSON.parse(line.resData || "[]")
              : line.resData || [];
        } catch (e) {
          resData = [];
        }
        if (!Array.isArray(resData) || !resData.length) continue;

        // 接口真实结构：resData=[{flag:"jsm3u8", url:"第01集$u1#第02集$u2#..."}]
        for (var j = 0; j < resData.length; j++) {
          var ep = resData[j] || {};
          var lineName =
            t(line.name) ||
            t(ep.flag) ||
            t(ep.newName) ||
            "线路" + (i + 1);
          var rawUrl = t(ep.url || "");
          var episodes = [];

          // 多集：第01集$url#第02集$url
          if (rawUrl.indexOf("#") >= 0 || /第\d+集\$/.test(rawUrl)) {
            var segs = rawUrl.split("#");
            for (var s = 0; s < segs.length; s++) {
              var seg = t(segs[s]);
              if (!seg) continue;
              var sp = seg.split("$");
              var epName = sp.length >= 2 ? t(sp[0]) : "第" + (s + 1) + "集";
              var playUrl = sp.length >= 2 ? t(sp[sp.length - 1]) : seg;
              if (!epName || /m3u8|mp4/i.test(epName)) {
                epName = "第" + (s + 1) + "集";
              }
              if (playUrl && /^https?:\/\//i.test(playUrl)) {
                episodes.push({ name: epName, url: playUrl });
              }
            }
          } else if (rawUrl.indexOf("$") >= 0) {
            var sp2 = rawUrl.split("$");
            var n2 = t(sp2[0]);
            var u2 = t(sp2[sp2.length - 1]);
            if (u2 && /^https?:\/\//i.test(u2)) {
              episodes.push({
                name: n2 && !/m3u8/i.test(n2) ? n2 : "正片",
                url: u2
              });
            }
          } else if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
            episodes.push({ name: "正片", url: rawUrl });
          }

          if (episodes.length) {
            lines.push({ name: lineName, episodes: episodes });
          }
        }
      }
    }
  }
  return { title: title, pic: pic, desc: desc, lines: lines };
}

async function loadDetail(link) {
  applyParams({});
  var p = parseIk(link);
  if (!p.id) return null;
  var data = await fetchLines(p.id);
  var childItems = [];
  for (var li = 0; li < data.lines.length; li++) {
    var line = data.lines[li];
    var lineName = t(line.name) || ("线路" + (li + 1));
    for (var ei = 0; ei < line.episodes.length; ei++) {
      var ep = line.episodes[ei];
      // 集名只用「第N集」；线路用 season 分组（App：线路一排 + 集数一排）
      var epTitle = t(ep.name) || ("第" + (ei + 1) + "集");
      childItems.push({
        id: "ik://" + p.id + "|" + li + "|" + ei,
        type: "url",
        title: epTitle,
        name: epTitle,
        mediaType: "tv",
        seasonNumber: li + 1,
        seasonName: lineName,
        episodeNumber: ei + 1,
        link: "ik://" + p.id + "|" + li + "|" + ei,
        videoUrl: ep.url,
        playerType: "app"
      });
    }
  }
  var videoUrl = childItems.length ? childItems[0].videoUrl || "" : "";
  return {
    id: "ik://" + p.id,
    type: "url",
    title: data.title || p.id,
    coverUrl: data.pic,
    posterPath: data.pic,
    backdropPath: data.pic, posterUrl: data.pic, image: data.pic, pic: data.pic, cover: data.pic,
    description: data.desc || "",
    mediaType: "tv",
    link: "ik://" + p.id,
    videoUrl: videoUrl,
    customHeaders: hdr(SITE + "/play/" + p.id),
    episodeItems: childItems,
    childItems: childItems
  };
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['ik'];
  var __domains = ['ikanbot'];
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
  var raw = t(params.link || params.id || params.url || "");
  if (!raw && params.item) raw = t(params.item.link || params.item.id || "");
  var p = parseIk(raw);
  if (!p.id) return [];

  var data = await fetchLines(p.id);
  var out = [];
  var hdrs = hdr(SITE + "/");

  // 指定线路+集
  if (p.line !== "" && p.ep !== "") {
    var li = parseInt(p.line, 10) || 0;
    var ei = parseInt(p.ep, 10) || 0;
    var line = data.lines[li];
    if (line && line.episodes[ei]) {
      return [
        {
          name: line.name + " · " + line.episodes[ei].name,
          description: "HLS",
          url: line.episodes[ei].url,
          playerType: "app",
          customHeaders: hdrs
        }
      ];
    }
  }

  for (var i = 0; i < data.lines.length; i++) {
    var ln = data.lines[i];
    for (var j = 0; j < ln.episodes.length; j++) {
      out.push({
        name:
          data.lines.length > 1
            ? ln.name + " · " + ln.episodes[j].name
            : ln.episodes[j].name,
        description: "HLS",
        url: ln.episodes[j].url,
        playerType: "app",
        customHeaders: hdrs
      });
    }
  }
  return out;
}
