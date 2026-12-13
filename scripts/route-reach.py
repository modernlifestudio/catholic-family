"""Static route reachability: BFS over router.push / href / pathname strings from a start route."""
import os, re, sys, json
root = sys.argv[1]; starts = sys.argv[2].split(',')
app = os.path.join(root, 'src/app')
files = {}
for d, _, fs in os.walk(app):
    for f in fs:
        if f.endswith('.tsx') and not f.startswith('_'):
            rel = os.path.relpath(os.path.join(d, f), app)[:-4]
            route = '/' + rel
            route = re.sub(r'/index$', '', route) or '/'
            files[route] = os.path.join(d, f)
# components may also link: map component file -> links, and screens importing components inherit
comp = {}
for d, _, fs in os.walk(os.path.join(root, 'src')):
    for f in fs:
        if f.endswith('.tsx') or f.endswith('.ts'):
            p = os.path.join(d, f)
            if '/src/app/' in p: continue
            comp[os.path.splitext(f)[0]] = p
LINK = re.compile(r"""(?:push|replace|navigate)\(\s*['"]([^'"]+)['"]|pathname:\s*['"]([^'"]+)['"]|href=\{?['"]([^'"]+)['"]|href:\s*['"]([^'"]+)['"]|['"](/[a-z\-\(\)\[\]/]+)['"]""")
def links(path, seen=None):
    seen = seen or set()
    if path in seen: return set()
    seen.add(path)
    s = open(path).read()
    out = set()
    for m in LINK.finditer(s):
        v = next(g for g in m.groups() if g)
        if v.startswith('/') and not v.startswith('//'): out.add(v.split('?')[0])
    for m in re.finditer(r"from '(?:\.\./)+components/(\w+)'", s):
        if m.group(1) in comp: out |= links(comp[m.group(1)], seen)
    return out
def norm(r):
    r = re.sub(r'/\(tabs\)', '', r) or '/'
    return r
routes = {norm(k): v for k, v in files.items()}
def match(link):
    l = norm(link)
    if l in routes: return l
    # dynamic segments
    for r in routes:
        pat = '^' + re.sub(r'\\\[[^\]]+\\\]', '[^/]+', re.escape(r)) + '$'
        if re.match(pat, l): return r
    return None
seen = set(); q = [norm(s) for s in starts]
while q:
    r = q.pop()
    if r in seen or r not in routes: continue
    seen.add(r)
    for l in links(routes[r]):
        m = match(l)
        if m and m not in seen: q.append(m)
print(json.dumps(sorted(seen)))
