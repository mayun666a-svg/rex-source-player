/**
 * 91成人短剧 ForwardWidget / Rex
 * 源: https://91crdjai.com / https://91crdj.com
 * 2026-11-20: 列表单路 API + HTML 兜底；播放 POST /playback；封面走 ik.bug 解密反代并保留 auth_key
 * t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.91crdj.tut",
  title: "短剧 - 91成人",
  version: "1.1.4",
  requiredVersion: "0.0.1",
  description: "91crdj · 短剧/漫剧/真人剧/视频 | t.me/nostremby",
  author: "宝宝巴士",
  logo: "https://fwd.uou.qzz.io/icon.png",
  site: "https://t.me/nostremby",
  detailCacheDuration: 180,
  globalParams: [
    {
      name: "apiBase",
      title: "API 地址",
      type: "input",
      value: "https://91crdjai.com"
    }
  ],
  modules: [
    {
      id: "hot",
      title: "热播榜",
      functionName: "loadHot",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "new",
      title: "最新",
      functionName: "loadNew",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "duanju",
      title: "成人短剧",
      functionName: "loadDuanju",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "manju",
      title: "成人漫剧",
      functionName: "loadManju",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "zhenrenju",
      title: "真人剧",
      functionName: "loadZhenren",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "shipin",
      title: "成人视频",
      functionName: "loadShipin",
      cacheDuration: 300,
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

var HOSTS = ["https://91crdjai.com", "https://91crdj.com"];
var IMG_PROXY = "https://ik.bug.qzz.io/img?url=";
var UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function cfg(params) {
  params = params || {};
  var base = t(params.apiBase || HOSTS[0]).replace(/\/+$/, "");
  return { apiBase: base || HOSTS[0] };
}

function qs(obj) {
  var parts = [];
  Object.keys(obj || {}).forEach(function (k) {
    if (obj[k] == null || obj[k] === "") return;
    parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(obj[k])));
  });
  return parts.length ? "?" + parts.join("&") : "";
}

function apiHeaders(base) {
  base = t(base) || HOSTS[0];
  return {
    Accept: "application/json, text/plain, */*",
    "User-Agent": UA,
    Referer: base + "/",
    Origin: base
  };
}

function hostList(c) {
  var primary = (c && c.apiBase) || HOSTS[0];
  var list = [primary];
  for (var i = 0; i < HOSTS.length; i++) {
    if (HOSTS[i] !== primary) list.push(HOSTS[i]);
  }
  return list;
}

/** 解开 FW/Rex 各种返回壳 */
function unwrap(res) {
  if (res == null) return null;
  var d = res;
  // HTTP 包装：{ data: body, statusCode/status }
  if (d && typeof d === "object" && d.data !== undefined) {
    var inner = d.data;
    // 字符串 JSON
    if (typeof inner === "string") {
      var s = inner.replace(/^\uFEFF/, "").trim();
      if (s) {
        try {
          d = JSON.parse(s);
        } catch (e) {
          d = inner;
        }
      }
    } else if (inner && typeof inner === "object") {
      // 已是 API 体 或再包一层
      d = inner;
    }
  }
  if (typeof d === "string") {
    try {
      d = JSON.parse(d.replace(/^\uFEFF/, "").trim());
    } catch (e2) {
      return null;
    }
  }
  if (d && typeof d === "object" && typeof d.body === "string") {
    try {
      d = JSON.parse(d.body);
    } catch (e3) {}
  }
  return d;
}

async function httpGet(url, base) {
  var headers = apiHeaders(base);
  var res = null;
  try {
    if (Widget.http && Widget.http.get) {
      res = await Widget.http.get(url, { headers: headers, timeout: 20 });
    }
  } catch (e1) {
    res = null;
  }
  if (res == null) {
    try {
      res = await Widget.http.request({
        url: url,
        method: "GET",
        headers: headers,
        timeout: 20
      });
    } catch (e2) {
      return null;
    }
  }
  return unwrap(res);
}

async function httpPost(url, body, base) {
  var headers = Object.assign({}, apiHeaders(base), {
    "Content-Type": "application/json; charset=utf-8"
  });
  var payload = body && typeof body === "object" ? body : {};
  var raw = JSON.stringify(payload);
  var attempts = [
    async function () {
      return await Widget.http.post(url, payload, { headers: headers, timeout: 20 });
    },
    async function () {
      return await Widget.http.post(url, raw, { headers: headers, timeout: 20 });
    },
    async function () {
      return await Widget.http.request({
        url: url,
        method: "POST",
        headers: headers,
        data: raw,
        body: raw,
        timeout: 20
      });
    }
  ];
  for (var i = 0; i < attempts.length; i++) {
    try {
      var res = await attempts[i]();
      var d = unwrap(res);
      if (d && typeof d === "object") return d;
    } catch (e) {}
  }
  return null;
}

