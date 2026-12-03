/**
 * 野果短剧 ForwardWidget v1.1.7
 * 对照真果鉴 Yeguo：过滤广告集、校验播放、动态分类参数
 * API: https://www.yeguodj.com/api.php （AES-CBC 响应）
 * 封面: 密文图床，走 coverProxy 或客户端解密
 * t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.yeguodj.tut",
  title: "短剧 - 野果",
  version: "1.1.7",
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
      value: "https://www.yeguodj.com/api.php"
    },
    {
      name: "coverProxy",
      title: "封面解密代理",
      type: "input",
      value: "https://huangguo.wulii.de5.net",
      description: "封面解密 Worker 根地址，如 https://huangguo.wulii.de5.net"
    },
    {
      name: "site",
      title: "站点 Origin",
      type: "input",
      value: "https://yeguodj.com"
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
      id: "explore",
      title: "发现",
      functionName: "loadExplore",
      cacheDuration: 0,
      params: [
        {
          name: "theme",
          title: "主题",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "全部", value: "" },
            { title: "野果原创", value: "7" },
            { title: "真人短剧", value: "8" },
            { title: "魔改漫剧", value: "9" },
            { title: "网红改编", value: "10" },
            { title: "PMV裸舞", value: "11" }
          ]
        },
        {
          name: "setting",
          title: "设定",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "全部", value: "" },
            { title: "禁忌伦理", value: "23" },
            { title: "职场反差", value: "24" },
            { title: "改造调教", value: "25" },
            { title: "出轨绿帽", value: "26" },
            { title: "高H剧情", value: "27" },
            { title: "后宫多人", value: "28" },
            { title: "逆袭系统", value: "53" }
          ]
        },
        {
          name: "background",
          title: "背景",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "全部", value: "" },
            { title: "校园", value: "47" },
            { title: "都市", value: "40" },
            { title: "年代", value: "39" },
            { title: "古代", value: "41" },
            { title: "玄幻", value: "43" },
            { title: "末世", value: "45" },
            { title: "灵异", value: "46" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "rank",
      title: "排行榜",
      functionName: "loadRank",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "yuanchuang",
      title: "野果原创",
      functionName: "loadYuanchuang",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "zhenren",
      title: "真人短剧",
      functionName: "loadZhenren",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "mogai",
      title: "魔改漫剧",
      functionName: "loadMogai",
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

var API_KEY = "2acf7e91e9864673";
var API_IV = "1c29882d3ddfcfd6";
var UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

function t(v) {
  return String(v == null ? "" : v).trim();
}

function cfg(params) {
  params = params || {};
  return {
    apiBase: t(params.apiBase || "https://www.yeguodj.com/api.php").replace(
      /\/+$/,
      ""
    ),
    coverProxy: resolveCoverProxy(params.coverProxy || "https://huangguo.wulii.de5.net"),
    site: t(params.site || "https://yeguodj.com").replace(/\/+$/, "")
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

function strToBytes(str) {
  var out = [];
  for (var i = 0; i < str.length; i++) {
    var c = str.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else {
      out.push(
        0xe0 | (c >> 12),
        0x80 | ((c >> 6) & 0x3f),
        0x80 | (c & 0x3f)
      );
    }
  }
  return out;
}
function bytesToStr(bytes) {
  var out = "",
    i = 0;
  while (i < bytes.length) {
    var c = bytes[i++];
    if (c < 0x80) out += String.fromCharCode(c);
    else if (c < 0xe0)
      out += String.fromCharCode(((c & 0x1f) << 6) | (bytes[i++] & 0x3f));
    else {
      out += String.fromCharCode(
        ((c & 0x0f) << 12) |
          ((bytes[i++] & 0x3f) << 6) |
          (bytes[i++] & 0x3f)
      );
    }
  }
  return out;
}
function b64ToBytes(b64) {
  b64 = String(b64 || "")
    .replace(/[\r\n\s]/g, "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  var table =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var out = [];
  for (var i = 0; i < b64.length; i += 4) {
    var c1 = table.indexOf(b64.charAt(i));
    var c2 = table.indexOf(b64.charAt(i + 1));
    var c3 = table.indexOf(b64.charAt(i + 2));
    var c4 = table.indexOf(b64.charAt(i + 3));
    if (c1 < 0 || c2 < 0) continue;
    out.push(((c1 << 2) | (c2 >> 4)) & 0xff);
    if (c3 >= 0) out.push((((c2 & 15) << 4) | (c3 >> 2)) & 0xff);
    if (c4 >= 0) out.push((((c3 & 3) << 6) | c4) & 0xff);
  }
  return out;
}

var SBOX = [
  99, 124, 119, 123, 242, 107, 111, 197, 48, 1, 103, 43, 254, 215, 171, 118, 202, 130, 201, 125, 250, 89, 71, 240, 173, 212, 162, 175, 156, 164, 114, 192, 183, 253, 147, 38, 54, 63, 247, 204, 52, 165, 229, 241, 113, 216, 49, 21, 4, 199, 35, 195, 24, 150, 5, 154, 7, 18, 128, 226, 235, 39, 178, 117, 9, 131, 44, 26, 27, 110, 90, 160, 82, 59, 214, 179, 41, 227, 47, 132, 83, 209, 0, 237, 32, 252, 177, 91, 106, 203, 190, 57, 74, 76, 88, 207, 208, 239, 170, 251, 67, 77, 51, 133, 69, 249, 2, 127, 80, 60, 159, 168, 81, 163, 64, 143, 146, 157, 56, 245, 188, 182, 218, 33, 16, 255, 243, 210, 205, 12, 19, 236, 95, 151, 68, 23, 196, 167, 126, 61, 100, 93, 25, 115, 96, 129, 79, 220, 34, 42, 144, 136, 70, 238, 184, 20, 222, 94, 11, 219, 224, 50, 58, 10, 73, 6, 36, 92, 194, 211, 172, 98, 145, 149, 228, 121, 231, 200, 55, 109, 141, 213, 78, 169, 108, 86, 244, 234, 101, 122, 174, 8, 186, 120, 37, 46, 28, 166, 180, 198, 232, 221, 116, 31, 75, 189, 139, 138, 112, 62, 181, 102, 72, 3, 246, 14, 97, 53, 87, 185, 134, 193, 29, 158, 225, 248, 152, 17, 105, 217, 142, 148, 155, 30, 135, 233, 206, 85, 40, 223, 140, 161, 137, 13, 191, 230, 66, 104, 65, 153, 45, 15, 176, 84, 187, 22
];
var INV_SBOX = new Array(256);
for (var _i = 0; _i < 256; _i++) INV_SBOX[SBOX[_i]] = _i;
var RCON = [0x00, 0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36];

function rotWord(w) {
  return [w[1], w[2], w[3], w[0]];
}
function subWord(w) {
  return [SBOX[w[0]], SBOX[w[1]], SBOX[w[2]], SBOX[w[3]]];
}
function keyExpansion(keyBytes) {
  var w = [];
  for (var i = 0; i < 4; i++)
    w[i] = [
      keyBytes[4 * i],
      keyBytes[4 * i + 1],
      keyBytes[4 * i + 2],
      keyBytes[4 * i + 3]
    ];
  for (var i = 4; i < 44; i++) {
    var temp = w[i - 1].slice();
    if (i % 4 === 0) {
      temp = subWord(rotWord(temp));
      temp[0] ^= RCON[i / 4];
    }
    w[i] = [
      w[i - 4][0] ^ temp[0],
      w[i - 4][1] ^ temp[1],
      w[i - 4][2] ^ temp[2],
      w[i - 4][3] ^ temp[3]
    ];
  }
  return w;
}
function addRoundKey(state, w, round) {
  for (var c = 0; c < 4; c++)
    for (var r = 0; r < 4; r++) state[r][c] ^= w[round * 4 + c][r];
}
function invSubBytes(state) {
  for (var r = 0; r < 4; r++)
    for (var c = 0; c < 4; c++) state[r][c] = INV_SBOX[state[r][c]];
}
function invShiftRows(state) {
  var t;
  t = state[1][3];
  state[1][3] = state[1][2];
  state[1][2] = state[1][1];
  state[1][1] = state[1][0];
  state[1][0] = t;
  t = state[2][0];
  var t2 = state[2][1];
  state[2][0] = state[2][2];
  state[2][1] = state[2][3];
  state[2][2] = t;
  state[2][3] = t2;
  t = state[3][0];
  state[3][0] = state[3][1];
  state[3][1] = state[3][2];
  state[3][2] = state[3][3];
  state[3][3] = t;
}
function mul(a, b) {
  var r = 0;
  for (var i = 0; i < 8; i++) {
    if (b & 1) r ^= a;
    var hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return r & 0xff;
}
function invMixColumns(state) {
  for (var c = 0; c < 4; c++) {
    var a0 = state[0][c],
      a1 = state[1][c],
      a2 = state[2][c],
      a3 = state[3][c];
    state[0][c] = mul(a0, 0x0e) ^ mul(a1, 0x0b) ^ mul(a2, 0x0d) ^ mul(a3, 0x09);
    state[1][c] = mul(a0, 0x09) ^ mul(a1, 0x0e) ^ mul(a2, 0x0b) ^ mul(a3, 0x0d);
    state[2][c] = mul(a0, 0x0d) ^ mul(a1, 0x09) ^ mul(a2, 0x0e) ^ mul(a3, 0x0b);
    state[3][c] = mul(a0, 0x0b) ^ mul(a1, 0x0d) ^ mul(a2, 0x09) ^ mul(a3, 0x0e);
  }
}
function decryptBlock(input, w) {
  var state = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ];
  for (var i = 0; i < 16; i++) state[i % 4][(i / 4) | 0] = input[i];
  addRoundKey(state, w, 10);
  for (var round = 9; round >= 1; round--) {
    invShiftRows(state);
    invSubBytes(state);
    addRoundKey(state, w, round);
    invMixColumns(state);
  }
  invShiftRows(state);
  invSubBytes(state);
  addRoundKey(state, w, 0);
  var out = [];
  for (var i = 0; i < 16; i++) out.push(state[i % 4][(i / 4) | 0]);
  return out;
}
function aesCbcDecryptBase64(b64, keyStr, ivStr) {
  var cipherBytes = b64ToBytes(b64);
  var keyBytes = strToBytes(keyStr).slice(0, 16);
  var ivBytes = strToBytes(ivStr).slice(0, 16);
  var w = keyExpansion(keyBytes);
  var prev = ivBytes.slice();
  var plain = [];
  for (var off = 0; off + 16 <= cipherBytes.length; off += 16) {
    var block = cipherBytes.slice(off, off + 16);
    var dec = decryptBlock(block, w);
    for (var i = 0; i < 16; i++) plain.push(dec[i] ^ prev[i]);
    prev = block;
  }
  if (plain.length) {
    var pad = plain[plain.length - 1];
    if (pad >= 1 && pad <= 16) plain = plain.slice(0, plain.length - pad);
  }
  return bytesToStr(plain);
}

async function apiPost(c, path, body) {
  var url = c.apiBase + path;
  var headers = {
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
    "User-Agent": UA,
    Referer: c.site + "/",
    Origin: c.site
  };
  var payload = body || {};
  var res;
  if (Widget.http.post) {
    try {
      res = await Widget.http.post(url, payload, { headers: headers });
    } catch (e1) {
      res = null;
    }
  }
  if (!res && Widget.http.request) {
    res = await Widget.http.request({
      url: url,
      method: "POST",
      headers: headers,
      body: JSON.stringify(payload)
    });
  }
  if (!res) {
    res = await Widget.http.get(url + qs(payload), { headers: headers });
  }
  var d = res && res.data;
  if (typeof d === "string") {
    try {
      d = JSON.parse(d);
    } catch (e) {}
  }
  if (!d) throw new Error("空响应: " + path);
  if (typeof d.data === "string" && d.data.length > 20) {
    try {
      var plain = aesCbcDecryptBase64(d.data, API_KEY, API_IV);
      d.data = JSON.parse(plain);
    } catch (e) {
      throw new Error("API 解密失败: " + (e && e.message));
    }
  }
  return d;
}

function unwrap(d) {
  if (!d) return {};
  var x = d.data != null ? d.data : d;
  if (x && x.data != null && typeof x.data === "object") return x.data;
  return x;
}

/** 密文图床（需解密）；其余明文直链，减轻 Worker 并发压力 */
function isEncCoverHost(url) {
  // 野果图床会换域（如 pic.sugfew.cn），密文一律走封面 Worker
  return /jtzatly|wlwvch|wirqed|zdmhyg|ndhixj|tkzdds|eisees|udhhzr|tktjpm|sugfew|pic\.sugfew|pic\.jtzatly|pic\.wlwvch|pic\.zdmhyg|pic\.wirqed|upload_01\/upload/i.test(
    url || ""
  );
}

