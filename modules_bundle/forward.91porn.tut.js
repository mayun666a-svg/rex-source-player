/**
 * 91Porn 网页版 ForwardWidget
 * 分类 / 搜索 / 详情直链 mp4（strencode2）
 * v1.1.0 修复片名 + 播放缓存加速
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.91porn.tut",
  title: "AV&国产 - 91Porn",
  version: "1.1.0",
  requiredVersion: "0.0.1",
  description: "91Porn 分类/搜索/直链 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://91porn.com",
  detailCacheDuration: 600,
  modules: [
    {
      id: "hot",
      title: "当前最热",
      functionName: "loadHot",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "ori",
      title: "91原创",
      functionName: "loadOri",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "top",
      title: "本月最热",
      functionName: "loadTop",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "topLast",
      title: "上月最热",
      functionName: "loadTopLast",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "rf",
      title: "最近加精",
      functionName: "loadRf",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "long",
      title: "10分钟以上",
      functionName: "loadLong",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "longer",
      title: "20分钟以上",
      functionName: "loadLonger",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "tf",
      title: "本月收藏",
      functionName: "loadTf",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "mf",
      title: "收藏最多",
      functionName: "loadMf",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "hd",
      title: "高清",
      functionName: "loadHd",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "all",
      title: "全部视频",
      functionName: "loadAll",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadResource",
      title: "播放资源",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 120,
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

var BASE = "https://91porn.com";
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var _cache = {};
var _titleMap = {};
var _playMap = {};
var CACHE_TTL = 180000;
var PLAY_TTL = 600000;
var _entered = false;

function t(v) {
  return String(v == null ? "" : v).trim();
}

function hdrs(ref) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh-Hans;q=0.9,zh;q=0.8,en;q=0.7",
    Referer: ref || BASE + "/index.php",
    Cookie: "language=cn_CN; level=7"
  };
}

function playHeaders() {
  return {
    "User-Agent": UA,
    Referer: BASE + "/",
    Origin: BASE
  };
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

function decodeEntities(s) {
  s = String(s == null ? "" : s);
  if (!s) return "";
  // 多轮解实体（页面常见 &amp;#39;）
  for (var i = 0; i < 3; i++) {
    var prev = s;
    s = s
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#39;/g, "'")
      .replace(/&#x27;/gi, "'")
      .replace(/&#(\d+);/g, function (_, n) {
        return String.fromCharCode(parseInt(n, 10));
      })
      .replace(/&#x([0-9a-fA-F]+);/gi, function (_, n) {
        return String.fromCharCode(parseInt(n, 16));
      });
    if (s === prev) break;
  }
  return s.replace(/\s+/g, " ").trim();
}

function stripTags(s) {
  return decodeEntities(String(s || "").replace(/<[^>]+>/g, " "));
}

function cleanTitle(s, vid) {
  s = stripTags(s);
  if (!s) return "";
  s = s
    .replace(/^(91\s*porn(\.com)?)\s*[-|–—_]\s*/i, "")
    .replace(/\s*[-|–—_]\s*(91\s*porn(\.com)?)\s*$/i, "")
    .replace(/\s+\d{1,3}:\d{2}(?::\d{2})?\s*$/, "")
    .trim();
  if (!s) return "";
  if (vid && s.toLowerCase() === String(vid).toLowerCase()) return "";
  if (/^视频\s*[a-z0-9]+$/i.test(s)) return "";
  if (/^[\d\W_]+$/.test(s)) return "";
  if (s.length < 2) return "";
  return s;
}

function rememberTitle(vid, title) {
  title = cleanTitle(title, vid);
  if (vid && title) _titleMap[vid] = title;
  return title;
}

function knownTitle(vid) {
  return _titleMap[vid] || "";
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  item.pic = pic;
  return item;
}

async function enterSite() {
  if (_entered) return;
  try {
    await Widget.http.get(BASE + "/index.php", { headers: hdrs() });
  } catch (e) {}
  _entered = true;
}

