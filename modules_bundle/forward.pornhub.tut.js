/**
 * Pornhub ForwardWidget v3.6.0
 * - 封面：多字段提取 + 可选 CF/图片反代（防 CDN 防盗链）
 * - 搜索：视频 / 女优 / 片商频道
 */
WidgetMetadata = {
  id: "forward.pornhub.tut",
  title: "AV&国产 - Pornhub",
  version: "3.6.2",
  requiredVersion: "0.0.1",
  description: "热门/分类/搜索 | t.me/nostremby",
  author: "宝宝巴士 | t.me/nostremby",
  site: "https://t.me/nostremby",
  detailCacheDuration: 300,
  globalParams: [
    {
      name: "coverProxy",
      title: "封面反代前缀",
      type: "input",
      value: "https://ik.bug.qzz.io/img?url=",
      description: "CDN 图打不开时用。例 https://ik.bug.qzz.io/img?url= （Worker 需放行 phncdn）"
    }
  ],
  modules: [
    {
      id: "loadHot",
      title: "热门视频",
      functionName: "loadHot",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadNewest",
      title: "最新上传",
      functionName: "loadNewest",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadMostViewed",
      title: "最多观看",
      functionName: "loadMostViewed",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadTopRated",
      title: "最高评分",
      functionName: "loadTopRated",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadCategory",
      title: "分类",
      functionName: "loadCategory",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "category",
          title: "分类",
          type: "enumeration",
          value: "111",
          enumOptions: [
            { title: "日本", value: "111" },
            { title: "亚洲", value: "1" },
            { title: "业余", value: "3" },
            { title: "大屁股", value: "4" },
            { title: "巨乳", value: "8" },
            { title: "金发", value: "9" },
            { title: "棕发", value: "11" },
            { title: "口交", value: "13" },
            { title: "内射", value: "15" },
            { title: "颜射", value: "16" },
            { title: "黑人", value: "17" },
            { title: "硬核", value: "21" },
            { title: "玩具", value: "23" },
            { title: "公开", value: "24" },
            { title: "黑人白人", value: "25" },
            { title: "拉丁", value: "26" },
            { title: "女同", value: "27" },
            { title: "熟女 Mature", value: "28" },
            { title: "MILF", value: "29" },
            { title: "肛交", value: "35" },
            { title: "POV", value: "41" },
            { title: "红发", value: "42" },
            { title: "三人行", value: "65" },
            { title: "潮吹", value: "69" },
            { title: "按摩", value: "78" },
            { title: "轮奸", value: "80" },
            { title: "卡通", value: "86" },
            { title: "独家", value: "115" },
            { title: "认证业余", value: "138" },
            { title: "小胸", value: "59" },
            { title: "独奏女", value: "492" },
            { title: "60FPS", value: "105" },
            { title: "热门女性", value: "path:/popularwithwomen" },
            { title: "Teen", value: "path:/categories/teen" },
            { title: "HD", value: "path:/hd" },
            { title: "VR", value: "path:/vr" },
            { title: "Hentai", value: "path:/categories/hentai" }
          ]
        }
      ]
    },
    {
      id: "searchAll",
      title: "搜索",
      functionName: "search",
      cacheDuration: 300,
      params: [
        { name: "keyword", title: "关键词", type: "input" },
        { name: "page", title: "页码", type: "page" },
        {
          name: "stype",
          title: "类型",
          type: "enumeration",
          value: "video",
          enumOptions: [
            { title: "视频", value: "video" },
            { title: "女优/演员", value: "pornstar" },
            { title: "片商/频道", value: "channel" }
          ]
        },
        {
          name: "sort",
          title: "排序(仅视频)",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "最相关", value: "" },
            { title: "最多观看", value: "mv" },
            { title: "最高评分", value: "tr" },
            { title: "最长", value: "lg" },
            { title: "最新", value: "mr" }
          ]
        }
      ]
    },
    {
      id: "loadResource",
      title: "加载播放资源",
      functionName: "loadResource",
      type: "stream",
      params: []
    }
  ],
  search: {
    title: "搜索",
    functionName: "search",
    params: [
      { name: "keyword", title: "关键词", type: "input" },
      { name: "page", title: "页码", type: "page" },
      {
        name: "stype",
        title: "搜索类型",
        type: "enumeration",
        value: "video",
        enumOptions: [
          { title: "视频", value: "video" },
          { title: "女优/演员", value: "pornstar" },
          { title: "片商/频道", value: "channel" }
        ]
      },
      {
        name: "sort",
        title: "排序(仅视频)",
        type: "enumeration",
        value: "",
        enumOptions: [
          { title: "最相关", value: "" },
          { title: "最多观看", value: "mv" },
          { title: "最高评分", value: "tr" },
          { title: "最长", value: "lg" },
          { title: "最新", value: "mr" }
        ]
      }
    ]
  }
};

