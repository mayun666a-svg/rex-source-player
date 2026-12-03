/**
 * 瓜子影视 ForwardWidget
 * 协议参考：设备鉴权 + AES/RSA 请求体解密 + 分类/搜索/播放
 * 作者：宝宝巴士 | 频道：https://t.me/nostremby
 */
WidgetMetadata = {
  id: "forward.guazi.tut",
  title: "影视 - 瓜子",
  version: "1.0.4",
  requiredVersion: "0.0.1",
  description: "分类/搜索 | t.me/nostremby",
  author: "宝宝巴士",
  site: "https://t.me/nostremby",
  detailCacheDuration: 300,
  modules: [
    {
      id: "loadHome",
      title: "首页推荐",
      functionName: "loadHome",
      cacheDuration: 600,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadMovie",
      title: "电影",
      functionName: "loadMovie",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "2026", value: "2026" },
            { title: "2025", value: "2025" },
            { title: "2024", value: "2024" },
            { title: "2023", value: "2023" },
            { title: "2022", value: "2022" },
            { title: "2021", value: "2021" },
            { title: "2020", value: "2020" },
            { title: "2019", value: "2019" },
            { title: "2018", value: "2018" },
            { title: "2017", value: "2017" },
            { title: "更早", value: "2004" }
          ]
        },
        {
          name: "area",
          title: "地区",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "大陆", value: "大陆" },
            { title: "香港", value: "香港" },
            { title: "台湾", value: "台湾" },
            { title: "美国", value: "美国" },
            { title: "韩国", value: "韩国" },
            { title: "日本", value: "日本" },
            { title: "英国", value: "英国" },
            { title: "法国", value: "法国" },
            { title: "泰国", value: "泰国" },
            { title: "印度", value: "印度" },
            { title: "其他", value: "其他" }
          ]
        },
        {
          name: "sort",
          title: "排序",
          type: "enumeration",
          value: "d_id",
          enumOptions: [
            { title: "最新", value: "d_id" },
            { title: "最热", value: "d_hits" },
            { title: "推荐", value: "d_score" }
          ]
        }
      ]
    },
    {
      id: "loadTv",
      title: "电视剧",
      functionName: "loadTv",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "2026", value: "2026" },
            { title: "2025", value: "2025" },
            { title: "2024", value: "2024" },
            { title: "2023", value: "2023" },
            { title: "2022", value: "2022" },
            { title: "2021", value: "2021" },
            { title: "2020", value: "2020" },
            { title: "2019", value: "2019" },
            { title: "2018", value: "2018" },
            { title: "2017", value: "2017" },
            { title: "更早", value: "2004" }
          ]
        },
        {
          name: "area",
          title: "地区",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "大陆", value: "大陆" },
            { title: "香港", value: "香港" },
            { title: "台湾", value: "台湾" },
            { title: "美国", value: "美国" },
            { title: "韩国", value: "韩国" },
            { title: "日本", value: "日本" },
            { title: "英国", value: "英国" },
            { title: "法国", value: "法国" },
            { title: "泰国", value: "泰国" },
            { title: "印度", value: "印度" },
            { title: "其他", value: "其他" }
          ]
        },
        {
          name: "sort",
          title: "排序",
          type: "enumeration",
          value: "d_id",
          enumOptions: [
            { title: "最新", value: "d_id" },
            { title: "最热", value: "d_hits" },
            { title: "推荐", value: "d_score" }
          ]
        }
      ]
    },
    {
      id: "loadVariety",
      title: "综艺",
      functionName: "loadVariety",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "2026", value: "2026" },
            { title: "2025", value: "2025" },
            { title: "2024", value: "2024" },
            { title: "2023", value: "2023" },
            { title: "2022", value: "2022" },
            { title: "2021", value: "2021" },
            { title: "2020", value: "2020" },
            { title: "2019", value: "2019" },
            { title: "2018", value: "2018" },
            { title: "2017", value: "2017" },
            { title: "更早", value: "2004" }
          ]
        },
        {
          name: "area",
          title: "地区",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "大陆", value: "大陆" },
            { title: "香港", value: "香港" },
            { title: "台湾", value: "台湾" },
            { title: "美国", value: "美国" },
            { title: "韩国", value: "韩国" },
            { title: "日本", value: "日本" },
            { title: "英国", value: "英国" },
            { title: "法国", value: "法国" },
            { title: "泰国", value: "泰国" },
            { title: "印度", value: "印度" },
            { title: "其他", value: "其他" }
          ]
        },
        {
          name: "sort",
          title: "排序",
          type: "enumeration",
          value: "d_id",
          enumOptions: [
            { title: "最新", value: "d_id" },
            { title: "最热", value: "d_hits" },
            { title: "推荐", value: "d_score" }
          ]
        }
      ]
    },
    {
      id: "loadAnime",
      title: "动漫",
      functionName: "loadAnime",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "2026", value: "2026" },
            { title: "2025", value: "2025" },
            { title: "2024", value: "2024" },
            { title: "2023", value: "2023" },
            { title: "2022", value: "2022" },
            { title: "2021", value: "2021" },
            { title: "2020", value: "2020" },
            { title: "2019", value: "2019" },
            { title: "2018", value: "2018" },
            { title: "2017", value: "2017" },
            { title: "更早", value: "2004" }
          ]
        },
        {
          name: "area",
          title: "地区",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "大陆", value: "大陆" },
            { title: "香港", value: "香港" },
            { title: "台湾", value: "台湾" },
            { title: "美国", value: "美国" },
            { title: "韩国", value: "韩国" },
            { title: "日本", value: "日本" },
            { title: "英国", value: "英国" },
            { title: "法国", value: "法国" },
            { title: "泰国", value: "泰国" },
            { title: "印度", value: "印度" },
            { title: "其他", value: "其他" }
          ]
        },
        {
          name: "sort",
          title: "排序",
          type: "enumeration",
          value: "d_id",
          enumOptions: [
            { title: "最新", value: "d_id" },
            { title: "最热", value: "d_hits" },
            { title: "推荐", value: "d_score" }
          ]
        }
      ]
    },
    {
      id: "loadShort",
      title: "短剧",
      functionName: "loadShort",
      cacheDuration: 600,
      params: [
        { name: "page", title: "页码", type: "page" },
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "2026", value: "2026" },
            { title: "2025", value: "2025" },
            { title: "2024", value: "2024" },
            { title: "2023", value: "2023" },
            { title: "2022", value: "2022" },
            { title: "2021", value: "2021" },
            { title: "2020", value: "2020" },
            { title: "2019", value: "2019" },
            { title: "2018", value: "2018" },
            { title: "2017", value: "2017" },
            { title: "更早", value: "2004" }
          ]
        },
        {
          name: "area",
          title: "地区",
          type: "enumeration",
          value: "0",
          enumOptions: [
            { title: "全部", value: "0" },
            { title: "大陆", value: "大陆" },
            { title: "香港", value: "香港" },
            { title: "台湾", value: "台湾" },
            { title: "美国", value: "美国" },
            { title: "韩国", value: "韩国" },
            { title: "日本", value: "日本" },
            { title: "英国", value: "英国" },
            { title: "法国", value: "法国" },
            { title: "泰国", value: "泰国" },
            { title: "印度", value: "印度" },
            { title: "其他", value: "其他" }
          ]
        },
        {
          name: "sort",
          title: "排序",
          type: "enumeration",
          value: "d_id",
          enumOptions: [
            { title: "最新", value: "d_id" },
            { title: "最热", value: "d_hits" },
            { title: "推荐", value: "d_score" }
          ]
        }
      ]
    },
    {
      id: "loadResource",
      title: "加载播放资源",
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

const USER_AGENT = "LeanMirror/3 CFNetwork/3892.100.1 Darwin/27.0.0";
const PLAY_USER_AGENT = "AppleCoreMedia/1.0.0.24A5390f (iPhone; U; CPU OS 27_0 like Mac OS X; zh_cn)";
const LIB_CRYPTO_JS = "https://cdn.jsdelivr.net/npm/crypto-js@4.2.0/crypto-js.min.js";
const LIB_JSENCRYPT = "https://cdn.jsdelivr.net/npm/jsencrypt@3.3.2/bin/jsencrypt.min.js";

const APP_CONFIG = {
  baseURL: "",
  baseURLs: [
    "https://api.8b42w67.com",
    "https://api.4pmyvfz.com",
    "https://sdapi.s3432pr.com",
    "https://sdapi.q5sn3gk.com",
    "https://apinew.qwepe.com",
    "https://apinew.uozvr.com",
    "https://api.w32z7vtd.com"
  ],
  thirdPartyDomainURL: "https://raw.githubusercontent.com/tdopops/jiafeimao/main/0103/jfm-ios-prod.json",
  thirdPartyAes: { key: "m4nQCskrndxTCULX", iv: "92ilxgNlcweTTfvG" },
  versionCode: "2026033001",
  apiVersion: "3.0.5.0",
  productnumber: "1",
  platform: "2",
  packageName: "com.jfm202203",
  code: "GZ0520",
  requestAes: { key: "aaaabbbbccccdddd", iv: "1111222233334444" },
  requestPublicKey: "-----BEGIN PUBLIC KEY-----MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCWJafJAdhTPWMrNpbmlk672o06smRwxe1LoHjy2XbLRaKIXfQJWgJTBhLH4qUIPMmpnIKQYqjMLTrJhwG5Bwsd3/15YHdL7eWad7lpomF5doOQmmexK2+gSBHmCOhXeumhrOD63vx8ERepxR6UCxTi5b5fZmqMdbLk45IW39mn6wIDAQAB-----END PUBLIC KEY-----",
  responsePrivateKey: "-----BEGIN RSA PRIVATE KEY-----MIICXQIBAAKBgQCM+iJdCeYFydG3DiFG0Ajr6IS0NENW1Bb2MSwrUdvLiI7nXHG+zZZuyqewVUPUPQRdEvhSMCyTKjjX9QajRJ1Uv+xVnsOmxEQQIhAIUa1dsXsN30nLGA+VuNHF7J1SE+Vh/46duR/0Q+Iq+3esSYlb3/PdN4wgK5ab+jKeR0JA2wIDAQABAoGAbst/CkPnRZFRgl5WhMKm4FDDSqTwb2MMELygjAMvjIxsUyRyOJR2r+gRViIMxtaVgViRVHaL8bTzK7ZkWxhn1LEM7RpWB1zjKFvXxE+dzxPrYY/Qw7dobzAAMyQhZ2+7PTO/plUYOxNgZPUzsvcoI44M3HRy1yFxGbF9z9LiMDECQQDTs5eXJnjEN1JmqbBotFw0III0/se/r0oDv4AvJdbxl64t64dZI2tS3BO7NL3OAOzf+WL14Pf2uADFDZz9kzHPAkEAqnn7TBlZXc6L70TnCaggMAN9C+2Iuik2Q2dePfTBI9IyJiC54k4G66iT+kQ5F6T4MGWf6jb7xUuUTk6AHck/NQJBALk+5oAh7v0rt5QUGkSUxjXq2GUNKLbn6Ok8sisPfnVrF8Qg3A+4+ZnI8A8ZSJkxoBUgwWKMWA5w1mOX1O7i1WsCQHV0qgHajUomnx9x18U9gz/Rh3yKYmPxNSPnunTxh4kIr+i5L5mOrRH9CkeqbbOuxBmES1PyIjHjSwFQ8NCU8ekCQQCwb4PirUbcqeHbjN0Nv6vm5pqsgJ29GhA9qiy2l+1Wb637STe9L2mEt7ImUd9FGy7k3Nnsn5eou/t2SV3OkGaU-----END RSA PRIVATE KEY-----",
  iosRequestSalt: "&ffddffujhjhgvdvdvdz4Y!s!2br",
  token: "",
  tokenId: "",
  deviceId: "",
  ip: "",
  lang: "zh_cn"
};

let __libsReady = false;
let __authPromise = null;
let __domainPromise = null;
let __domainsReady = false;
let __activeDomainIndex = 0;
const AUTH_STORAGE_KEY = "guazi.auth.v1";
const DOMAIN_STORAGE_KEY = "guazi.domains.v1";

function getText(v) { return String(v == null ? "" : v).trim(); }
function safeArray(v) { return Array.isArray(v) ? v : []; }
function parseJSON(value, fallback) {
  if (value == null) return fallback;
  if (typeof value === "object") return value;
  try { return JSON.parse(String(value)); } catch (e) { return fallback; }
}
function storageGet(key) {
  try { return Widget.storage && Widget.storage.get ? Widget.storage.get(key) : null; } catch (e) { return null; }
}
function storageSet(key, value) {
  try { if (Widget.storage && Widget.storage.set) Widget.storage.set(key, value); } catch (e) {}
}
function randomHex(size) {
  const chars = "0123456789ABCDEF";
  let out = "";
  for (let i = 0; i < size; i++) out += chars.charAt(Math.floor(Math.random() * 16));
  return out;
}
function createDeviceId() {
  return randomHex(8) + "-" + randomHex(4) + "-4" + randomHex(3) + "-" + "89AB".charAt(Math.floor(Math.random() * 4)) + randomHex(3) + "-" + randomHex(12);
}
function normalizeBaseURL(value) {
  const url = String(value || "").trim().replace(/\/+$/, "");
  return /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(url) ? url : "";
}
function uniqueBaseURLs(values) {
  const out = [];
  for (let i = 0; i < (values || []).length; i++) {
    const url = normalizeBaseURL(values[i]);
    if (url && out.indexOf(url) < 0) out.push(url);
  }
  return out;
}

async function ensureLibs() {
  if (__libsReady && typeof CryptoJS !== "undefined" && typeof JSEncrypt !== "undefined") return;
  const g = (function () {
    if (typeof globalThis !== "undefined") return globalThis;
    if (typeof self !== "undefined") return self;
    if (typeof window !== "undefined") return window;
    return this;
  })();
  if (!g.window) g.window = g;
  if (!g.self) g.self = g;
  if (!g.global) g.global = g;
  if (!g.navigator) g.navigator = { appName: "Netscape", userAgent: USER_AGENT };
  if (typeof CryptoJS === "undefined") {
    const resp = await Widget.http.get(LIB_CRYPTO_JS, { headers: { "User-Agent": USER_AGENT } });
    (0, eval)(typeof resp.data === "string" ? resp.data : String(resp.data || ""));
  }
  if (typeof JSEncrypt === "undefined") {
    const resp = await Widget.http.get(LIB_JSENCRYPT, { headers: { "User-Agent": USER_AGENT } });
    (0, eval)(typeof resp.data === "string" ? resp.data : String(resp.data || ""));
  }
  if (typeof CryptoJS === "undefined") throw new Error("CryptoJS 加载失败");
  if (typeof JSEncrypt === "undefined") throw new Error("JSEncrypt 加载失败");
  __libsReady = true;
}

function buildHeaders(extra) {
  return Object.assign({
    "Content-Type": "application/json",
    "Accept": "application/json, text/plain, */*",
    "Version": APP_CONFIG.versionCode,
    "api-ver": APP_CONFIG.apiVersion,
    "packagename": APP_CONFIG.packageName,
    "code": APP_CONFIG.code,
    "ver": APP_CONFIG.apiVersion,
    "deviceid": APP_CONFIG.deviceId,
    "ip": APP_CONFIG.ip,
    "lang": APP_CONFIG.lang,
    "x-customer-client-ip": "",
    "User-Agent": USER_AGENT,
    "parent-code": ""
  }, extra || {});
}

function aesEncryptHex(text, keyStr, ivStr) {
  const key = CryptoJS.enc.Utf8.parse(keyStr);
  const iv = CryptoJS.enc.Utf8.parse(ivStr);
  const data = CryptoJS.enc.Utf8.parse(text);
  return CryptoJS.AES.encrypt(data, key, { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }).ciphertext.toString();
}
function aesDecryptHex(cipherHex, keyStr, ivStr) {
  const key = CryptoJS.enc.Utf8.parse(keyStr);
  const iv = CryptoJS.enc.Utf8.parse(ivStr);
  return CryptoJS.AES.decrypt({ ciphertext: CryptoJS.enc.Hex.parse(cipherHex) }, key, { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }).toString(CryptoJS.enc.Utf8);
}
function rsaEncryptBase64(text, publicKey) {
  const js = new JSEncrypt();
  js.setPublicKey(publicKey);
  return js.encrypt(text);
}
function rsaDecryptBase64(text, privateKey) {
  const js = new JSEncrypt();
  js.setPrivateKey(privateKey);
  return js.decrypt(text);
}
function buildRequestBody(params) {
  const ts = Math.floor(Date.now() / 1000);
  const requestKey = aesEncryptHex(JSON.stringify(params || {}), APP_CONFIG.requestAes.key, APP_CONFIG.requestAes.iv);
  const keys = rsaEncryptBase64(JSON.stringify(APP_CONFIG.requestAes), APP_CONFIG.requestPublicKey);
  const signBase = "token_id=" + APP_CONFIG.tokenId + ",token=" + APP_CONFIG.token + ",phone_type=" + APP_CONFIG.platform + ",request_key=" + requestKey + ",app_id=" + APP_CONFIG.productnumber + ",time=" + String(ts) + ",keys=" + keys;
  const signature = CryptoJS.MD5(signBase + "*" + APP_CONFIG.iosRequestSalt).toString().toUpperCase();
  return {
    token: APP_CONFIG.token,
    token_id: APP_CONFIG.tokenId,
    time: ts,
    app_id: APP_CONFIG.productnumber,
    phone_type: APP_CONFIG.platform,
    keys: keys,
    request_key: requestKey,
    signature: signature,
    ad_version: 1
  };
}
function decryptResponse(responseData) {
  const aesInfo = JSON.parse(rsaDecryptBase64(responseData.keys, APP_CONFIG.responsePrivateKey));
  return JSON.parse(aesDecryptHex(responseData.response_key, aesInfo.key, aesInfo.iv));
}

async function getPublicIP() {
  try {
    const response = await Widget.http.get("https://api.ipify.org/?format=json", { headers: { "User-Agent": USER_AGENT } });
    const data = parseJSON(response && response.data, {});
    return String((data && data.ip) || "");
  } catch (e) { return ""; }
}

async function loadRemoteDomains() {
  try {
    const response = await Widget.http.get(APP_CONFIG.thirdPartyDomainURL, { headers: { "User-Agent": USER_AGENT } });
    const root = parseJSON(response && response.data, null);
    const encrypted = root && root.code === 200 && root.data && root.data.response_key;
    if (!encrypted) return [];
    const text = aesDecryptHex(encrypted, APP_CONFIG.thirdPartyAes.key, APP_CONFIG.thirdPartyAes.iv);
    return uniqueBaseURLs(parseJSON(text, {}).list || []);
  } catch (e) { return []; }
}

async function initializeDomains(force) {
  if (__domainsReady && !force && APP_CONFIG.baseURL) return APP_CONFIG.baseURL;
  if (__domainPromise) return __domainPromise;
  __domainPromise = (async function () {
    await ensureLibs();
    const cached = parseJSON(storageGet(DOMAIN_STORAGE_KEY), {});
    const cachedList = uniqueBaseURLs((cached && cached.list) || []);
    const remote = await loadRemoteDomains();
    APP_CONFIG.baseURLs = uniqueBaseURLs([].concat(remote, cachedList, APP_CONFIG.baseURLs));
    if (remote.length) storageSet(DOMAIN_STORAGE_KEY, JSON.stringify({ list: remote, updatedAt: Date.now() }));
    const checks = APP_CONFIG.baseURLs.slice(0, 4).map(async function (url, index) {
      try {
        const response = await Widget.http.get(url + "/domain/check", { headers: { "User-Agent": USER_AGENT } });
        const text = String((response && response.data) || "").trim().toLowerCase();
        if ((response && response.status && Number(response.status) >= 400) || (text && text !== "success")) throw new Error("fail");
        return { url: url, index: index };
      } catch (e) { return null; }
    });
    const results = await Promise.all(checks);
    const hit = results.filter(Boolean)[0];
    APP_CONFIG.baseURL = hit ? hit.url : (APP_CONFIG.baseURLs[0] || "");
    __activeDomainIndex = Math.max(0, APP_CONFIG.baseURLs.indexOf(APP_CONFIG.baseURL));
    if (!APP_CONFIG.baseURL) throw new Error("瓜子 API 域名不可用");
    __domainsReady = true;
    return APP_CONFIG.baseURL;
  })();
  try { return await __domainPromise; } finally { __domainPromise = null; }
}

function loadStoredAuth() {
  const auth = parseJSON(storageGet(AUTH_STORAGE_KEY), {});
  if (!auth || !auth.deviceId || !auth.token) return false;
  APP_CONFIG.deviceId = String(auth.deviceId);
  APP_CONFIG.token = String(auth.token);
  APP_CONFIG.tokenId = String(auth.tokenId || "");
  APP_CONFIG.ip = String(auth.ip || "");
  return true;
}
function saveAuth() {
  storageSet(AUTH_STORAGE_KEY, JSON.stringify({
    deviceId: APP_CONFIG.deviceId,
    token: APP_CONFIG.token,
    tokenId: APP_CONFIG.tokenId,
    ip: APP_CONFIG.ip,
    updatedAt: Date.now()
  }));
}

async function rawPrivatePost(path, params, baseURL) {
  const url = normalizeBaseURL(baseURL || APP_CONFIG.baseURL);
  if (!url) throw new Error("瓜子 API 域名为空");
  const response = await Widget.http.post(url + path, buildRequestBody(params || {}), { headers: buildHeaders() });
  const root = parseJSON(response && response.data, null);
  if (!root) throw new Error("瓜子 API 响应格式异常");
  let data = root.data;
  if (data && data.response_key && data.keys) data = decryptResponse(data);
  return { root: root, data: data };
}

async function authenticate(force) {
  if (__authPromise) return __authPromise;
  __authPromise = (async function () {
    await ensureLibs();
    await initializeDomains(false);
    if (!force && !APP_CONFIG.token) loadStoredAuth();
    if (!APP_CONFIG.deviceId) APP_CONFIG.deviceId = createDeviceId();
    if (!APP_CONFIG.ip) APP_CONFIG.ip = await getPublicIP();
    const payload = { new_key: APP_CONFIG.deviceId, old_key: APP_CONFIG.deviceId };
    APP_CONFIG.token = "";
    APP_CONFIG.tokenId = "";
    let lastError = null;
    const total = Math.max(1, APP_CONFIG.baseURLs.length);
    for (let attempt = 0; attempt < total; attempt++) {
      const index = (__activeDomainIndex + attempt) % total;
      const baseURL = APP_CONFIG.baseURLs[index];
      APP_CONFIG.baseURL = baseURL;
      try {
        let result = await rawPrivatePost("/App/Authentication/Device/signIn", payload, baseURL);
        if (!result.root || result.root.code !== 200 || !result.data || !result.data.token) {
          result = await rawPrivatePost("/App/Authentication/Device/signUp", payload, baseURL);
        }
        if (!result.root || result.root.code !== 200 || !result.data || !result.data.token) {
          throw new Error((result.root && result.root.msg) || "瓜子设备鉴权失败");
        }
        APP_CONFIG.token = String(result.data.token);
        APP_CONFIG.tokenId = String(result.data.token_id || "");
        __activeDomainIndex = index;
        saveAuth();
        return true;
      } catch (e) { lastError = e; }
    }
    throw lastError || new Error("瓜子设备鉴权失败");
  })();
  try { return await __authPromise; } finally { __authPromise = null; }
}

function shouldReauthenticate(root) {
  const code = Number((root && root.code) || 0);
  const msg = String((root && root.msg) || "");
  return code === 401 || code === 403 || code === 451 || /token|登录|鉴权|认证|设备.*不存在|过期/i.test(msg);
}

async function privatePost(path, params) {
  await ensureLibs();
  await initializeDomains(false);
  if (!APP_CONFIG.token) loadStoredAuth();
  if (!APP_CONFIG.token) await authenticate(false);
  let authRetried = false;
  let lastError = null;
  const total = Math.max(1, APP_CONFIG.baseURLs.length);
  for (let attempt = 0; attempt < total; attempt++) {
    const index = (__activeDomainIndex + attempt) % total;
    const baseURL = APP_CONFIG.baseURLs[index];
    APP_CONFIG.baseURL = baseURL;
    try {
      let result = await rawPrivatePost(path, params || {}, baseURL);
      if (shouldReauthenticate(result.root) && !authRetried) {
        authRetried = true;
        await authenticate(true);
        result = await rawPrivatePost(path, params || {}, APP_CONFIG.baseURL);
      }
      if (result.root && result.root.code === 200) {
        __activeDomainIndex = Math.max(0, APP_CONFIG.baseURLs.indexOf(APP_CONFIG.baseURL));
        return result.data != null ? result.data : result.root;
      }
      lastError = new Error((result.root && result.root.msg) || "请求失败");
    } catch (e) { lastError = e; }
  }
  throw lastError || new Error("瓜子 API 全部域名不可用");
}

function mapVodItem(item) {
  if (!item) return null;
  const id = String(item.vod_id || item.id || "");
  if (!id) return null;
  const title = getText(item.vod_name || item.title || id);
  const cover = getText(item.vod_pic || item.pic || item.cover || "");
  const year = getText(item.vod_year || "").slice(0, 4);
  const remarks = getText(item.vod_continu || item.vod_remarks || item.remarks || "");
  // 仅 type=1 电影；2电视剧 3综艺 4动漫 64短剧 均为 tv，保证点进详情出分集列表
  const tid = String(item.t_id || item.type_id || "");
  const mediaType = tid === "1" ? "movie" : "tv";
  return {
    id: id,
    type: "url",
    title: title,
    coverUrl: cover,
    posterPath: cover,
    backdropPath: cover, posterUrl: cover, image: cover, pic: cover, cover: cover,
    description: [year, remarks].filter(Boolean).join(" · "),
    releaseDate: year,
    mediaType: mediaType,
    link: "gz:" + id
  };
}

function mapList(data) {
  const list = safeArray((data && data.list) || (data && data.data && data.data.list) || data);
  const out = [];
  const seen = {};
  for (let i = 0; i < list.length; i++) {
    const it = mapVodItem(list[i]);
    if (!it || seen[it.id]) continue;
    seen[it.id] = true;
    out.push(it);
  }
  return out;
}

async function loadHome(params) {
  const page = Number((params && params.page) || 1);
  // 首页：官方不传 tid，sort=d_id 最新
  const data = await privatePost("/App/IndexList/indexList", {
    area: "0",
    year: "0",
    pageSize: "24",
    sort: "d_id",
    page: String(page)
  });
  return mapList(data);
}

const SUB_MAP = { "1": "5", "2": "12", "3": "30", "4": "22", "64": "", "5": "0" };

async function loadCategoryByType(params, typeId) {
  const page = Number((params && params.page) || 1);
  const sort = String((params && params.sort) || "d_id");
  const year = String((params && params.year) || "0");
  const area = String((params && params.area) || "0");
  const tid = String(typeId || "1");
  // 官方协议：tid + sub + year + area + sort(d_id=最新 / d_hits=最热 / d_score=推荐)
  const data = await privatePost("/App/IndexList/indexList", {
    area: area,
    year: year,
    pageSize: "24",
    sort: sort,
    page: String(page),
    tid: tid,
    sub: SUB_MAP[tid] != null ? SUB_MAP[tid] : "0"
  });
  return mapList(data);
}

async function loadMovie(params) {
  return loadCategoryByType(params, "1");
}
async function loadTv(params) {
  return loadCategoryByType(params, "2");
}
async function loadVariety(params) {
  return loadCategoryByType(params, "3");
}
async function loadAnime(params) {
  return loadCategoryByType(params, "4");
}
async function loadShort(params) {
  return loadCategoryByType(params, "64");
}

/** 兼容旧订阅里仍指向 loadCategory 的情况 */
async function loadCategory(params) {
  return loadCategoryByType(params, (params && params.type_id) || "1");
}

async function search(params) {
  const keyword = getText(params && params.keyword);
  if (!keyword) return loadHome({ page: 1 });
  const data = await privatePost("/App/Index/findMoreVod", {
    keywords: keyword,
    order_val: ""
  });
  return mapList(data);
}

async function loadDetail(link) {
  // 只接受剧目 id；若误传 vodId#epId，剥离集号，避免详情标题变成「第N集」
  let raw = getText(link);
  if (raw.indexOf("#") >= 0) raw = raw.split("#")[0];
  const vodId = getText(raw);
  if (!vodId) return null;
  let detail = null;
  try {
    detail = await privatePost("/App/IndexPlay/playInfo", { vod_id: vodId });
  } catch (e) {}
  const vod = (detail && (detail.vod || detail.info || detail)) || {};
  // 片名：永远用作品名
  const title = getText(vod.vod_name || vod.title || vodId);
  const cover = getText(vod.vod_pic || vod.pic || "");
  const desc = getText(vod.vod_content || vod.content || vod.vod_blurb || "");
  const year = getText(vod.vod_year || "").slice(0, 4);
  const typeId = String(vod.t_id || vod.type_id || "");

  // 集数列表（电影也可能有多条源，一律放进 episodeItems，由 App 显示分集区）
  let episodeItems = [];
  try {
    const vurlData = await privatePost("/App/Resource/Vurl/show", { vod_d_id: vodId, vurl_cloud_id: "2" });
    const eps = safeArray((vurlData && vurlData.list) || vurlData);
    episodeItems = eps.map(function (ep, idx) {
      let name = getText(ep.name || ep.title || ("第" + (idx + 1) + "集"));
      // 纯数字补「第N集」
      if (/^\d+$/.test(name)) name = "第" + name + "集";
      const eid = String(ep.id || ep.vurl_id || "");
      return {
        id: vodId + "#" + eid,
        type: "url",
        title: name,
        mediaType: "tv",
        seasonNumber: 1,
        episodeNumber: idx + 1,
        link: "gz:" + vodId + "#" + eid,
        videoUrl: "",
        playerType: "app"
      };
    });
  } catch (e) {}

  // 有多集 → tv（App 才显示剧集列表）；仅 1 集且类型是电影 → movie
  let mediaType = "tv";
  if (episodeItems.length <= 1 && typeId === "1") mediaType = "movie";
  else if (episodeItems.length > 1) mediaType = "tv";
  else if (typeId === "1") mediaType = "movie";
  else mediaType = "tv";

  // 单集电影：可预填 videoUrl；多集不预填，强制走分集 + loadResource
  let videoUrl = "";
  if (mediaType === "movie" && episodeItems.length) {
    try {
      const firstId = String(episodeItems[0].id || "").split("#")[1];
      const details = safeArray(await privatePost("/App/Resource/Vod/vurlDetail", { vurl_id: firstId }));
      details.sort(function (a, b) { return Number(b.resolution || 0) - Number(a.resolution || 0); });
      for (let i = 0; i < details.length; i++) {
        if (details[i] && details[i].url) {
          videoUrl = details[i].url;
          break;
        }
      }
    } catch (e) {}
  }

  return {
    id: vodId,
    type: "url",
    title: title,
    name: title,
    description: desc || year,
    coverUrl: cover,
    posterPath: cover,
    backdropPath: cover, posterUrl: cover, image: cover, pic: cover, cover: cover,
    releaseDate: year,
    mediaType: mediaType,
    link: "gz:" + vodId,
    videoUrl: videoUrl,
    // 有分集就返回，不再因 movie 清空（否则只剩单集页、标题变集名）
    episodeItems: episodeItems,
    playerType: "app",
    customHeaders: { "User-Agent": PLAY_USER_AGENT }
  };
}

async function loadResource(params) {
  // [prefix-guard-v2] 严格：必须本前缀，或本站 https；裸 id 一律不接（防串台）
  var __raw = String((params && (params.link || params.id)) || "");
  if (!__raw && params && params.item) __raw = String(params.item.link || params.item.id || "");
  __raw = __raw.replace(/^\s+|\s+$/g, "");
  var __own = ['gz', 'guazi'];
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
  let vodId = getText(params.link || params.id || "");
  if (vodId.indexOf("gz:") === 0) vodId = vodId.slice(3);
  if (vodId.indexOf("guazi:") === 0) vodId = vodId.slice(6);
  let vurlId = "";
  if (vodId.indexOf("#") >= 0) {
    const parts = vodId.split("#");
    vodId = parts[0];
    vurlId = parts[1] || "";
  }
  // 兼容 TMDB 起播：无 vodId 时用标题搜索
  if (!vodId || !/^\d+$/.test(vodId)) {
    const kw = getText(params.seriesName || params.title || params.keyword);
    if (!kw) return [];
    const searchData = await privatePost("/App/Index/findMoreVod", { keywords: kw, order_val: "" });
    const list = safeArray((searchData && searchData.list) || searchData);
    if (!list.length) return [];
    vodId = String(list[0].vod_id || list[0].id || "");
  }
  if (!vodId) return [];

  if (!vurlId) {
    const vurlData = await privatePost("/App/Resource/Vurl/show", { vod_d_id: vodId, vurl_cloud_id: "2" });
    const eps = safeArray((vurlData && vurlData.list) || vurlData);
    const wantEp = Number(params.episode || 0);
    let ep = eps[0];
    if (wantEp > 0 && eps[wantEp - 1]) ep = eps[wantEp - 1];
    if (!ep) return [];
    vurlId = String(ep.id || ep.vurl_id || "");
  }
  if (!vurlId) return [];

  const details = safeArray(await privatePost("/App/Resource/Vod/vurlDetail", { vurl_id: vurlId }));
  details.sort(function (a, b) { return Number(b.resolution || 0) - Number(a.resolution || 0); });
  const out = [];
  for (let i = 0; i < details.length; i++) {
    const d = details[i];
    if (!d || !d.url) continue;
    const res = d.resolution ? (String(d.resolution) + "P") : ("线路" + (i + 1));
    out.push({
      name: "瓜子 " + res,
      description: getText(d.name || d.title || "瓜子影视"),
      url: d.url,
      customHeaders: { "User-Agent": PLAY_USER_AGENT },
      headers: { "User-Agent": PLAY_USER_AGENT }
    });
  }
  return out;
}
