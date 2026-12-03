"""Stateful TVBox bridge. Imported once by the host; no per-call environment mutation."""
import contextlib
import hashlib
import importlib
import importlib.util
import inspect
import json
import os
from pathlib import Path
import sys
import traceback
import types
from collections import OrderedDict
from urllib.parse import parse_qsl, urlsplit

_CACHE = OrderedDict()
_CACHE_LIMIT = 16


def _decode(value):
    if isinstance(value, (str, bytes, bytearray)):
        return json.loads(value)
    return value


def _text(value):
    return "" if value is None else str(value)


def _headers(value):
    if value in (None, ""):
        return {}
    value = _decode(value)
    if not isinstance(value, dict):
        raise ValueError("headers/header 必须是字典或 JSON 对象")
    return {str(k): str(v) for k, v in value.items() if v is not None}


def _merge_headers(*values):
    result = {}
    for value in values:
        for key, val in _headers(value).items():
            for previous in list(result):
                if previous.lower() == key.lower():
                    del result[previous]
            result[key] = val
    return result


def _invoke(fn, variants):
    if not callable(fn):
        raise NotImplementedError("Spider 缺少所需接口")
    # Bind BEFORE execution: never mistake a TypeError inside source code for an
    # incompatible signature and invoke a stateful method twice.
    signature = inspect.signature(fn)
    for arguments in variants:
        try:
            signature.bind(*arguments)
        except TypeError:
            continue
        return fn(*arguments)
    raise TypeError("Spider 接口签名不兼容: %s%s" % (getattr(fn, "__name__", fn), signature))


@contextlib.contextmanager
def _imports(entry):
    previous = list(sys.path)
    sys.path[:0] = [entry["directory"], entry["root"]]
    # Absolute sibling imports also need per-source isolation. Synthetic package
    # imports are already unique and remain in sys.modules for relative imports.
    saved = {name: sys.modules.get(name) for name in entry["aliases"]}
    sys.modules.update(entry["aliases"])
    before = set(sys.modules)
    try:
        yield
    finally:
        for name, module in list(sys.modules.items()):
            filename = getattr(module, "__file__", None)
            if name.startswith("_rex_source_") or not filename:
                continue
            try:
                local = Path(filename).resolve().is_relative_to(entry["root"])
            except (ValueError, OSError):
                local = False
            if local and (name not in before or name in entry["aliases"]):
                entry["aliases"][name] = module
                if saved.get(name) is None:
                    sys.modules.pop(name, None)
                else:
                    sys.modules[name] = saved[name]
        sys.path[:] = previous


def clear_cache():
    for entry in _CACHE.values():
        for name in list(sys.modules):
            if name == entry["package"] or name.startswith(entry["package"] + "."):
                sys.modules.pop(name, None)
    _CACHE.clear()


def _spider(path, extend, headers):
    path = Path(path).resolve(strict=True)
    stamp = path.stat()
    config = json.dumps([extend, headers], sort_keys=True, ensure_ascii=False)
    key = (str(path), stamp.st_mtime_ns, stamp.st_size, config)
    if key in _CACHE:
        _CACHE.move_to_end(key)
        return _CACHE[key]
    # Invalidate older versions/configurations of this source, without retaining
    # stale instances forever. Other sources keep their initialized state.
    for old_key in list(_CACHE):
        if old_key[0] == str(path):
            _discard(_CACHE.pop(old_key))
    package = "_rex_source_" + hashlib.sha256(repr(key).encode()).hexdigest()[:24]
    root = path.parent
    components = [path.stem]
    while (root / "__init__.py").is_file():
        components.insert(0, root.name)
        root = root.parent
    entry = {"package": package, "root": str(root), "directory": str(path.parent), "aliases": {}}
    namespace = types.ModuleType(package)
    namespace.__path__ = [str(root)]
    namespace.__package__ = package
    sys.modules[package] = namespace
    try:
        with _imports(entry):
            importlib.invalidate_caches()
            module = importlib.import_module(package + "." + ".".join(components))
            cls = getattr(module, "Spider", None)
            if cls is None:
                cls = next((v for v in vars(module).values() if isinstance(v, type)
                            and v.__module__ == module.__name__ and hasattr(v, "homeContent")), None)
            spider = cls() if cls else module
            # Base helper defaults must be installed before init(), which may fetch.
            spider.rex_headers = dict(headers)
            spider.extend = extend
            initializer = getattr(spider, "init", None)
            if callable(initializer):
                _invoke(initializer, [(extend,), ()])
            entry["spider"] = spider
    except BaseException:
        _discard(entry)
        raise
    _CACHE[key] = entry
    while len(_CACHE) > _CACHE_LIMIT:
        _discard(_CACHE.popitem(last=False)[1])
    return entry


def _discard(entry):
    for name in list(sys.modules):
        if name == entry["package"] or name.startswith(entry["package"] + "."):
            sys.modules.pop(name, None)


def _listing(value):
    value = _decode(value)
    if value is None:
        return {"list": []}
    if isinstance(value, list):
        value = {"list": value}
    if not isinstance(value, dict) or not isinstance(value.get("list", []), list):
        raise ValueError("Spider 列表结果必须是 list 或包含 list 的对象")
    value = dict(value)
    value["list"] = [dict(item) for item in value.get("list", []) if isinstance(item, dict)]
    for item in value["list"]:
        if "vod_id" in item:
            item["vod_id"] = _text(item["vod_id"])
        elif "id" in item:
            item["id"] = _text(item["id"])
    return value