var BASE_URL = "https://www.pornhub.com";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
var HEADERS = {
  "User-Agent": UA,
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  Referer: "https://www.pornhub.com/",
  Cookie: "platform=pc; age_verified=1; accessAgeDisclaimerPH=1"
};
var _coverProxy = "https://ik.bug.qzz.io/img?url=";

function t(v) {
  return String(v == null ? "" : v).trim();
}
function applyParams(params) {
  params = params || {};
  if (params.coverProxy != null && String(params.coverProxy).length) {
    _coverProxy = t(params.coverProxy);
  }
}
function isCF(html) {
  return /Just a moment|cf-browser-verification|challenge-platform/i.test(html || "");
}
async function fetchHtml(url) {
  var res;
  try {
    res = await Widget.http.get(url, { headers: HEADERS });
  } catch (e) {
    var msg = String((e && e.message) || e || "");
    if (/404/i.test(msg)) {
      throw new Error("页面 404（地址失效或不存在）\n" + url);
    }
    if (/403|forbidden|unacceptable/i.test(msg)) {
      throw new Error("被拦截 403，需代理或稍后再试\n" + url);
    }
    throw e;
  }
  var html = res && res.data != null ? String(res.data) : "";
  // 部分壳把状态码放 data 里
  var code = res && (res.statusCode || res.status);
  if (code == 404) throw new Error("页面 404\n" + url);
  if (isCF(html)) throw new Error("Cloudflare 拦截，请稍后重试或挂代理");
  if (!html) throw new Error("页面为空\n" + url);
  if (/<title>[^<]*404|Page Not Found/i.test(html.slice(0, 2000))) {
    throw new Error("页面 404（站点返回未找到）\n" + url);
  }
  return html;
}
function extractViewkey(s) {
  var m = String(s || "").match(/viewkey=([a-zA-Z0-9]+)/i);
  return m ? m[1] : "";
}
function absUrl(u) {
  u = t(u);
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.charAt(0) === "/") return BASE_URL + u;
  return u;
}
function wrapCover(u) {
  u = absUrl(u);
  if (!u) return "";
  // 去掉 webm 预览
  if (/\.webm(\?|$)/i.test(u)) return "";
  if (/www-static|\.js(\?|$)/i.test(u)) return "";
  var proxy = t(_coverProxy);
  if (proxy && u.indexOf(proxy) !== 0 && !/\/img\?url=/i.test(u)) {
    if (/[?&]url=$/i.test(proxy) || /url=$/i.test(proxy)) {
      return proxy + encodeURIComponent(u);
    }
    return proxy.replace(/\/$/, "") + "/img?url=" + encodeURIComponent(u);
  }
  return u;
}

function pickCoverFromCard(cardHtml) {
  function attr(name) {
    var m = cardHtml.match(new RegExp(name + '="([^"]+)"', "i"));
    return m ? m[1] : "";
  }
  var candidates = [
    attr("data-mediumthumb"),
    attr("data-image"),
    attr("data-src"),
    attr("data-thumb_url"),
    attr("src")
  ];
  // data-path 相对路径拼 CDN
  var path = attr("data-path");
  if (path) {
    path = path.replace(/\{index\}/gi, "1");
    if (path.charAt(0) === "/") {
      candidates.push("https://pix-cdn77.phncdn.com" + path);
      candidates.push("https://ei.phncdn.com" + path);
    }
  }
  for (var i = 0; i < candidates.length; i++) {
    var u = wrapCover(candidates[i]);
    if (u) return u;
  }
  // 任意 phncdn 图
  var m = cardHtml.match(
    /https?:\/\/[^"'\s]+phncdn\.com[^"'\s]+\.(?:jpg|jpeg|png|webp)[^"'\s]*/i
  );
  if (m) return wrapCover(m[0]);
  return "";
}

function pickTitleFromCard(cardHtml) {
  var m = cardHtml.match(/\btitle="([^"]{2,})"/i);
  if (m && m[1].indexOf("http") < 0) return t(m[1]);
  m = cardHtml.match(/\balt="([^"]{2,})"/i);
  if (m) return t(m[1]);
  return "";
}
function pickDurationFromCard(cardHtml) {
  var m = cardHtml.match(/class="[^"]*duration[^"]*"[^>]*>([^<]+)/i);
  return m ? t(m[1]) : "";
}

