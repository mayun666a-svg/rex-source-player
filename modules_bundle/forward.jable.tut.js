/**
 * Jable ForwardWidget v1.2.2
 * 403：优先配 PROXY_BASE 反代；或全局参数填 Cookie（含 cf_clearance）
 * 主题分类 slug 对齐官网（原 massage/big-tits 等已 404）
 */
WidgetMetadata = {
  id: "forward.jable.tut",
  title: "Jable",
  version: "1.2.7",
  requiredVersion: "0.0.1",
  description: "Jable 热门/新作/中字/主题 | t.me/nostremby",
  author: "宝宝巴士 | t.me/nostremby",
  site: "https://t.me/nostremby",
  detailCacheDuration: 180,
  globalParams: [
    {
      name: "cookie",
      title: "Cookie(过CF)",
      type: "input",
      value: "",
      description: "浏览器打开 jable.tv 通过验证后，F12→请求头复制 Cookie（含 cf_clearance）"
    },
    {
      name: "proxy",
      title: "反代前缀",
      type: "input",
      value: "",
      description: "可选。例 https://你的域名/p ，请求会走 PROXY；留空则用下方代码内 PROXY_BASE"
    }],
  modules: [
    {
      id: "loadHot",
      title: "热门榜",
      functionName: "loadHot",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "sort_by",
          title: "时间范围",
          type: "enumeration",
          value: "video_viewed_week",
          enumOptions: [
            { title: "今日", value: "video_viewed_today" },
            { title: "本周", value: "video_viewed_week" },
            { title: "本月", value: "video_viewed_month" },
            { title: "全部", value: "video_viewed" }
          ]
        }
      ]
    },
    {
      id: "loadNew",
      title: "新作上市",
      functionName: "loadNew",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "sort_by",
          title: "排序",
          type: "enumeration",
          value: "latest-updates",
          enumOptions: [
            { title: "最新发布", value: "latest-updates" },
            { title: "最多观看", value: "video_viewed" },
            { title: "最多收藏", value: "most_favourited" }
          ]
        }
      ]
    },
    {
      id: "loadChinese",
      title: "中文字幕",
      functionName: "loadChinese",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "sort_by",
          title: "排序",
          type: "enumeration",
          value: "post_date",
          enumOptions: [
            { title: "最近更新", value: "post_date" },
            { title: "最多观看", value: "video_viewed" },
            { title: "最多收藏", value: "most_favourited" }
          ]
        }
      ]
    },
    {
      id: "loadCategories",
      title: "主题分类",
      functionName: "loadCategories",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "cat",
          title: "分类",
          type: "enumeration",
          value: "roleplay",
          enumOptions: [
            { title: "角色剧情", value: "roleplay" },
            { title: "制服诱惑", value: "uniform" },
            { title: "直接开啪", value: "sex-only" },
            { title: "丝袜美腿", value: "pantyhose" },
            { title: "主奴调教", value: "bdsm" },
            { title: "多P群交", value: "groupsex" },
            { title: "男友视角", value: "pov" },
            { title: "凌辱快感", value: "insult" },
            { title: "盗摄偷拍", value: "private-cam" },
            { title: "无码解放", value: "uncensored" },
            { title: "女同欢愉", value: "lesbian" },
            { title: "中文字幕", value: "chinese-subtitle" }
          ]
        },
        {
          name: "sort_by",
          title: "排序",
          type: "enumeration",
          value: "post_date",
          enumOptions: [
            { title: "最近更新", value: "post_date" },
            { title: "最多观看", value: "video_viewed" },
            { title: "最多收藏", value: "most_favourited" }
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
        {
          name: "sort_by",
          title: "排序",
          type: "enumeration",
          value: "post_date",
          enumOptions: [
            { title: "最近更新", value: "post_date" },
            { title: "最多观看", value: "video_viewed" },
            { title: "近期最佳", value: "post_date_and_popularity" },
            { title: "最多收藏", value: "most_favourited" }
          ]
        },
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
      {
        name: "sort_by",
        title: "排序",
        type: "enumeration",
        value: "post_date",
        enumOptions: [
          { title: "最近更新", value: "post_date" },
          { title: "最多观看", value: "video_viewed" },
          { title: "近期最佳", value: "post_date_and_popularity" },
          { title: "最多收藏", value: "most_favourited" }
        ]
      },
      { name: "page", title: "页码", type: "page" }
    ]
  }
};