function resolveCoverProxy(base) {
  base = String(base || "").trim();
  if (!base || /ik\.bug\.qzz\.io/i.test(base)) {
    base = "https://huangguo.wulii.de5.net";
  }
  return base.replace(/\/+$/, "");
}

function proxiedCover(c, url) {
  url = t(url);
  if (!url) return "";
  if (url.indexOf("data:") === 0) return url;
  if (/[?&]url=/.test(url) && /wulii|workers\.dev/i.test(url)) return url;
  if (!/^https?:\/\//i.test(url)) return url;
  // 明文图床直出（如 imgpublic.ycomesc.live）
  if (!isEncCoverHost(url)) return url;

  var base = resolveCoverProxy(c && c.coverProxy);
  if (/\/img$/i.test(base)) return base + "?url=" + encodeURIComponent(url);
  if (/[?&]url=/i.test(base)) {
    var idx = base.indexOf("url=");
    if (idx >= 0) base = base.slice(0, idx + 4);
    return base + encodeURIComponent(url);
  }
  return base + "/?url=" + encodeURIComponent(url);
}

function fillCover(item, url) {
  if (!url) return item;
  item.coverUrl = url;
  item.posterPath = url;
  item.backdropPath = url;
  item.detailPoster = url;
  return item;
}

function toItem(c, it) {
  if (!it) return null;
  var id = t(it.video_id != null ? it.video_id : it.id);
  if (!id || !/^\d+$/.test(id)) return null;
  var title = t(it.title || it.video_title || it.name);
  if (!title) return null;
  var cover = proxiedCover(c, t(it.cover || it.cover_img || it.pic || ""));
  var ep = it.episode_count || it.episodes || it.total_serial || "";
  var remark = t(it.update_status || it.serialize_status_text || "");
  if (!remark && ep) remark = "更新至" + ep + "集";
  var link = "yeguo:" + id + "||" + encodeURIComponent(title);
  var item = {
    id: link,
    type: "url",
    title: title,
    description: remark,
    mediaType: "tv",
    link: link
  };
  return fillCover(item, cover);
}

function listFromPayload(c, data) {
  var inner = unwrap({ data: data });
  var arr =
    (inner && inner.list) ||
    (inner && inner.top_list) ||
    (Array.isArray(inner) ? inner : []);
  var out = [];
  var seen = {};
  for (var i = 0; i < arr.length; i++) {
    var item = toItem(c, arr[i]);
    if (!item || seen[item.id]) continue;
    seen[item.id] = 1;
    out.push(item);
  }
  return out;
}

async function loadExplore(params) {
  params = params || {};
  var c = cfg(params);
  var page = Number(params.page || 1) || 1;
  var body = { page: page, limit: 24 };
  var theme = t(params.theme);
  var setting = t(params.setting);
  var background = t(params.background);
  if (theme) body.theme = Number(theme) || theme;
  if (setting) body.setting = Number(setting) || setting;
  if (background) body.background = Number(background) || background;
  var d = await apiPost(c, "/api/theater/exploreList", body);
  return listFromPayload(c, d.data);
}

async function loadRank(params) {
  params = params || {};
  var c = cfg(params);
  var page = Number(params.page || 1) || 1;
  var d = await apiPost(c, "/api/theater/videoRank", {
    page: page,
    limit: 24
  });
  return listFromPayload(c, d.data);
}

async function loadHome(params) {
  params = params || {};
  var c = cfg(params);
  var page = Number(params.page || 1) || 1;
  if (page > 1) return loadExplore(params);
  var d = await apiPost(c, "/api/home/homePage", {});
  var inner = unwrap(d);
  var list = (inner && inner.top_list) || [];
  var mods = (inner && inner.modules && inner.modules.list) || [];
  for (var i = 0; i < mods.length; i++) {
    var m = mods[i];
    if (m && Array.isArray(m.list)) list = list.concat(m.list);
    else if (m && (m.video_id || m.id)) list.push(m);
  }
  return listFromPayload(c, { list: list });
}

async function loadYuanchuang(params) {
  return loadExplore(Object.assign({}, params, { theme: "7" }));
}
async function loadZhenren(params) {
  return loadExplore(Object.assign({}, params, { theme: "8" }));
}
async function loadMogai(params) {
  return loadExplore(Object.assign({}, params, { theme: "9" }));
}

async function search(params) {
  params = params || {};
  var c = cfg(params);
  var kw = t(params.keyword);
  if (!kw) return [];
  var page = Number(params.page || 1) || 1;
  var d = await apiPost(c, "/api/search/result", {
    keyword: kw,
    page: page,
    tab: "video"
  });
  return listFromPayload(c, d.data);
}

function parseLink(link) {
  var listTitle = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    link = link.link || link.id || "";
  }
  var s = t(link).replace(/^yeguodj:/, "yeguo:");
  if (s.indexOf("yeguo:") === 0) s = s.slice(6);
  var emb = "";
  var di = s.indexOf("||");
  if (di >= 0) {
    emb = s.slice(di + 2);
    s = s.slice(0, di);
    try {
      emb = decodeURIComponent(emb);
    } catch (e) {}
  }
  var parts = s.split(":");
  return {
    id: t(parts[0]),
    ep: t(parts[1] || ""),
    episodeId: t(parts[2] || ""),
    listTitle: listTitle || emb
  };
}

