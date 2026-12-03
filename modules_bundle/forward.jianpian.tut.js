/**
 * 荐片 ForwardWidget
 * API: https://api.ztcgi.com
 * v1.0.7 修复：封面多字段 + 正式片名（不把线路名当标题）
 * 宣传: https://t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.jianpian.tut",
  title: "影视 - 荐片",
  version: "1.0.7",
  requiredVersion: "0.0.1",
  description: "荐片：电影/电视剧/动漫/短剧/综艺，搜索与多线路播放 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://t.me/nostremby",
  detailCacheDuration: 300,
  modules: [
    { id: "home", title: "推荐", functionName: "loadHome", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "movie", title: "电影", functionName: "loadMovie", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "tv", title: "电视剧", functionName: "loadTv", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "anime", title: "动漫", functionName: "loadAnime", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "short", title: "短剧", functionName: "loadShort", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "variety", title: "综艺", functionName: "loadVariety", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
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

var API = "https://api.ztcgi.com";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
// 已知可用图床（API 配置失败时的兜底）
var DEFAULT_IMG = "https://img.ypfbj.com";
var PROXY_BASE = "https://short.dnf.dpdns.org";

function proxyImg(url) {
  url = t(url);
  if (!url) return "";
  // 已是代理地址则不重复套
  if (url.indexOf("/img?u=") >= 0 || url.indexOf("/image?u=") >= 0) return url;
  return PROXY_BASE + "/img?u=" + encodeURIComponent(url);
}
var _imgHost = "";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function qs(obj) {
  var parts = [];
  Object.keys(obj || {}).forEach(function (k) {
    if (obj[k] === undefined || obj[k] === null) return;
    parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(obj[k])));
  });
  return parts.length ? "?" + parts.join("&") : "";
}

async function apiGet(path) {
  var url = path.indexOf("http") === 0 ? path : API + path;
  var res = await Widget.http.get(url, {
    headers: {
      "User-Agent": UA,
      Accept: "text/html,application/json,text/plain,*/*",
      "Accept-Language": "zh-CN,zh;q=0.9",
      Referer: "https://api.ztcgi.com/"
    }
  });
  var body = res && (res.data !== undefined ? res.data : res);
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {}
  }
  return body;
}

