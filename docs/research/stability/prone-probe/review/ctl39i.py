"""Coordinator's check of 3.9i's controls C1-C3 (own code). usage: python3 -I ctl39i.py <scratch>"""
import json, sys, collections, os, glob
S = sys.argv[1]
WALL = {('control','spinUp'), ('done','seconds')}
def rows(path, drop_kinds=(), keep_scripts=None):
    out = collections.defaultdict(list)
    for line in open(path):
        d = json.loads(line)
        k = d['kind']
        if k in drop_kinds: continue
        if keep_scripts is not None and 'script' in d and d['script'] not in keep_scripts: continue
        for kk, ff in WALL:
            if k == kk: d.pop(ff, None)
        out[(k, d.get('script'))].append(json.dumps(d, sort_keys=True))
    return out
# C1: the flag off, the whole file against 3.9f's
a = rows(f'{S}/39i/runs/ctl/m8/T/med_s1.jsonl'); b = rows(f'{S}/39f/runs/m8/T/med_s1.jsonl')
na = sum(len(v) for v in a.values()); nb = sum(len(v) for v in b.values())
diff = [k for k in set(a)|set(b) if a.get(k) != b.get(k)]
print(f'C1: {na} rows against {nb}; groups differing {diff[:5]}')
# C2: the flag on, non-q rows per script against 3.9f T / 3.9g K
DROP = ('q','control','built','weights','done','p')
for bench, grp in (('b1','big'),('m8','med')):
    for arm, ref in (('T','39f'),('K','39g')):
        for seed in (1,2,3):
            p = f'{S}/39i/runs/{bench}/{arm}/{grp}_s{seed}.jsonl'
            mine = rows(p, DROP)
            scripts = {s for (_, s) in mine if s}
            theirs = rows(f'{S}/{ref}/runs/{bench}/{arm}/{grp}_s{seed}.jsonl', DROP, scripts)
            n = sum(len(v) for v in mine.values()); m = sum(len(v) for v in theirs.values())
            bad = [k for k in set(mine)|set(theirs) if mine.get(k) != theirs.get(k)]
            print(f'C2 {bench} {arm} s{seed}: {n} rows against {m} ({ref}); differing groups {bad[:4]}')
# hisway's q rows against none:straight's on m8
for arm in ('T','K'):
    for seed in (1,2,3):
        p = f'{S}/39i/runs/m8/{arm}/med_s{seed}.jsonl'
        qq = collections.defaultdict(list)
        for line in open(p):
            d = json.loads(line)
            if d['kind'] == 'q':
                s = d.pop('script'); qq[s].append(json.dumps(d, sort_keys=True))
        ks = sorted(qq)
        print(f'free m8 {arm} s{seed}: scripts {ks}, rows {[len(qq[k]) for k in ks]}, equal {len(ks)==2 and qq[ks[0]]==qq[ks[1]]}')
# C3: the quick report against 3.9c quick-D
A = [json.loads(l) for l in open(f'{S}/39i/quick-T/rides.jsonl')]
B = [json.loads(l) for l in open(f'{S}/39c/quick-D/rides.jsonl')]
print('C3 rides.jsonl byte-identical:', open(f'{S}/39i/quick-T/rides.jsonl','rb').read() == open(f'{S}/39c/quick-D/rides.jsonl','rb').read(), len(A), len(B))
fa = sorted(os.path.basename(x) for x in glob.glob(f'{S}/39i/quick-T/*.jsonl') if not x.endswith('rides.jsonl'))
fb = sorted(os.path.basename(x) for x in glob.glob(f'{S}/39c/quick-D/*.jsonl') if not x.endswith('rides.jsonl'))
eq = 0; ne = []
for f in fa:
    if f not in fb: ne.append(f + ' (missing in D)'); continue
    x = rows(f'{S}/39i/quick-T/{f}'); y = rows(f'{S}/39c/quick-D/{f}')
    if x == y: eq += 1
    else: ne.append(f)
print(f'C3 ride files: {len(fa)} here, {len(fb)} in quick-D, equal (wall fields aside) {eq}; differing {ne[:5]}')
