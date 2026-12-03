/**
 * FlickReels ForwardWidget
 * 站点: https://www.flickreels.net
 * API: https://apiweb.flickreels.net  (MD5 sign + Web-System)
 * 作者: 宝宝巴士 | t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.flickreels.tut",
  title: "短剧 - FlickReels",
  version: "1.0.7",
  requiredVersion: "0.0.1",
  description: "分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://www.flickreels.net",
  logo: "https://fwd.uou.qzz.io/icon.png",
  detailCacheDuration: 180,
  globalParams: [
    {
      name: "languageId",
      title: "语言",
      type: "enumeration",
      value: "4",
      enumOptions: [
        { title: "繁体中文", value: "4" },
        { title: "English", value: "1" },
        { title: "日本語", value: "2" },
        { title: "한국어", value: "3" },
        { title: "Español", value: "5" },
        { title: "Indonesia", value: "6" },
        { title: "ไทย", value: "7" },
        { title: "Deutsch", value: "8" },
        { title: "Português", value: "10" }
      ]
    }
  ],
  modules: [
    {
      id: "home",
      title: "首页推荐",
      functionName: "loadHome",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "rank",
      title: "热播榜",
      functionName: "loadRank",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "all",
      title: "全部短剧",
      functionName: "loadAll",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "urban",
      title: "都市",
      functionName: "loadUrban",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "romance",
      title: "Romance",
      functionName: "loadRomance",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "ceo",
      title: "霸总",
      functionName: "loadCeo",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "rebirth",
      title: "重生",
      functionName: "loadRebirth",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "werewolf",
      title: "狼人",
      functionName: "loadWerewolf",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "ancient",
      title: "古装",
      functionName: "loadAncient",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "system",
      title: "系统",
      functionName: "loadSystem",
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

var SITE = "https://www.flickreels.net";
var API = "https://apiweb.flickreels.net";
var SIGN_SALT = "nW8GqjbdSYRI";
var DEFAULT_LANG = "4"; // 繁体中文
function getLang(params) {
  params = params || {};
  var v = params.languageId || params.language_id || DEFAULT_LANG;
  return String(v || DEFAULT_LANG);
}

/** 分集播放地址缓存 / 章节列表缓存 */
var FR_PLAY_CACHE = {};
var FR_CHAPTER_CACHE = {};
var FR_WARM_MAX = 25;

function frPlayKey(playletId, chapterId) {
  return String(playletId || "") + "::" + String(chapterId || "");
}

function frCacheGetPlay(playletId, chapterId) {
  var k = frPlayKey(playletId, chapterId);
  var hit = FR_PLAY_CACHE[k];
  if (!hit) return "";
  // 30 分钟内有效
  if (Date.now() - (hit.ts || 0) > 30 * 60 * 1000) {
    delete FR_PLAY_CACHE[k];
    return "";
  }
  return hit.url || "";
}

function frCacheSetPlay(playletId, chapterId, url) {
  if (!playletId || !chapterId || !url) return;
  FR_PLAY_CACHE[frPlayKey(playletId, chapterId)] = { url: url, ts: Date.now() };
}

async function frGetChapters(playletId, params) {
  playletId = t(playletId);
  if (!playletId) return {};
  if (FR_CHAPTER_CACHE[playletId] && FR_CHAPTER_CACHE[playletId].list) {
    return FR_CHAPTER_CACHE[playletId];
  }
  var info = await fetchChapterList(playletId, params);
  if (info && (info.list || info.title)) FR_CHAPTER_CACHE[playletId] = info;
  return info || {};
}