var BASE = "https://jable.tv";
/** 反代前缀，留空直连。例: "https://你的域名/p" —— 与 Javxx 一致 */
var PROXY_BASE = "";
var UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
var _cookie = "";
var _proxy = "";

function t(v) {
  return String(v == null ? "" : v).trim();
}
function applyParams(params) {
  params = params || {};
  if (t(params.cookie)) _cookie = t(params.cookie);
  if (t(params.proxy)) _proxy = t(params.proxy);
}
function activeProxy() {
  return t(_proxy) || t(PROXY_BASE);
}
/** 列表/详情请求走反代；绝对 URL 改写到代理前缀 */
function siteUrl(pathOrUrl) {
  pathOrUrl = t(pathOrUrl);
  if (!pathOrUrl) return BASE + "/";
  var proxy = activeProxy();
  if (!proxy) {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    if (pathOrUrl.indexOf("//") === 0) return "https:" + pathOrUrl;
    return BASE + (pathOrUrl[0] === "/" ? "" : "/") + pathOrUrl;
  }
  proxy = proxy.replace(/\/$/, "");
  var path = pathOrUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    var m = pathOrUrl.match(/^https?:\/\/[^/]+(\/.*)?$/i);
    path = m && m[1] ? m[1] : "/";
  } else if (path.indexOf("//") === 0) {
    var m2 = path.match(/^\/\/[^/]+(\/.*)?$/);
    path = m2 && m2[1] ? m2[1] : "/";
  } else if (path[0] !== "/") {
    path = "/" + path;
  }
  return proxy + path;
}
function headers(ref) {
  var h = {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "zh-TW,zh-CN;q=0.9,en;q=0.8",
    "Cache-Control": "no-cache",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "same-origin",
    "Upgrade-Insecure-Requests": "1",
    Referer: ref || BASE + "/"
  };
  // 必须用用户填的完整 Cookie（含 cf_clearance）；不要只塞 language=
  var ck = t(_cookie);
  if (ck) {
    if (!/language=/i.test(ck)) ck = ck + "; language=zh_CN";
    h.Cookie = ck;
  }
  return h;
}
function cfHint() {
  return (
    "Cloudflare 拦截(403)。请任选其一：\n" +
    "① 全局参数「Cookie(过CF)」：浏览器打开 jable.tv 通过人机验证后，F12→网络→点任意请求→请求头里复制完整 Cookie（必须含 cf_clearance，几十到上百字符）\n" +
    "② 全局参数「反代前缀」：填你的反代如 https://你的域名/p\n" +
    "③ 设备开境外 VPN 后再试\n" +
    "注意：日志里若只有 Cookie=language=zh_CN 说明没填有效 Cookie，过不了 CF"
  );
}
async function getHtml(url) {
  var reqUrl = siteUrl(url);
  var res;
  try {
    res = await Widget.http.get(reqUrl, { headers: headers(BASE + "/") });
  } catch (e) {
    var msg = String((e && e.message) || e || "");
    if (/403|unacceptable|forbidden/i.test(msg)) throw new Error(cfHint());
    if (/404/i.test(msg)) throw new Error("页面不存在(404)，分类可能已失效 → " + reqUrl);
    throw e;
  }
  var html = res && res.data != null ? String(res.data) : "";
  if (/Just a moment|cf-browser-verification|challenge-platform/i.test(html)) {
    throw new Error(cfHint());
  }
  return html;
}
function absUrl(u) {
  u = t(u);
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf("//") === 0) return "https:" + u;
  return BASE + (u[0] === "/" ? "" : "/") + u;
}
function normalizeCover(cover) {
  cover = absUrl(cover);
  if (!cover) return "";
  var m = cover.match(/\/videos_screenshots\/(\d+)\/(\d+)\//);
  if (m && !/preview\.jpg$/i.test(cover)) {
    cover =
      "https://assets-cdn.jable.tv/contents/videos_screenshots/" +
      m[1] +
      "/" +
      m[2] +
      "/preview.jpg";
  }
  return cover;
}
function pickImgCover($box) {
  var urls = [];
  $box.find("img").each(function () {
    var $img = $(this);
    ["data-src", "data-original", "data-lazy", "data-srcset", "srcset", "src"].forEach(function (attr) {
      var v = t($img.attr(attr) || "");
      if (!v) return;
      if (attr.indexOf("srcset") >= 0) {
        v.split(",").forEach(function (part) {
          var u = t(part).split(/\s+/)[0];
          if (u) urls.push(u);
        });
      } else {
        urls.push(v);
      }
    });
  });
  // 背景图
  $box.find("[style*='background']").each(function () {
    var st = String($(this).attr("style") || "");
    var m = st.match(/url\((['"]?)([^)'"]+)\1\)/i);
    if (m && m[2]) urls.push(m[2]);
  });
  for (var i = 0; i < urls.length; i++) {
    var u = t(urls[i]);
    if (!u || /^data:/i.test(u)) continue;
    if (/placeholder|1x1|\.svg/i.test(u)) continue;
    return normalizeCover(u);
  }
  return "";
}

function parseList(html) {
  var $ = Widget.html.load(html || "");
  var out = [];
  var seen = {};
  $("div.video-img-box, .video-img-box").each(function () {
    var $box = $(this);
    var $a = $box.find("a[href*='/videos/']").first();
    if (!$a.length) return;
    var href = absUrl($a.attr("href") || "");
    if (!href || seen[href]) return;
    seen[href] = 1;
    var title = t($box.find(".title a, .title").text() || $a.attr("title") || $a.text());
    var cover = pickImgCover($box);
    var duration = t($box.find(".duration, .video-duration").text());
    out.push({
      id: href,
      type: "url",
      title: title || href,
      coverUrl: cover,
      posterPath: cover,
      backdropPath: cover,
      detailPoster: cover,
      image: cover,
      pic: cover,
      description: duration,
      durationText: duration,
      mediaType: "movie",
      link: href
    });
  });
  if (!out.length) {
    var re =
      /href="(https?:\/\/[^"]*\/videos\/[^"]+\/?)"[^>]*>[\s\S]*?(?:data-src|src)="([^"]+)"[\s\S]*?class="title"[^>]*>[\s\S]*?<a[^>]*>([^<]+)/gi;
    var m;
    while ((m = re.exec(html))) {
      if (seen[m[1]]) continue;
      seen[m[1]] = 1;
      var c2 = normalizeCover(m[2]);
      out.push({
        id: m[1],
        type: "url",
        title: t(m[3]) || m[1],
        coverUrl: c2,
        posterPath: c2,
        backdropPath: c2,
        detailPoster: c2,
        image: c2,
        pic: c2,
        mediaType: "movie",
        link: m[1]
      });
    }
  }
  return out;
}
function listUrl(path, page, sortBy) {
  page = Number(page || 1) || 1;
  sortBy = t(sortBy);
  var u =
    path +
    (path.indexOf("?") >= 0 ? "&" : "?") +
    "mode=async&function=get_block&block_id=list_videos_common_videos_list&from=" +
    page;
  if (sortBy) u += "&sort_by=" + encodeURIComponent(sortBy);
  // 防缓存，部分分类（如中文字幕）异步块偶发空响应
  u += "&_=" + Date.now();
  return u;
}

/** 路径分页：/categories/xxx/2/ ，async 空时回退 */
function pathPageUrl(path, page) {
  page = Number(page || 1) || 1;
  path = t(path);
  if (path[0] !== "/") path = "/" + path;
  if (!path.endsWith("/")) path += "/";
  if (page <= 1) return path;
  return path + page + "/";
}

async function loadListWithFallback(asyncPath, page, sortBy) {
  var html = await getHtml(listUrl(asyncPath, page, sortBy));
  var items = parseList(html);
  if (items.length) return items;
  // async 空：改走完整页面路径分页再解析
  html = await getHtml(pathPageUrl(asyncPath, page));
  items = parseList(html);
  return items;
}

async function loadHot(params) {
  applyParams(params);
  return loadListWithFallback(
    "/hot/",
    params.page,
    params.sort_by || "video_viewed_week"
  );
}
async function loadNew(params) {
  applyParams(params);
  return loadListWithFallback(
    "/new-release/",
    params.page,
    params.sort_by || "latest-updates"
  );
}
async function loadChinese(params) {
  applyParams(params);
  // 中文字幕：官方同 block_id；空结果时回退路径分页
  return loadListWithFallback(
    "/categories/chinese-subtitle/",
    params.page,
    params.sort_by || "post_date"
  );
}
async function loadCategories(params) {
  applyParams(params);
  var cat = t(params.cat || "roleplay");
  return loadListWithFallback(
    "/categories/" + cat + "/",
    params.page,
    params.sort_by || "post_date"
  );
}
async function search(params) {
  applyParams(params);
  var kw = t(params.keyword);
  if (!kw) return [];
  var page = Number(params.page || 1) || 1;
  var sort = t(params.sort_by || "post_date");
  var url =
    "/search/" +
    encodeURIComponent(kw) +
    "/?mode=async&function=get_block&block_id=list_videos_videos_list_search_result&q=" +
    encodeURIComponent(kw) +
    "&sort_by=" +
    encodeURIComponent(sort) +
    "&from=" +
    page +
    "&_=" +
    Date.now();
  var items = parseList(await getHtml(url));
  if (items.length) return items;
  // 回退非 async 搜索页
  var fallback =
    "/search/" +
    encodeURIComponent(kw) +
    "/" +
    (page > 1 ? page + "/" : "");
  return parseList(await getHtml(fallback));
}
function extractHls(html) {
  html = String(html || "");
  var m = html.match(/var\s+hlsUrl\s*=\s*['"]([^'"]+)['"]/i);
  if (m) return m[1];
  m = html.match(/hlsUrl\s*=\s*['"]([^'"]+\.m3u8[^'"]*)['"]/i);
  if (m) return m[1];
  m = html.match(/(https?:\/\/[^"'\\s]+\/[^"'\\s]*\.m3u8[^"'\\s]*)/i);
  return m ? m[1].replace(/\\u0026/g, "&") : "";
}
async function loadDetail(link) {
  applyParams({});
  link = t(link);
  if (!link) return null;
  var html = await getHtml(link);
  var $ = Widget.html.load(html);
  var title = t(
    $("h4").first().text() ||
      $("meta[property='og:title']").attr("content") ||
      $("title").text()
  );
  var cover = normalizeCover(
    $("meta[property='og:image']").attr("content") ||
      $(".video-img img, .img-box img").attr("data-src") ||
      $(".video-img img, .img-box img").attr("src") ||
      ""
  );
  var hls = extractHls(html);
  return {
    id: link,
    type: "url",
    title: title || link,
    coverUrl: cover,
    posterPath: cover,
    backdropPath: cover,
    mediaType: "movie",
    link: link,
    videoUrl: hls || "",
    customHeaders: headers(link)
  };
}
async function loadResource(params) {
  applyParams(params);
  var link = t(params.link || params.id || "");
  if (!link) return [];
  var html = await getHtml(link);
  var hls = extractHls(html);
  if (!hls) return [];
  return [
    {
      name: "Jable",
      description: "HLS",
      url: hls,
      playerType: "app",
      customHeaders: headers(link)
    }
  ];
}