function absUrl(base, u) {
  u = t(u);
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (/^https?:\/\//i.test(u)) return u;
  base = t(base) || HOSTS[0];
  if (u.charAt(0) === "/") return base + u;
  return base + "/" + u;
}

/** 封面：保留 auth_key，密文图走 ik.bug 解密反代 */
function needCoverProxy(u) {
  // qnlycc / zdmhyg / wirqed 等多为 AES 密文或需 Referer
  return /qnlycc|zdmhyg|wirqed|eisees|pic\.|cdn\.|oss-|cos\./i.test(u || "");
}
function gateCover(base, u) {
  u = absUrl(base, u);
  if (!u) return "";
  if (!needCoverProxy(u)) return u;
  // 不要剥 auth_key；解密 worker 会原样拉上游
  return IMG_PROXY + encodeURIComponent(u);
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.posterUrl = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  item.pic = pic;
  item.cover = pic;
  item.image = pic;
  return item;
}

function extractItems(data) {
  data = unwrap(data) || data;
  if (!data) return [];
  var d = data;
  // { status, data: { items } }
  if (d.data != null && typeof d.data === "object" && !Array.isArray(d.data)) {
    d = d.data;
  }
  if (Array.isArray(d)) return d;
  if (Array.isArray(d.items)) return d.items;
  if (Array.isArray(d.list)) return d.list;
  if (Array.isArray(d.results)) return d.results;
  if (Array.isArray(d.records)) return d.records;
  if (d.data && Array.isArray(d.data.items)) return d.data.items;
  if (d.data && Array.isArray(d.data)) return d.data;
  return [];
}

function toItem(base, it) {
  if (!it || typeof it !== "object") return null;
  var id = t(
    it.id != null
      ? it.id
      : it.video_id != null
        ? it.video_id
        : it.vod_id != null
          ? it.vod_id
          : ""
  );
  if (!id) return null;
  var title = t(it.title || it.vod_name || it.name) || "视频" + id;
  var cover = gateCover(base, it.cover || it.vod_pic || it.pic || it.image || "");
  var ep = it.episode_count || it.total_episodes || "";
  var remark = "";
  if (it.is_finished) remark = "全" + (ep || "") + "集";
  else if (ep) remark = "更新至" + ep + "集";
  return fillCover(
    {
      id: "crdj:" + id,
      type: "url",
      title: title,
      name: title,
      description: remark,
      mediaType: "tv",
      link: "crdj:" + id
    },
    cover
  );
}

/** 单路 API，避免多 query 打爆超时 */
async function fetchApiList(c, page, sort) {
  page = Number(page || 1) || 1;
  sort = t(sort) || "hot";
  var hosts = hostList(c);
  for (var h = 0; h < hosts.length; h++) {
    var base = hosts[h];
    try {
      var url =
        base +
        "/api/videos" +
        qs({ page: page, page_size: 24, sort: sort });
      var data = await httpGet(url, base);
      var items = extractItems(data);
      if (items && items.length) {
        return { base: base, items: items };
      }
    } catch (e) {}
  }
  return { base: (c && c.apiBase) || HOSTS[0], items: [] };
}

async function fetchHtml(url, base) {
  try {
    var res = await Widget.http.get(url, {
      headers: {
        "User-Agent": UA,
        Referer: (base || HOSTS[0]) + "/",
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8"
      },
      timeout: 20
    });
    var body = unwrap(res);
    if (typeof body === "string") return body;
    if (body && typeof body === "object" && typeof body.data === "string")
      return body.data;
    var raw = res && (res.data != null ? res.data : res);
    return typeof raw === "string" ? raw : "";
  } catch (e) {
    return "";
  }
}

function parseHtmlCards(html, base) {
  var items = [];
  var seen = {};
  if (!html || html.length < 80) return items;

  // <a class="card" href="/duanju/123-slug/" data-track-item-name="标题">
  var re =
    /<a[^>]*class="[^"]*\bcard\b[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(html))) {
    var href = m[1];
    var block = m[0];
    if (/\/page\/\d+/.test(href)) continue;
    var idm =
      href.match(/\/(?:duanju|manju|zhenrenju|shipin)\/(\d+)/i) ||
      href.match(/\/(\d{3,})-/);
    if (!idm) continue;
    var id = idm[1];
    if (seen[id]) continue;
    seen[id] = 1;
    var title = "";
    var tm =
      block.match(/data-track-item-name\s*=\s*"([^"]*)"/i) ||
      block.match(/\balt\s*=\s*"([^"]*)"/i) ||
      block.match(/\btitle\s*=\s*"([^"]*)"/i);
    if (tm) title = t(tm[1]).replace(/<[^>]+>/g, "");
    var pic = "";
    var attrs = ["data-src", "data-original", "data-echo", "data-lazy-src", "src"];
    for (var a = 0; a < attrs.length; a++) {
      var reImg = new RegExp(attrs[a] + '\\s*=\\s*"([^"]+)"', "i");
      var pm = block.match(reImg);
      if (pm && pm[1] && !/data:|load\.gif|placeholder|R0lGOD/i.test(pm[1])) {
        pic = gateCover(base, pm[1]);
        if (pic) break;
      }
    }
    items.push(
      fillCover(
        {
          id: "crdj:" + id,
          type: "url",
          title: title || id,
          name: title || id,
          description: "",
          mediaType: "tv",
          link: "crdj:" + id
        },
        pic
      )
    );
  }

  if (items.length < 5) {
    var re2 =
      /href="(\/(?:duanju|manju|zhenrenju|shipin)\/(\d+)[^"]*)"[^>]*data-track-item-name="([^"]*)"/gi;
    var m2;
    while ((m2 = re2.exec(html))) {
      var id2 = m2[2];
      if (seen[id2] || /\/page\//.test(m2[1])) continue;
      seen[id2] = 1;
      items.push({
        id: "crdj:" + id2,
        type: "url",
        title: t(m2[3]) || id2,
        name: t(m2[3]) || id2,
        description: "",
        mediaType: "tv",
        link: "crdj:" + id2
      });
    }
  }
  return items;
}

async function fetchHtmlChannel(c, channel, page) {
  page = Number(page || 1) || 1;
  channel = t(channel) || "duanju";
  var hosts = hostList(c);
  for (var h = 0; h < hosts.length; h++) {
    var base = hosts[h];
    var path =
      page > 1
        ? "/" + channel + "/page/" + page + "/"
        : "/" + channel + "/";
    if (channel === "hot" || channel === "paihang") {
      path = page > 1 ? "/paihang/page/" + page + "/" : "/paihang/";
    } else if (channel === "new") {
      // 最新无独立频道页，仅作 API 失败兜底
      path = page > 1 ? "/duanju/page/" + page + "/" : "/duanju/";
    }
    try {
      var html = await fetchHtml(base + path, base);
      var cards = parseHtmlCards(html, base);
      if (cards && cards.length) return cards;
    } catch (e) {}
  }
  return [];
}

/**
 * 官方频道对齐：
 *  热播榜 /paihang/  ≈ API sort=hot
 *  最新               ≈ API sort=new
 *  成人短剧 /duanju/   仅频道页（API 无 channel 过滤）
 *  成人漫剧 /manju/
 *  真人剧 /zhenrenju/
 *  成人视频 /shipin/
 * API 的 type/cate/channel 参数无效，分类频道必须走 HTML。
 */
async function loadChannel(params, channel, sort) {
  params = params || {};
  var c = cfg(params);
  var page = Number(params.page || 1) || 1;
  var out = [];
  var seen = {};
  channel = t(channel) || "duanju";
  sort = t(sort) || "";

  // 全局热门/最新：可用 API（与官网热播/新片一致）
  var useApi = channel === "hot" || channel === "new" || channel === "paihang";
  if (useApi) {
    try {
      var apiSort = channel === "new" ? "new" : sort || "hot";
      var api = await fetchApiList(c, page, apiSort);
      var base = api.base || c.apiBase;
      for (var i = 0; i < api.items.length; i++) {
        var it = toItem(base, api.items[i]);
        if (!it || seen[it.id]) continue;
        seen[it.id] = 1;
        out.push(it);
      }
    } catch (eApi) {}
  }

  // 分类频道：优先官网频道 HTML（内容与导航一致）
  // 热播榜也可 HTML /paihang/ 作补充
  var htmlChannel = channel;
  if (channel === "hot" || channel === "paihang") htmlChannel = "paihang";
  if (channel === "new") htmlChannel = "duanju"; // 新片区与短剧新片接近，仅 API 空时兜底

  if (!useApi || out.length < 1) {
    try {
      var cards = await fetchHtmlChannel(c, htmlChannel, page);
      for (var j = 0; j < cards.length; j++) {
        if (!cards[j] || seen[cards[j].id]) continue;
        seen[cards[j].id] = 1;
        out.push(cards[j]);
      }
    } catch (eHtml) {}
  }

  return out;
}

async function loadHot(params) {
  // 官网「热播榜」
  return loadChannel(params, "paihang", "hot");
}
async function loadNew(params) {
  return loadChannel(params, "new", "new");
}
async function loadDuanju(params) {
  return loadChannel(params, "duanju", "");
}
async function loadManju(params) {
  return loadChannel(params, "manju", "");
}
async function loadZhenren(params) {
  return loadChannel(params, "zhenrenju", "");
}
async function loadShipin(params) {
  return loadChannel(params, "shipin", "");
}

async function search(params) {
  params = params || {};
  var c = cfg(params);
  var kw = t(params.keyword || params.wd || params.q);
  if (!kw) return [];
  var page = Number(params.page || 1) || 1;
  var out = [];
  var seen = {};
  var hosts = hostList(c);

  for (var h = 0; h < hosts.length; h++) {
    var base = hosts[h];
    // 搜索 API
    try {
      var data = await httpGet(
        base + "/api/search" + qs({ q: kw, type: "video", page: page }),
        base
      );
      var items = extractItems(data);
      for (var i = 0; i < items.length; i++) {
        var it = toItem(base, items[i]);
        if (!it || seen[it.id]) continue;
        seen[it.id] = 1;
        out.push(it);
      }
      if (out.length) return out;
    } catch (e) {}
    try {
      var data2 = await httpGet(
        base +
          "/api/videos" +
          qs({ page: page, page_size: 40, sort: "hot", keyword: kw }),
        base
      );
      var items2 = extractItems(data2);
      for (var j = 0; j < items2.length; j++) {
        var it2 = toItem(base, items2[j]);
        if (!it2 || seen[it2.id]) continue;
        seen[it2.id] = 1;
        out.push(it2);
      }
      if (out.length) return out;
    } catch (e2) {}
  }

  // HTML 搜索
  for (var h2 = 0; h2 < hosts.length; h2++) {
    var b2 = hosts[h2];
    try {
      var url =
        b2 +
        "/search/?q=" +
        encodeURIComponent(kw) +
        (page > 1 ? "&page=" + page : "");
      var html = await fetchHtml(url, b2);
      var cards = parseHtmlCards(html, b2);
      for (var k = 0; k < cards.length; k++) {
        if (!cards[k] || seen[cards[k].id]) continue;
        seen[cards[k].id] = 1;
        out.push(cards[k]);
      }
      if (out.length) break;
    } catch (e3) {}
  }
  return out;
}

function parseLink(link) {
  var listTitle = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    link = link.link || link.id || "";
  }
  link = t(link);
  link = link.replace(/^91crdj:/i, "crdj:");
  if (link.indexOf("crdj:") === 0) {
    var body = link.slice(5);
    var parts = body.split(":");
    return { id: t(parts[0]), ep: t(parts[1] || ""), listTitle: listTitle };
  }
  if (link.indexOf("91:") === 0) {
    var path = link.slice(3);
    if (path.indexOf("|") >= 0) path = path.split("|").slice(1).join("|");
    var idm = path.match(/(\d{3,})/);
    return { id: idm ? idm[1] : "", ep: "", listTitle: listTitle };
  }
  if (/^\d+$/.test(link)) return { id: link, ep: "", listTitle: listTitle };
  return { id: "", ep: "", listTitle: listTitle };
}