/** 预热：从 startIndex 起最多 warm 集（后台不阻塞） */
function frWarmEpisodes(playletId, chapters, startIndex, params) {
  playletId = t(playletId);
  chapters = chapters || [];
  startIndex = Math.max(0, startIndex | 0);
  var warmed = 0;
  for (var i = startIndex; i < chapters.length && warmed < FR_WARM_MAX; i++) {
    var ch = chapters[i] || {};
    if (Number(ch.is_lock) === 1) continue;
    var cid = t(ch.chapter_id);
    if (!cid) continue;
    if (frCacheGetPlay(playletId, cid)) {
      warmed++;
      continue;
    }
    warmed++;
    (function (chapterId) {
      resolvePlay(playletId, chapterId, params)
        .then(function (url) {
          if (url) frCacheSetPlay(playletId, chapterId, url);
        })
        .catch(function () {});
    })(cid);
  }
}

/** 同步预热：详情打开时先把前 N 集写入缓存，片内切集才不卡 */
async function frPrefetchEpisodes(playletId, chapters, count, params) {
  playletId = t(playletId);
  chapters = chapters || [];
  count = count || 12;
  var n = 0;
  for (var i = 0; i < chapters.length && n < count; i++) {
    var ch = chapters[i] || {};
    if (Number(ch.is_lock) === 1) continue;
    var cid = t(ch.chapter_id);
    if (!cid) continue;
    n++;
    if (frCacheGetPlay(playletId, cid)) continue;
    try {
      await resolvePlay(playletId, cid, params);
    } catch (e) {}
  }
}

var UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  item.coverUrl = pic;
  item.posterPath = pic;
  item.backdropPath = pic;
  item.detailPoster = pic;
  item.pic = pic;
  item.cover = pic;
  return item;
}

/* ========== MD5 ========== */