function parseVideoList(html) {
  var results = [];
  var seen = {};
  var parts = String(html).split(/<li(?=[^>]*\bpcVideoListItem\b)/i);
  for (var i = 1; i < parts.length; i++) {
    var card = "<li" + parts[i].split(/<\/li>/i)[0] + "</li>";
    var viewkey = "";
    var m = card.match(/data-video-vkey="([a-zA-Z0-9]+)"/i);
    if (m) viewkey = m[1];
    if (!viewkey) viewkey = extractViewkey(card);
    if (!viewkey || seen[viewkey]) continue;
    seen[viewkey] = true;
    var title = pickTitleFromCard(card) || viewkey;
    var cover = pickCoverFromCard(card);
    var durationText = pickDurationFromCard(card);
    results.push({
      id: viewkey,
      type: "url",
      title: title,
      coverUrl: cover,
      posterPath: cover,
      backdropPath: cover, posterUrl: cover, image: cover, pic: cover, cover: cover,
      durationText: durationText,
      description: durationText ? "时长 " + durationText : "",
      link: viewkey,
      mediaType: "movie"
    });
  }
  return results;
}

/** 女优搜索结果 */
function parsePornstarList(html) {
  var out = [];
  var seen = {};
  // 卡片：/pornstar/slug
  var re = /href="(\/pornstar\/[a-zA-Z0-9\-]+)"[^>]*>[\s\S]{0,800}?(?:data-src|src)="([^"]+)"[\s\S]{0,400}?/gi;
  var m;
  // 更稳：按 pornstar 链接分
  var parts = String(html).split(/href="(\/pornstar\/[a-zA-Z0-9\-]+)"/i);
  // parts: text, slug, text, slug...
  for (var i = 1; i < parts.length; i += 2) {
    var path = parts[i];
    var slug = path.replace(/^\/pornstar\//, "");
    if (!slug || seen[slug]) continue;
    seen[slug] = 1;
    var chunk = parts[i + 1] ? parts[i + 1].slice(0, 1000) : "";
    var title = slug.replace(/-/g, " ");
    var tm =
      /(?:title|alt)="([^"]+)"/i.exec(chunk) ||
      /class="[^"]*title[^"]*"[^>]*>([^<]+)/i.exec(chunk);
    if (tm) title = t(tm[1]);
    var cover = "";
    var cm =
      /(?:data-src|data-thumb|src)="(https?:\/\/[^"]+phncdn[^"]+)"/i.exec(chunk) ||
      /(?:data-src|src)="(https?:\/\/[^"]+\.(?:jpg|png|webp)[^"]*)"/i.exec(chunk);
    if (cm) cover = wrapCover(cm[1]);
    out.push({
      id: "phstar:" + slug,
      type: "url",
      title: "女优 · " + title,
      coverUrl: cover,
      posterPath: cover,
      description: "女优主页",
      mediaType: "tv",
      link: "phstar:" + slug
    });
    if (out.length >= 40) break;
  }
  return out;
}

/** 频道/片商搜索结果 */
function parseChannelList(html) {
  var out = [];
  var seen = {};
  var parts = String(html).split(/href="(\/channels\/[a-zA-Z0-9\-]+)"/i);
  for (var i = 1; i < parts.length; i += 2) {
    var path = parts[i];
    var slug = path.replace(/^\/channels\//, "");
    if (!slug || seen[slug] || slug === "search") continue;
    seen[slug] = 1;
    var chunk = parts[i + 1] ? parts[i + 1].slice(0, 1000) : "";
    var title = slug.replace(/-/g, " ");
    var tm =
      /(?:title|alt)="([^"]+)"/i.exec(chunk) ||
      /class="[^"]*title[^"]*"[^>]*>([^<]+)/i.exec(chunk);
    if (tm) title = t(tm[1]);
    var cover = "";
    var cm =
      /(?:data-src|data-thumb|src)="(https?:\/\/[^"]+phncdn[^"]+)"/i.exec(chunk) ||
      /(?:data-src|src)="(https?:\/\/[^"]+\.(?:jpg|png|webp)[^"]*)"/i.exec(chunk);
    if (cm) cover = wrapCover(cm[1]);
    out.push({
      id: "phch:" + slug,
      type: "url",
      title: "频道 · " + title,
      coverUrl: cover,
      posterPath: cover,
      description: "片商/频道",
      mediaType: "tv",
      link: "phch:" + slug
    });
    if (out.length >= 40) break;
  }
  return out;
}

