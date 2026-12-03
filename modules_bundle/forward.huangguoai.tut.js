/**
 * 黄果 ForwardWidget v1.5.3
 * API: https://huangguoai.com
 * 2026-11 播放接口改为 POST /api/videos/:id/episodes/:ep/playback
 * 2026-11-20 列表参数 page_size → size（官方校验变更）
 * 封面解密: coverProxy
 */
WidgetMetadata = {
  id: "forward.huangguoai.tut",
  title: "短剧 - 黄果",
  version: "1.5.6",
  requiredVersion: "0.0.1",
  description: "分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://t.me/nostremby",
  detailCacheDuration: 180,
  globalParams: [
    {
      name: "apiBase",
      title: "API 地址",
      type: "input",
      value: "https://huangguoai.com"
    },
    {
      name: "coverProxy",
      title: "封面解密代理",
      type: "input",
      value: "https://huangguo.wulii.de5.net"
    },
    {
      name: "coverToken",
      title: "封面代理 Token",
      type: "input",
      value: "hg8f3a2c91b7e04d6a"
    }
  ],
  modules: [
    { id: "hot", title: "热门", functionName: "loadHot", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "new", title: "最新", functionName: "loadNew", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "rank", title: "排行榜", functionName: "loadRank", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "ai_huanlian", title: "AI换脸", functionName: "loadAiHuanlian", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "ai_mogai", title: "AI魔改", functionName: "loadAiMogai", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "duanju", title: "短剧", functionName: "loadDuanju", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "manju", title: "漫剧", functionName: "loadManju", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "dushi", title: "都市", functionName: "loadDushi", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "xiandai", title: "现代", functionName: "loadXiandai", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "xiaoyuan", title: "校园", functionName: "loadXiaoyuan", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "xiangcun", title: "乡村", functionName: "loadXiangcun", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "gufeng", title: "古风", functionName: "loadGufeng", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "chuanyue", title: "穿越", functionName: "loadChuanyue", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "chongsheng", title: "重生", functionName: "loadChongsheng", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "xitong", title: "系统", functionName: "loadXitong", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "xiuxian", title: "修仙", functionName: "loadXiuxian", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "hougong", title: "后宫", functionName: "loadHougong", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "zhuixu", title: "赘婿", functionName: "loadZhuixu", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "nixi", title: "逆袭", functionName: "loadNixi", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "bazong", title: "霸总", functionName: "loadBazong", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "haomen", title: "豪门", functionName: "loadHaomen", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "tianchong", title: "甜宠", functionName: "loadTianchong", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "nuelian", title: "虐恋", functionName: "loadNuelian", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "shunv", title: "熟女", functionName: "loadShunv", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "luanlun", title: "乱伦", functionName: "loadLuanlun", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "muzi", title: "母子", functionName: "loadMuzi", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "renqi", title: "人妻", functionName: "loadRenqi", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "juru", title: "巨乳", functionName: "loadJuru", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "heisi", title: "黑丝", functionName: "loadHeisi", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "bangongshi", title: "办公室", functionName: "loadBangongshi", cacheDuration: 300, params: [{ name: "page", title: "页码", type: "page" }] },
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

function t(v) {
  return String(v == null ? "" : v).trim();
}

function cfg(params) {
  params = params || {};
  return {
    apiBase: t(params.apiBase || "https://huangguoai.com").replace(/\/+$/, ""),
    coverProxy: t(params.coverProxy || "https://huangguo.wulii.de5.net").replace(/\/+$/, ""),
    coverToken: t(params.coverToken || "hg8f3a2c91b7e04d6a")
  };
}

function qs(obj) {
  var parts = [];
  Object.keys(obj || {}).forEach(function (k) {
    if (obj[k] == null || obj[k] === "") return;
    parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(obj[k])));
  });
  return parts.length ? "?" + parts.join("&") : "";
}

var UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15";

function apiHeaders(c) {
  return {
    Accept: "application/json, text/plain, */*",
    "User-Agent": UA,
    Referer: (c && c.apiBase ? c.apiBase : "https://huangguoai.com") + "/",
    Origin: c && c.apiBase ? c.apiBase : "https://huangguoai.com"
  };
}