async function ensureImgHost() {
  if (_imgHost) return _imgHost;
  try {
    var res = await apiGet("/api/v2/settings/resourceDomainConfig");
    var domain = (((res || {}).data || {}).imgDomain) || "";
    var domains = String(domain)
      .split(",")
      .map(function (d) {
        return t(d)
          .replace(/^https?:\/\//i, "")
          .replace(/\/+$/, "");
      })
      .filter(Boolean);
    var imgOnes = domains.filter(function (d) {
      return /^img/i.test(d);
    });
    var pool = imgOnes.length ? imgOnes : domains;
    if (pool.length) {
      _imgHost = "https://" + pool[0];
      return _imgHost;
    }
  } catch (e) {}
  _imgHost = DEFAULT_IMG;
  return _imgHost;
}

function absImg(host, path) {
  path = t(path);
  if (!path) return "";
  var full = "";
  if (/^https?:\/\//i.test(path)) full = path;
  else if (path.indexOf("//") === 0) full = "https:" + path;
  else {
    host = t(host) || DEFAULT_IMG;
    full = host.replace(/\/+$/, "") + (path.charAt(0) === "/" ? "" : "/") + path;
  }
  // 经 Worker 反代，避免 App 直连图床失败
  return proxyImg(full);
}

function pickCoverPath(it) {
  if (!it) return "";
  return t(
    it.thumbnail ||
      it.tvimg ||
      it.path ||
      it.cover_image ||
      it.portrait ||
      it.pc_thumbnail ||
      it.macimg ||
      ""
  );
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.posterUrl = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  item.image = pic;
  item.pic = pic;
  item.cover = pic;
  return item;
}

function mapItem(it, isShort, mediaType) {
  if (!it) return null;
  var id = t(it.id || it.jump_id || it._id);
  if (!id || id === "[object Object]") {
    // _id 可能是 {$oid:...}
    if (it._id && typeof it._id === "object" && it._id.$oid) id = "";
    id = t(it.id || it.jump_id);
  }
  if (!id) return null;
  var host = _imgHost || DEFAULT_IMG;
  var cover = absImg(host, pickCoverPath(it));
  var score = it.score ? " ⭐" + it.score : "";
  var mask = t(it.mask || (it.playlist && it.playlist.title) || "");
  var mt = mediaType || (isShort ? "tv" : "movie");
  var title = t(it.title) || t(it.name) || id;
  var row = {
    id: "jp:" + id + (isShort ? "@67" : ""),
    type: "url",
    title: title,
    name: title,
    description: (mask + score).trim(),
    mediaType: mt,
    link: "jp:" + id + (isShort ? "@67" : "")
  };
  return fillCover(row, cover);
}

async function loadHome(params) {
  await ensureImgHost();
  var res = await apiGet("/api/slide/list?pos_id=88");
  var list = (res && res.data) || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var it = mapItem(list[i], false, "tv");
    if (it) {
      var jid = t(list[i].jump_id || list[i].id);
      if (jid) {
        it.id = "jp:" + jid;
        it.link = "jp:" + jid;
      }
      out.push(it);
    }
  }
  return out;
}

async function loadList(params, pid, isShort, mediaType) {
  params = params || {};
  await ensureImgHost();
  var page = Number(params.page || 1) || 1;
  var path = isShort ? "/api/crumb/shortList" : "/api/crumb/list";
  var query = {
    fcate_pid: pid,
    category_id: "",
    page: page,
    area: "0",
    year: "0",
    type: String(pid),
    sort: isShort ? "update" : "hot"
  };
  var res = await apiGet(path + qs(query));
  var list = (res && res.data) || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var it = mapItem(list[i], isShort, mediaType);
    if (it) out.push(it);
  }
  return out;
}

async function loadMovie(params) {
  return loadList(params, 1, false, "movie");
}
async function loadTv(params) {
  return loadList(params, 2, false, "tv");
}
async function loadAnime(params) {
  return loadList(params, 3, false, "tv");
}
async function loadShort(params) {
  return loadList(params, 67, true, "tv");
}
async function loadVariety(params) {
  return loadList(params, 4, false, "tv");
}

async function search(params) {
  params = params || {};
  await ensureImgHost();
  var kw = t(params.keyword);
  if (!kw) return [];
  var page = Number(params.page || 1) || 1;
  var res = await apiGet(
    "/api/v2/search/videoV2" +
      qs({ key: kw, category_id: 88, page: page, pageSize: 20 })
  );
  var list = (res && res.data) || [];
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var it = mapItem(list[i], false, "tv");
    if (it) out.push(it);
  }
  return out;
}

function parseLink(link) {
  var s = t(link);
  if (typeof link === "object" && link) {
    s = t(link.link || link.id || "");
  }
  s = s.replace(/^jp:/, "");
  var tid = "";
  if (s.indexOf("#") >= 0) s = s.split("#")[0];
  if (s.indexOf("@") >= 0) {
    var p = s.split("@");
    s = p[0];
    tid = p[1] || "";
  }
  return { id: t(s), tid: t(tid) };
}

function renameSource(name) {
  name = t(name) || "默认";
  if (name === "常规线路") return "边下边播";
  return name;
}

// 线路名/清晰度名，不是正集标题
function looksLikeQualityName(name) {
  name = t(name);
  if (!name) return true;
  if (/^第\s*\d+\s*集/.test(name)) return false;
  if (/^(EP?|S\d+E)\s*\d+/i.test(name)) return false;
  if (/全\d+集/.test(name)) return false;
  return /^(TC|TS|HD|BD|4K|1080|720|480|360|CAM|DVD|WEB|国语|粤语|中字|双语|抢先|枪版|高清|超清|蓝光|原盘|正片|预告)/i.test(
    name
  ) || /线路|资源|播放/.test(name);
}