function pickStream(d) {
  if (!d || typeof d !== "object") return "";
  var streams = d.streams || {};
  return t(
    streams.main ||
      streams.hevc ||
      streams.preview ||
      d.video_url ||
      d.play_url ||
      d.url ||
      d.m3u8 ||
      ""
  );
}

function buildPlayHeaders(base, d) {
  var headers = {
    "User-Agent": UA,
    Referer: (base || HOSTS[0]) + "/",
    Origin: base || HOSTS[0],
    "X-Forward-Skip-Redirect-Probe": "1"
  };
  var cdn = (d && d.cdn) || {};
  if (cdn.authKey && cdn.authValue) {
    headers[String(cdn.authKey)] = String(cdn.authValue);
  }
  if (cdn.authValue && !headers["x-cdn-auth"]) {
    headers["x-cdn-auth"] = String(cdn.authValue);
  }
  return headers;
}

async function fetchPlayback(c, videoId, ep) {
  videoId = t(String(videoId));
  ep = t(String(ep || "1")) || "1";
  if (!/^\d+$/.test(videoId)) return null;
  var hosts = hostList(c);
  // 优先整部 playback（本站大量单集），再试分集
  var paths = [
    "/api/videos/" + encodeURIComponent(videoId) + "/playback",
    "/api/videos/" +
      encodeURIComponent(videoId) +
      "/episodes/" +
      encodeURIComponent(ep) +
      "/playback"
  ];
  for (var h = 0; h < hosts.length; h++) {
    var base = hosts[h];
    for (var i = 0; i < paths.length; i++) {
      try {
        var body = i === 0 ? { ep: Number(ep) || 1 } : {};
        var j = await httpPost(base + paths[i], body, base);
        if (!j) continue;
        var d = j.data != null ? j.data : j;
        if (Array.isArray(d)) d = {};
        if (d && d.data && (d.data.streams || d.data.video_url)) d = d.data;
        var url = pickStream(d);
        if (url) {
          return {
            url: url,
            headers: buildPlayHeaders(base, d),
            title: t(d.title || "")
          };
        }
      } catch (e) {}
    }
  }
  return null;
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id) return null;
  var c = cfg({});
  var data = {};
  var base = c.apiBase;
  var hosts = hostList(c);
  for (var h = 0; h < hosts.length; h++) {
    try {
      var r = await httpGet(
        hosts[h] + "/api/videos/" + encodeURIComponent(p.id),
        hosts[h]
      );
      var d0 = r || {};
      var d = d0.data != null && typeof d0.data === "object" ? d0.data : d0;
      if (d && (d.title || d.cover || d.playback_endpoint || d.id)) {
        data = d;
        base = hosts[h];
        break;
      }
    } catch (e) {}
  }

  var seriesTitle = t(data.title || p.listTitle || p.id);
  var cover = gateCover(base, data.cover || "");
  var eps = Array.isArray(data.episodes) ? data.episodes : [];
  var episodeItems = [];

  if (eps.length) {
    for (var i = 0; i < eps.length; i++) {
      var ep = eps[i];
      var n = ep.ep_num || ep.episode || i + 1;
      var epLink = "crdj:" + p.id + ":" + n;
      episodeItems.push(
        fillCover(
          {
            id: epLink,
            type: "url",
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
    // 单集/无分集列表：仍给 1 集可点
    episodeItems.push(
      fillCover(
        {
          id: "crdj:" + p.id + ":1",
          type: "url",
          title: seriesTitle,
          name: seriesTitle,
          description: "第1集",
          mediaType: "tv",
          seasonNumber: 1,
          episodeNumber: 1,
          link: "crdj:" + p.id + ":1",
          videoUrl: "",
          playerType: "app"
        },
        cover
      )
    );
  }

  // 预热前几集
  var warmN = Math.min(episodeItems.length, 8);
  for (var wi = 0; wi < warmN; wi++) {
    try {
      var epN = episodeItems[wi].episodeNumber || wi + 1;
      var play = await fetchPlayback({ apiBase: base }, p.id, epN);
      if (play && play.url) {
        episodeItems[wi].videoUrl = play.url;
        episodeItems[wi].customHeaders = play.headers;
        episodeItems[wi].headers = play.headers;
      }
    } catch (eW) {}
  }

  return fillCover(
    {
      id: "crdj:" + p.id,
      type: "url",
      title: seriesTitle,
      name: seriesTitle,
      description: t(data.description || ""),
      mediaType: episodeItems.length > 1 ? "tv" : "movie",
      link: "crdj:" + p.id,
      episodeItems: episodeItems,
      childItems: episodeItems,
      playerType: "app"
    },
    cover
  );
}

async function loadResource(params) {
  params = params || {};
  var raw = t(params.link || params.id || "");
  if (!raw && params.item) raw = t(params.item.link || params.item.id || "");
  if (/^https?:\/\//i.test(raw) || /^magnet:/i.test(raw)) return [];
  var pref = "";
  var mm = raw.match(/^([a-zA-Z][a-zA-Z0-9]{0,16}):/);
  if (mm) pref = mm[1].toLowerCase();
  var own = { crdj: 1, "91": 1, "91play": 1, "91crdj": 1 };
  if (pref && !own[pref] && !/^\d+$/.test(raw)) return [];

  var c = cfg(params);
  var p = parseLink(raw);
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
    throw new Error("91短剧未返回播放地址（集" + ep + "）");
  }
  var isHls = /\.m3u8(?:\?|$)/i.test(play.url);
  return [
    {
      name: "91短剧",
      description: "第" + ep + "集",
      url: play.url,
      playerType: "app",
      format: isHls ? "hls" : "auto",
      headers: play.headers,
      customHeaders: play.headers
    }
  ];
}