async function fetchHtml(url) {
  var hit = cacheGet("html:" + url);
  if (hit) return hit;
  await enterSite();
  var res = await Widget.http.get(url, { headers: hdrs(BASE + "/") });
  var body = res && (res.data != null ? res.data : res);
  var html = typeof body === "string" ? body : body ? String(body) : "";
  if (html && html.length > 400) cacheSet("html:" + url, html);
  return html;
}

function makeLink(vid, title, pic) {
  return (
    "p91:" +
    vid +
    "||" +
    encodeURIComponent(title || "") +
    "||" +
    encodeURIComponent(pic || "")
  );
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(
      link.coverUrl || link.posterPath || link.detailPoster || link.pic || ""
    );
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("p91:") === 0) link = link.slice(4);
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      listTitle = listTitle || decodeURIComponent(parts[1] || "");
      listPic = listPic || decodeURIComponent(parts[2] || "");
    } catch (e) {}
  }
  var m = String(link).match(/viewkey=([a-z0-9]+)/i);
  if (m) link = m[1];
  return { id: t(link), listTitle: listTitle, listPic: listPic };
}

function extractTitleFromBlock(b, vid) {
  var cands = [];
  // 主路径：video-title span（站点当前结构）
  var m1 = b.match(
    /class=["'][^"']*video-title[^"']*["'][^>]*>([\s\S]*?)<\/span>/i
  );
  if (m1) cands.push(m1[1]);
  // 备用
  var m2 = b.match(
    /class=["'][^"']*video-title[^"']*["'][^>]*>([\s\S]*?)<\/div>/i
  );
  if (m2) cands.push(m2[1]);
  var m3 = b.match(/title=["']([^"']{4,200})["']/i);
  if (m3) cands.push(m3[1]);
  var m4 = b.match(/alt=["']([^"']{4,200})["']/i);
  if (m4) cands.push(m4[1]);
  // 锚文本
  var m5 = b.match(
    /view_video\.php\?viewkey=[a-z0-9]+[^>]*>[\s\S]*?<span[^>]*class=["'][^"']*video-title[^"']*["'][^>]*>([\s\S]*?)<\/span>/i
  );
  if (m5) cands.push(m5[1]);

  for (var i = 0; i < cands.length; i++) {
    var title = cleanTitle(cands[i], vid);
    if (title) return title;
  }
  return knownTitle(vid) || "";
}

function parseList(html) {
  html = String(html || "");
  var out = [];
  var seen = {};

  // 方式 A：按卡片切分
  var parts = html.split(/(?=<div class="well well-sm)/i);
  if (parts.length < 3) {
    // 容错：有的镜像 class 略有不同
    parts = html.split(/(?=class=["'][^"']*well[^"']*well-sm)/i);
  }

  for (var i = 0; i < parts.length; i++) {
    var b = parts[i];
    if (b.indexOf("viewkey=") < 0) continue;
    var vk = b.match(/viewkey=([a-z0-9]+)/i);
    if (!vk) continue;
    var vid = vk[1];
    if (seen[vid]) continue;
    seen[vid] = 1;

    var thumb =
      (b.match(/src=["'](https?:\/\/[^"']+thumb[^"']+)["']/i) || [])[1] ||
      (b.match(
        /<img[^>]+src=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i
      ) || [])[1] ||
      "";

    var dur = t(
      (b.match(/class=["']duration["'][^>]*>([^<]+)/i) || [])[1] || ""
    );

    var title = extractTitleFromBlock(b, vid);
    if (title) rememberTitle(vid, title);
    if (!title) title = knownTitle(vid);
    // 仍无标题时用 viewkey 占位，详情页会纠正
    if (!title) title = "加载中…";

    var row = {
      id: "p91:" + vid,
      type: "url",
      title: title,
      name: title,
      description: dur || "",
      mediaType: "movie",
      link: makeLink(vid, title === "加载中…" ? "" : title, thumb)
    };
    out.push(fillCover(row, thumb));
    if (out.length >= 48) break;
  }

  // 方式 B：全局正则兜底（切分失败时）
  if (out.length < 5) {
    var re =
      /viewkey=([a-z0-9]+)[\s\S]{0,1200}?class=["'][^"']*video-title[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi;
    var mm;
    while ((mm = re.exec(html))) {
      var vid2 = mm[1];
      if (seen[vid2]) continue;
      seen[vid2] = 1;
      var title2 = cleanTitle(mm[2], vid2) || "加载中…";
      if (title2 !== "加载中…") rememberTitle(vid2, title2);
      var chunk = html.substring(Math.max(0, mm.index - 200), mm.index + 800);
      var thumb2 =
        (chunk.match(/src=["'](https?:\/\/[^"']+thumb[^"']+)["']/i) || [])[1] ||
        "";
      var row2 = {
        id: "p91:" + vid2,
        type: "url",
        title: title2,
        name: title2,
        description: "",
        mediaType: "movie",
        link: makeLink(vid2, title2 === "加载中…" ? "" : title2, thumb2)
      };
      out.push(fillCover(row2, thumb2));
      if (out.length >= 48) break;
    }
  }
  return out;
}

async function loadCategory(query, params) {
  params = params || {};
  var page = parseInt(params.page, 10) || 1;
  if (page < 1) page = 1;
  var url = BASE + "/v.php?" + query + "&page=" + page;
  var html = await fetchHtml(url);
  return parseList(html);
}

async function loadHot(params) {
  return loadCategory("category=hot&viewtype=basic", params);
}
async function loadOri(params) {
  return loadCategory("category=ori&viewtype=basic", params);
}
async function loadTop(params) {
  return loadCategory("category=top&viewtype=basic", params);
}
async function loadTopLast(params) {
  return loadCategory("category=top&m=-1&viewtype=basic", params);
}
async function loadRf(params) {
  return loadCategory("category=rf&viewtype=basic", params);
}
async function loadLong(params) {
  return loadCategory("category=long&viewtype=basic", params);
}
async function loadLonger(params) {
  return loadCategory("category=longer&viewtype=basic", params);
}
async function loadTf(params) {
  return loadCategory("category=tf&viewtype=basic", params);
}
async function loadMf(params) {
  return loadCategory("category=mf&viewtype=basic", params);
}
async function loadHd(params) {
  return loadCategory("category=hd&viewtype=basic", params);
}
async function loadAll(params) {
  return loadCategory("next=watch", params);
}

async function search(params) {
  params = params || {};
  var key = t(params.keyword || params.wd || params.q);
  if (!key) return [];
  var page = parseInt(params.page, 10) || 1;
  if (page < 1) page = 1;
  var url =
    BASE +
    "/search_result.php?search_id=" +
    encodeURIComponent(key) +
    "&page=" +
    page;
  var html = await fetchHtml(url);
  return parseList(html);
}

function extractMp4(html) {
  html = String(html || "");
  var m = html.match(/strencode2\("([^"]+)"\)/);
  if (m) {
    try {
      var dec = decodeURIComponent(m[1]);
      var src = dec.match(/src=['"]([^'"]+)['"]/i);
      if (src && /^https?:\/\//i.test(src[1])) return src[1].replace(/&amp;/g, "&");
      var src2 = dec.match(/(https?:\/\/[^\s"'<>]+\.mp4[^\s"'<>]*)/i);
      if (src2) return src2[1].replace(/&amp;/g, "&");
    } catch (e) {}
  }
  // 多条 mp4 时优先带 st= 签名的播放地址
  var all = html.match(/https?:\/\/[^"'\\\s<>]+\.mp4[^"'\\\s<>]*/gi) || [];
  for (var i = 0; i < all.length; i++) {
    var u = all[i].replace(/&amp;/g, "&");
    if (/[?&]st=/.test(u) || /mp43\//.test(u)) return u;
  }
  if (all.length) return all[0].replace(/&amp;/g, "&");
  var m3 = html.match(/<(?:video|source)[^>]+src=["']([^"']+)["']/i);
  if (m3 && /mp4|m3u8/i.test(m3[1])) return m3[1];
  return "";
}

function pickDetailTitle(html, vid) {
  var pats = [
    /id=["']videodetails["'][\s\S]{0,400}?<h4[^>]*>([\s\S]*?)<\/h4>/i,
    /id=["']viewvideo-title["'][^>]*>\s*([\s\S]*?)<\//i,
    /property=["']og:title["'][^>]*content=["']([^"']+)["']/i,
    /content=["']([^"']+)["'][^>]*property=["']og:title["']/i,
    /<title>([\s\S]*?)<\/title>/i,
    /class=["'][^"']*login_registerHeader[^"']*["'][^>]*>([\s\S]*?)<\/h4>/i,
    /<h4[^>]*>([\s\S]*?)<\/h4>/i
  ];
  for (var i = 0; i < pats.length; i++) {
    var m = html.match(pats[i]);
    if (!m) continue;
    var title = cleanTitle(m[1], vid);
    if (title) return title;
  }
  return "";
}

function pickDetailPic(html) {
  var m =
    html.match(/id=["']vid["'][^>]+poster=["']([^"']+)["']/i) ||
    html.match(/<video[^>]+poster=["']([^"']+)["']/i) ||
    html.match(/property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
    html.match(/poster=["'](https?:\/\/[^"']+)["']/i) ||
    html.match(/src=["'](https?:\/\/[^"']+thumb[^"']+)["']/i);
  return m ? t(m[1]) : "";
}

async function resolvePlay(vid) {
  vid = t(vid);
  if (!vid) return "";
  var hit = _playMap[vid];
  if (hit && Date.now() < hit.exp && hit.url) return hit.url;

  var html = await fetchHtml(
    BASE + "/view_video.php?viewkey=" + encodeURIComponent(vid)
  );
  var mp4 = extractMp4(html);
  if (mp4) {
    _playMap[vid] = { url: mp4, exp: Date.now() + PLAY_TTL };
  }
  // 顺带纠正标题
  var title = pickDetailTitle(html, vid);
  if (title) rememberTitle(vid, title);
  return mp4;
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id) return null;
  var vid = p.id;

  var html = await fetchHtml(
    BASE + "/view_video.php?viewkey=" + encodeURIComponent(vid)
  );

  var title =
    pickDetailTitle(html, vid) ||
    knownTitle(vid) ||
    cleanTitle(p.listTitle, vid) ||
    "";
  if (title) rememberTitle(vid, title);
  if (!title) title = "91视频";

  var pic = pickDetailPic(html) || p.listPic;
  var mp4 = extractMp4(html);
  if (mp4) {
    _playMap[vid] = { url: mp4, exp: Date.now() + PLAY_TTL };
  }

  var detail = {
    id: "p91:" + vid,
    type: "url",
    title: title,
    name: title,
    description: "",
    mediaType: "movie",
    link: makeLink(vid, title, pic),
    // 详情预填地址，减少再点一次解析
    videoUrl: mp4 || "",
    playerType: "app",
    customHeaders: playHeaders()
  };
  return fillCover(detail, pic);
}

async function loadResource(params) {
  params = params || {};
  var raw = t(
    params.link ||
      params.id ||
      (params.item && (params.item.link || params.item.id)) ||
      ""
  );
  var p = parseLink(raw);
  if (!p.id) return [];

  var mp4 = await resolvePlay(p.id);
  if (!mp4) return [];

  return [
    {
      name: "91Porn",
      description: "直链",
      url: mp4,
      playerType: "app",
      customHeaders: playHeaders()
    }
  ];
}
