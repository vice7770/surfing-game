# throws.py "seas" folder:tag:label[:word] …: the full-stick turn back after a full first turn, arm by arm. The first arm is what the others stand beside. TF: where the folders are. `word`: the plan's bench word (names "tbk<word> …").
# Nose back: degrees since the throw, the middle of the pairs that still stand in both. Best 0.85 s: within 2.5 s of the throw, the pairs still up then in both. By stance with STANCE=1, by sea with SEAS=1.
import sys, os, json, numpy as np
from statistics import median
TF = os.environ.get('TF', '.')
def runs(folder, tag, sea, word):
    p = f'{TF}/{folder}/runs/{tag}-{sea}'; out = {}
    if not os.path.exists(p + '.jsonl'): return out
    L = [json.loads(l) for l in open(p + '.jsonl') if l.strip()]; cols = next(d['columns'] for d in L if d['kind'] == 'sea'); C = {k: i for i, k in enumerate(cols)}
    m = np.fromfile(p + '.f32', dtype=np.float32); m = m[:len(m) // len(cols) * len(cols)].reshape(-1, len(cols))
    for d in L:
        n = d.get('name', '').split()
        if d['kind'] != 'ride' or n[-1] != '1' or (word and n[0] != 'tbk' + word): continue
        q = m[d['at']:d['at'] + d['count']]; st = q[:, C['stick']]; a = np.nonzero(np.abs(st) > .05)[0]
        if not len(a) or len(q) < d['count']: continue
        s0 = np.sign(st[a[0]]); b = np.nonzero(st * s0 < -.4)[0]
        if not len(b): out[(sea, d['wave'], *n[1:-1])] = None; continue
        i = int(b[0]); e = np.nonzero(q[i:, C['phase']] != q[i, C['phase']])[0]; nose = np.degrees(np.unwrap(np.radians(q[:, C['nose']]))); w = -np.sign(nose[i] - nose[max(0, i - 40)]) or 1
        out[(sea, d['wave'], *n[1:-1])] = dict(end=int(e[0]) if len(e) else len(q) - i, nose=w * (nose[i:] - nose[i]), bank=s0 * q[i:, C['bank']], roll=s0 * q[i:, C['roll']], over=q[i:, C['through']])
    return out
def nose(r, x): return float(r['nose'][int(x * 60)]) if r['end'] > x * 60 else None
def best(r):
    z = r['nose'][:min(r['end'], 151)]; return float((z[51:] - z[:-51]).max()) if len(z) > 60 else None
def deep(r, k): return float(max(r['bank' if k else 'roll'][:min(r['end'], 151)]))
arms = [(a.split(':') + [''])[:4] for a in sys.argv[2:]]; R = [{k: v for s in sys.argv[1].split() for k, v in runs(a[0], a[1], s, a[3]).items()} for a in arms]
def table(keys, name):
    # `bank` and `roll` are + over the new side here.
    both = [k for k in keys if all(k in r for r in R)]; print(f'{name}: {len(both)} hands, {len({k[:2] for k in both})} waves')
    for j, (a, r) in enumerate(zip(arms, R)):
        P = [(R[0][k], r[k]) for k in both if R[0][k] and r[k]]; o = []
        for x in (1, 1.5, 2, 2.5):
            z = [(nose(p, x), nose(q, x)) for p, q in P]; z = [t for t in z if None not in t]; o.append(f'{median(t[1] for t in z):.0f} ({median(t[0] for t in z):.0f}; {len(z)})' if len(z) > 3 else '-')
        U = [(p, q) for p, q in P if p['end'] >= 150 and q['end'] >= 150]; T = [r[k] for k in both if r[k]]; up = [q for q in T if q['end'] >= 150]
        b = (f"{median(best(q) for p, q in U):.0f} ({median(best(p) for p, q in U):.0f}; {len(U)})" if len(U) > 3 else '-'); d = [sum(q['end'] < x * 60 for q in T) for x in (1, 1.5, 2, 2.5, 3.5)]; z = [best(q) for q in T if best(q)]
        print(f"  {a[2]:>9s} nose back after 1/1.5/2/2.5 s {' '.join(o)} | best .85 s, pairs up in both {b}, all up {median([best(q) for q in up] or [0]):.0f}, all {median(z or [0]):.0f} | lean/roll of those up {median([deep(q, 1) for q in up] or [0]):.0f}/{median([deep(q, 0) for q in up] or [0]):.0f} | down within 1/1.5/2/2.5/3.5 s {'/'.join(map(str, d))} of {len(T)}, later 0.25 s {sum(q['end'] > p['end'] + 15 for p, q in P)} sooner {sum(q['end'] < p['end'] - 15 for p, q in P)}")
allk = sorted({k for r in R for k in r}); table(allk, sys.argv[1])
if os.environ.get('SEAS'): [table([k for k in allk if k[0] == s], s) for s in sys.argv[1].split()]
if os.environ.get('STANCE'): [table([k for k in allk if k[2] == s], s) for s in ('tall', 'crouch', 'compress')]