function md5(string) {
  function md5_RotateLeft(lValue, iShiftBits) {
    return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits));
  }
  function md5_AddUnsigned(lX, lY) {
    var lX4, lY4, lX8, lY8, lResult;
    lX8 = lX & 0x80000000;
    lY8 = lY & 0x80000000;
    lX4 = lX & 0x40000000;
    lY4 = lY & 0x40000000;
    lResult = (lX & 0x3fffffff) + (lY & 0x3fffffff);
    if (lX4 & lY4) return lResult ^ 0x80000000 ^ lX8 ^ lY8;
    if (lX4 | lY4) {
      if (lResult & 0x40000000) return lResult ^ 0xc0000000 ^ lX8 ^ lY8;
      else return lResult ^ 0x40000000 ^ lX8 ^ lY8;
    } else return lResult ^ lX8 ^ lY8;
  }
  function md5_F(x, y, z) { return (x & y) | (~x & z); }
  function md5_G(x, y, z) { return (x & z) | (y & ~z); }
  function md5_H(x, y, z) { return x ^ y ^ z; }
  function md5_I(x, y, z) { return y ^ (x | ~z); }
  function md5_FF(a, b, c, d, x, s, ac) {
    a = md5_AddUnsigned(a, md5_AddUnsigned(md5_AddUnsigned(md5_F(b, c, d), x), ac));
    return md5_AddUnsigned(md5_RotateLeft(a, s), b);
  }
  function md5_GG(a, b, c, d, x, s, ac) {
    a = md5_AddUnsigned(a, md5_AddUnsigned(md5_AddUnsigned(md5_G(b, c, d), x), ac));
    return md5_AddUnsigned(md5_RotateLeft(a, s), b);
  }
  function md5_HH(a, b, c, d, x, s, ac) {
    a = md5_AddUnsigned(a, md5_AddUnsigned(md5_AddUnsigned(md5_H(b, c, d), x), ac));
    return md5_AddUnsigned(md5_RotateLeft(a, s), b);
  }
  function md5_II(a, b, c, d, x, s, ac) {
    a = md5_AddUnsigned(a, md5_AddUnsigned(md5_AddUnsigned(md5_I(b, c, d), x), ac));
    return md5_AddUnsigned(md5_RotateLeft(a, s), b);
  }
  function md5_ConvertToWordArray(string) {
    var lWordCount;
    var lMessageLength = string.length;
    var lNumberOfWords_temp1 = lMessageLength + 8;
    var lNumberOfWords_temp2 = (lNumberOfWords_temp1 - (lNumberOfWords_temp1 % 64)) / 64;
    var lNumberOfWords = (lNumberOfWords_temp2 + 1) * 16;
    var lWordArray = Array(lNumberOfWords - 1);
    var lBytePosition = 0;
    var lByteCount = 0;
    while (lByteCount < lMessageLength) {
      lWordCount = (lByteCount - (lByteCount % 4)) / 4;
      lBytePosition = (lByteCount % 4) * 8;
      lWordArray[lWordCount] = lWordArray[lWordCount] | (string.charCodeAt(lByteCount) << lBytePosition);
      lByteCount++;
    }
    lWordCount = (lByteCount - (lByteCount % 4)) / 4;
    lBytePosition = (lByteCount % 4) * 8;
    lWordArray[lWordCount] = lWordArray[lWordCount] | (0x80 << lBytePosition);
    lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
    lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
    return lWordArray;
  }
  function md5_WordToHex(lValue) {
    var WordToHexValue = "", WordToHexValue_temp = "", lByte, lCount;
    for (lCount = 0; lCount <= 3; lCount++) {
      lByte = (lValue >>> (lCount * 8)) & 255;
      WordToHexValue_temp = "0" + lByte.toString(16);
      WordToHexValue = WordToHexValue + WordToHexValue_temp.substr(WordToHexValue_temp.length - 2, 2);
    }
    return WordToHexValue;
  }
  function md5_Utf8Encode(string) {
    string = string.replace(/\r\n/g, "\n");
    var utftext = "";
    for (var n = 0; n < string.length; n++) {
      var c = string.charCodeAt(n);
      if (c < 128) utftext += String.fromCharCode(c);
      else if (c > 127 && c < 2048) {
        utftext += String.fromCharCode((c >> 6) | 192);
        utftext += String.fromCharCode((c & 63) | 128);
      } else {
        utftext += String.fromCharCode((c >> 12) | 224);
        utftext += String.fromCharCode(((c >> 6) & 63) | 128);
        utftext += String.fromCharCode((c & 63) | 128);
      }
    }
    return utftext;
  }
  var x = [];
  var k, AA, BB, CC, DD, a, b, c, d;
  var S11 = 7, S12 = 12, S13 = 17, S14 = 22;
  var S21 = 5, S22 = 9, S23 = 14, S24 = 20;
  var S31 = 4, S32 = 11, S33 = 16, S34 = 23;
  var S41 = 6, S42 = 10, S43 = 15, S44 = 21;
  string = md5_Utf8Encode(string);
  x = md5_ConvertToWordArray(string);
  a = 0x67452301; b = 0xefcdab89; c = 0x98badcfe; d = 0x10325476;
  for (k = 0; k < x.length; k += 16) {
    AA = a; BB = b; CC = c; DD = d;
    a = md5_FF(a, b, c, d, x[k + 0], S11, 0xd76aa478);
    d = md5_FF(d, a, b, c, x[k + 1], S12, 0xe8c7b756);
    c = md5_FF(c, d, a, b, x[k + 2], S13, 0x242070db);
    b = md5_FF(b, c, d, a, x[k + 3], S14, 0xc1bdceee);
    a = md5_FF(a, b, c, d, x[k + 4], S11, 0xf57c0faf);
    d = md5_FF(d, a, b, c, x[k + 5], S12, 0x4787c62a);
    c = md5_FF(c, d, a, b, x[k + 6], S13, 0xa8304613);
    b = md5_FF(b, c, d, a, x[k + 7], S14, 0xfd469501);
    a = md5_FF(a, b, c, d, x[k + 8], S11, 0x698098d8);
    d = md5_FF(d, a, b, c, x[k + 9], S12, 0x8b44f7af);
    c = md5_FF(c, d, a, b, x[k + 10], S13, 0xffff5bb1);
    b = md5_FF(b, c, d, a, x[k + 11], S14, 0x895cd7be);
    a = md5_FF(a, b, c, d, x[k + 12], S11, 0x6b901122);
    d = md5_FF(d, a, b, c, x[k + 13], S12, 0xfd987193);
    c = md5_FF(c, d, a, b, x[k + 14], S13, 0xa679438e);
    b = md5_FF(b, c, d, a, x[k + 15], S14, 0x49b40821);
    a = md5_GG(a, b, c, d, x[k + 1], S21, 0xf61e2562);
    d = md5_GG(d, a, b, c, x[k + 6], S22, 0xc040b340);
    c = md5_GG(c, d, a, b, x[k + 11], S23, 0x265e5a51);
    b = md5_GG(b, c, d, a, x[k + 0], S24, 0xe9b6c7aa);
    a = md5_GG(a, b, c, d, x[k + 5], S21, 0xd62f105d);
    d = md5_GG(d, a, b, c, x[k + 10], S22, 0x2441453);
    c = md5_GG(c, d, a, b, x[k + 15], S23, 0xd8a1e681);
    b = md5_GG(b, c, d, a, x[k + 4], S24, 0xe7d3fbc8);
    a = md5_GG(a, b, c, d, x[k + 9], S21, 0x21e1cde6);
    d = md5_GG(d, a, b, c, x[k + 14], S22, 0xc33707d6);
    c = md5_GG(c, d, a, b, x[k + 3], S23, 0xf4d50d87);
    b = md5_GG(b, c, d, a, x[k + 8], S24, 0x455a14ed);
    a = md5_GG(a, b, c, d, x[k + 13], S21, 0xa9e3e905);
    d = md5_GG(d, a, b, c, x[k + 2], S22, 0xfcefa3f8);
    c = md5_GG(c, d, a, b, x[k + 7], S23, 0x676f02d9);
    b = md5_GG(b, c, d, a, x[k + 12], S24, 0x8d2a4c8a);
    a = md5_HH(a, b, c, d, x[k + 5], S31, 0xfffa3942);
    d = md5_HH(d, a, b, c, x[k + 8], S32, 0x8771f681);
    c = md5_HH(c, d, a, b, x[k + 11], S33, 0x6d9d6122);
    b = md5_HH(b, c, d, a, x[k + 14], S34, 0xfde5380c);
    a = md5_HH(a, b, c, d, x[k + 1], S31, 0xa4beea44);
    d = md5_HH(d, a, b, c, x[k + 4], S32, 0x4bdecfa9);
    c = md5_HH(c, d, a, b, x[k + 7], S33, 0xf6bb4b60);
    b = md5_HH(b, c, d, a, x[k + 10], S34, 0xbebfbc70);
    a = md5_HH(a, b, c, d, x[k + 13], S31, 0x289b7ec6);
    d = md5_HH(d, a, b, c, x[k + 0], S32, 0xeaa127fa);
    c = md5_HH(c, d, a, b, x[k + 3], S33, 0xd4ef3085);
    b = md5_HH(b, c, d, a, x[k + 6], S34, 0x4881d05);
    a = md5_HH(a, b, c, d, x[k + 9], S31, 0xd9d4d039);
    d = md5_HH(d, a, b, c, x[k + 12], S32, 0xe6db99e5);
    c = md5_HH(c, d, a, b, x[k + 15], S33, 0x1fa27cf8);
    b = md5_HH(b, c, d, a, x[k + 2], S34, 0xc4ac5665);
    a = md5_II(a, b, c, d, x[k + 0], S41, 0xf4292244);
    d = md5_II(d, a, b, c, x[k + 7], S42, 0x432aff97);
    c = md5_II(c, d, a, b, x[k + 14], S43, 0xab9423a7);
    b = md5_II(b, c, d, a, x[k + 5], S44, 0xfc93a039);
    a = md5_II(a, b, c, d, x[k + 12], S41, 0x655b59c3);
    d = md5_II(d, a, b, c, x[k + 3], S42, 0x8f0ccc92);
    c = md5_II(c, d, a, b, x[k + 10], S43, 0xffeff47d);
    b = md5_II(b, c, d, a, x[k + 1], S44, 0x85845dd1);
    a = md5_II(a, b, c, d, x[k + 8], S41, 0x6fa87e4f);
    d = md5_II(d, a, b, c, x[k + 15], S42, 0xfe2ce6e0);
    c = md5_II(c, d, a, b, x[k + 6], S43, 0xa3014314);
    b = md5_II(b, c, d, a, x[k + 13], S44, 0x4e0811a1);
    a = md5_II(a, b, c, d, x[k + 4], S41, 0xf7537e82);
    d = md5_II(d, a, b, c, x[k + 11], S42, 0xbd3af235);
    c = md5_II(c, d, a, b, x[k + 2], S43, 0x2ad7d2bb);
    b = md5_II(b, c, d, a, x[k + 9], S44, 0xeb86d391);
    a = md5_AddUnsigned(a, AA);
    b = md5_AddUnsigned(b, BB);
    c = md5_AddUnsigned(c, CC);
    d = md5_AddUnsigned(d, DD);
  }
  return (md5_WordToHex(a) + md5_WordToHex(b) + md5_WordToHex(c) + md5_WordToHex(d)).toLowerCase();
}

