# Swift 结构自检：忽略注释与字符串（含插值、多行）、括号平衡、关键声明存在
import re, sys, glob, os

def strip(src):
    out = []
    i, n = 0, len(src)
    stack = []          # ('str', multi) / ('interp', depth)
    while i < n:
        ch = src[i]
        top = stack[-1][0] if stack else 'code'
        if top == 'str':
            if ch == '\\':
                out.append('  '); i += 2; continue
            if stack[-1][1]:
                if src.startswith('"""', i):
                    stack.pop(); out.append('   '); i += 3; continue
            elif ch == '"':
                stack.pop(); out.append(' '); i += 1; continue
            if ch == '(' and not stack[-1][1]:
                out.append('('); stack.append(('interp', 1)); i += 1; continue
            out.append(' ' if ch != '\n' else '\n'); i += 1; continue
        if top == 'interp':
            if ch == '(':
                stack[-1] = ('interp', stack[-1][1] + 1)
            elif ch == ')':
                if stack[-1][1] == 1:
                    stack.pop(); out.append(')'); i += 1; continue
                stack[-1] = ('interp', stack[-1][1] - 1)
            elif ch == '"':
                stack.append(('str', False))
                out.append(' '); i += 1; continue
            out.append(ch); i += 1; continue
        if src.startswith('//', i):
            j = src.find('\n', i)
            j = n if j < 0 else j
            out.append(' ' * (j - i)); i = j; continue
        if src.startswith('/*', i):
            j = src.find('*/', i + 2)
            j = n if j < 0 else j + 2
            out.append(re.sub(r'[^\n]', ' ', src[i:j])); i = j; continue
        if src.startswith('"""', i):
            stack.append(('str', True)); out.append('   '); i += 3; continue
        if ch == '"':
            stack.append(('str', False)); out.append(' '); i += 1; continue
        out.append(ch); i += 1
    return ''.join(out), [k for k, _ in stack]

def depths_ok(text):
    msgs = []
    for o, c in [('{', '}'), ('(', ')'), ('[', ']')]:
        d = 0
        for ln, line in enumerate(text.split('\n'), 1):
            for ch in line:
                if ch == o: d += 1
                elif ch == c: d -= 1
            if d < 0:
                msgs.append('%s%s 在第 %d 行提前闭合' % (o, c, ln)); d = 0
        if d != 0:
            msgs.append('%s%s 未闭合 (depth %d)' % (o, c, d))
    return msgs

bad = 0
root = '/var/minis/workspace/rexlike/rex/'
for f in sorted(glob.glob(root + '*.swift')):
    raw = open(f).read()
    text, open_stack = strip(raw)
    name = os.path.basename(f)
    errs = depths_ok(text)
    if open_stack:
        errs.append('字符串/注释未闭合: ' + ','.join(open_stack))
    for e in errs:
        print('FAIL %s: %s' % (name, e))
        bad += 1

must = {
    'Core.swift': ['struct Source', 'final class Library', 'enum ParserKit', 'func importLocalFile', 'var pyDir'],
    'Provider.swift': ['protocol Provider', 'final class JSProvider', 'final class CMSProvider', 'final class PlaylistProvider', 'func prepare() async'],
    'PyProvider.swift': ['final class PyRuntime', 'final class PyProvider'],
    'Runtime.swift': ['final class JSRuntime', 'final class PlayerViewController', 'import UIKit'],
    'Sources.swift': ['UIDocumentPickerDelegate', 'func pickFile'],
    'Theme.swift': ['UICollectionReusableView', 'convenience init()'],
}
for f, needles in must.items():
    src = open(root + f).read()
    for nd in needles:
        if nd not in src:
            print('FAIL %s: 缺少 %s' % (f, nd))
            bad += 1

print('ALL PASS' if bad == 0 else '%d FAILED' % bad)
sys.exit(0 if bad == 0 else 1)
