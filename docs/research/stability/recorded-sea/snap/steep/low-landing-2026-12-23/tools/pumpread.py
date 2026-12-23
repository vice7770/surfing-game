"""The owner's pump over Crouch, landing low or not: python3 -I pumpread.py files…   Counts up at 1.5, 2.5, 4 and 5 s per arm, saved and lost against today at 5 s, by R2's start and the stick's."""
import json, sys, collections
A = collections.defaultdict(dict)
for f in sys.argv[1:]:
    for l in open(f):
        if '"approach"' not in l: continue
        try: r = json.loads(l)
        except Exception: continue
        p = r.get('plan')
        if not p or 'climb' not in r or r.get('end') == 'cut off' or r.get('up') is None: continue
        A[(f.split('/')[-1], r['wave'], r['x'], p['dir'], p.get('pump'), p['sticks'][0][0])][r['face']] = r
T = (1.5, 2.5, 4, 5)
def caught(v):
    r = v.get('now') or next(iter(v.values()))
    return len(r['climb']) > 2 and r['climb'][2][2] >= 7 and r['climb'][2][6] >= 1
arms = sorted({a for v in A.values() for a in v}, key=lambda a: (a != 'now', a))
for name, keep in (('all', lambda v: True), ('caught', caught)):
    S = {k: v for k, v in A.items() if keep(v) and 'now' in v}
    print(f"{name}: {len(S)} turns of {len({k[:3] for k in S})} surfers on {len({k[:2] for k in S})} waves")
    rows = [('stick ' + str(t) + ' s, all', lambda k, t=t: k[5] == t) for t in sorted({k[5] for k in S})]
    rows += [(f'  R2 {p} s, stick {t} s', lambda k, p=p, t=t: k[4] == p and k[5] == t) for t in sorted({k[5] for k in S}) for p in sorted({k[4] for k in S})]
    for title, is_ in rows:
        P = {k: v for k, v in S.items() if is_(k)}
        out = f"  {title:24s} n {len(P):3d}"
        for a in arms:
            have = {k: v for k, v in P.items() if a in v}
            out += f" | {a}: " + '/'.join(str(sum(v[a]['up'] >= t for v in have.values())) for t in T)
            if a != 'now':
                s = [k for k, v in have.items() if v[a]['up'] >= 5 > v['now']['up']]; l = [k for k, v in have.items() if v['now']['up'] >= 5 > v[a]['up']]
                out += f" (+{len(s)} on {len({k[:2] for k in s})} waves, -{len(l)} on {len({k[:2] for k in l})})"
        print(out)