function isEpisodeTitle(name) {
  name = t(name);
  return /^第\s*\d+\s*集/.test(name) || /^(EP?|S\d+E)\s*\d+/i.test(name);
}

async function loadDetail(link) {
  await ensureImgHost();
  var p = parseLink(link);
  if (!p.id) return null;
  var isShort = p.tid === "67";
  var path = isShort
    ? "/api/detail?vid=" + encodeURIComponent(p.id)
    : "/api/video/detailv2?id=" + encodeURIComponent(p.id);
  var res = await apiGet(path);
  var data = (res && res.data) || {};
  if ((!data || !data.title) && !isShort) {
    try {
      var res2 = await apiGet("/api/detail?vid=" + encodeURIComponent(p.id));
      if (res2 && res2.data && res2.data.title) {
        data = res2.data;
        isShort = true;
      }
    } catch (e) {}
  }
  if (!data || !data.title) return null;

  // 正式片名：只用作品名，不用线路/资源名
  var showTitle = t(data.title) || t(data.original_name) || p.id;
  var cover = absImg(_imgHost || DEFAULT_IMG, pickCoverPath(data));
  var desc = t(data.description || data.update_cycle || data.mask || "");

  var packs = [];
  if (isShort) {
    var pl = data.playlist || [];
    var list = [];
    for (var i = 0; i < pl.length; i++) {
      var u = t(pl[i].url);
      if (!u) continue;
      var et = t(pl[i].title) || "第" + (list.length + 1) + "集";
      list.push({ title: et, url: u });
    }
    if (list.length) {
      packs.push({
        name: renameSource((pl[0] && pl[0].source_config_name) || "短剧"),
        list: list
      });
    }
  } else {
    var sources = data.source_list_source || [];
    for (var sIdx = 0; sIdx < sources.length; sIdx++) {
      var src = sources[sIdx];
      var eps = src.source_list || [];
      var list2 = [];
      for (var j = 0; j < eps.length; j++) {
        var u2 = t(eps[j].url);
        if (!u2) continue;
        var et2 = t(eps[j].source_name || eps[j].weight || "");
        list2.push({ title: et2, url: u2 });
      }
      if (list2.length) {
        packs.push({ name: renameSource(src.name), list: list2 });
      }
    }
  }

  // 选主线路：集数最多
  var primary = null;
  for (var k = 0; k < packs.length; k++) {
    if (!primary || packs[k].list.length > primary.list.length) primary = packs[k];
  }

  // 判断是剧集还是电影多版本
  var asSeries = isShort;
  if (!asSeries && primary && primary.list.length) {
    var epHits = 0;
    var qHits = 0;
    for (var n = 0; n < primary.list.length; n++) {
      if (isEpisodeTitle(primary.list[n].title)) epHits++;
      if (looksLikeQualityName(primary.list[n].title)) qHits++;
    }
    // 多数是「第N集」才当分集；全是 TC/国语 等则当电影多线路
    asSeries = epHits > 0 && epHits >= qHits;
    // 超过 3 条且不全是清晰度名，也倾向剧集
    if (!asSeries && primary.list.length > 3 && qHits < primary.list.length) {
      asSeries = true;
    }
  }

  var episodeItems = [];
  if (asSeries && primary) {
    for (var n2 = 0; n2 < primary.list.length; n2++) {
      var row = primary.list[n2];
      var epTitle = row.title;
      if (/^\d+$/.test(epTitle)) epTitle = "第" + epTitle + "集";
      if (!epTitle || looksLikeQualityName(epTitle)) {
        epTitle = "第" + (n2 + 1) + "集";
      }
      var epLink = "jp:" + p.id + (isShort ? "@67" : "") + "#" + String(n2);
      episodeItems.push(
        fillCover(
          {
            id: epLink,
            type: "url",
            title: epTitle,
            name: epTitle,
            mediaType: "tv",
            seasonNumber: 1,
            episodeNumber: n2 + 1,
            link: epLink,
            videoUrl: "",
            playerType: "app"
          },
          cover
        )
      );
    }
  }

  var mt = episodeItems.length > 0 ? "tv" : "movie";
  var detail = {
    id: "jp:" + p.id + (isShort ? "@67" : ""),
    type: "url",
    title: showTitle,
    name: showTitle,
    description: desc,
    mediaType: mt,
    link: "jp:" + p.id + (isShort ? "@67" : ""),
    releaseDate: t(data.year || ""),
    episodeItems: episodeItems,
    videoUrl: "",
    playerType: "app"
  };
  return fillCover(detail, cover);
}

