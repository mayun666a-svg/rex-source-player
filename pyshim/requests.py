"""requests 的最小垫片：足够跑大多数 TVBox Python 源（urllib 实现）"""
import json as _json
import urllib.request
import urllib.parse
import urllib.error
import gzip
import io

__version__ = "2.31.0-rexshim"

DEFAULT_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) "
              "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")


class exceptions:
    class RequestException(Exception):
        pass

    class Timeout(RequestException):
        pass

    class ConnectionError(RequestException):
        pass

    class HTTPError(RequestException):
        pass


class Response:
    def __init__(self, resp, content, url):
        self._resp = resp
        self.content = content
        self.url = url
        self.status_code = getattr(resp, "status", 200) or 200
        self.headers = {k.lower(): v for k, v in (resp.headers.items() if resp else [])}
        self.encoding = "utf-8"
        self.reason = ""

    @property
    def text(self):
        for enc in (self.encoding, "utf-8", "gbk", "gb18030", "latin-1"):
            try:
                return self.content.decode(enc)
            except Exception:
                continue
        return self.content.decode("utf-8", "ignore")

    def json(self, **kw):
        return _json.loads(self.text)

    def raise_for_status(self):
        if self.status_code >= 400:
            raise exceptions.HTTPError("HTTP %s" % self.status_code)

    def __repr__(self):
        return "<Response [%s]>" % self.status_code


def _build(url, params, headers, data, json_body, timeout, cookies, allow_redirects):
    if params:
        q = urllib.parse.urlencode({k: v for k, v in params.items() if v is not None}, doseq=True)
        url = url + ("&" if "?" in url else "?") + q
    body = None
    h = {"User-Agent": DEFAULT_UA, "Accept": "*/*", "Accept-Encoding": "gzip, deflate"}
    if headers:
        h.update({k: str(v) for k, v in headers.items()})
    if cookies:
        h["Cookie"] = "; ".join("%s=%s" % (k, v) for k, v in cookies.items())
    if json_body is not None:
        body = _json.dumps(json_body).encode("utf-8")
        h.setdefault("Content-Type", "application/json")
    elif data is not None:
        if isinstance(data, dict):
            body = urllib.parse.urlencode(data, doseq=True).encode()
            h.setdefault("Content-Type", "application/x-www-form-urlencoded")
        elif isinstance(data, str):
            body = data.encode()
        else:
            body = data
    return url, body, h


def request(method, url, params=None, data=None, json=None, headers=None,
            timeout=20, cookies=None, allow_redirects=True, verify=True, **kw):
    url, body, h = _build(url, params, headers, data, json, timeout, cookies, allow_redirects)
    req = urllib.request.Request(url, data=body, headers=h, method=method.upper())
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            raw = r.read()
            enc = (r.headers.get("Content-Encoding") or "").lower()
            if "gzip" in enc:
                try:
                    raw = gzip.decompress(raw)
                except Exception:
                    pass
            return Response(r, raw, r.geturl())
    except urllib.error.HTTPError as e:
        raw = b""
        try:
            raw = e.read()
        except Exception:
            pass
        return Response(e, raw, url)
    except urllib.error.URLError as e:
        raise exceptions.ConnectionError(str(e))


def get(url, params=None, **kw):
    return request("GET", url, params=params, **kw)


def post(url, data=None, json=None, **kw):
    return request("POST", url, data=data, json=json, **kw)


def head(url, **kw):
    return request("HEAD", url, **kw)


def put(url, data=None, **kw):
    return request("PUT", url, data=data, **kw)


class Session:
    def __init__(self, *a, **kw):
        self.headers = {}
        self.cookies = {}

    def get(self, url, **kw):
        h = dict(self.headers)
        h.update(kw.pop("headers", {}) or {})
        return get(url, headers=h, cookies=self.cookies or None, **kw)

    def post(self, url, **kw):
        h = dict(self.headers)
        h.update(kw.pop("headers", {}) or {})
        return post(url, headers=h, cookies=self.cookies or None, **kw)

    def request(self, method, url, **kw):
        return request(method, url, **kw)

    def close(self):
        pass

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


def session():
    return Session()