def _flag(value, name):
    if value in (None, "", False, 0, "0", "false", "False"):
        return 0
    if value in (True, 1, "1", "true", "True"):
        return 1
    raise ValueError("playerContent 的 %s 标记无效: %r" % (name, value))


def _player(value, headers):
    value = _decode(value)
    if not isinstance(value, dict):
        raise ValueError("playerContent 必须返回对象或 JSON 对象")
    result = dict(value)
    if _flag(result.get("parse"), "parse") or _flag(result.get("jx"), "jx"):
        raise ValueError("此 Python 源返回 parse/jx=1，需要网页/嗅探解析；当前仅支持 Spider 解析后的直链")
    url = _text(result.get("url")).strip()
    if not url:
        raise ValueError("playerContent 没有返回播放地址")
    url, separator, suffix = url.partition("|")
    embedded_headers = dict(parse_qsl(suffix, keep_blank_values=True)) if separator else {}
    if url.startswith("//"):
        url = "https:" + url
    parsed = urlsplit(url)
    content_type = _text(result.get("contentType") or result.get("content_type")).lower()
    if parsed.scheme.lower() not in ("http", "https") or not parsed.netloc:
        raise ValueError("playerContent 返回的不是有效 HTTP(S) 播放直链")
    if parsed.path.lower().endswith((".html", ".htm")) or "text/html" in content_type:
        raise ValueError("playerContent 返回 HTML 页面而非播放直链")
    result.update(url=url, parse=0, headers=_merge_headers(headers, result.get("header"),
                                                        result.get("headers"), embedded_headers))
    return result


def dispatch(request):
    """Return a JSON-compatible envelope; errors retain their source traceback."""
    mode = _text(request.get("mode") or "home")
    try:
        args = request.get("args") or {}
        if not isinstance(args, dict):
            raise ValueError("args 必须是对象")
        headers = _headers(request.get("headers") or args.get("headers"))
        extend = request.get("extend", args.get("extend", ""))
        entry = _spider(request["script"], extend, headers)
        spider = entry["spider"]
        with _imports(entry):
            if mode == "home":
                data = _decode(_invoke(getattr(spider, "homeContent", None), [(False,), ()]))
                if not isinstance(data, dict):
                    raise ValueError("homeContent 必须返回对象")
                classes = []
                for item in data.get("class", data.get("classes", [])) or []:
                    if not isinstance(item, dict):
                        continue
                    tid = _text(item.get("type_id", item.get("id")))
                    if tid:
                        classes.append({"id": tid, "name": _text(item.get("type_name") or item.get("name") or tid)})
                return {"ok": True, "classes": classes, "data": _listing(data)}
            if mode == "category":
                tid, page = _text(args.get("tid")), _text(args.get("page", 1))
                filters = args.get("filter", False)
                category_extend = args.get("extend", {})
                data = _invoke(getattr(spider, "categoryContent", None),
                               [(tid, page, filters, category_extend), (tid, page, filters), (tid, page)])
            elif mode == "search":
                keyword, page = _text(args.get("keyword")), _text(args.get("page", 1))
                data = _invoke(getattr(spider, "searchContent", None),
                               [(keyword, False, page), (keyword, False), (keyword,)])
            elif mode == "detail":
                ids = args.get("ids", [])
                ids = ids if isinstance(ids, list) else [ids]
                data = _invoke(getattr(spider, "detailContent", None), [([_text(i) for i in ids],)])
            elif mode in ("play", "player"):
                data = _invoke(getattr(spider, "playerContent", None),
                               [(_text(args.get("flag")), _text(args.get("id")), args.get("vipFlags", [])),
                                (_text(args.get("flag")), _text(args.get("id")))])
                return {"ok": True, "data": _player(data, headers)}
            else:
                raise ValueError("未知模式: " + mode)
            return {"ok": True, "data": _listing(data)}
    except (Exception, SystemExit) as exc:
        return {"ok": False, "mode": mode, "error": "%s: %s" % (type(exc).__name__, exc),
                "trace": traceback.format_exc()[-6000:]}


def dispatch_json(request_json, output):
    try:
        result = dispatch(json.loads(request_json))
        encoded = json.dumps(result, ensure_ascii=False, allow_nan=False)
    except (Exception, SystemExit) as exc:
        encoded = json.dumps({"ok": False, "error": "%s: %s" % (type(exc).__name__, exc)}, ensure_ascii=False)
    temporary = output + ".tmp"
    with open(temporary, "w", encoding="utf-8") as handle:
        handle.write(encoded)
    os.replace(temporary, output)


if __name__ == "__main__":
    # CLI compatibility for fixtures and diagnostics; the app uses dispatch_json.
    dispatch_json(json.dumps({"script": os.environ["REX_SRC"],
                              "mode": os.environ.get("REX_MODE", "home"),
                              "args": json.loads(os.environ.get("REX_ARGS", "{}"))}), os.environ["REX_OUT"])
