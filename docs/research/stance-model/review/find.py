# search every md/html/ts blob across refs for a regex; print ref:path:line
import re, sys, subprocess
REPO = sys.argv[1]; pats = sys.argv[2:]
def git(*a, inp=None): return subprocess.run(['git', '-C', REPO, *a], input=inp, capture_output=True, check=True).stdout
refs = ['origin/claude/the-record', 'origin/claude/ride-everything', 'c885add4', 'origin/claude/rider-water', 'origin/claude/front-pump-legs', 'origin/claude/front-pump', 'origin/claude/rider-grab', 'origin/claude/snap-pivot', 'origin/claude/fast-snap', 'origin/claude/held-line', 'origin/claude/hand-moment-row', 'origin/claude/video-ref-43', 'origin/claude/video-ref-42', 'origin/claude/video-ref-41']
blobs = {}
for r in refs:
    try: out = git('ls-tree', '-r', r).decode()
    except subprocess.CalledProcessError: continue
    for ln in out.splitlines():
        meta, path = ln.split('\t', 1); h = meta.split()[2]
        if re.search(r'\.(md|html)$', path): blobs.setdefault(h, (r, path))
ids = list(blobs); data = git('cat-file', '--batch', inp=('\n'.join(ids) + '\n').encode()); pos = 0
for h in ids:
    e = data.index(b'\n', pos); size = int(data[pos:e].split()[2]); body = data[e+1:e+1+size].decode('utf-8', 'replace'); pos = e + 1 + size + 1
    L = body.split('\n')
    for i, l in enumerate(L, 1):
        for p in pats:
            if re.search(p, l):
                m = re.search(p, l); s = max(0, m.start() - 200)
                print(f"[{p}] {blobs[h][0].replace('origin/claude/','')}:{blobs[h][1]}:{i} | {re.sub('<[^>]+>','',l[s:m.start()+260]).strip()}")