function uuid() {
  var s = "";
  var hex = "0123456789abcdef";
  for (var i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) s += "-";
    else if (i === 14) s += "4";
    else if (i === 19) s += hex.charAt((Math.random() * 4) | 8);
    else s += hex.charAt((Math.random() * 16) | 0);
  }
  return s;
}

function makeSign(data) {
  var keys = Object.keys(data || {}).filter(function (k) {
    return data[k] !== undefined && data[k] !== null && data[k] !== "";
  });
  keys.sort();
  var parts = [];
  for (var i = 0; i < keys.length; i++) {
    parts.push(keys[i] + "=" + String(data[keys[i]]));
  }
  var raw = parts.join("&") + "&signSalt=" + SIGN_SALT;
  return md5(raw).toLowerCase();
}

async function apiPost(path, data, params) {
  data = data || {};
  // 统一成字符串，保证签名与 JSON 一致
  var payload = {};
  Object.keys(data).forEach(function (k) {
    if (data[k] === undefined || data[k] === null || data[k] === "") return;
    payload[k] = String(data[k]);
  });
  if (!payload.language_id) payload.language_id = getLang(params);
  var sig = makeSign(payload);
  var headers = {
    "User-Agent": UA,
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
    Referer: SITE + "/",
    Origin: SITE,
    sign: sig,
    "Web-System": "pc"
  };
  var url = API + path;
  var res = null;

  // Forward: post(url, body, options) —— 第二参必须是业务 body
  if (Widget.http.post) {
    try {
      res = await Widget.http.post(url, payload, { headers: headers });
    } catch (e1) {
      res = null;
    }
  }
  if (!res && Widget.http.request) {
    try {
      res = await Widget.http.request({
        url: url,
        method: "POST",
        headers: headers,
        data: payload
      });
    } catch (e2) {
      res = null;
    }
  }
  if (!res && Widget.http.request) {
    try {
      res = await Widget.http.request({
        url: url,
        method: "POST",
        headers: headers,
        body: JSON.stringify(payload)
      });
    } catch (e3) {
      res = null;
    }
  }
  if (!res) {
    throw new Error("API 请求失败: " + path);
  }
  var body = res && (res.data != null ? res.data : res);
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      body = {};
    }
  }
  // 少数环境会把整段再包一层
  if (body && body.data && body.data.status_code != null && body.status_code == null) {
    body = body.data;
  }
  return body || {};
}

