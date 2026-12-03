/**
 * 韩剧巴士 ForwardWidget v1.1.0
 * 站点: https://www.hanju84.cc
 * 作者: 宝宝巴士 | t.me/nostremby
 * 分类各自独立模块
 */
WidgetMetadata = {
  id: "forward.hanju84.tut",
  title: "影视 - 韩剧巴士",
  version: "1.1.0",
  requiredVersion: "0.0.1",
  description: "韩剧 | t.me/nostremby",
  author: "宝宝巴士 | t.me/nostremby",
  site: "https://t.me/nostremby",
  logo: "https://www.hanju84.cc/favicon.ico",
  detailCacheDuration: 180,
  modules: [
    {
      id: "home",
      title: "首页推荐",
      functionName: "loadHome",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "hj",
      title: "韩剧",
      functionName: "loadHj",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "sub",
          title: "子类",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "全部", value: "" },
            { title: "韩国剧", value: "16" },
            { title: "国产剧", value: "12" },
            { title: "香港剧", value: "13" },
            { title: "日本剧", value: "15" },
            { title: "欧美剧", value: "17" },
            { title: "泰国剧", value: "19" }
          ]
        },
        {
          name: "by",
          title: "排序",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "默认", value: "" },
            { title: "最近更新", value: "time" },
            { title: "最多播放", value: "hits" },
            { title: "最好评", value: "score" }
          ]
        }
      ]
    },
    {
      id: "movie",
      title: "韩国电影",
      functionName: "loadMovie",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "sub",
          title: "类型",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "全部", value: "" },
            { title: "剧情片", value: "10" },
            { title: "喜剧片", value: "6" },
            { title: "动作片", value: "5" },
            { title: "爱情片", value: "7" },
            { title: "恐怖片", value: "9" },
            { title: "科幻片", value: "8" },
            { title: "纪录片", value: "22" },
            { title: "动画片", value: "33" }
          ]
        },
        {
          name: "by",
          title: "排序",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "默认", value: "" },
            { title: "最近更新", value: "time" },
            { title: "最多播放", value: "hits" },
            { title: "最好评", value: "score" }
          ]
        }
      ]
    },
    {
      id: "zy",
      title: "综艺",
      functionName: "loadZy",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "sub",
          title: "子类",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "全部", value: "" },
            { title: "日韩综艺", value: "25" },
            { title: "内地综艺", value: "23" },
            { title: "港台综艺", value: "24" },
            { title: "欧美综艺", value: "26" }
          ]
        }
      ]
    },
    {
      id: "dm",
      title: "动漫",
      functionName: "loadDm",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "sub",
          title: "子类",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "全部", value: "" },
            { title: "日韩动漫", value: "30" },
            { title: "国产动漫", value: "28" },
            { title: "欧美动漫", value: "31" }
          ]
        }
      ]
    },
    {
      id: "ll",
      title: "理论片",
      functionName: "loadLl",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "dj",
      title: "短剧",
      functionName: "loadDj",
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

var HOSTS = [
  "https://www.hanju84.cc",
  "https://hanju84.cc",
  "https://m.hanju84.cc"
];
var HOST = HOSTS[0];
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function t(v) {
  return String(v == null ? "" : v).trim();
}
function hdr(ref) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: ref || HOST + "/"
  };
}
function absUrl(u) {
  u = t(u);
  if (!u || u.indexOf("data:") === 0) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.charAt(0) === "/") return HOST + u;
  if (!/^https?:\/\//i.test(u)) return HOST + "/" + u;
  return u;
}
function clean(text) {
  if (!text) return "";
  text = String(text)
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  text = text.replace(/<[^>]+>/g, " ");
  return text.replace(/\s+/g, " ").trim();
}