async function loadHot(params) {
  applyParams(params);
  var page = Number((params && params.page) || 1);
  return parseVideoList(await fetchHtml(BASE_URL + "/video?o=ht&page=" + page));
}
async function loadNewest(params) {
  applyParams(params);
  var page = Number((params && params.page) || 1);
  return parseVideoList(await fetchHtml(BASE_URL + "/video?o=mr&page=" + page));
}
async function loadMostViewed(params) {
  applyParams(params);
  var page = Number((params && params.page) || 1);
  return parseVideoList(await fetchHtml(BASE_URL + "/video?o=mv&page=" + page));
}
async function loadTopRated(params) {
  applyParams(params);
  var page = Number((params && params.page) || 1);
  return parseVideoList(await fetchHtml(BASE_URL + "/video?o=tr&page=" + page));
}
async function loadCategory(params) {
  applyParams(params);
  params = params || {};
  var page = Number(params.page || 1);
  var cat = String(params.category || "111");
  var url;
  if (cat.indexOf("path:") === 0) {
    var path = cat.slice(5);
    url = BASE_URL + path + (path.indexOf("?") >= 0 ? "&" : "?") + "page=" + page;
  } else {
    url = BASE_URL + "/video?c=" + encodeURIComponent(cat) + "&page=" + page;
  }
  return parseVideoList(await fetchHtml(url));
}

async function search(params) {
  applyParams(params);
  params = params || {};
  var keyword = t(params.keyword);
  var page = Number(params.page || 1);
  var stype = t(params.stype || "video");
  var sort = params.sort || "";
  if (!keyword) return loadHot({ page: page });

  if (stype === "pornstar") {
    var url =
      BASE_URL +
      "/pornstars?search=" +
      encodeURIComponent(keyword) +
      (page > 1 ? "&page=" + page : "");
    var html = await fetchHtml(url);
    var stars = parsePornstarList(html);
    if (stars.length) return stars;
    // 回退另一路径
    html = await fetchHtml(
      BASE_URL + "/pornstar/search?search=" + encodeURIComponent(keyword)
    );
    return parsePornstarList(html);
  }
  if (stype === "channel") {
    var url2 =
      BASE_URL +
      "/channels/search?search=" +
      encodeURIComponent(keyword) +
      (page > 1 ? "&page=" + page : "");
    return parseChannelList(await fetchHtml(url2));
  }

  var vurl =
    BASE_URL +
    "/video/search?search=" +
    encodeURIComponent(keyword) +
    "&page=" +
    page;
  if (sort) vurl += "&o=" + sort;
  return parseVideoList(await fetchHtml(vurl));
}