function isAdv(ep) {
  var v = ep && (ep.is_adv != null ? ep.is_adv : ep.isAdv);
  return ["1", "true", "y", "yes"].indexOf(String(v).toLowerCase()) >= 0;
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id || !/^\d+$/.test(p.id)) return null;
  var c = cfg({});
  var d = await apiPost(c, "/api/playlet/detail", {
    video_id: Number(p.id) || p.id,
    id: Number(p.id) || p.id,
    episode_id: "0",
    related_limit: "0"
  });
  var info = unwrap(d);
  if (info.video_id == null && info.data) info = info.data;
  // 校验剧集 id
  var gotId = t(info.video_id != null ? info.video_id : info.id);
  if (gotId && gotId !== p.id) {
    // 仍用请求 id，不中断
  }
  var title = p.listTitle || t(info.title || p.id);
  var cover = proxiedCover(c, t(info.cover || info.cover_img || ""));
  var eps = Array.isArray(info.episodes) ? info.episodes : [];
  var episodeItems = [];
  var seenEid = {};
  var seenNo = {};
  for (var i = 0; i < eps.length; i++) {
    var ep = eps[i];
    if (!ep || isAdv(ep)) continue;
    var eid = t(ep.id || ep.episode_id || "");
    var n = Number(ep.sort || ep.episode || 0) || 0;
    if (!eid || !/^\d+$/.test(eid) || n < 1) continue;
    if (seenEid[eid] || seenNo[n]) continue;
    seenEid[eid] = 1;
    seenNo[n] = 1;
    var epLink = "yeguo:" + p.id + ":" + n + ":" + eid;
    episodeItems.push({
      id: epLink,
      type: "url",
      title: t(ep.title || "第" + n + "集"),
      mediaType: "tv",
      seasonNumber: 1,
      episodeNumber: n,
      link: epLink,
      videoUrl: "",
      playerType: "app"
    });
  }
  episodeItems.sort(function (a, b) {
    return a.episodeNumber - b.episodeNumber;
  });
  if (!episodeItems.length) {
    episodeItems.push({
      id: "yeguo:" + p.id + ":1",
      type: "url",
      title: "第1集",
      mediaType: "tv",
      seasonNumber: 1,
      episodeNumber: 1,
      link: "yeguo:" + p.id + ":1",
      videoUrl: "",
      playerType: "app"
    });
  }
  // 预解析播放地址（自动切集依赖 videoUrl）
  var warmMax = Math.min(episodeItems.length, 40);
  for (var wi = 0; wi < warmMax; wi++) {
    try {
      var linkW = episodeItems[wi].link || "";
      var pw = parseLink(linkW);
      var epW = pw.ep || String(episodeItems[wi].episodeNumber || wi + 1);
      var eidW = pw.episodeId || "";
      if (!eidW) {
        // link 格式 yeguo:vid:ep:eid
        var partsW = linkW.replace(/^yeguo:/, "").split(":");
        if (partsW.length >= 3) eidW = partsW[2];
        if (partsW.length >= 2) epW = partsW[1];
      }
      var bodyW = {
        video_id: Number(p.id) || p.id,
        episode: Number(epW) || epW
      };
      if (eidW) bodyW.episode_id = eidW;
      var playW = await apiPost(c, "/api/playlet/play", bodyW);
      var infoW = unwrap(playW);
      if (infoW && infoW.data) infoW = infoW.data;
      var urlW = t(
        infoW.play_url ||
          infoW.url ||
          infoW.video_url ||
          infoW.playUrl ||
          ""
      );
      if (urlW) {
        episodeItems[wi].videoUrl = urlW;
        episodeItems[wi].playerType = "app";
      }
    } catch (eW) {}
  }

  var detail = {
    id: "yeguo:" + p.id + "||" + encodeURIComponent(title),
    type: "url",
    title: title,
    description: t(info.description || info.intro || info.desc || ""),
    mediaType: "tv",
    link: "yeguo:" + p.id + "||" + encodeURIComponent(title),
    episodeItems: episodeItems,
    childItems: episodeItems
  };
  return fillCover(detail, cover);
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['yeguo'];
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
  var c = cfg(params);
  var p = parseLink(t(params.link || params.id || ""));
  if (!p.id) return [];
  var ep = p.ep || t(params.episode) || t(params.episodeNumber) || "1";
  var episodeId = p.episodeId || "";

  if (!episodeId) {
    try {
      var det = await apiPost(c, "/api/playlet/detail", {
        video_id: Number(p.id) || p.id,
        id: Number(p.id) || p.id,
        episode_id: "0"
      });
      var info0 = unwrap(det);
      if (info0.video_id == null && info0.data) info0 = info0.data;
      var eps0 = Array.isArray(info0.episodes) ? info0.episodes : [];
      for (var i = 0; i < eps0.length; i++) {
        var e0 = eps0[i];
        if (isAdv(e0)) continue;
        if (
          String(e0.sort) === String(ep) ||
          String(e0.episode) === String(ep) ||
          String(i + 1) === String(ep)
        ) {
          episodeId = t(e0.id || e0.episode_id || "");
          break;
        }
      }
      if (!episodeId) {
        for (var j = 0; j < eps0.length; j++) {
          if (!isAdv(eps0[j])) {
            episodeId = t(eps0[j].id || eps0[j].episode_id || "");
            break;
          }
        }
      }
    } catch (e) {}
  }

  var body = {
    video_id: Number(p.id) || p.id,
    playlet_id: Number(p.id) || p.id
  };
  if (episodeId) body.episode_id = Number(episodeId) || episodeId;
  else body.ep = Number(ep) || ep;

  var d = await apiPost(c, "/api/playlet/play", body);
  var info = unwrap(d);
  if (info.video_url == null && info.data) info = info.data;

  // 对照真果鉴：校验分集
  if (episodeId && t(info.id) && t(info.id) !== t(episodeId)) {
    // 仍尝试取地址
  }
  if (isAdv(info)) {
    throw new Error("野果未返回该集正片（广告集）");
  }

  var url = t(info.video_url || info.video_url_h265 || "");
  if (!url && Array.isArray(info.episodeAll)) {
    for (var k = 0; k < info.episodeAll.length; k++) {
      var e = info.episodeAll[k];
      if (isAdv(e)) continue;
      if (
        String(e.id) === String(episodeId) ||
        String(e.sort || e.index) === String(ep)
      ) {
        url = t(e.video_url || "");
        break;
      }
    }
  }
  if (!url) {
    throw new Error(
      "无播放地址（可能需 App/金币解锁） ep=" + ep + " episode_id=" + episodeId
    );
  }
  if (url.indexOf("http") !== 0 && url.charAt(0) === "/") {
    url = c.site + url;
  }
  return [
    {
      name: "野果",
      description: "第" + ep + "集",
      url: url,
      playerType: "app",
      customHeaders: {
        "User-Agent": UA,
        Referer: c.site + "/",
        Origin: c.site,
        "X-Forward-Skip-Redirect-Probe": "1"
      }
    }
  ];
}
