import re, sys, subprocess
REPO, DES = sys.argv[1], sys.argv[2]
def git(*a, inp=None):
    return subprocess.run(['git', '-C', REPO, *a], input=inp, capture_output=True, check=True).stdout
refs = ['origin/claude/the-record', 'origin/claude/ride-everything', 'c885add4', 'origin/claude/rider-water', 'origin/claude/front-pump-legs',
        'origin/claude/front-pump', 'origin/claude/rider-grab', 'origin/claude/video-ref-43', 'origin/claude/video-ref-42', 'origin/claude/photo-refs',
        'origin/claude/snap-pivot', 'origin/claude/fast-snap', 'origin/claude/held-line', 'origin/claude/snap-body-yaw', 'origin/claude/hand-moment-row']
blobs = {}
for r in refs:
    try: out = git('ls-tree', '-r', r).decode()
    except subprocess.CalledProcessError: print('no ref', r); continue
    for ln in out.splitlines():
        meta, path = ln.split('\t', 1); h = meta.split()[2]
        if re.search(r'\.(md|html|ts|txt|tsx)$', path): blobs.setdefault(h, []).append((r, path))
def norm(s):
    s = re.sub(r'<[^>\n]{1,200}>', '', s)
    for a, b in (('“','"'),('”','"'),('’',"'"),('‘',"'"),(' ',' '),('&quot;','"'),('&#39;',"'"),('&amp;','&'),('*',''),('`','')): s = s.replace(a, b)
    s = re.sub(r'(?m)^\s*(>|//|\*|#)+ ?', ' ', s)
    return re.sub(r'\s+', ' ', s).lower()
ids = list(blobs); data = git('cat-file', '--batch', inp=('\n'.join(ids) + '\n').encode())
pos = 0; T = {}
for h in ids:
    e = data.index(b'\n', pos); size = int(data[pos:e].split()[2]); body = data[e+1:e+1+size]; pos = e + 1 + size + 1
    T[h] = norm(body.decode('utf-8', 'replace'))
print('files', len(T))
des = open(DES, encoding='utf-8').read()
# paragraphs: table rows on their own, list items and text blocks joined
blocks = []; cur = []
for ln in des.split('\n'):
    if ln.startswith('|') or ln.strip() == '' or re.match(r'\s*([-*]|\d+\.) ', ln) or ln.startswith('#'):
        if cur: blocks.append(' '.join(cur)); cur = []
        if ln.startswith('|'): blocks.append(ln); continue
    if ln.strip(): cur.append(re.sub(r'^> ?', '', ln.strip()))
if cur: blocks.append(' '.join(cur))
qs = []
for b in blocks:
    cells = b.split('|') if b.startswith('|') else [b]
    for c in cells:
        c2 = re.sub(r'\s+', ' ', c.replace('*', '').replace('`', ''))
        if c2.count('"') % 2: print('odd quotes:', c2[:120])
        for q in re.findall(r'"([^"]+)"', c2):
            if len(q) >= 12 and q not in qs: qs.append(q)
miss = 0
for q in qs:
    parts = [p.strip(' .,;').lower() for p in re.split(r'\.\.\.|…', q)]
    parts = [p for p in parts if len(p) > 6]
    hit = [h for h, t in T.items() if all(p in t for p in parts)]
    if not hit: miss += 1; print('MISS |', q[:260])
print('quotes', len(qs), 'missing', miss)
