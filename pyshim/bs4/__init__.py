"""bs4 的最小垫片：BeautifulSoup(html, 'html.parser') + find/find_all/select/text/get"""
import re
from html.parser import HTMLParser

__version__ = "4.12.0-rexshim"


class Tag:
    def __init__(self, name, attrs=None, parent=None):
        self.name = name
        self.attrs = dict(attrs or {})
        self.parent = parent
        self.children = []
        self.string = None

    def get(self, key, default=None):
        v = self.attrs.get(key, default)
        if isinstance(v, list):
            return " ".join(v)
        return v

    def __getitem__(self, key):
        v = self.get(key)
        if v is None:
            raise KeyError(key)
        return v

    @property
    def text(self):
        out = []

        def walk(n):
            if n.string is not None:
                out.append(n.string)
            for c in n.children:
                walk(c)

        walk(self)
        return "".join(out)

    def get_text(self, separator="", strip=False):
        t = self.text
        return t.strip() if strip else t

    def _match(self, tag=None, attrs=None, cls=None, id=None, **kw):
        if tag and tag != "*" and self.name != tag:
            return False
        return _attr_match(self, attrs, cls, id, kw)

    def find_all(self, tag=None, attrs=None, recursive=True, limit=None, cls=None, id=None, **kw):
        out = []

        def walk(n):
            for c in n.children:
                if c._match(tag, attrs, cls, id, **kw):
                    out.append(c)
                    if limit and len(out) >= limit:
                        return
                if recursive:
                    walk(c)

        walk(self)
        return out[:limit] if limit else out

    findAll = find_all

    def find(self, tag=None, attrs=None, recursive=True, cls=None, id=None, **kw):
        r = self.find_all(tag, attrs, recursive, 1, cls, id, **kw)
        return r[0] if r else None

    def select(self, selector):
        return _select(self, selector)

    select_one = lambda self, sel: (_select(self, sel) or [None])[0]

    def __repr__(self):
        return "<%s %s>" % (self.name, self.attrs)


def _attr_match(el, attrs, cls, id_, kw):
    if cls is not None:
        val = el.get("class") or ""
        if isinstance(cls, (list, tuple)):
            if not all(c in val.split() for c in cls):
                return False
        elif cls not in val.split():
            return False
    if id_ is not None and el.get("id") != id_:
        return False
    if attrs:
        for k, v in attrs.items():
            if k == "class":
                if v not in (el.get("class") or "").split():
                    return False
            elif el.get(k) != v:
                return False
    for k, v in kw.items():
        k2 = k.rstrip("_")
        if el.get(k2) != v:
            return False
    return True


def _select(root, selector):
    out = []
    for part in [p.strip() for p in selector.split(",") if p.strip()]:
        tokens = part.split()
        cur = [root]
        for tok in tokens:
            nxt = []
            for node in cur:
                nxt += [c for c in node.find_all(recursive=True) if _sel_match(c, tok)]
            cur = nxt
        out += cur
    seen, res = set(), []
    for e in out:
        if id(e) not in seen:
            seen.add(id(e))
            res.append(e)
    return res


def _sel_match(el, tok):
    # 支持 tag / .class / #id / tag.class / [attr] / [attr=val]
    m = re.match(r"^([a-zA-Z0-9_\-*]*)((?:[.#][\w\-]+)*)(\[[^\]]+\])?$", tok)
    if not m:
        return False
    tag, mods, attr = m.groups()
    if tag and tag != "*" and el.name != tag:
        return False
    for mod in re.findall(r"[.#][\w\-]+", mods or ""):
        if mod[0] == "." and mod[1:] not in (el.get("class") or "").split():
            return False
        if mod[0] == "#" and el.get("id") != mod[1:]:
            return False
    if attr:
        inner = attr[1:-1]
        if "=" in inner:
            k, v = inner.split("=", 1)
            v = v.strip('"\'')
            real = el.get(k.strip())
            if real is None or v.lower() not in str(real).lower():
                return False
        else:
            if el.get(inner.strip()) is None:
                return False
    return True


class _Builder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Tag("[document]")
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Tag(tag, attrs, self.stack[-1])
        self.stack[-1].children.append(node)
        if tag not in ("br", "img", "input", "meta", "link", "hr"):
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        node = Tag(tag, attrs, self.stack[-1])
        self.stack[-1].children.append(node)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].name == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        if not data:
            return
        n = Tag("#text", None, self.stack[-1])
        n.string = data
        self.stack[-1].children.append(n)


class BeautifulSoup(Tag):
    def __init__(self, markup="", features=None, **kw):
        super().__init__("[document]")
        b = _Builder()
        try:
            b.feed(markup or "")
        except Exception:
            pass
        self.children = b.root.children

    @property
    def title(self):
        t = self.find("title")
        return t.text if t else ""


def NavigableString(s):
    n = Tag("#text")
    n.string = s
    return n