function mapPlaylet(it) {
  if (!it) return null;
  var id = t(it.playlet_id != null ? it.playlet_id : it.id);
  var title = t(it.title || it.name);
  if (!id || !title) return null;
  var pic = t(it.cover || it.rank_url || it.chapter_cover || "");
  var num = it.upload_num || it.episode_count || "";
  var remark = num ? "更新至" + num + "集" : t(it.hot_num || "");
  var link =
    "fr:" +
    id +
    "||" +
    encodeURIComponent(title) +
    "||" +
    encodeURIComponent(pic);
  var row = {
    id: "fr:" + id,
    type: "url",
    title: title,
    name: title,
    description: remark,
    mediaType: "tv",
    link: link
  };
  return fillCover(row, pic);
}

function mapList(arr) {
  var out = [];
  arr = arr || [];
  for (var i = 0; i < arr.length; i++) {
    var row = mapPlaylet(arr[i]);
    if (row) out.push(row);
  }
  return out;
}

async function loadHome(params) {
  var page = parseInt(params && params.page, 10) || 1;
  if (page > 1) return loadAll(params);
  var data = await apiPost(
    "/web/index/getIndexPlayletList",
    { page: 1, page_size: 20 },
    params
  );
  var cols = data.data || [];
  var list = [];
  var seen = {};
  for (var i = 0; i < cols.length; i++) {
    var col = cols[i] || {};
    var items = col.list || col.playlet_list || [];
    for (var j = 0; j < items.length; j++) {
      var row = mapPlaylet(items[j]);
      if (row && !seen[row.id]) {
        seen[row.id] = 1;
        list.push(row);
      }
    }
  }
  return list;
}