async function getHtml(url) {
  var tryHosts = [HOST].concat(
    HOSTS.filter(function (h) {
      return h !== HOST;
    })
  );
  var lastErr = null;
  for (var i = 0; i < tryHosts.length; i++) {
    var h = tryHosts[i];
    var full = url;
    if (url.indexOf("http") !== 0) full = h + (url.charAt(0) === "/" ? url : "/" + url);
    else full = url.replace(/^https?:\/\/[^/]+/, h);
    try {
      var res = await Widget.http.get(full, { headers: hdr(h + "/") });
      var html = "";
      if (typeof res === "string") html = res;
      else if (res && typeof res.data === "string") html = res.data;
      else if (res && res.data != null) html = String(res.data);
      if (html && html.length > 400) {
        HOST = h;
        return html;
      }
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastErr) throw lastErr;
  return "";
}

function showUrl(tid, by, page) {
  var f = ["", "", "", "", "", "", "", "", "", "", "", ""];
  f[0] = String(tid || "");
  f[2] = by || "";
  f[8] = page && Number(page) > 1 ? String(page) : "";
  return HOST + "/show-" + f.join("-") + ".html";
}
function searchUrl(wd, page) {
  var f = ["", "", "", "", "", "", "", "", "", "", "", "", "", ""];
  f[0] = encodeURIComponent(wd);
  f[10] = page && Number(page) > 1 ? String(page) : "";
  return HOST + "/s-" + f.join("-") + ".html";
}

function pickCover(block) {
  var s = String(block || "");
  var m =
    /data-bg=["']([^"']+)["']/.exec(s) ||
    /data-original=["']([^"']+)["']/.exec(s) ||
    /data-src=["']([^"']+)["']/.exec(s) ||
    /<img[^>]+src=["']([^"']+)["']/.exec(s);
  if (!m) return "";
  return absUrl(m[1]);
}

function parseList(html) {
  var vods = [];
  var seen = {};
  html = String(html || "");
  var blocks =
    html.match(/<div[^>]*class="[^"]*cover_box[^"]*"[^>]*>[\s\S]{0,1000}?<\/h6>/gi) || [];
  for (var i = 0; i < blocks.length; i++) {
    var blk = blocks[i];
    var vm = /href="\/v-(\d+)\.html"/.exec(blk);
    if (!vm) continue;
    var vid = vm[1];
    if (seen[vid]) continue;
    var tm = /class="[^"]*title[^"]*"[^>]*>([\s\S]*?)<\/a>/.exec(blk);
    var name = clean(tm ? tm[1] : "");
    if (!name) continue;
    var pic = pickCover(blk);
    var rm = /class="[^"]*label[^"]*"[^>]*>([\s\S]*?)<\/span>/.exec(blk);
    seen[vid] = 1;
    vods.push({
      id: "hj://" + vid,
      type: "url",
      title: name,
      coverUrl: pic,
      posterPath: pic,
      description: clean(rm ? rm[1] : ""),
      mediaType: "tv",
      link: "hj://" + vid
    });
  }
  if (vods.length) return vods;
  var re = /<a[^>]*class="[^"]*title[^"]*"[^>]*href="\/v-(\d+)\.html"[^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(html))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    vods.push({
      id: "hj://" + m[1],
      type: "url",
      title: clean(m[2]),
      mediaType: "tv",
      link: "hj://" + m[1]
    });
  }
  return vods;
}

async function loadByTid(tid, params) {
  params = params || {};
  var page = Number(params.page) || 1;
  var real = t(params.sub) || String(tid);
  var by = t(params.by);
  return parseList(await getHtml(showUrl(real, by, page)));
}

async function loadHome() {
  return parseList(await getHtml(HOST + "/"));
}
async function loadHj(params) {
  return loadByTid("2", params);
}
async function loadMovie(params) {
  return loadByTid("1", params);
}
async function loadZy(params) {
  return loadByTid("3", params);
}
async function loadDm(params) {
  return loadByTid("4", params);
}
async function loadLl(params) {
  return loadByTid("20", params);
}
async function loadDj(params) {
  return loadByTid("27", params);
}

async function search(params) {
  params = params || {};
  var keyword = t(params.keyword);
  if (!keyword) return [];
  var page = Number(params.page) || 1;
  var html = await getHtml(searchUrl(keyword, page));
  return parseList(html);
}