async function loadResource(params) {
  params = params || {};
  var raw = t(params.link || params.id || "");
  if (!raw && params.item) raw = t(params.item.link || params.item.id || "");
  if (!raw) return [];

  // 前缀隔离：只处理荐片
  if (raw.indexOf("jp:") !== 0 && raw.indexOf("jpplay:") !== 0) {
    if (!/^https?:\/\//i.test(raw)) return [];
    // 裸直链仅允许已知 CDN
    if (!/ztcgi|gzlcl|spzyz|jianpian/i.test(raw)) return [];
  }

  var vid = "";
  var tid = "";
  var epIdx = 0;
  var s = raw.replace(/^jp:/, "");
  if (raw.indexOf("jpplay:") === 0) {
    var body = raw.slice(7);
    if (/^https?:\/\//i.test(body)) {
      return [
        {
          name: "荐片",
          url: body,
          playerType: "app",
          customHeaders: {
            "User-Agent": UA,
            Referer: "https://api.ztcgi.com/",
            "X-Forward-Skip-Redirect-Probe": "1"
          }
        }
      ];
    }
    var m = body.match(/^(\d+)@(\d+):(\d+)/);
    if (m) {
      vid = m[1];
      tid = m[2];
      epIdx = Number(m[3]) || 0;
    }
  } else {
    if (s.indexOf("#") >= 0) {
      var parts = s.split("#");
      s = parts[0];
      epIdx = Number(parts[1]) || 0;
    }
    if (s.indexOf("@") >= 0) {
      var p2 = s.split("@");
      vid = t(p2[0]);
      tid = t(p2[1]);
    } else {
      vid = t(s);
    }
  }
  if (!vid) return [];

  var isShort = tid === "67";
  var path =
    isShort
      ? "/api/detail?vid=" + encodeURIComponent(vid)
      : "/api/video/detailv2?id=" + encodeURIComponent(vid);
  var res = await apiGet(path);
  var data = (res && res.data) || {};
  var streams = [];
  var showTitle = t(data.title) || vid;

  if (isShort) {
    var pl = data.playlist || [];
    var ep = pl[epIdx] || pl[0];
    if (ep && ep.url) {
      streams.push({
        name: showTitle + (ep.title ? " " + ep.title : ""),
        url: t(ep.url)
      });
    }
  } else {
    var sources = data.source_list_source || [];
    for (var i = 0; i < sources.length; i++) {
      var list = sources[i].source_list || [];
      var e = list[epIdx] || list[0];
      if (e && e.url) {
        streams.push({
          name: renameSource(sources[i].name),
          url: t(e.url)
        });
      }
    }
  }

  return streams.map(function (x) {
    return {
      name: x.name,
      description: showTitle,
      url: x.url,
      playerType: "app",
      customHeaders: {
        "User-Agent": UA,
        Referer: "https://api.ztcgi.com/",
        "X-Forward-Skip-Redirect-Probe": "1"
      }
    };
  });
}