async function loadRank(params) {
  var page = parseInt(params && params.page, 10) || 1;
  if (page > 1) return [];
  var data = await apiPost("/web/user_search/searchRankList", {}, params);
  return mapList(data.data || []);
}

async function loadByTag(tagId, page, params) {
  page = parseInt(page, 10) || 1;
  var body = {
    page: page,
    page_size: 24,
    tag_id: tagId
  };
  var data = await apiPost(
    "/web/playlet_category/getPlayletList",
    body,
    params
  );
  var inner = data.data || {};
  var list = Array.isArray(inner) ? inner : inner.data || [];
  return mapList(list);
}

async function loadAll(params) {
  return loadByTag(0, params && params.page, params);
}
async function loadUrban(params) {
  return loadByTag(1460, params && params.page, params);
}
async function loadRomance(params) {
  return loadByTag(1500, params && params.page, params);
}
async function loadCeo(params) {
  return loadByTag(1579, params && params.page, params);
}
async function loadRebirth(params) {
  return loadByTag(1830, params && params.page, params);
}
async function loadWerewolf(params) {
  return loadByTag(1595, params && params.page, params);
}
async function loadAncient(params) {
  return loadByTag(1468, params && params.page, params);
}
async function loadSystem(params) {
  return loadByTag(2872, params && params.page, params);
}

