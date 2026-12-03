// Node 端等价 JSC 的运行时回归：加载 runtime/*.js + 模块，跑 loadLatest / loadDetail / loadResource
// 用法: node harness.js <module.js> [fn] [argsJSON]
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const R = '/var/minis/workspace/rexlike/runtime';
const modPath = process.argv[2];
let fnName = process.argv[3] || '';
let argsJSON = process.argv[4] || '';

const store = {};
const resources = {
  crypto: fs.readFileSync(path.join(R, 'cryptojs.js'), 'utf8'),
  html: fs.readFileSync(path.join(R, 'cheerio.js'), 'utf8'),
};

const ctx = vm.createContext({ console, setTimeout, clearTimeout, JSON, Math, Date, Promise, Object, Array, String, Number, Boolean, Error, RegExp, encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isNaN, Uint8Array, ArrayBuffer, DataView, Map, Set, Symbol, TextEncoder, TextDecoder, URL, URLSearchParams });
ctx.globalThis = ctx;

function nativeSync(raw) {
  const req = JSON.parse(raw);
  const p = req.params || {};
  switch (req.method) {
    case 'runtime.capabilities': return JSON.stringify({ compute: true, dom: true, memoryHls: true, mediaProcessor: true, binary: true, protocol: '0.0.7' });
    case 'storage.getItem': case 'sharedCache.getItem': return JSON.stringify(store[p.key] ?? null);
    case 'storage.setItem': store[p.key] = p.value; return null;
    case 'storage.removeItem': delete store[p.key]; return null;
    case 'storage.keys': return JSON.stringify(Object.keys(store));
    case 'crypto.encode': {
      const t = String(p.text || '');
      if (p.to === 'base64') return JSON.stringify(Buffer.from(t, p.from === 'latin1' ? 'latin1' : 'utf8').toString('base64'));
      if (p.from === 'base64') return JSON.stringify(Buffer.from(t, 'base64').toString(p.to === 'latin1' ? 'latin1' : 'utf8'));
      return JSON.stringify(t);
    }
    case 'crypto.hash': return JSON.stringify(require('crypto').createHash(String(p.algorithm || 'md5').toLowerCase().replace('-', '')).update(String(p.text || '')).digest('hex'));
    case 'crypto.hmac': return JSON.stringify('');
    case 'crypto.random': return JSON.stringify(Array.from(require('crypto').randomBytes(p.size || 0)));
    case 'url.resolve': return JSON.stringify(new URL(p.url, p.base).toString());
    case 'url.validate': return JSON.stringify(p.url);
    case 'i18n': return JSON.stringify(p.value || '');
    default: return null;
  }
}

async function nativeAsync(raw) {
  const req = JSON.parse(raw);
  const p = req.params || {};
  if (req.method === 'request') {
    let u = new URL(p.url);
    if (p.params) for (const [k, v] of Object.entries(p.params)) u.searchParams.set(k, v);
    const opt = { method: p.method || 'GET', headers: Object.assign({ 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' }, p.headers || {}) };
    if (p.data) opt.body = typeof p.data === 'string' ? p.data : JSON.stringify(p.data);
    const r = await fetch(u.toString(), opt);
    const body = await r.text();
    const headers = {}; r.headers.forEach((v, k) => headers[k] = v);
    return JSON.stringify({ statusCode: r.status, status: r.status, data: body, body, headers, url: r.url });
  }
  if (req.method === 'tmdb') {
    return JSON.stringify({ statusCode: 404, data: '{}', body: '{}' });
  }
  return '{}';
}

ctx.__nativeSync = nativeSync;
ctx.__nativeAsync = nativeAsync;
ctx.__nativeLog = (s) => console.error('[log]', s);
ctx.__nativeCryptoResource = () => resources.crypto;
ctx.__nativeHtmlResource = () => resources.html;
ctx.__nativeCheerioResource = () => resources.html;

for (const n of ['cryptojs', 'cheerio', 'widget']) {
  vm.runInContext(resources[n === 'html' ? 'html' : n] || fs.readFileSync(path.join(R, n + '.js'), 'utf8'), ctx, { filename: n + '.js' });
}

const code = fs.readFileSync(modPath, 'utf8');
vm.runInContext(code, ctx, { filename: path.basename(modPath) });

(async () => {
  const meta = vm.runInContext('JSON.stringify(WidgetMetadata)', ctx);
  console.error('=== metadata ===');
  const m = JSON.parse(meta);
  console.error(m.id, '|', m.title, '| modules:', (m.modules || []).map(x => x.title + ':' + x.functionName).join(', '));
  if (!fnName) {
    const first = (m.modules || []).find(x => (x.type || '') !== 'stream') || (m.modules || [])[0];
    fnName = first ? first.functionName : 'loadLatest';
    if (!argsJSON) {
      argsJSON = '[{' + ((first && first.params) || []).filter(p => p.value !== undefined)
        .map(p => JSON.stringify(p.name) + ':' + JSON.stringify(p.value)).join(',') + '}]';
    }
  }
  if (!argsJSON) argsJSON = '[{}]';
  console.error('invoke', fnName, argsJSON);
  console.error('=== ' + fnName + ' ===');
  try {
    const out = await vm.runInContext(`(async()=>{var r = await globalThis[${JSON.stringify(fnName)}].apply(globalThis, ${argsJSON}); return JSON.stringify(r)})()`, ctx);
    const arr = JSON.parse(out);
    const list = Array.isArray(arr) ? arr : (arr.items || []);
    console.error('count', list.length);
    for (const it of list.slice(0, 4)) console.error(JSON.stringify(it).slice(0, 260));
    if (list[0]) {
      const link = list[0].link || list[0].id;
      console.error('=== loadDetail(' + link + ') ===');
      const d = await vm.runInContext(`(async()=>{var r = await loadDetail(${JSON.stringify(link)}); return JSON.stringify(r)})()`, ctx);
      console.error(d.slice(0, 400));
      const dj = JSON.parse(d);
      const eps = (dj && (dj.episodeItems || dj.childItems)) || [];
      console.error('episodes', eps.length);
      if (eps[0]) {
        const el = eps[0].link || eps[0].id;
        console.error('=== loadResource(' + el + ') ===');
        const r2 = await vm.runInContext(`(async()=>{var r = await loadResource({link:${JSON.stringify(el)}}); return JSON.stringify(r)})()`, ctx);
        console.error(r2.slice(0, 400));
      }
    }
  } catch (e) {
    console.error('ERROR', e && e.stack || e);
    process.exit(1);
  }
})();