async function httpJson(url, c) {
  var res = await Widget.http.get(url, { headers: apiHeaders(c) });
  var d = res && res.data;
  if (typeof d === "string") {
    try {
      d = JSON.parse(d);
    } catch (e) {}
  }
  return d;
}

async function httpPostJson(url, body, c) {
  var headers = Object.assign({}, apiHeaders(c), {
    "Content-Type": "application/json; charset=utf-8"
  });
  var payload = body && typeof body === "object" ? body : {};
  var raw = JSON.stringify(payload);
  var attempts = [];
  attempts.push(async function () {
    return await Widget.http.post(url, payload, { headers: headers, timeout: 20 });
  });
  attempts.push(async function () {
    return await Widget.http.post(url, raw, { headers: headers, timeout: 20 });
  });
  attempts.push(async function () {
    return await Widget.http.request({
      url: url,
      method: "POST",
      headers: headers,
      data: raw,
      body: raw,
      timeout: 20,
      allow_redirects: true
    });
  });
  attempts.push(async function () {
    return await Widget.http.request({
      url: url,
      method: "POST",
      headers: headers,
      data: payload,
      timeout: 20
    });
  });
  attempts.push(async function () {
    if (typeof Widget.callAsync !== "function") throw new Error("no callAsync");
    return await Widget.callAsync("request", {
      url: url,
      method: "POST",
      headers: headers,
      data: raw,
      timeout: 20
    });
  });

  var lastErr = null;
  for (var i = 0; i < attempts.length; i++) {
    try {
      var res = await attempts[i]();
      if (res == null) continue;
      var d = res.data !== undefined ? res.data : res;
      if (typeof d === "string") {
        try {
          d = JSON.parse(d);
        } catch (e) {}
      }
      if (d && typeof d === "object") {
        var bodyObj = d.data !== undefined ? d.data : d;
        if (bodyObj && !Array.isArray(bodyObj) && (bodyObj.streams || bodyObj.video_url || bodyObj.url)) {
          return d;
        }
        if (d.status != null && bodyObj && typeof bodyObj === "object" && !Array.isArray(bodyObj)) {
          return d;
        }
      }
      if (d && typeof d === "object") return d;
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastErr) throw lastErr;
  throw new Error("黄果 POST 无有效响应");
}

function absCover(base, cover) {
  cover = t(cover);
  if (!cover) return "";
  if (/^https?:\/\//i.test(cover)) return cover;
  if (cover.indexOf("//") === 0) return "https:" + cover;
  return base + (cover[0] === "/" ? "" : "/") + cover;
}

function proxiedCover(c, encUrl) {
  encUrl = t(encUrl);
  if (!encUrl) return "";
  if (!c.coverProxy) return encUrl;
  var base = c.coverProxy.replace(/\/+$/, "");
  var q = { url: encUrl };
  if (c.coverToken) q.token = c.coverToken;
  return base + "/" + qs(q);
}

function fillCover(item, cover) {
  cover = t(cover);
  if (!cover) return item;
  item.coverUrl = cover;
  item.posterPath = cover;
  item.posterUrl = cover;
  item.backdropPath = cover;
  item.image = cover;
  item.pic = cover;
  item.cover = cover;
  item.detailPoster = cover;
  return item;
}

function toItem(c, it) {
  if (!it) return null;
  var id = t(
    it.id != null ? it.id : it.video_id != null ? it.video_id : it.vod_id
  );
  if (!id) return null;
  var title = t(it.title || it.vod_name || it.name);
  var enc = absCover(c.apiBase, it.cover || it.vod_pic || it.pic || "");
  var cover = proxiedCover(c, enc);
  var ep = it.episode_count || it.total_episodes || "";
  var remark = "";
  if (it.is_finished) remark = "全" + (ep || "") + "集";
  else if (ep) remark = "更新至" + ep + "集";
  return fillCover(
    {
      id: "hgai:" + id,
      type: "url",
      title: title || id,
      name: title || id,
      description: remark,
      mediaType: "tv",
      link: "hgai:" + id
    },
    cover
  );
}

function extractItems(data) {
  if (!data) return [];
  var d = data.data != null ? data.data : data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d.items)) return d.items;
  if (Array.isArray(d.list)) return d.list;
  if (Array.isArray(d.results)) return d.results;
  return [];
}