async function search(params) {
  params = params || {};
  var key = t(params.keyword || params.wd || params.q);
  if (!key) return [];
  var page = parseInt(params.page, 10) || 1;
  var data = await apiPost(
    "/web/user_search/search",
    { keyword: key, page: page, page_size: 24 },
    params
  );
  var inner = data.data;
  var list = Array.isArray(inner) ? inner : (inner && inner.data) || [];
  return mapList(list);
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(link.coverUrl || link.posterPath || link.pic || "");
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("frplay:") === 0) {
    var body = link.slice(7);
    var emb = "";
    if (body.indexOf("||") >= 0) {
      var pp = body.split("||");
      body = pp[0];
      try {
        emb = decodeURIComponent(pp.slice(1).join("||"));
      } catch (e) {
        emb = pp.slice(1).join("||");
      }
    }
    try {
      body = decodeURIComponent(body);
    } catch (e) {}
    var segs = body.split("|");
    return {
      kind: "play",
      playletId: t(segs[0]),
      chapterId: t(segs[1]),
      listTitle: listTitle || emb
    };
  }
  if (link.indexOf("fr:") === 0) link = link.slice(3);
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    if (parts.length >= 2 && !listTitle) {
      try {
        listTitle = decodeURIComponent(parts[1]);
      } catch (e) {
        listTitle = parts[1];
      }
    }
    if (parts.length >= 3 && !listPic) {
      try {
        listPic = decodeURIComponent(parts[2]);
      } catch (e) {
        listPic = parts[2];
      }
    }
  }
  return {
    kind: "detail",
    playletId: link,
    listTitle: listTitle,
    listPic: listPic
  };
}

async function resolvePlay(playletId, chapterId, params) {
  playletId = t(playletId);
  chapterId = t(chapterId);
  if (!playletId || !chapterId) return "";
  var cached = frCacheGetPlay(playletId, chapterId);
  if (cached) return cached;
  var data = await apiPost(
    "/web/playlet/play",
    {
      playlet_id: playletId,
      chapter_id: chapterId,
      guid: uuid(),
      os: "pc",
      language_id: getLang(params)
    },
    params
  );
  if (Number(data.status_code) !== 1 || !data.data) {
    console.log("[fr] play fail", data && data.status_code, data && data.message);
    return "";
  }
  var url = t(data.data.hls_url || data.data.play_url || data.data.url || "");
  if (url) frCacheSetPlay(playletId, chapterId, url);
  return url;
}

async function fetchChapterList(playletId, params) {
  var data = await apiPost(
    "/web/playlet/chapterList",
    { playlet_id: playletId },
    params
  );
  return data.data || {};
}

