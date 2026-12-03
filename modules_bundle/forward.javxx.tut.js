/**
 * 123AV ForwardWidget v1.3.0
 * 列表：card__title / card__link 取片名；详情标题不被线路名「1」覆盖
 * PROXY_BASE / 全局参数 proxy 可配反代；列表 403 需 VPN/反代
 * search 改为顶层 search（skill 约定，不再作为 module）
 */
WidgetMetadata = {
  id: "forward.javxx.tut",
  title: "123AV",
  version: "1.3.1",
  requiredVersion: "0.0.1",
  description: "123AV · 修复列表封面(data-preview) | t.me/nostremby",
  author: "宝宝巴士",
  logo: "https://123av.com/assets/123av/favicon.png",
  site: "https://t.me/nostremby",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "proxy",
      title: "反代前缀",
      type: "input",
      value: "",
      description: "可选。例 https://你的域名/p ；留空用代码内 PROXY_BASE；列表 403 请开 VPN 或填反代"
    }
  ],
  modules: [
    {
      id: "new",
      title: "新发布",
      functionName: "loadNew",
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
      id: "recent",
      title: "最近",
      functionName: "loadRecent",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "censored",
      title: "有码",
      functionName: "loadCensored",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "uncensored",
      title: "无码",
      functionName: "loadUncensored",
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

var HOST = "https://123av.com";
/** 反代前缀，留空直连。例: "https://你的域名/p" */
var PROXY_BASE = "";
var LANG = "cn";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36";
var _proxy = "";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function applyParams(params) {
  params = params || {};
  if (t(params.proxy)) _proxy = t(params.proxy);
}

function activeProxy() {
  return t(_proxy) || t(PROXY_BASE);
}

function siteUrl(path) {
  path = t(path);
  if (!path) path = "/";
  var proxy = activeProxy();
  if (path.indexOf("http") === 0) {
    if (!proxy) return path;
    var m = path.match(/^https?:\/\/[^/]+(\/.*)?$/i);
    path = m && m[1] ? m[1] : "/";
  }
  if (path.charAt(0) !== "/") path = "/" + path;
  if (proxy) return proxy.replace(/\/$/, "") + path;
  return HOST + path;
}

function fillCover(item, url) {
  url = t(url);
  if (!url) return item;
  // 列表预览图保留 preview.png；静态封面可升到更高清
  if (/\/s360\//.test(url)) url = url.replace(/\/s360\//, "/s1080/");
  else if (/\/s500\//.test(url)) url = url.replace(/\/s500\//, "/s1080/");
  item.coverUrl = url;
  item.posterPath = url;
  item.backdropPath = url;
  item.detailPoster = url;
  item.posterUrl = url;
  item.image = url;
  item.pic = url;
  return item;
}

function headers() {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Referer: HOST + "/" + LANG + "/"
  };
}

async function fetchHtml(path) {
  var url = siteUrl(path);
  var res = await Widget.http.get(url, { headers: headers() });
  var body = res && (res.data != null ? res.data : res);
  return String(body || "");
}

function parseList(html) {
  var items = [];
  var seen = {};

  // 官网现状：card__img 的 src 常为空，真实封面在 card__poster[data-preview]
  // 主结构仍用 card__link 取标题与链接
  var re =
    /<a class="card__link" href="(\/(?:cn|en)\/v\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(html))) {
    var link = m[1];
    if (seen[link]) continue;
    seen[link] = 1;
    var title = t(m[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " "));
    if (!title) title = link.split("/").pop();

    var pic = "";
    var dur = "";
    var windowStart = Math.max(0, m.index - 1600);
    var chunk = html.slice(windowStart, m.index + 40);

    // 1) data-preview（当前站点真实封面）
    var pm = chunk.match(/data-preview="(https?:\/\/[^"]+)"/i);
    if (pm) pic = pm[1];
    // 2) 非空 img src / data-src
    if (!pic) {
      var im = chunk.match(
        /class="card__img"[^>]*(?:src|data-src)="([^"]+)"|(?:src|data-src)="([^"]+)"[^>]*class="card__img"/i
      );
      if (im) pic = im[1] || im[2] || "";
      if (!t(pic)) pic = "";
    }
    // 3) s360/s500/s1080 静态图
    if (!pic) {
      im = chunk.match(
        /(?:src|data-src)="(https?:\/\/[^"]+\/(?:s360|s500|s1080)\/[^"]+)"/i
      );
      if (im) pic = im[1];
    }
    // 4) preview.png 兜底
    if (!pic) {
      im = chunk.match(/(https?:\/\/[^"\s]+\/preview\/[^"\s]+\/preview\.png[^"\s]*)/i);
      if (im) pic = im[1];
    }

    var dm = chunk.match(/class="card__dur"[^>]*>([^<]+)</);
    if (dm) dur = t(dm[1]);

    var item = {
      id: "javxx:" + link,
      type: "url",
      title: title,
      description: dur,
      mediaType: "movie",
      link: "javxx:" + link
    };
    items.push(fillCover(item, pic));
  }

  // 兜底：按 card 块扫描 data-preview + href
  if (!items.length) {
    var reCard =
      /class="card__poster"[^>]*data-preview="(https?:\/\/[^"]+)"[\s\S]{0,400}?href="(\/(?:cn|en)\/v\/[^"]+)"/gi;
    while ((m = reCard.exec(html))) {
      if (seen[m[2]]) continue;
      seen[m[2]] = 1;
      var item2 = {
        id: "javxx:" + m[2],
        type: "url",
        title: m[2].split("/").pop(),
        mediaType: "movie",
        link: "javxx:" + m[2]
      };
      items.push(fillCover(item2, m[1]));
    }
  }
  // 再兜底：旧结构 card__img src
  if (!items.length) {
    var re3 =
      /href="(\/(?:cn|en)\/v\/[^"]+)"[\s\S]{0,500}?(?:src|data-src|data-preview)="(https?:\/\/[^"]+)"/gi;
    while ((m = re3.exec(html))) {
      if (seen[m[1]]) continue;
      seen[m[1]] = 1;
      var item3 = {
        id: "javxx:" + m[1],
        type: "url",
        title: m[1].split("/").pop(),
        mediaType: "movie",
        link: "javxx:" + m[1]
      };
      items.push(fillCover(item3, m[2]));
    }
  }
  return items;
}

async function loadPath(path, page) {
  page = parseInt(page, 10) || 1;
  var p = path;
  if (page > 1) p = path.replace(/\/$/, "") + "?page=" + page;
  var html = await fetchHtml(p);
  if (
    html.indexOf("Just a moment") >= 0 ||
    html.indexOf("cf-browser-verification") >= 0
  ) {
    throw new Error("Cloudflare 拦截，请开境外 VPN 或配置 PROXY_BASE / 全局参数「反代前缀」");
  }
  return parseList(html);
}

async function loadNew(params) {
  applyParams(params);
  return loadPath("/" + LANG + "/new", params && params.page);
}
async function loadHot(params) {
  applyParams(params);
  return loadPath("/" + LANG + "/hot", params && params.page);
}
async function loadRecent(params) {
  applyParams(params);
  return loadPath("/" + LANG + "/recent", params && params.page);
}
async function loadCensored(params) {
  applyParams(params);
  return loadPath("/" + LANG + "/censored", params && params.page);
}
async function loadUncensored(params) {
  applyParams(params);
  return loadPath("/" + LANG + "/uncensored", params && params.page);
}

async function search(params) {
  applyParams(params);
  params = params || {};
  var kw = t(params.keyword || params.wd || params.q);
  if (!kw) return [];
  var page = parseInt(params.page, 10) || 1;
  var path =
    "/" +
    LANG +
    "/search?keyword=" +
    encodeURIComponent(kw) +
    (page > 1 ? "&page=" + page : "");
  var html = await fetchHtml(path);
  if (
    html.indexOf("Just a moment") >= 0 ||
    html.indexOf("cf-browser-verification") >= 0
  ) {
    throw new Error("Cloudflare 拦截，请开境外 VPN 或配置 PROXY_BASE / 全局参数「反代前缀」");
  }
  return parseList(html);
}

function parseLink(link) {
  link = t(link);
  if (link.indexOf("javxx:") === 0) link = link.slice(6);
  if (link.indexOf("http") === 0) {
    var m = link.match(/https?:\/\/[^/]+(\/.*)/);
    if (m) link = m[1];
  }
  return link;
}

function playHeadersForEmbed(embedUrl) {
  embedUrl = t(embedUrl);
  var origin = "https://jav-master-52.site";
  var m = embedUrl.match(/^(https?:\/\/[^/]+)/);
  if (m) origin = m[1];
  return {
    "User-Agent": UA,
    Referer: origin + "/",
    Origin: origin,
    Accept: "*/*"
  };
}

function unescapeJsonish(s) {
  s = String(s || "");
  s = s.replace(/\\u0022/g, '"').replace(/\\u0027/g, "'");
  s = s.replace(/\\u003c/gi, "<").replace(/\\u003e/gi, ">");
  // 反复解开 \/
  var prev;
  do {
    prev = s;
    s = s.replace(/\\\//g, "/");
  } while (s !== prev);
  return s;
}

function extractEmbeds(html) {
  var embeds = [];
  var m = html.match(/player\(\s*JSON\.parse\(\s*(['"])([\s\S]*?)\1\s*\)/);
  if (m) {
    var s = unescapeJsonish(m[2]);
    try {
      var arr = JSON.parse(s);
      if (Array.isArray(arr)) {
        arr.forEach(function (it) {
          if (it && it.url) {
            var u = unescapeJsonish(String(it.url));
            var nm = t(it.name);
            if (!nm || /^\d+$/.test(nm)) nm = "线路" + (embeds.length + 1);
            embeds.push({ name: nm, url: u });
          }
        });
      }
    } catch (e) {}
  }
  if (!embeds.length) {
    var em2 = html.match(/https?:\/\/[^"'\\\s]+\/e\/[A-Za-z0-9]+/g) || [];
    em2.forEach(function (u, i) {
      embeds.push({ name: "线路" + (i + 1), url: unescapeJsonish(u) });
    });
  }
  return embeds;
}

async function resolveStream(embedUrl) {
  embedUrl = t(embedUrl);
  if (!embedUrl) return "";
  var idm = embedUrl.match(/\/e\/([A-Za-z0-9]+)/);
  if (!idm) return "";
  var eid = idm[1];
  var originM = embedUrl.match(/^(https?:\/\/[^/]+)/);
  var origin = originM ? originM[1] : "";
  var streamApi = origin + "/stream?id=" + encodeURIComponent(eid);
  var res = await Widget.http.get(streamApi, {
    headers: {
      "User-Agent": UA,
      Accept: "application/json, text/plain, */*",
      Referer: embedUrl,
      Origin: origin
    }
  });
  var body = res && (res.data != null ? res.data : res);
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return "";
    }
  }
  return t(
    (body && body.media && body.media.stream) || (body && body.stream) || ""
  );
}

async function loadDetail(link) {
  applyParams({});
  var path = parseLink(typeof link === "object" ? link.link || link.id : link);
  if (!path) return null;
  var html = await fetchHtml(path);

  if (
    html.indexOf("Just a moment") >= 0 ||
    html.indexOf("cf-browser-verification") >= 0
  ) {
    throw new Error("Cloudflare 拦截，请开境外 VPN 或配置 PROXY_BASE / 全局参数「反代前缀」");
  }

  // 片名：h1 优先，不要用线路名
  var title = path.split("/").pop() || path;
  var hm = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (hm) title = t(hm[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " "));
  if (!title || title === "1") {
    var og = html.match(/og:title["']\s+content=["']([^"']+)/i);
    if (og) title = t(og[1]);
  }

  var cover = "";
  var bm = html.match(
    /background-image:\s*url\(['"]?(https?:\/\/icdn\.123av\.me\/[^)'"\s]+)/i
  );
  if (bm) cover = bm[1];
  if (!cover) {
    var cm2 = html.match(
      /https?:\/\/icdn\.123av\.me\/img2\/s(?:500|1080)\/[^"'\s\)]+cover\.jpg[^"'\s\)]*/i
    );
    if (cm2) cover = cm2[0];
  }
  if (!cover) {
    var cm3 = html.match(
      /https?:\/\/icdn\.123av\.me\/img2\/s360\/[^"'\s\)]+cover\.jpg[^"'\s\)]*/i
    );
    if (cm3) cover = cm3[0].replace("/s360/", "/s500/");
  }
  cover = t(cover).replace(/[)'"]+$/, "");

  var embeds = extractEmbeds(html);
  var videoUrl = "";
  var headersPlay = embeds[0]
    ? playHeadersForEmbed(embeds[0].url)
    : { "User-Agent": UA, Referer: HOST + "/" };

  for (var i = 0; i < embeds.length; i++) {
    try {
      videoUrl = await resolveStream(embeds[i].url);
      if (videoUrl) {
        headersPlay = playHeadersForEmbed(embeds[i].url);
        break;
      }
    } catch (e2) {}
  }

  var detail = {
    id: "javxx:" + path,
    type: "url",
    title: title,
    description: "",
    mediaType: "movie",
    link: "javxx:" + path,
    videoUrl: videoUrl,
    playerType: "app",
    customHeaders: headersPlay
  };
  return fillCover(detail, cover);
}

async function loadResource(params) {
  applyParams(params);
  params = params || {};
  var link = t(params.link || params.id || "");
  if (link.indexOf("javxxplay:") === 0) {
    var rest = link.slice(10);
    var parts = rest.split("|");
    var emb = decodeURIComponent(parts[1] || "");
    if (emb) {
      var play = await resolveStream(emb);
      if (play) {
        return [
          {
            name: "播放",
            url: play,
            playerType: "app",
            customHeaders: playHeadersForEmbed(emb)
          }
        ];
      }
    }
    link = parts[0] || link;
  }
  var d = await loadDetail(link);
  if (d && d.videoUrl) {
    return [
      {
        name: "播放",
        url: d.videoUrl,
        playerType: "app",
        customHeaders: d.customHeaders || playHeadersForEmbed("")
      }
    ];
  }
  // 多线路：再解析一次 embeds
  var path = parseLink(link);
  if (!path) return [];
  var html = await fetchHtml(path);
  var embeds = extractEmbeds(html);
  var out = [];
  for (var i = 0; i < embeds.length; i++) {
    try {
      var u = await resolveStream(embeds[i].url);
      if (u) {
        out.push({
          name: embeds[i].name || "线路" + (i + 1),
          url: u,
          playerType: "app",
          customHeaders: playHeadersForEmbed(embeds[i].url)
        });
      }
    } catch (e) {}
  }
  return out;
}