function parseHj(link) {
  var raw = t(link).replace(/^hj:\/\//, "");
  var p = raw.split("|");
  return { id: t(p[0]).replace(/\D/g, ""), path: t(p[1] || "") };
}

function isVideo(url) {
  if (!url) return false;
  var u = url.toLowerCase().split("?")[0];
  return /\.(m3u8|mp4|flv|ts|mkv|avi)$/.test(u);
}

async function resolvePlay(pathOrUrl) {
  var pageUrl = absUrl(pathOrUrl);
  var html = await getHtml(pageUrl);
  var real = "";

  var im = /<iframe[^>]+src="([^"]+)"/i.exec(html);
  if (im) {
    var src = im[1].replace(/&amp;/g, "&");
    var q = /[?&]url=([^&"']+)/.exec(src);
    if (q) {
      try {
        real = decodeURIComponent(q[1]);
      } catch (e) {
        real = q[1];
      }
    } else if (isVideo(src)) real = src;
    else real = absUrl(src);
  }

  if (!real || real.indexOf("http") !== 0) {
    var pm = /var\s+player_\w+\s*=\s*(\{[\s\S]*?\})\s*[;<]/.exec(html);
    if (pm) {
      try {
        var data = JSON.parse(pm[1]);
        var u = data.url || "";
        var enc = Number(data.encrypt || 0);
        if (enc === 1) {
          try {
            u = decodeURIComponent(u);
          } catch (e) {}
        } else if (enc === 2) {
          try {
            u = decodeURIComponent(atob(u));
          } catch (e2) {
            try {
              u = atob(u);
            } catch (e3) {}
          }
        }
        if (u) real = u;
      } catch (e) {}
    }
  }

  if (!real) {
    var mm =
      /(https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*)/.exec(html) ||
      /(https?:\/\/[^\s"'<>]+\.(?:mp4|flv|ts))/.exec(html);
    if (mm) real = mm[1];
  }
  return absUrl(real);
}

async function loadDetail(link) {
  var p = parseHj(link);
  if (!p.id) return null;

  if (p.path) {
    var playUrl = await resolvePlay(p.path);
    return {
      id: "hj://" + p.id + "|" + p.path,
      type: "url",
      title: "播放",
      mediaType: "tv",
      link: "hj://" + p.id + "|" + p.path,
      videoUrl: playUrl,
      customHeaders: hdr(HOST + "/")
    };
  }

  var html = await getHtml(HOST + "/v-" + p.id + ".html");
  if (!html) return null;

  var name = "";
  var nm = /<h1[^>]*class="[^"]*title[^"]*"[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(html);
  if (nm) name = clean(nm[1]);
  if (!name) {
    var tm = /<title>([\s\S]*?)<\/title>/.exec(html);
    if (tm) name = clean(tm[1]).split("_")[0].split("-")[0].trim();
  }
  var pic = "";
  var pm =
    /<img[^>]+src="([^"]+)"[^>]*class="[^"]*cover[^"]*"/.exec(html) ||
    /<img[^>]*class="[^"]*cover[^"]*"[^>]+src="([^"]+)"/.exec(html);
  if (pm) pic = absUrl(pm[1]);
  var remarks = "";
  var rm = /class="[^"]*label[^"]*"[^>]*>([\s\S]*?)<\/span>/.exec(html);
  if (rm) remarks = clean(rm[1]);
  var content = "";
  var cm = /class="[^"]*item[^"]*"[^>]*>\s*剧情\s*[：:]\s*<\/span>([\s\S]*?)<\/p>/.exec(html);
  if (cm) content = clean(cm[1]);

  var sources = [];
  var sm = /<ul[^>]*class="[^"]*play_from[^"]*"[^>]*>([\s\S]*?)<\/ul>/.exec(html);
  if (sm) {
    var lis = sm[1].match(/<li[^>]*>[\s\S]*?<\/li>/gi) || [];
    for (var i = 0; i < lis.length; i++) {
      sources.push(
        clean(
          lis[i].replace(/<span[^>]*class="[^"]*badge[^"]*"[^>]*>[\s\S]*?<\/span>/gi, "")
        ) || "线路"
      );
    }
  }

  var childItems = [];
  var blocks = html.match(/<ul[^>]*class="[^"]*play_list[^"]*"[^>]*>([\s\S]*?)<\/ul>/gi) || [];
  for (var bi = 0; bi < blocks.length; bi++) {
    var blk = blocks[bi];
    var eps = [];
    var er = /href="(\/p-[\d\-]+\.html)"[^>]*>([^<]*)<\/a>/gi;
    var em;
    while ((em = er.exec(blk))) {
      eps.push({ href: em[1], txt: clean(em[2]) || "播放" });
    }
    var srcName = sources[bi] || "线路" + (bi + 1);
    for (var ei = 0; ei < eps.length; ei++) {
      childItems.push({
        id: "hj://" + p.id + "|" + eps[ei].href,
        type: "url",
        title: sources.length > 1 ? srcName + " · " + eps[ei].txt : eps[ei].txt,
        mediaType: "tv",
        link: "hj://" + p.id + "|" + eps[ei].href
      });
    }
  }
  if (!childItems.length) {
    childItems.push({
      id: "hj://" + p.id + "|/p-" + p.id + "-1-1.html",
      type: "url",
      title: "正片",
      mediaType: "tv",
      link: "hj://" + p.id + "|/p-" + p.id + "-1-1.html"
    });
  }

  var videoUrl = "";
  try {
    var fp = childItems[0].link.replace(/^hj:\/\/\d+\|/, "");
    videoUrl = await resolvePlay(fp);
  } catch (e) {}

  return {
    id: "hj://" + p.id,
    type: "url",
    title: name || p.id,
    coverUrl: pic,
    posterPath: pic,
    backdropPath: pic, posterUrl: pic, image: pic, pic: pic, cover: pic,
    description: [remarks, content].filter(Boolean).join("\n"),
    mediaType: "tv",
    link: "hj://" + p.id,
    videoUrl: videoUrl,
    customHeaders: hdr(HOST + "/"),
    episodeItems: childItems,
    childItems: childItems
  };
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['hj'];
  var __domains = ['hanju'];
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
  var raw = t(params.link || params.id || params.url || "");
  if (!raw && params.item) raw = t(params.item.link || params.item.id || "");
  var p = parseHj(raw);
  if (!p.id) return [];
  var path = p.path;
  if (!path) {
    var html = await getHtml(HOST + "/v-" + p.id + ".html");
    var m = /href="(\/p-[\d\-]+\.html)"/.exec(html || "");
    path = m ? m[1] : "/p-" + p.id + "-1-1.html";
  }
  var playUrl = await resolvePlay(path);
  if (!playUrl) return [];
  return [
    {
      name: "播放",
      description: isVideo(playUrl) ? "直链" : "解析",
      url: playUrl,
      playerType: "app",
      customHeaders: hdr(HOST + "/")
    }
  ];
}