async function fetchBySearch(c, keyword, page, strictTag) {
  keyword = t(keyword);
  page = Number(page || 1) || 1;
  var collected = [];
  var seen = {};
  var maxPage = strictTag ? page + 2 : page;
  for (var p = page; p <= maxPage; p++) {
    var data = await httpJson(
      c.apiBase + "/api/search" + qs({ q: keyword, page: p }),
      c
    );
    var batch = extractItems(data);
    if (!batch.length) break;
    for (var i = 0; i < batch.length; i++) {
      var it = batch[i];
      var id = t(it.id != null ? it.id : it.video_id);
      if (!id || seen[id]) continue;
      if (strictTag) {
        var tags = it.tags || [];
        var hit = false;
        if (Array.isArray(tags)) {
          for (var j = 0; j < tags.length; j++) {
            if (String(tags[j]) === keyword) {
              hit = true;
              break;
            }
          }
        }
        var title = t(it.title || "");
        if (!hit && title.indexOf(keyword) === 0) hit = true;
        if (!hit) continue;
      }
      seen[id] = 1;
      collected.push(it);
    }
    if (collected.length >= 24) break;
  }
  return collected.slice(0, 24);
}

async function fetchList(c, tid, page) {
  page = Number(page || 1) || 1;
  tid = t(tid) || "hot";
  var items = [];

  if (tid === "rank" || tid === "ranks") {
    try {
      var rank = await httpJson(
        c.apiBase + "/api/ranks/hot" + qs({ page: page }),
        c
      );
      items = extractItems(rank);
    } catch (e) {}
  }

  if (!items.length && (tid.indexOf("kw:") === 0 || tid.indexOf("tag:") === 0)) {
    var kw = tid.indexOf("kw:") === 0 ? tid.slice(3) : tid.slice(4);
    items = await fetchBySearch(c, kw, page, true);
  }

  if (!items.length && tid !== "hot" && tid !== "new" && tid !== "rank") {
    var q = tid;
    if (q && q !== "hot" && q !== "new") {
      items = await fetchBySearch(c, q, page, true);
    }
  }

  if (!items.length) {
    var sort = tid === "new" ? "new" : "hot";
    var data = await httpJson(
      c.apiBase + "/api/videos" + qs({ page: page, size: 24, sort: sort }),
      c
    );
    items = extractItems(data);
  }

  var out = [];
  for (var i = 0; i < items.length; i++) {
    var item = toItem(c, items[i]);
    if (item) out.push(item);
  }
  return out;
}

async function loadByTid(params, tid) {
  params = params || {};
  return await fetchList(cfg(params), tid, Number(params.page || 1) || 1);
}

async function loadHot(params) {
  return loadByTid(params, "hot");
}
async function loadNew(params) {
  return loadByTid(params, "new");
}
async function loadRank(params) {
  return loadByTid(params, "rank");
}
async function loadAiHuanlian(params) {
  return loadByTid(params, "kw:AI换脸");
}
async function loadAiMogai(params) {
  return loadByTid(params, "kw:AI魔改");
}
async function loadDuanju(params) {
  return loadByTid(params, "kw:短剧");
}
async function loadManju(params) {
  return loadByTid(params, "kw:漫剧");
}
async function loadDushi(params) {
  return loadByTid(params, "kw:都市");
}
async function loadXiandai(params) {
  return loadByTid(params, "kw:现代");
}
async function loadXiaoyuan(params) {
  return loadByTid(params, "kw:校园");
}
async function loadXiangcun(params) {
  return loadByTid(params, "kw:乡村");
}
async function loadGufeng(params) {
  return loadByTid(params, "kw:古风");
}
async function loadChuanyue(params) {
  return loadByTid(params, "kw:穿越");
}
async function loadChongsheng(params) {
  return loadByTid(params, "kw:重生");
}
async function loadXitong(params) {
  return loadByTid(params, "kw:系统");
}
async function loadXiuxian(params) {
  return loadByTid(params, "kw:修仙");
}
async function loadHougong(params) {
  return loadByTid(params, "kw:后宫");
}
async function loadZhuixu(params) {
  return loadByTid(params, "kw:赘婿");
}
async function loadNixi(params) {
  return loadByTid(params, "kw:逆袭");
}
async function loadBazong(params) {
  return loadByTid(params, "kw:霸总");
}
async function loadHaomen(params) {
  return loadByTid(params, "kw:豪门");
}
async function loadTianchong(params) {
  return loadByTid(params, "kw:甜宠");
}
async function loadNuelian(params) {
  return loadByTid(params, "kw:虐恋");
}
async function loadShunv(params) {
  return loadByTid(params, "kw:熟女");
}
async function loadLuanlun(params) {
  return loadByTid(params, "kw:乱伦");
}
async function loadMuzi(params) {
  return loadByTid(params, "kw:母子");
}
async function loadRenqi(params) {
  return loadByTid(params, "kw:人妻");
}
async function loadJuru(params) {
  return loadByTid(params, "kw:巨乳");
}
async function loadHeisi(params) {
  return loadByTid(params, "kw:黑丝");
}
async function loadBangongshi(params) {
  return loadByTid(params, "kw:办公室");
}