/** 按集号/集名从章节列表取 chapter_id */
function pickChapterId(info, wantEp, wantName) {
  var chapters = (info && info.list) || [];
  wantEp = parseInt(wantEp, 10) || 0;
  wantName = t(wantName);
  if (wantEp > 0) {
    for (var i = 0; i < chapters.length; i++) {
      var ch = chapters[i] || {};
      var num = parseInt(ch.chapter_num, 10) || i + 1;
      if (num === wantEp && Number(ch.is_lock) !== 1) return t(ch.chapter_id);
    }
    // 按顺序：第 N 个未锁章
    var unlocked = chapters.filter(function (c) { return Number(c.is_lock) !== 1; });
    if (wantEp <= unlocked.length) {
      var u = unlocked[wantEp - 1];
      if (u) return t(u.chapter_id);
    }
  }
  if (wantName) {
    var m = wantName.match(/(\d+)/);
    if (m) {
      var n = parseInt(m[1], 10);
      for (var j = 0; j < chapters.length; j++) {
        var cj = chapters[j] || {};
        var nj = parseInt(cj.chapter_num, 10) || j + 1;
        if (nj === n && Number(cj.is_lock) !== 1) return t(cj.chapter_id);
      }
    }
  }
  return "";
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (p.kind !== "detail" || !p.playletId) return null;

  var info = await frGetChapters(p.playletId, {});
  var title = p.listTitle || t(info.title) || p.playletId;
  var pic = p.listPic || t(info.cover);
  var desc = t(info.introduce || info.description || "");
  var chapters = info.list || [];
  var episodeItems = [];
  var hdrs = {
    "User-Agent": UA,
    Referer: SITE + "/",
    Origin: SITE
  };

  for (var i = 0; i < chapters.length; i++) {
    var ch = chapters[i] || {};
    var cid = t(ch.chapter_id);
    if (!cid) continue;
    // 锁定集跳过（需付费）
    if (Number(ch.is_lock) === 1) continue;
    var num = ch.chapter_num || i + 1;
    var epName = "第" + num + "集";
    var token = p.playletId + "|" + cid;
    var elink =
      "frplay:" +
      encodeURIComponent(token) +
      "||" +
      encodeURIComponent(title);
    episodeItems.push({
      id: elink,
      type: "url",
      title: epName,
      name: epName,
      mediaType: "tv",
      seasonNumber: 1,
      seasonName: "全集",
      episodeNumber: Number(num) || i + 1,
      link: elink,
      playerType: "app",
      customHeaders: hdrs
    });
  }

  // 先同步预取前 12 集进缓存（片内切集直接命中，不再等 API）
  // 仍不写 episodeItems.videoUrl，避免 App 粘死第一集
  try {
    await frPrefetchEpisodes(p.playletId, chapters, 12, {});
  } catch (e) {}
  // 其余集后台继续预热
  try {
    frWarmEpisodes(p.playletId, chapters, 12, {});
  } catch (e) {}

  // 不在详情预填 videoUrl，避免 App 切集仍播第一集
  var detail = {
    id: "fr:" + p.playletId,
    type: "url",
    title: title,
    name: title,
    description: desc,
    mediaType: "tv",
    link:
      "fr:" +
      p.playletId +
      "||" +
      encodeURIComponent(title) +
      "||" +
      encodeURIComponent(pic),
    episodeItems: episodeItems,
    childItems: episodeItems,
    customHeaders: hdrs
  };
  return fillCover(detail, pic);
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['fr', 'frplay'];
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
  var raw = t(
    params.link ||
      params.id ||
      (params.item && (params.item.link || params.item.id)) ||
      ""
  );
  var hdrs = {
    "User-Agent": UA,
    Referer: SITE + "/",
    Origin: SITE
  };
  var p = parseLink(raw);
  var wantEp =
    parseInt(params.episodeNumber || params.episode || params.ep, 10) ||
    parseInt(
      (params.item && (params.item.episodeNumber || params.item.episode)) || 0,
      10
    ) ||
    0;
  var wantName = t(
    params.title ||
      params.name ||
      (params.item && (params.item.title || params.item.name)) ||
      ""
  );

  var playletId = p.playletId || "";
  var chapterId = p.kind === "play" ? p.chapterId : "";

  // App 有时只传详情 link + episodeNumber
  if (playletId && !chapterId) {
    try {
      var info = await frGetChapters(playletId, params);
      chapterId = pickChapterId(info, wantEp, wantName);
      // 仍无则取第一未锁章（仅当未指定集数）
      if (!chapterId && !wantEp) {
        var chapters = info.list || [];
        for (var i = 0; i < chapters.length; i++) {
          if (Number(chapters[i].is_lock) !== 1) {
            chapterId = t(chapters[i].chapter_id);
            break;
          }
        }
      }
    } catch (e) {
      console.log("[fr] chapterList err", e && e.message || e);
    }
  }

  if (!playletId || !chapterId) {
    console.log("[fr] loadResource missing ids", {
      raw: raw.slice(0, 80),
      playletId: playletId,
      chapterId: chapterId,
      wantEp: wantEp
    });
    return [];
  }

  var url = await resolvePlay(playletId, chapterId, params);
  if (!url) return [];

  // 播当前集时预热后续集
  try {
    var info2 = await frGetChapters(playletId, params);
    var list = info2.list || [];
    var idx = -1;
    for (var wi = 0; wi < list.length; wi++) {
      if (t(list[wi].chapter_id) === chapterId) {
        idx = wi;
        break;
      }
    }
    // 播当前集时多预热后面，减少片内切集等待
    frWarmEpisodes(playletId, list, idx >= 0 ? idx + 1 : 0, params);
  } catch (e) {}

  return [
    {
      name: wantName || ("第" + (wantEp || "") + "集") || "FlickReels",
      url: url,
      playerType: "app",
      customHeaders: hdrs
    }
  ];
}
