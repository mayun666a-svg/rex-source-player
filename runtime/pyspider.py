# pyspider.py —— 在 App 内嵌 CPython 里跑 TVBox 风格的 Python 源
# 宿主通过环境变量传入：REX_SRC(脚本路径) REX_MODE(home|category|search|detail|play) REX_ARGS(JSON) REX_OUT(输出路径)
import os
import sys
import json
import traceback
import importlib.util


def _load_module(path):
    name = "rex_spider_src"
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


def _build_spider(mod, extend):
    cls = getattr(mod, "Spider", None)
    if cls is None:
        for v in vars(mod).values():
            if isinstance(v, type) and hasattr(v, "homeContent"):
                cls = v
                break
    if cls is not None:
        try:
            inst = cls()
        except Exception:
            inst = cls
        init = getattr(inst, "init", None)
        if callable(init):
            try:
                init(extend)
            except TypeError:
                try:
                    init()
                except Exception:
                    pass
            except Exception:
                pass
        return inst
    return mod


def _norm_list(res):
    if not res:
        return {"list": []}
    if isinstance(res, list):
        return {"list": res}
    return res


def main():
    mode = os.environ.get("REX_MODE", "home")
    args = json.loads(os.environ.get("REX_ARGS") or "{}")
    src = os.environ["REX_SRC"]
    out = os.environ["REX_OUT"]
    extend = args.get("extend") or ""
    result = {"ok": False, "error": "未执行"}
    try:
        mod = _load_module(src)
        spider = _build_spider(mod, extend)
        if mode == "home":
            fn = getattr(spider, "homeContent", None)
            r = fn(False) if fn else {}
            classes = []
            if isinstance(r, dict):
                for c in (r.get("class") or []):
                    classes.append({"id": str(c.get("type_id", c.get("id", ""))), "name": c.get("type_name") or c.get("name") or ""})
            result = {"ok": True, "classes": classes}
        elif mode == "category":
            fn = getattr(spider, "categoryContent", None)
            tid = str(args.get("tid") or "")
            pg = str(args.get("page") or 1)
            r = fn(tid, pg, False, {}) if fn else {"list": []}
            result = {"ok": True, "data": _norm_list(r)}
        elif mode == "search":
            fn = getattr(spider, "searchContent", None)
            key = str(args.get("keyword") or "")
            r = fn(key, False, "1") if fn else {"list": []}
            result = {"ok": True, "data": _norm_list(r)}
        elif mode == "detail":
            fn = getattr(spider, "detailContent", None)
            ids = args.get("ids") or []
            r = fn(ids) if fn else {"list": []}
            result = {"ok": True, "data": _norm_list(r)}
        elif mode == "play":
            fn = getattr(spider, "playerContent", None)
            flag = str(args.get("flag") or "")
            pid = str(args.get("id") or "")
            r = fn(flag, pid, []) if fn else {}
            result = {"ok": True, "data": r}
        else:
            result = {"ok": False, "error": "未知模式 " + mode}
    except Exception as e:
        result = {"ok": False, "error": "%s: %s" % (type(e).__name__, e),
                  "trace": traceback.format_exc()[-1500:]}
    with open(out, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False)


main()