async function search(params) {
  params = params || {};
  var c = cfg(params);
  var kw = t(params.keyword);
  if (!kw) return [];
  var page = Number(params.page || 1) || 1;
  var items = await fetchBySearch(c, kw, page, false);
  var out = [];
  for (var i = 0; i < items.length; i++) {
    var item = toItem(c, items[i]);
    if (item) out.push(item);
  }
  return out;
}

function parseLink(link) {
  var s = t(link).replace(/^huangguoai:/, "hgai:");
  if (s.indexOf("hgai:") === 0) s = s.slice(5);
  var parts = s.split(":");
  return { id: t(parts[0]), ep: t(parts[1] || "") };
}

/** 新播放接口：POST /api/videos/:id/episodes/:ep/playback */
async function fetchPlayback(c, videoId, ep) {
  videoId = t(String(videoId));
  ep = t(String(ep || "1")) || "1";
  if (!/^\d+$/.test(videoId) || !/^\d+$/.test(ep)) return null;

  function pickStream(d) {
    if (!d || typeof d !== "object") return "";
    if (Array.isArray(d)) return "";
    var streams = d.streams || {};
    return t(
      streams.main ||
        streams.hevc ||
        streams.backup ||
        streams.default ||
        d.video_url ||
        d.video_url_hevc ||
        d.url ||
        d.play_url ||
        d.src ||
        ""
    );
  }
  function buildHeaders(d) {
    var headers = {
      "User-Agent": UA,
      Referer: c.apiBase + "/",
      Origin: c.apiBase,
      "X-Forward-Skip-Redirect-Probe": "1"
    };
    var cdn = (d && d.cdn) || {};
    if (cdn.authKey && cdn.authValue) {
      headers[String(cdn.authKey)] = String(cdn.authValue);
    }
    // 个别节点也认小写
    if (cdn.authValue && !headers["x-cdn-auth"]) {
      headers["x-cdn-auth"] = String(cdn.authValue);
    }
    return headers;
  }

  var paths = [
    "/api/videos/" + encodeURIComponent(videoId) + "/episodes/" + encodeURIComponent(ep) + "/playback",
    "/api/videos/" + encodeURIComponent(videoId) + "/playback"
  ];
  for (var i = 0; i < paths.length; i++) {
    try {
      var j = await httpPostJson(c.apiBase + paths[i], {}, c);
      var d = (j && j.data) || j || {};
      if (Array.isArray(d)) d = {};
      var url = pickStream(d);
      if (url) {
        return { url: url, headers: buildHeaders(d), title: t(d.title || ""), via: paths[i] };
      }
    } catch (e) {}
  }

  // 旧接口兜底（已空，但保留）
  try {
    var old = await httpJson(
      c.apiBase +
        "/api/videos/" +
        encodeURIComponent(videoId) +
        "/play" +
        qs({ ep: ep }),
      c
    );
    var od = (old && old.data) || old || {};
    var ou = pickStream(od);
    if (ou) {
      return {
        url: ou,
        headers: buildHeaders(od),
        via: "legacy-play"
      };
    }
  } catch (e2) {}

  return null;
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id) return null;
  var c = cfg({});
  var data = await httpJson(
    c.apiBase + "/api/videos/" + encodeURIComponent(p.id),
    c
  );
  var d = (data && data.data) || {};
  var enc = absCover(c.apiBase, d.cover || "");
  var cover = proxiedCover(c, enc);
  var seriesTitle = t(d.title || p.id);
  var eps = Array.isArray(d.episodes) ? d.episodes : [];
  var episodeItems = [];
  if (eps.length) {
    for (var i = 0; i < eps.length; i++) {
      var ep = eps[i];
      var n = ep.ep_num || ep.episode || i + 1;
      var epLink = "hgai:" + p.id + ":" + n;
      episodeItems.push(
        fillCover(
          {
            id: epLink,
            type: "url",
            // 连播：title 保持剧名
            title: seriesTitle,
            name: seriesTitle,
            description: t(ep.title || "第" + n + "集"),
            mediaType: "tv",
            seasonNumber: 1,
            episodeNumber: Number(n) || i + 1,
            link: epLink,
            videoUrl: "",
            playerType: "app"
          },
          cover
        )
      );
    }
  } else {
    episodeItems.push(
      fillCover(
        {
          id: "hgai:" + p.id + ":1",
          type: "url",
          title: seriesTitle,
          name: seriesTitle,
          description: "第1集",
          mediaType: "tv",
          seasonNumber: 1,
          episodeNumber: 1,
          link: "hgai:" + p.id + ":1",
          videoUrl: "",
          playerType: "app"
        },
        cover
      )
    );
  }

  // 预热前几集真实地址（新 playback）
  var warmN = Math.min(episodeItems.length, 30);
  for (var wi = 0; wi < warmN; wi++) {
    try {
      var epN = episodeItems[wi].episodeNumber || wi + 1;
      var play = await fetchPlayback(c, p.id, epN);
      if (play && play.url) {
        episodeItems[wi].videoUrl = play.url;
        episodeItems[wi].customHeaders = play.headers;
      }
    } catch (eW) {}
  }

  return fillCover(
    {
      id: "hgai:" + p.id,
      type: "url",
      title: seriesTitle,
      name: seriesTitle,
      description: t(d.description || ""),
      mediaType: "tv",
      link: "hgai:" + p.id,
      episodeItems: episodeItems,
      playerType: "app"
    },
    cover
  );
}