function parseFlashvars(html) {
  var m = html.match(/var\s+flashvars_\d+\s*=\s*(\{[\s\S]*?\});/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch (e) {
    return null;
  }
}
function buildSourcesFromFlashvars(flashvars) {
  var sources = [];
  var defs = (flashvars && flashvars.mediaDefinitions) || [];
  for (var i = 0; i < defs.length; i++) {
    var def = defs[i];
    if (!def || !def.videoUrl) continue;
    var format = String(def.format || "").toLowerCase();
    var url = def.videoUrl;
    if (format !== "hls" && url.indexOf(".m3u8") < 0) continue;
    var quality = def.quality;
    if (Array.isArray(quality)) {
      quality = Math.max.apply(null, quality.map(Number)) || 0;
    } else {
      quality = parseInt(quality, 10) || 0;
    }
    sources.push({ quality: quality, url: url });
  }
  sources.sort(function (a, b) {
    return (b.quality || 0) - (a.quality || 0);
  });
  return sources;
}

async function loadDetail(link) {
  applyParams({});
  var raw = t(typeof link === "object" ? link.link || link.id : link);
  if (!raw) return null;

  // 女优主页 → 视频列表
  if (raw.indexOf("phstar:") === 0) {
    var slug = raw.slice(7);
    var pageUrl = BASE_URL + "/pornstar/" + encodeURIComponent(slug);
    var html = await fetchHtml(pageUrl);
    var videos = parseVideoList(html);
    var title = slug.replace(/-/g, " ");
    var tm = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    if (tm) title = t(tm[1].replace(/<[^>]+>/g, ""));
    var cover = videos[0] ? videos[0].coverUrl : "";
    var related = videos.map(function (v) {
      return {
        id: v.id,
        type: "url",
        title: v.title,
        coverUrl: v.coverUrl,
        posterPath: v.coverUrl,
        link: v.link,
        mediaType: "movie"
      };
    });
    return {
      id: "phstar:" + slug,
      type: "url",
      title: "女优 · " + title,
      coverUrl: cover,
      posterPath: cover,
      description: "共 " + videos.length + " 部（本页）",
      mediaType: "tv",
      link: "phstar:" + slug,
      relatedItems: related,
      childItems: related,
      episodeItems: related
    };
  }

  // 频道主页 → 视频列表
  if (raw.indexOf("phch:") === 0) {
    var cslug = raw.slice(5);
    var curl = BASE_URL + "/channels/" + encodeURIComponent(cslug);
    var chtml = await fetchHtml(curl);
    var cvideos = parseVideoList(chtml);
    var ctitle = cslug.replace(/-/g, " ");
    var ctm = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(chtml);
    if (ctm) ctitle = t(ctm[1].replace(/<[^>]+>/g, ""));
    var ccover = cvideos[0] ? cvideos[0].coverUrl : "";
    var crelated = cvideos.map(function (v) {
      return {
        id: v.id,
        type: "url",
        title: v.title,
        coverUrl: v.coverUrl,
        posterPath: v.coverUrl,
        link: v.link,
        mediaType: "movie"
      };
    });
    return {
      id: "phch:" + cslug,
      type: "url",
      title: "频道 · " + ctitle,
      coverUrl: ccover,
      posterPath: ccover,
      description: "共 " + cvideos.length + " 部（本页）",
      mediaType: "tv",
      link: "phch:" + cslug,
      relatedItems: crelated,
      childItems: crelated,
      episodeItems: crelated
    };
  }

  var viewkey = raw;
  if (viewkey.indexOf("viewkey=") >= 0) viewkey = extractViewkey(viewkey) || viewkey;
  var pageUrl = BASE_URL + "/view_video.php?viewkey=" + encodeURIComponent(viewkey);
  var html = await fetchHtml(pageUrl);
  var flashvars = parseFlashvars(html);
  if (!flashvars) {
    return {
      id: viewkey,
      type: "url",
      title: viewkey,
      description: "未能解析播放数据",
      link: viewkey,
      mediaType: "movie"
    };
  }
  var sources = buildSourcesFromFlashvars(flashvars);
  var best = sources[0];
  var cover = wrapCover(flashvars.image_url || "");
  var $ = Widget.html.load(html);
  var pageTitle = t(
    flashvars.video_title ||
      $("h1.title").text() ||
      $("meta[property='og:title']").attr("content")
  );
  var duration = parseInt(flashvars.video_duration || 0, 10) || 0;
  var durationText = duration
    ? Math.floor(duration / 60) +
      ":" +
      String(duration % 60).padStart(2, "0")
    : "";
  return {
    id: viewkey,
    type: "url",
    title: pageTitle || viewkey,
    description: durationText ? "时长 " + durationText : "",
    coverUrl: cover,
    posterPath: cover,
    backdropPath: cover, posterUrl: cover, image: cover, pic: cover, cover: cover,
    duration: duration,
    durationText: durationText,
    videoUrl: best ? best.url : "",
    mediaType: "movie",
    link: viewkey,
    customHeaders: {
      "User-Agent": UA,
      Referer: pageUrl,
      Origin: "https://www.pornhub.com"
    }
  };
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['ph', 'phstar', 'phch'];
  var __domains = ['pornhub.com', 'phncdn'];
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
  var viewkey = t(params.link || params.id || "");
  if (!viewkey || viewkey.indexOf("phstar:") === 0 || viewkey.indexOf("phch:") === 0) {
    return [];
  }
  if (viewkey.indexOf("viewkey=") >= 0) viewkey = extractViewkey(viewkey) || viewkey;
  var pageUrl = BASE_URL + "/view_video.php?viewkey=" + encodeURIComponent(viewkey);
  var html = await fetchHtml(pageUrl);
  var flashvars = parseFlashvars(html);
  if (!flashvars) return [];
  var sources = buildSourcesFromFlashvars(flashvars);
  var headers = {
    "User-Agent": UA,
    Referer: pageUrl,
    Origin: "https://www.pornhub.com"
  };
  return sources.map(function (s) {
    return {
      name: (s.quality || "未知") + "p",
      description: "HLS " + (s.quality || "") + "p",
      url: s.url,
      playerType: "app",
      customHeaders: headers
    };
  });
}