async function loadResource(params) {
  // 防串台：只认 hgai / hg
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item)
    __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ["hgai", "hg"];
  if (/^https?:\/\//i.test(__raw) || /^magnet:/i.test(__raw)) return [];
  var __m = __raw.match(/^([a-zA-Z][a-zA-Z0-9]{0,16}):/);
  if (!__m) return [];
  var __pref = __m[1].toLowerCase();
  var __ok = false;
  for (var __i = 0; __i < __own.length; __i++) {
    if (__pref === __own[__i]) {
      __ok = true;
      break;
    }
  }
  if (!__ok) return [];

  params = params || {};
  var c = cfg(params);
  var rawLink = t(
    params.link ||
      params.id ||
      (params.item && (params.item.link || params.item.id)) ||
      ""
  );
  var p = parseLink(rawLink);
  if (!p.id) {
    var maybe = t(params.id || "");
    if (/^\d+$/.test(maybe)) p = { id: maybe, ep: "" };
  }
  if (!p.id) return [];
  var ep =
    p.ep ||
    t(params.episode) ||
    t(params.episodeNumber) ||
    t(params.ep) ||
    (params.item &&
      (params.item.episodeNumber || params.item.episode || params.item.ep)) ||
    "1";
  ep = String(ep).replace(/[^0-9]/g, "") || "1";
  var play = await fetchPlayback(c, p.id, ep);
  if (!play || !play.url) {
    throw new Error("黄果未返回播放地址（集" + ep + "）");
  }
  var isHls = /\.m3u8(?:\?|$)/i.test(play.url);
  return [
    {
      name: "黄果",
      description: "第" + ep + "集",
      url: play.url,
      playerType: "app",
      format: isHls ? "hls" : "auto",
      headers: play.headers,
      customHeaders: play.headers
    }
  ];
}
